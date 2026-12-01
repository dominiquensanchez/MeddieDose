import { supabase } from './supabase';
import { formatQuantity, type Medication } from './meds';

export type DoseStatus = 'taken' | 'later' | 'skipped';

export type DoseLog = {
  id: string;
  medicationId: string;
  /** Planned time (ISO), or null for an as-needed dose. */
  scheduledFor: string | null;
  status: DoseStatus;
  takenAt: string | null;
  quantity: number | null;
  laterUntil: string | null;
  skipReason: string | null;
  overrideReason: string | null;
};

export const skipReasons = ['Forgot', 'Side effects', 'Ran out', 'Felt better', 'Other'] as const;
export const overrideReasons = ['My doctor said it’s OK', 'Symptoms got worse', 'Just logging it late', 'Other'] as const;

/** How long "Later" waits before the dose shows as due again. */
export const LATER_MINUTES = 30;

function client() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

/** A local date plus "HH:MM" as a Date in the phone's time zone. */
export function atTime(day: Date, hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d;
}

export function startOfDay(day: Date) {
  const d = new Date(day);
  d.setHours(0, 0, 0, 0);
  return d;
}

export const sameMoment = (a: string | null, b: Date) => a !== null && new Date(a).getTime() === b.getTime();

export function formatClock(iso: string | Date) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

type LogRow = {
  id: string;
  medication_id: string;
  scheduled_for: string | null;
  status: DoseStatus;
  taken_at: string | null;
  quantity: number | null;
  later_until: string | null;
  skip_reason: string | null;
  override_reason: string | null;
};

// Missing values are treated as empty (null), whichever way the server sends them.
const toLog = (r: LogRow): DoseLog => ({
  id: r.id,
  medicationId: r.medication_id,
  scheduledFor: r.scheduled_for ?? null,
  status: r.status,
  takenAt: r.taken_at ?? null,
  quantity: r.quantity == null ? null : Number(r.quantity),
  laterUntil: r.later_until ?? null,
  skipReason: r.skip_reason ?? null,
  overrideReason: r.override_reason ?? null,
});

/** Logs planned for, or taken after, `since`. Today's screen asks from the start of yesterday, for the as-needed gap check. */
export async function listLogsSince(since: Date): Promise<DoseLog[]> {
  const iso = since.toISOString();
  const { data, error } = await client()
    .from('dose_logs')
    .select('id, medication_id, scheduled_for, status, taken_at, quantity, later_until, skip_reason, override_reason')
    .or(`scheduled_for.gte.${iso},taken_at.gte.${iso}`);
  if (error) throw error;
  return (data as LogRow[]).map(toLog);
}

/** Taken, Later or Skip for a planned dose. Logging again replaces the earlier answer. */
export async function logPlanned(
  medicationId: string,
  plannedAt: Date,
  status: DoseStatus,
  extra: { quantity?: number; skipReason?: string | null } = {},
) {
  const now = new Date();
  const row = {
    medication_id: medicationId,
    scheduled_for: plannedAt.toISOString(),
    status,
    taken_at: status === 'taken' ? now.toISOString() : null,
    quantity: status === 'taken' ? (extra.quantity ?? null) : null,
    later_until: status === 'later' ? new Date(now.getTime() + LATER_MINUTES * 60_000).toISOString() : null,
    skip_reason: status === 'skipped' ? (extra.skipReason ?? null) : null,
  };
  const { error } = await client().from('dose_logs').upsert(row, { onConflict: 'medication_id,scheduled_for' });
  if (error) throw error;
}

export async function setSkipReason(logId: string, reason: string) {
  const { error } = await client().from('dose_logs').update({ skip_reason: reason }).eq('id', logId);
  if (error) throw error;
}

/** "I took it" for an as-needed med. */
export async function logAsNeeded(medicationId: string, takenAt: Date, quantity: number, overrideReason: string | null) {
  const { error } = await client().from('dose_logs').insert({
    medication_id: medicationId,
    status: 'taken',
    taken_at: takenAt.toISOString(),
    quantity,
    override_reason: overrideReason,
  });
  if (error) throw error;
}

export async function undoLog(logId: string) {
  const { error } = await client().from('dose_logs').delete().eq('id', logId);
  if (error) throw error;
}

/* ---------------------------------------------------------------------------
 * As-needed safety checks
 * These only repeat what the label says. They never block: the person can log anyway.
 * ------------------------------------------------------------------------- */

export type AsNeededStatus = { last: Date | null; countToday: number };

export function asNeededStatus(med: Medication, logs: DoseLog[], day: Date): AsNeededStatus {
  const mine = logs.filter((l) => l.medicationId === med.id && l.scheduledFor === null && l.takenAt);
  const start = startOfDay(day).getTime();
  const end = start + 86_400_000;
  const times = mine.map((l) => new Date(l.takenAt!).getTime());
  const before = times.filter((t) => t <= Date.now());
  return {
    last: before.length ? new Date(Math.max(...before)) : null,
    countToday: times.filter((t) => t >= start && t < end).length,
  };
}

export type SafetyAlert = { kind: 'too_soon' | 'daily_max'; message: string };

/** Alerts for logging an as-needed dose at `takenAt`, based on the label's gap and daily maximum. */
export function asNeededAlerts(med: Medication, logs: DoseLog[], takenAt: Date): SafetyAlert[] {
  const alerts: SafetyAlert[] = [];
  const mine = logs
    .filter((l) => l.medicationId === med.id && l.scheduledFor === null && l.takenAt)
    .map((l) => new Date(l.takenAt!));

  if (med.intervalHours) {
    const gapMs = med.intervalHours * 3_600_000;
    const close = mine
      .filter((t) => Math.abs(takenAt.getTime() - t.getTime()) < gapMs)
      .sort((a, b) => b.getTime() - a.getTime());
    if (close.length) {
      const nearest = close[0];
      const hours = formatQuantity(med.intervalHours);
      alerts.push({
        kind: 'too_soon',
        message: `Your label says to wait ${hours} hours between doses. You logged a dose at ${formatClock(nearest)}.`,
      });
    }
  }

  if (med.maxPerDay) {
    const start = startOfDay(takenAt).getTime();
    const count = mine.filter((t) => t.getTime() >= start && t.getTime() < start + 86_400_000).length;
    if (count >= med.maxPerDay) {
      alerts.push({
        kind: 'daily_max',
        message: `You’ve logged ${count} of ${med.maxPerDay} today, the most your label allows.`,
      });
    }
  }
  return alerts;
}
