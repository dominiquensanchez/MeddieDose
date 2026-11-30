import { ActivityIndicator, Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { BrandBar, Card, IconTile, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useAuth } from '@/lib/auth';
import { formatTime, friendlyDataError, listMedications, type Medication } from '@/lib/meds';
import { useData } from '@/lib/useData';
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

type Slot = { id: string; label: string; time: string; meds: { name: string; detail: string }[] };

/** Groups active, scheduled meds by dose time, earliest first. */
function slotsFor(meds: Medication[]): Slot[] {
  const slots = new Map<string, Slot>();
  for (const m of meds) {
    if (m.status !== 'active' || m.scheduleType !== 'scheduled') continue;
    for (const t of m.times) {
      const slot = slots.get(t.id) ?? { id: t.id, label: t.label, time: t.time, meds: [] };
      slot.meds.push({ name: m.name, detail: [m.strength, m.reason].filter(Boolean).join(' · ') });
      slots.set(t.id, slot);
    }
  }
  return [...slots.values()].sort((a, b) => a.time.localeCompare(b.time));
}

export default function Today() {
  const { firstName } = useAuth();
  const { data: meds, error, loading, reload } = useData(listMedications);
  const now = new Date();
  const date = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const slots = meds ? slotsFor(meds) : [];
  const asNeeded = meds?.filter((m) => m.status === 'active' && m.scheduleType === 'as_needed') ?? [];

  return (
    <Screen inTabs>
      <BrandBar right={<AccountButton initial={(firstName[0] ?? '?').toUpperCase()} />} />
      <PageHeader title={firstName ? `${greeting(now)}, ${firstName}` : greeting(now)} subtitle={date} />

      {loading && !meds ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} accessibilityLabel="Loading today’s doses" />
      ) : error && !meds ? (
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
          <Text variant="section">Today’s doses</Text>
          {slots.map((s) => (
            <Card key={s.id}>
              <Text variant="eyebrow">
                {formatTime(s.time)} · {s.label}
              </Text>
              {s.meds.map((m) => (
                <View key={m.name + m.detail} style={{ gap: 2 }}>
                  <Text variant="bodyStrong">{m.name}</Text>
                  {m.detail ? <Text variant="meta" style={{ fontSize: 13 }}>{m.detail}</Text> : null}
                </View>
              ))}
            </Card>
          ))}
          {asNeeded.length > 0 && (
            <Card>
              <Text variant="eyebrow">As needed</Text>
              {asNeeded.map((m) => (
                <Text key={m.id} variant="bodyStrong">
                  {m.strength ? `${m.name} ${m.strength}` : m.name}
                </Text>
              ))}
            </Card>
          )}
          <Text variant="fineprint">Marking doses as taken, later or skipped is coming next.</Text>
        </>
      )}
    </Screen>
  );
}
