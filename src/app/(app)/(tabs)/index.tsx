import { ActivityIndicator, Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { BrandBar, Card, IconTile, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useAuth } from '@/lib/auth';
import { dosesOn, formatAmount, formatQuantity, formatTime, friendlyDataError, listMedications, type Medication } from '@/lib/meds';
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

export default function Today() {
  const { firstName } = useAuth();
  const { data: meds, error, loading, reload } = useData(listMedications);
  const now = new Date();
  const date = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const { slots, asNeeded } = meds ? dosesOn(meds, now) : { slots: [], asNeeded: [] as Medication[] };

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
          {slots.map((slot) => (
            <Card key={slot.key}>
              <Text variant="eyebrow">
                {slot.label ? `${formatTime(slot.time)} · ${slot.label}` : formatTime(slot.time)}
              </Text>
              {slot.items.map(({ med, amount }) => (
                <View key={med.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                  <View style={{ gap: 2, flexShrink: 1 }}>
                    <Text variant="bodyStrong">{med.strength ? `${med.name} ${med.strength}` : med.name}</Text>
                    {med.reason ? <Text variant="meta" style={{ fontSize: 13 }}>{med.reason}</Text> : null}
                  </View>
                  <Text variant="meta" style={{ fontSize: 13 }}>
                    {amount}
                  </Text>
                </View>
              ))}
            </Card>
          ))}
          {asNeeded.length > 0 && (
            <Card>
              <Text variant="eyebrow">As needed</Text>
              {asNeeded.map((m) => (
                <View key={m.id} style={{ gap: 2 }}>
                  <Text variant="bodyStrong">{m.strength ? `${m.name} ${m.strength}` : m.name}</Text>
                  <Text variant="meta" style={{ fontSize: 13 }}>
                    {[
                      formatAmount(m.doseQuantity ?? 1, m.doseUnit),
                      m.intervalHours ? `at least ${formatQuantity(m.intervalHours)} hr apart` : null,
                      m.maxPerDay ? `up to ${m.maxPerDay} a day` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                </View>
              ))}
            </Card>
          )}
          <Text variant="fineprint">Logging doses (taken, later, skipped, and “I took it” for as-needed meds) is coming next.</Text>
        </>
      )}
    </Screen>
  );
}
