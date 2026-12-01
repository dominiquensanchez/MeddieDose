import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Button, PillAction } from '@/components/Button';
import { Chip, ChipRow, Field } from '@/components/Choice';
import { Icon } from '@/components/Icon';
import { BackButton, Card, Notice } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import {
  deleteMedication,
  formatAmount,
  formatDays,
  formatQuantity,
  formatTime,
  intervalTimes,
  type Medication,
  friendlyDataError,
  getMedication,
  listMedicationEvents,
  restartMedication,
  type MedEvent,
  stopMedication,
} from '@/lib/meds';
import { useData } from '@/lib/useData';
import { colors, fonts } from '@/theme';

const stopReasons = ['My doctor stopped it', 'I stopped it', 'Finished the course', 'Other'];

function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Asks before something that can't be undone. Web has no native dialog, so it uses confirm(). */
function confirmDelete(name: string, onYes: () => void) {
  const message = `This removes ${name} and its dose times from MeddieDose. If you just stopped taking it, choose “Stop taking” instead to keep its history.`;
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onYes();
    return;
  }
  Alert.alert(`Delete ${name}?`, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onYes },
  ]);
}


function Row({ left, right, sub }: { left: string; right: string; sub?: string }) {
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <Text variant="bodyStrong" style={{ flexShrink: 1 }}>
          {left}
        </Text>
        <Text variant="body" color={colors.muted}>
          {right}
        </Text>
      </View>
      {sub ? <Text variant="meta">{sub}</Text> : null}
    </View>
  );
}

/** Spells out the schedule in full: every line, the interval times, or the as-needed rules. */
function ScheduleDetails({ med }: { med: Medication }) {
  const amount = (q: number | null) => formatAmount(q ?? 1, med.doseUnit);
  if (med.scheduleType === 'as_needed') {
    const rules = [
      med.intervalHours ? `At least ${formatQuantity(med.intervalHours)} hours apart` : null,
      med.maxPerDay ? `No more than ${med.maxPerDay} a day` : null,
    ].filter(Boolean);
    return <Row left="As needed" right={amount(med.doseQuantity)} sub={rules.join(' · ') || undefined} />;
  }
  if (med.scheduleType === 'interval' && med.intervalHours && med.intervalStart) {
    const times = intervalTimes(med.intervalHours, med.intervalStart, med.whileAwake, med.intervalEnd);
    return (
      <Row
        left={`Every ${formatQuantity(med.intervalHours)} hours${med.whileAwake ? ', while awake' : ''}`}
        right={amount(med.doseQuantity)}
        sub={times.map(formatTime).join(', ')}
      />
    );
  }
  if (med.lines.length === 0) return <Text variant="body">No dose time set</Text>;
  return (
    <>
      {med.lines.map((l, i) => (
        <Row
          key={`${l.doseTime.id}-${i}`}
          left={`${l.doseTime.label} · ${formatTime(l.doseTime.time)}`}
          right={amount(l.quantity)}
          sub={formatDays(l.days)}
        />
      ))}
    </>
  );
}

const kindLabel: Record<MedEvent['kind'], string> = {
  added: 'Added',
  changed: 'Changed',
  stopped: 'Stopped',
  restarted: 'Started again',
};

/** The med's history, newest first: when it was added, changed (and why), stopped or restarted. */
const shortDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

/** One history entry: what happened, when, and (for changes) what changed and why. */
function HistoryEntry({ e }: { e: MedEvent }) {
  return (
    <View style={{ gap: 4, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Text variant="bodyStrong" style={{ flexShrink: 1 }}>
          {kindLabel[e.kind]}
          {e.reason ? ` · ${e.reason}` : ''}
        </Text>
        <Text variant="meta">{shortDate(e.at)}</Text>
      </View>
      {e.summary
        ? e.summary.split('\n').map((line, i) => (
            <Text key={i} variant="meta" style={{ fontSize: 13, lineHeight: 18 }}>
              {line}
            </Text>
          ))
        : null}
      {e.note ? (
        <Text variant="meta" style={{ fontSize: 13, lineHeight: 18, fontStyle: 'italic' }}>
          “{e.note}”
        </Text>
      ) : null}
    </View>
  );
}

/**
 * The med's history, newest first. Closed by default: the header shows how many entries
 * there are and the latest one; tap it to see everything.
 */
function History({ medId, version }: { medId: string; version: number }) {
  const load = useCallback(() => listMedicationEvents(medId), [medId]);
  const { data: events, reload } = useData(load);
  const [open, setOpen] = useState(false);
  // `version` goes up after a stop or restart on this screen; reload so the new entry shows.
  useEffect(() => {
    if (version > 0) reload();
  }, [version, reload]);
  if (!events || events.length === 0) return null;

  const latest = events[0];
  const count = `${events.length} ${events.length === 1 ? 'entry' : 'entries'}`;
  return (
    <Card style={{ gap: 0, paddingVertical: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        accessibilityLabel={`History, ${count}`}
        accessibilityHint={open ? 'Hides the history' : 'Shows every change'}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => ({ minHeight: 56, justifyContent: 'center', gap: 2, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text variant="eyebrow">History · {count}</Text>
          <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}>
            <Icon name="chevron" size={18} color={colors.muted} />
          </View>
        </View>
        {!open && (
          <Text variant="meta" numberOfLines={1}>
            Latest: {kindLabel[latest.kind]}
            {latest.reason ? ` · ${latest.reason}` : ''} · {shortDate(latest.at)}
          </Text>
        )}
      </Pressable>
      {open && (
        <View style={{ paddingBottom: 6 }}>
          {events.map((e) => (
            <HistoryEntry key={e.id} e={e} />
          ))}
        </View>
      )}
    </Card>
  );
}

export default function MedDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback(() => getMedication(id), [id]);
  const { data: med, error, loading, reload } = useData(load);
  const [stopping, setStopping] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [version, setVersion] = useState(0);

  async function run(action: () => Promise<void>, after: () => void) {
    setBusy(true);
    setActionError('');
    try {
      await action();
      after();
      setVersion((v) => v + 1);
    } catch (e) {
      setActionError(friendlyDataError(e));
    } finally {
      setBusy(false);
    }
  }

  if (loading && med === undefined) {
    return (
      <Screen>
        <BackButton label="MyMeds" fallback="/meds" />
        <ActivityIndicator color={colors.primary} accessibilityLabel="Loading" />
      </Screen>
    );
  }

  if (error || !med) {
    return (
      <Screen>
        <BackButton label="MyMeds" fallback="/meds" />
        <Notice tone="danger">{error ? friendlyDataError(error) : 'We couldn’t find this medication.'}</Notice>
      </Screen>
    );
  }

  const title = med.strength ? `${med.name} ${med.strength}` : med.name;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BackButton label="MyMeds" fallback="/meds" />
        <PillAction
          tone="light"
          icon="pencil"
          label="Edit"
          accessibilityLabel={`Edit ${med.name}`}
          onPress={() => router.push({ pathname: '/meds/[id]/edit', params: { id: med.id } })}
        />
      </View>
      <View style={{ gap: 4 }}>
        <Text variant="title">{med.name}</Text>
        {(med.strength || med.reason) && (
          <Text style={{ fontSize: 14, color: colors.primary, fontFamily: fonts.semibold }}>
            {[med.strength, med.reason && `For ${med.reason}`].filter(Boolean).join(' · ')}
          </Text>
        )}
      </View>

      {med.status === 'stopped' && med.stoppedOn && (
        <Notice tone="warning">
          Stopped {formatDate(med.stoppedOn)}
          {med.stoppedReason ? ` · ${med.stoppedReason}` : ''}
        </Notice>
      )}

      {med.directions ? (
        <Card tone="soft" style={{ gap: 6 }}>
          <Text variant="eyebrow">On your label</Text>
          <Text variant="body">{med.directions}</Text>
        </Card>
      ) : null}

      <Card>
        <Text variant="eyebrow">When you take it</Text>
        <ScheduleDetails med={med} />
        {med.isSupplement && <Text variant="meta">Supplement</Text>}
      </Card>

      <History medId={med.id} version={version} />

      {actionError ? <Notice tone="danger">{actionError}</Notice> : null}

      {med.status === 'active' ? (
        stopping ? (
          <Card style={{ gap: 14 }}>
            <Field label={`Why did you stop ${med.name}?`} hint="It stays in your history, so you can bring it up at a visit.">
              <ChipRow>
                {stopReasons.map((r) => (
                  <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(r)} />
                ))}
              </ChipRow>
            </Field>
            <Button
              label="Stop taking"
              loading={busy}
              disabled={!reason}
              onPress={() => reason && run(() => stopMedication(med.id, reason), () => { setStopping(false); reload(); })}
            />
            <Button label="Cancel" variant="plain" onPress={() => setStopping(false)} />
          </Card>
        ) : (
          <Button label="I stopped taking this" variant="outline" onPress={() => setStopping(true)} />
        )
      ) : (
        <Button
          label="I’m taking it again"
          variant="outline"
          loading={busy}
          onPress={() => run(() => restartMedication(med.id), reload)}
        />
      )}

      <Button
        label="Delete medication"
        variant="plain"
        onPress={() => confirmDelete(title, () => run(() => deleteMedication(med.id), () => router.back()))}
      />
    </Screen>
  );
}
