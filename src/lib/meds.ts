import { supabase } from './supabase';

/** A named time of day, e.g. "Wake up" at 07:00. `time` is "HH:MM" in 24-hour form. */
export type DoseTime = { id: string; label: string; time: string };

export type Medication = {
  id: string;
  name: string;
  strength: string | null;
  reason: string | null;
  isSupplement: boolean;
  scheduleType: 'scheduled' | 'as_needed';
  status: 'active' | 'stopped';
  stoppedOn: string | null;
  stoppedReason: string | null;
  /** Dose times this med is taken at, earliest first. */
  times: (DoseTime & { quantity: number })[];
};

/** Times offered the first time someone adds a med. They're saved only when picked. */
export const suggestedDoseTimes: Omit<DoseTime, 'id'>[] = [
  { label: 'Wake up', time: '07:00' },
  { label: 'Breakfast', time: '08:30' },
  { label: 'Lunch', time: '12:00' },
  { label: 'Dinner', time: '18:00' },
  { label: 'Bedtime', time: '22:00' },
];

export function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** "Once daily · 7:00 AM · anxiety" */
export function scheduleSummary(med: Medication) {
  const parts: string[] = [];
  if (med.scheduleType === 'as_needed') parts.push('As needed');
  else if (med.times.length === 0) parts.push('No dose time set');
  else {
    const n = med.times.length;
    parts.push(n === 1 ? 'Once daily' : n === 2 ? 'Twice daily' : `${n} times a day`);
    parts.push(med.times.map((t) => formatTime(t.time)).join(', '));
  }
  if (med.reason) parts.push(med.reason);
  return parts.join(' · ');
}

function client() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

const hhmm = (t: string) => t.slice(0, 5);
const byTime = (a: { time: string }, b: { time: string }) => a.time.localeCompare(b.time);

type MedRow = {
  id: string;
  name: string;
  strength: string | null;
  reason: string | null;
  is_supplement: boolean;
  schedule_type: 'scheduled' | 'as_needed';
  status: 'active' | 'stopped';
  stopped_on: string | null;
  stopped_reason: string | null;
  medication_schedules: { quantity: number; dose_times: { id: string; label: string; time_of_day: string } | null }[];
};

function toMedication(row: MedRow): Medication {
  return {
    id: row.id,
    name: row.name,
    strength: row.strength,
    reason: row.reason,
    isSupplement: row.is_supplement,
    scheduleType: row.schedule_type,
    status: row.status,
    stoppedOn: row.stopped_on,
    stoppedReason: row.stopped_reason,
    times: row.medication_schedules
      .filter((s) => s.dose_times)
      .map((s) => ({ id: s.dose_times!.id, label: s.dose_times!.label, time: hhmm(s.dose_times!.time_of_day), quantity: Number(s.quantity) }))
      .sort(byTime),
  };
}

const medSelect =
  'id, name, strength, reason, is_supplement, schedule_type, status, stopped_on, stopped_reason, medication_schedules(quantity, dose_times(id, label, time_of_day))';

export async function listMedications(): Promise<Medication[]> {
  const { data, error } = await client().from('medications').select(medSelect).order('name');
  if (error) throw error;
  return (data as unknown as MedRow[]).map(toMedication);
}

export async function getMedication(id: string): Promise<Medication | null> {
  const { data, error } = await client().from('medications').select(medSelect).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? toMedication(data as unknown as MedRow) : null;
}

export async function listDoseTimes(): Promise<DoseTime[]> {
  const { data, error } = await client().from('dose_times').select('id, label, time_of_day');
  if (error) throw error;
  return data.map((d) => ({ id: d.id, label: d.label, time: hhmm(d.time_of_day) })).sort(byTime);
}

export type NewMedication = {
  name: string;
  strength?: string;
  reason?: string;
  isSupplement: boolean;
  scheduleType: 'scheduled' | 'as_needed';
  /** Existing dose times (with id) and new ones to create (without). */
  times: ({ id: string } | Omit<DoseTime, 'id'>)[];
};

export async function addMedication(input: NewMedication): Promise<string> {
  const db = client();

  // 1. Save any new dose times first, so the med can point at them.
  const fresh = input.times.filter((t): t is Omit<DoseTime, 'id'> => !('id' in t));
  let created: { id: string }[] = [];
  if (fresh.length) {
    const { data, error } = await db
      .from('dose_times')
      .insert(fresh.map((t) => ({ label: t.label.trim(), time_of_day: t.time })))
      .select('id');
    if (error) throw error;
    created = data;
  }
  const timeIds = [...input.times.filter((t): t is { id: string } => 'id' in t).map((t) => t.id), ...created.map((c) => c.id)];

  // 2. Save the med.
  const { data: med, error: medError } = await db
    .from('medications')
    .insert({
      name: input.name.trim(),
      strength: input.strength?.trim() || null,
      reason: input.reason?.trim() || null,
      is_supplement: input.isSupplement,
      schedule_type: input.scheduleType,
    })
    .select('id')
    .single();
  if (medError) throw medError;

  // 3. Link it to its dose times. If that fails, remove the half-saved med.
  if (input.scheduleType === 'scheduled' && timeIds.length) {
    const { error } = await db
      .from('medication_schedules')
      .insert(timeIds.map((dose_time_id) => ({ medication_id: med.id, dose_time_id })));
    if (error) {
      await db.from('medications').delete().eq('id', med.id);
      throw error;
    }
  }
  return med.id;
}

export async function stopMedication(id: string, reason: string) {
  const today = new Date();
  const stoppedOn = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const { error } = await client()
    .from('medications')
    .update({ status: 'stopped', stopped_on: stoppedOn, stopped_reason: reason })
    .eq('id', id);
  if (error) throw error;
}

export async function restartMedication(id: string) {
  const { error } = await client()
    .from('medications')
    .update({ status: 'active', stopped_on: null, stopped_reason: null })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteMedication(id: string) {
  const { error } = await client().from('medications').delete().eq('id', id);
  if (error) throw error;
}

/** Plain-language message for anything that goes wrong talking to the database. */
export function friendlyDataError(e: unknown) {
  const raw = typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  const msg = raw.toLowerCase();
  if (msg.includes('fetch') || msg.includes('network')) return 'We couldn’t reach MeddieDose. Check your connection and try again.';
  if (msg.includes('dose_times_user_id_label_key')) return 'You already have a dose time with that name. Pick it from the list instead.';
  if (msg.includes('schema cache') || (msg.includes('relation') && msg.includes('does not exist')))
    return 'The database isn’t set up for this yet. (Developer: apply the latest migration.)';
  return 'Something went wrong. Please try again.';
}
