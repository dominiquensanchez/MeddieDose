import { supabase } from './supabase';

/** A named time of day from the person's own routine, e.g. "Wake up" at 07:00. `time` is "HH:MM" (24-hour). */
export type DoseTime = { id: string; label: string; time: string };

export type ScheduleType = 'scheduled' | 'interval' | 'as_needed';

/** One line of a scheduled med: a dose time, the days it applies (null = every day), and how much. */
export type ScheduleLine = { doseTime: DoseTime; days: number[] | null; quantity: number };

export type Medication = {
  id: string;
  name: string;
  strength: string | null;
  reason: string | null;
  directions: string | null;
  isSupplement: boolean;
  scheduleType: ScheduleType;
  doseUnit: string;
  /** Interval and as-needed meds: how much per dose. */
  doseQuantity: number | null;
  /** Interval: hours between doses. As needed: minimum hours between doses (optional). */
  intervalHours: number | null;
  intervalStart: string | null;
  intervalEnd: string | null;
  whileAwake: boolean;
  /** As needed: the most doses in a day (optional). */
  maxPerDay: number | null;
  status: 'active' | 'stopped';
  stoppedOn: string | null;
  stoppedReason: string | null;
  /** Scheduled meds: their lines, earliest time first. */
  lines: ScheduleLine[];
};

/** Offered in "Set up your day" the first time only. Every time can be changed before saving. */
export const starterDay: Omit<DoseTime, 'id'>[] = [
  { label: 'Wake up', time: '07:00' },
  { label: 'Breakfast', time: '08:00' },
  { label: 'Lunch', time: '12:00' },
  { label: 'Dinner', time: '18:00' },
  { label: 'Bedtime', time: '22:00' },
];

export const doseUnits = ['tablet', 'capsule', 'mL', 'puff', 'drop', 'unit', 'patch'] as const;

/* ---------------------------------------------------------------------------
 * Formatting
 * ------------------------------------------------------------------------- */

export function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

const fractions: Record<string, string> = { '0.25': '¼', '0.5': '½', '0.75': '¾' };

/** 0.5 → "½", 1.5 → "1½", 2 → "2". */
export function formatQuantity(q: number) {
  const whole = Math.floor(q);
  const frac = Math.round((q - whole) * 100) / 100;
  const fracText = fractions[String(frac)];
  if (frac === 0) return String(whole);
  if (fracText) return whole === 0 ? fracText : `${whole}${fracText}`;
  return String(q);
}

/** "1 tablet", "½ tablet", "2 tablets", "5 mL". */
export function formatAmount(q: number, unit: string) {
  const noPlural = unit === 'mL';
  const plural = !noPlural && q > 1 ? `${unit}s` : unit;
  return `${formatQuantity(q)} ${plural}`;
}

export const dayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const dayLong = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** null → "Every day"; [1,3,5] → "Mon, Wed, Fri"; weekdays and weekends get their own words. */
export function formatDays(days: number[] | null) {
  if (!days || days.length === 7) return 'Every day';
  const sorted = [...days].sort((a, b) => a - b);
  const key = sorted.join(',');
  if (key === '1,2,3,4,5') return 'Weekdays';
  if (key === '0,6') return 'Weekends';
  return sorted.map((d) => dayShort[d]).join(', ');
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const fromMinutes = (n: number) => {
  const m = ((Math.round(n) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/**
 * Dose times for an every-N-hours med.
 * Round the clock: from the start time, every N hours, for one day (e.g. 6:00, 14:00, 22:00).
 * While awake: from the start time up to and including the end time.
 */
export function intervalTimes(hours: number, start: string, whileAwake: boolean, end: string | null): string[] {
  const step = hours * 60;
  if (step <= 0) return [];
  const s = toMinutes(start);
  const times: string[] = [];
  if (whileAwake && end) {
    let e = toMinutes(end);
    if (e < s) e += 1440; // awake window crosses midnight
    for (let t = s; t <= e && times.length < 48; t += step) times.push(fromMinutes(t));
  } else {
    for (let t = s; t < s + 1440 && times.length < 48; t += step) times.push(fromMinutes(t));
  }
  return times.sort();
}

/** One-line summary for lists: "Twice daily · 8:00 AM, 6:00 PM · blood pressure". */
export function scheduleSummary(med: Medication) {
  const parts: string[] = [];
  if (med.scheduleType === 'as_needed') {
    parts.push('As needed');
    if (med.intervalHours) parts.push(`at least ${formatQuantity(med.intervalHours)} hr apart`);
  } else if (med.scheduleType === 'interval' && med.intervalHours && med.intervalStart) {
    parts.push(`Every ${formatQuantity(med.intervalHours)} hours${med.whileAwake ? ' while awake' : ''}`);
  } else if (med.lines.length === 0) {
    parts.push('No dose time set');
  } else {
    const times = [...new Set(med.lines.map((l) => l.doseTime.time))].sort();
    const n = times.length;
    parts.push(n === 1 ? 'Once a day' : n === 2 ? 'Twice a day' : `${n} times a day`);
    parts.push(times.map(formatTime).join(', '));
    const allDays = med.lines.every((l) => !l.days);
    if (!allDays) parts.push('on set days');
  }
  if (med.reason) parts.push(med.reason);
  return parts.join(' · ');
}

/* ---------------------------------------------------------------------------
 * Today
 * ------------------------------------------------------------------------- */

export type TodayItem = { med: Medication; amount: string; quantity: number };
export type TodaySlot = { key: string; time: string; label: string | null; items: TodayItem[] };

/** Active meds due on `date`, grouped by time. Named dose times keep their name; interval doses show the time only. */
export function dosesOn(meds: Medication[], date: Date): { slots: TodaySlot[]; asNeeded: Medication[] } {
  const weekday = date.getDay();
  const slots = new Map<string, TodaySlot>();
  const add = (key: string, time: string, label: string | null, item: TodayItem) => {
    const slot = slots.get(key) ?? { key, time, label, items: [] };
    slot.items.push(item);
    slots.set(key, slot);
  };
  for (const med of meds) {
    if (med.status !== 'active') continue;
    if (med.scheduleType === 'scheduled') {
      for (const line of med.lines) {
        if (line.days && !line.days.includes(weekday)) continue;
        add(line.doseTime.id, line.doseTime.time, line.doseTime.label, { med, amount: formatAmount(line.quantity, med.doseUnit), quantity: line.quantity });
      }
    } else if (med.scheduleType === 'interval' && med.intervalHours && med.intervalStart) {
      for (const t of intervalTimes(med.intervalHours, med.intervalStart, med.whileAwake, med.intervalEnd)) {
        add(`at:${t}`, t, null, { med, amount: formatAmount(med.doseQuantity ?? 1, med.doseUnit), quantity: med.doseQuantity ?? 1 });
      }
    }
  }
  return {
    slots: [...slots.values()].sort((a, b) => a.time.localeCompare(b.time)),
    asNeeded: meds.filter((m) => m.status === 'active' && m.scheduleType === 'as_needed'),
  };
}

/* ---------------------------------------------------------------------------
 * Database
 * ------------------------------------------------------------------------- */

function client() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

const hhmm = (t: string | null) => (t ? t.slice(0, 5) : null);

type MedRow = {
  id: string;
  name: string;
  strength: string | null;
  reason: string | null;
  directions: string | null;
  is_supplement: boolean;
  schedule_type: ScheduleType;
  dose_unit: string;
  dose_quantity: number | null;
  interval_hours: number | null;
  interval_start: string | null;
  interval_end: string | null;
  interval_while_awake: boolean;
  max_doses_per_day: number | null;
  status: 'active' | 'stopped';
  stopped_on: string | null;
  stopped_reason: string | null;
  medication_schedules: {
    quantity: number;
    days_of_week: number[] | null;
    dose_times: { id: string; label: string; time_of_day: string } | null;
  }[];
};

function toMedication(row: MedRow): Medication {
  return {
    id: row.id,
    name: row.name,
    strength: row.strength,
    reason: row.reason,
    directions: row.directions,
    isSupplement: row.is_supplement,
    scheduleType: row.schedule_type,
    doseUnit: row.dose_unit,
    doseQuantity: row.dose_quantity === null ? null : Number(row.dose_quantity),
    intervalHours: row.interval_hours === null ? null : Number(row.interval_hours),
    intervalStart: hhmm(row.interval_start),
    intervalEnd: hhmm(row.interval_end),
    whileAwake: row.interval_while_awake,
    maxPerDay: row.max_doses_per_day,
    status: row.status,
    stoppedOn: row.stopped_on,
    stoppedReason: row.stopped_reason,
    lines: row.medication_schedules
      .filter((s) => s.dose_times)
      .map((s) => ({
        doseTime: { id: s.dose_times!.id, label: s.dose_times!.label, time: hhmm(s.dose_times!.time_of_day)! },
        days: s.days_of_week,
        quantity: Number(s.quantity),
      }))
      .sort((a, b) => a.doseTime.time.localeCompare(b.doseTime.time)),
  };
}

const medSelect =
  'id, name, strength, reason, directions, is_supplement, schedule_type, dose_unit, dose_quantity, interval_hours, interval_start, interval_end, interval_while_awake, max_doses_per_day, status, stopped_on, stopped_reason, medication_schedules(quantity, days_of_week, dose_times(id, label, time_of_day))';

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
  return data
    .map((d) => ({ id: d.id, label: d.label, time: hhmm(d.time_of_day)! }))
    .sort((a, b) => a.time.localeCompare(b.time));
}

export async function addDoseTimes(times: Omit<DoseTime, 'id'>[]): Promise<DoseTime[]> {
  const { data, error } = await client()
    .from('dose_times')
    .insert(times.map((t) => ({ label: t.label.trim(), time_of_day: t.time })))
    .select('id, label, time_of_day');
  if (error) throw error;
  return data.map((d) => ({ id: d.id, label: d.label, time: hhmm(d.time_of_day)! }));
}

export async function updateDoseTime(id: string, change: Omit<DoseTime, 'id'>) {
  const { error } = await client()
    .from('dose_times')
    .update({ label: change.label.trim(), time_of_day: change.time })
    .eq('id', id);
  if (error) throw error;
}

/** Removing a dose time also removes it from every med scheduled at it. */
export async function deleteDoseTime(id: string) {
  const { error } = await client().from('dose_times').delete().eq('id', id);
  if (error) throw error;
}

export type NewMedication = {
  name: string;
  strength?: string;
  reason?: string;
  directions?: string;
  isSupplement: boolean;
  doseUnit: string;
} & (
  | { scheduleType: 'scheduled'; lines: { doseTimeId: string; days: number[] | null; quantity: number }[] }
  | { scheduleType: 'interval'; quantity: number; hours: number; start: string; whileAwake: boolean; end: string | null }
  | { scheduleType: 'as_needed'; quantity: number; minHours: number | null; maxPerDay: number | null }
);

/** The medication's columns for an add or edit. Columns that don't apply to the schedule type are cleared. */
function fieldsFor(input: NewMedication) {
  return {
    name: input.name.trim(),
    strength: input.strength?.trim() || null,
    reason: input.reason?.trim() || null,
    directions: input.directions?.trim() || null,
    is_supplement: input.isSupplement,
    dose_unit: input.doseUnit,
    schedule_type: input.scheduleType,
    dose_quantity: input.scheduleType === 'scheduled' ? null : input.quantity,
    interval_hours:
      input.scheduleType === 'interval' ? input.hours : input.scheduleType === 'as_needed' ? input.minHours : null,
    interval_start: input.scheduleType === 'interval' ? input.start : null,
    interval_end: input.scheduleType === 'interval' && input.whileAwake ? input.end : null,
    interval_while_awake: input.scheduleType === 'interval' ? input.whileAwake : false,
    max_doses_per_day: input.scheduleType === 'as_needed' ? input.maxPerDay : null,
  };
}

const linesFor = (input: NewMedication) =>
  input.scheduleType === 'scheduled'
    ? input.lines.map((l) => ({ dose_time_id: l.doseTimeId, days_of_week: l.days, quantity: l.quantity }))
    : [];

export async function addMedication(input: NewMedication): Promise<string> {
  const db = client();
  const { data: med, error } = await db.from('medications').insert(fieldsFor(input)).select('id').single();
  if (error) throw error;

  const lines = linesFor(input);
  if (lines.length) {
    const { error: linesError } = await db
      .from('medication_schedules')
      .insert(lines.map((l) => ({ ...l, medication_id: med.id })));
    if (linesError) {
      // Don't leave a med with no schedule behind.
      await db.from('medications').delete().eq('id', med.id);
      throw linesError;
    }
  }
  await logEvent(med.id, 'added');
  return med.id;
}

function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function stopMedication(id: string, reason: string) {
  const { error } = await client()
    .from('medications')
    .update({ status: 'stopped', stopped_on: localDate(), stopped_reason: reason })
    .eq('id', id);
  if (error) throw error;
  await logEvent(id, 'stopped', reason);
}

export async function restartMedication(id: string) {
  const { error } = await client()
    .from('medications')
    .update({ status: 'active', stopped_on: null, stopped_reason: null })
    .eq('id', id);
  if (error) throw error;
  await logEvent(id, 'restarted');
}

export async function deleteMedication(id: string) {
  const { error } = await client().from('medications').delete().eq('id', id);
  if (error) throw error;
}

/* ---------------------------------------------------------------------------
 * History and editing
 * ------------------------------------------------------------------------- */

export type MedEvent = {
  id: string;
  kind: 'added' | 'changed' | 'stopped' | 'restarted';
  reason: string | null;
  note: string | null;
  summary: string | null;
  at: string;
};

/** Reasons offered when saving an edit. */
export const changeReasons = [
  'Changed instructions',
  'Dose changed',
  'Time changed',
  'New prescription',
  'Corrected a mistake',
  'Other',
] as const;

async function logEvent(medicationId: string, kind: MedEvent['kind'], reason?: string) {
  // History is best-effort for add/stop/restart: the main change already saved.
  await client().from('medication_events').insert({ medication_id: medicationId, kind, reason: reason ?? null });
}

export async function listMedicationEvents(medicationId: string): Promise<MedEvent[]> {
  const { data, error } = await client()
    .from('medication_events')
    .select('id, kind, reason, note, summary, created_at')
    .eq('medication_id', medicationId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data.map((e) => ({ id: e.id, kind: e.kind, reason: e.reason, note: e.note, summary: e.summary, at: e.created_at }));
}

/** Full plain-language schedule, for comparing before and after an edit. */
export function describeSchedule(
  s:
    | Pick<Medication, 'scheduleType' | 'doseUnit' | 'doseQuantity' | 'intervalHours' | 'intervalStart' | 'intervalEnd' | 'whileAwake' | 'maxPerDay'> & {
        lines: { time: string; label: string; days: number[] | null; quantity: number }[];
      },
) {
  const amount = (q: number | null) => formatAmount(q ?? 1, s.doseUnit);
  if (s.scheduleType === 'as_needed') {
    return [
      `${amount(s.doseQuantity)} as needed`,
      s.intervalHours ? `at least ${formatQuantity(s.intervalHours)} hr apart` : null,
      s.maxPerDay ? `up to ${s.maxPerDay} a day` : null,
    ]
      .filter(Boolean)
      .join(', ');
  }
  if (s.scheduleType === 'interval' && s.intervalHours && s.intervalStart) {
    return `${amount(s.doseQuantity)} every ${formatQuantity(s.intervalHours)} hours from ${formatTime(s.intervalStart)}${
      s.whileAwake && s.intervalEnd ? ` until ${formatTime(s.intervalEnd)}` : ''
    }`;
  }
  return [...s.lines]
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((l) => `${amount(l.quantity)} at ${l.label} (${formatTime(l.time)}), ${formatDays(l.days).toLowerCase()}`)
    .join('; ');
}

/** "Strength: 10 mg → 20 mg" lines for everything that differs between the saved med and the edit. */
export function describeChanges(before: Medication, after: NewMedication, times: DoseTime[]): string {
  const changes: string[] = [];
  const diff = (label: string, a: string | null | undefined, b: string | null | undefined) => {
    const x = (a ?? '').trim();
    const y = (b ?? '').trim();
    if (x !== y) changes.push(`${label}: ${x || '(none)'} → ${y || '(none)'}`);
  };
  diff('Name', before.name, after.name);
  diff('Strength', before.strength, after.strength);
  diff('For', before.reason, after.reason);
  if ((before.directions ?? '').trim() !== (after.directions ?? '').trim()) changes.push('Label directions updated');
  if (before.isSupplement !== after.isSupplement) changes.push(after.isSupplement ? 'Marked as a supplement' : 'No longer marked as a supplement');

  const byId = new Map(times.map((t) => [t.id, t]));
  const beforeText = describeSchedule({
    ...before,
    lines: before.lines.map((l) => ({ time: l.doseTime.time, label: l.doseTime.label, days: l.days, quantity: l.quantity })),
  });
  const afterText = describeSchedule({
    scheduleType: after.scheduleType,
    doseUnit: after.doseUnit,
    doseQuantity: after.scheduleType === 'scheduled' ? null : after.quantity,
    intervalHours: after.scheduleType === 'interval' ? after.hours : after.scheduleType === 'as_needed' ? after.minHours : null,
    intervalStart: after.scheduleType === 'interval' ? after.start : null,
    intervalEnd: after.scheduleType === 'interval' ? after.end : null,
    whileAwake: after.scheduleType === 'interval' ? after.whileAwake : false,
    maxPerDay: after.scheduleType === 'as_needed' ? after.maxPerDay : null,
    lines:
      after.scheduleType === 'scheduled'
        ? after.lines.map((l) => {
            const t = byId.get(l.doseTimeId);
            return { time: t?.time ?? '00:00', label: t?.label ?? 'a dose time', days: l.days, quantity: l.quantity };
          })
        : [],
  });
  if (beforeText !== afterText) changes.push(`Schedule: ${beforeText || '(none)'} → ${afterText || '(none)'}`);
  return changes.join('\n');
}

/** Saves an edit, its schedule and a history entry together (all or nothing). */
export async function updateMedication(id: string, input: NewMedication, reason: string, note: string, summary: string) {
  const { error } = await client().rpc('update_medication', {
    p_id: id,
    p_fields: fieldsFor(input),
    p_lines: linesFor(input),
    p_reason: reason,
    p_note: note,
    p_summary: summary,
  });
  if (error) throw error;
}

/** Plain-language message for anything that goes wrong talking to the database. */
export function friendlyDataError(e: unknown) {
  const raw = typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  const msg = raw.toLowerCase();
  if (msg.includes('fetch') || msg.includes('network')) return 'We couldn’t reach MeddieDose. Check your connection and try again.';
  if (msg.includes('dose_times_user_id_label_key')) return 'You already have a dose time with that name. Pick a different name.';
  if (msg.includes('medication_schedules_med_time_days_key'))
    return 'Two lines use the same time on the same days. Combine them, or change the days.';
  if (msg.includes('medication not found')) return 'We couldn’t find this medication. It may have been deleted.';
  if (msg.includes('schema cache') || msg.includes('column') || (msg.includes('relation') && msg.includes('does not exist')))
    return 'The database isn’t up to date yet. (Developer: merge the latest migration.)';
  return 'Something went wrong. Please try again.';
}
