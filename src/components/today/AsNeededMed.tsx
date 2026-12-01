import { useState } from 'react';
import { View } from 'react-native';

import { asNeededAlerts, asNeededStatus, atTime, formatClock, overrideReasons, type DoseLog, type SafetyAlert } from '@/lib/doses';
import { formatAmount, formatQuantity, type Medication } from '@/lib/meds';
import { colors } from '@/theme';
import { Button, TextButton } from '../Button';
import { Chip, ChipRow, Field } from '../Choice';
import { Notice } from '../Layout';
import { Text } from '../Text';
import { TimeField } from '../TimeField';

type Props = {
  med: Medication;
  logs: DoseLog[];
  onTook: (takenAt: Date, overrideReason: string | null) => Promise<void>;
};

const nowHHMM = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/**
 * An as-needed med on Today: last dose and today's count, and "I took it".
 * If the dose is sooner than the label's gap or over its daily maximum, it warns first,
 * suggests checking with a pharmacist or doctor, and lets the person log it anyway.
 */
export function AsNeededMed({ med, logs, onTook }: Props) {
  const [open, setOpen] = useState(false);
  const [when, setWhen] = useState<'now' | 'earlier'>('now');
  const [time, setTime] = useState(nowHHMM());
  const [alerts, setAlerts] = useState<SafetyAlert[] | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const status = asNeededStatus(med, logs, new Date());
  const title = med.strength ? `${med.name} ${med.strength}` : med.name;
  const rules = [
    formatAmount(med.doseQuantity ?? 1, med.doseUnit),
    med.intervalHours ? `at least ${formatQuantity(med.intervalHours)} hr apart` : null,
    med.maxPerDay ? `up to ${med.maxPerDay} a day` : null,
  ].filter(Boolean);

  const takenAt = () => (when === 'now' ? new Date() : atTime(new Date(), time));

  const reset = () => {
    setOpen(false);
    setAlerts(null);
    setWhy(null);
    setWhen('now');
    setError('');
  };

  async function save(overrideReason: string | null) {
    setBusy(true);
    setError('');
    try {
      await onTook(takenAt(), overrideReason);
      reset();
    } catch {
      setError('We couldn’t save that. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  function check() {
    const at = takenAt();
    if (at.getTime() > Date.now() + 60_000) return setError('That time hasn’t happened yet. Pick a time earlier today.');
    const found = asNeededAlerts(med, logs, at);
    if (found.length) setAlerts(found);
    else save(null);
  }

  return (
    <View style={{ gap: 10 }}>
      <View style={{ gap: 2 }}>
        <Text variant="bodyStrong">{title}</Text>
        <Text variant="meta" style={{ fontSize: 13 }}>
          {rules.join(' · ')}
        </Text>
        <Text variant="meta" style={{ fontSize: 13, color: colors.ink }}>
          {status.last ? `Last taken ${formatClock(status.last)}` : 'Not taken yet today'}
          {med.maxPerDay ? ` · ${status.countToday} of ${med.maxPerDay} today` : status.countToday ? ` · ${status.countToday} today` : ''}
        </Text>
      </View>

      {!open ? (
        <Button label="I took it" icon="check" onPress={() => setOpen(true)} />
      ) : alerts ? (
        <View style={{ gap: 12 }}>
          <Notice tone="warning">
            {alerts.map((a) => a.message).join(' ')} Please check with your pharmacist or doctor before taking more.
          </Notice>
          <Field label="Logging it anyway? Tell us why (optional)" hint="This stays in your history, so you can bring it up at your next visit.">
            <ChipRow>
              {overrideReasons.map((r) => (
                <Chip key={r} label={r} selected={why === r} onPress={() => setWhy(why === r ? null : r)} />
              ))}
            </ChipRow>
          </Field>
          <Button label="Log it anyway" variant="outline" loading={busy} onPress={() => save(why ?? 'Logged despite alert')} />
          <TextButton label="Cancel" onPress={reset} />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          <Field label="When did you take it?">
            <ChipRow>
              <Chip label="Just now" selected={when === 'now'} onPress={() => setWhen('now')} />
              <Chip label="Earlier today" selected={when === 'earlier'} onPress={() => setWhen('earlier')} />
            </ChipRow>
            {when === 'earlier' && <TimeField label="Time you took it" value={time} onChange={setTime} />}
          </Field>
          {error ? <Notice tone="danger">{error}</Notice> : null}
          <Button label={`Log ${formatAmount(med.doseQuantity ?? 1, med.doseUnit)}`} loading={busy} onPress={check} />
          <TextButton label="Cancel" onPress={reset} />
        </View>
      )}
    </View>
  );
}
