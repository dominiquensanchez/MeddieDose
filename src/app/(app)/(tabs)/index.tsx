import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { BrandBar, Card, IconTile, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useAuth } from '@/lib/auth';
import { AsNeededMed } from '@/components/today/AsNeededMed';
import { PlannedDose } from '@/components/today/PlannedDose';
import {
  atTime,
  listLogsSince,
  logAsNeeded,
  logPlanned,
  sameMoment,
  setSkipReason,
  startOfDay,
  undoLog,
  type DoseLog,
} from '@/lib/doses';
import { dosesOn, formatTime, friendlyDataError, listMedications, type Medication, type TodaySlot } from '@/lib/meds';
import { useData } from '@/lib/useData';
import { useNow } from '@/lib/useNow';
import { colors, fonts } from '@/theme';

function greeting(now: Date) {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function AccountButton({ initial }: { initial: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Your account"
      onPress={() => router.push('/account')}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 999,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text style={{ fontFamily: fonts.bold, color: colors.primary }}>{initial}</Text>
    </Pressable>
  );
}

/** Today's meds and every log since the start of yesterday (enough for the as-needed gap check). */
async function loadToday() {
  const yesterday = startOfDay(new Date());
  yesterday.setDate(yesterday.getDate() - 1);
  const [meds, logs] = await Promise.all([listMedications(), listLogsSince(yesterday)]);
  return { meds, logs };
}

function SlotBadge({ label, tone }: { label: string; tone: 'now' | 'due' | 'done' }) {
  const bg = tone === 'now' ? colors.primary : tone === 'due' ? colors.warningSoft : colors.successSoft;
  const fg = tone === 'now' ? colors.onPrimary : tone === 'due' ? colors.warningInk : colors.success;
  return (
    <View style={{ backgroundColor: bg, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ fontFamily: fonts.bold, fontSize: 11, letterSpacing: 0.6, color: fg }}>{label}</Text>
    </View>
  );
}

function Slot({
  slot,
  day,
  now,
  logs,
  act,
}: {
  slot: TodaySlot;
  day: Date;
  now: Date;
  logs: DoseLog[];
  act: (fn: () => Promise<void>) => Promise<void>;
}) {
  const plannedAt = atTime(day, slot.time);
  const logFor = (medId: string) => logs.find((l) => l.medicationId === medId && sameMoment(l.scheduledFor, plannedAt));
  const answered = slot.items.filter((i) => {
    const l = logFor(i.med.id);
    return l && l.status !== 'later';
  }).length;
  const done = answered === slot.items.length;
  const minutesAway = (plannedAt.getTime() - now.getTime()) / 60_000;
  const tone = done ? 'done' : Math.abs(minutesAway) <= 30 ? 'now' : minutesAway < 0 ? 'due' : null;

  return (
    <Card style={done ? undefined : tone === 'now' ? { borderWidth: 2, borderColor: colors.primary } : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text variant="eyebrow">{slot.label ? `${formatTime(slot.time)} · ${slot.label}` : formatTime(slot.time)}</Text>
        {tone === 'now' && <SlotBadge label="NOW" tone="now" />}
        {tone === 'due' && <SlotBadge label="DUE" tone="due" />}
        {tone === 'done' && <SlotBadge label="DONE" tone="done" />}
      </View>
      {slot.items.map((item, i) => (
        <View key={item.med.id} style={i > 0 ? { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 } : undefined}>
          <PlannedDose
            item={item}
            log={logFor(item.med.id)}
            onLog={(status) => act(() => logPlanned(item.med.id, plannedAt, status, { quantity: item.quantity }))}
            onUndo={() => act(async () => {
              const l = logFor(item.med.id);
              if (l) await undoLog(l.id);
            })}
            onSkipReason={(reason) => act(async () => {
              const l = logFor(item.med.id);
              if (l) await setSkipReason(l.id, reason);
            })}
          />
        </View>
      ))}
    </Card>
  );
}

export default function Today() {
  const { firstName } = useAuth();
  const { data, error, loading, reload } = useData(loadToday);
  const [actionError, setActionError] = useState('');
  const now = useNow();
  const day = startOfDay(now);
  const date = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const meds = data?.meds;
  const logs = data?.logs ?? [];
  const { slots, asNeeded } = meds ? dosesOn(meds, now) : { slots: [] as TodaySlot[], asNeeded: [] as Medication[] };

  const planned = slots.flatMap((s) => s.items.map((i) => ({ medId: i.med.id, at: atTime(day, s.time) })));
  const logged = planned.filter((p) => logs.some((l) => l.medicationId === p.medId && sameMoment(l.scheduledFor, p.at) && l.status !== 'later')).length;

  async function act(fn: () => Promise<void>) {
    setActionError('');
    try {
      await fn();
      reload();
    } catch (e) {
      setActionError(friendlyDataError(e));
    }
  }

  const subtitle = planned.length ? `${date} · ${logged} of ${planned.length} doses logged` : date;

  return (
    <Screen inTabs>
      <BrandBar right={<AccountButton initial={(firstName[0] ?? '?').toUpperCase()} />} />
      <PageHeader title={firstName ? `${greeting(now)}, ${firstName}` : greeting(now)} subtitle={subtitle} />

      {loading && !data ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} accessibilityLabel="Loading today’s doses" />
      ) : error && !data ? (
        <View style={{ gap: 12 }}>
          <Notice tone="danger">{friendlyDataError(error)}</Notice>
          <Button label="Try again" variant="outline" onPress={reload} />
        </View>
      ) : slots.length === 0 && asNeeded.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: 28, gap: 10 }}>
          <IconTile icon="pill" size={64} round />
          <Text variant="section" style={{ textAlign: 'center' }}>
            No doses yet
          </Text>
          <Text variant="subtitle" style={{ textAlign: 'center' }}>
            Add your medications and choose your dose times. They’ll show up here each day.
          </Text>
          <View style={{ alignSelf: 'stretch', marginTop: 6 }}>
            <Button label="Add your first medication" icon="plus" onPress={() => router.push('/meds/new')} />
          </View>
        </Card>
      ) : (
        <>
          {actionError ? <Notice tone="danger">{actionError}</Notice> : null}
          {slots.length > 0 && <Text variant="section">Today’s doses</Text>}
          {slots.map((slot) => (
            <Slot key={slot.key} slot={slot} day={day} now={now} logs={logs} act={act} />
          ))}
          {asNeeded.length > 0 && (
            <>
              <Text variant="section">As needed</Text>
              {asNeeded.map((m) => (
                <Card key={m.id}>
                  <AsNeededMed
                    med={m}
                    logs={logs}
                    onTook={async (takenAt, overrideReason) => {
                      await logAsNeeded(m.id, takenAt, m.doseQuantity ?? 1, overrideReason);
                      reload();
                    }}
                  />
                </Card>
              ))}
            </>
          )}
          <Text variant="fineprint">
            MeddieDose repeats what your label says. It doesn’t give medical advice. Ask your pharmacist or doctor if you’re
            unsure about a dose.
          </Text>
        </>
      )}
    </Screen>
  );
}
