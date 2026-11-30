import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { Button, PillAction, TextButton } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { BrandBar, Card, IconTile, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { friendlyDataError, listMedications, scheduleSummary, type Medication } from '@/lib/meds';
import { useData } from '@/lib/useData';
import { colors, radius } from '@/theme';

function countLabel(meds: Medication[]) {
  const supplements = meds.filter((m) => m.isSupplement).length;
  const drugs = meds.length - supplements;
  const parts = [];
  if (drugs) parts.push(`${drugs} medication${drugs === 1 ? '' : 's'}`);
  if (supplements) parts.push(`${supplements} supplement${supplements === 1 ? '' : 's'}`);
  return parts.join(' · ');
}

function subtitle(med: Medication) {
  if (med.status === 'stopped' && med.stoppedOn) {
    const [y, m, d] = med.stoppedOn.split('-').map(Number);
    const when = new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return `Stopped ${when}${med.stoppedReason ? ` · ${med.stoppedReason}` : ''}`;
  }
  return scheduleSummary(med);
}

function MedRow({ med }: { med: Medication }) {
  const title = med.strength ? `${med.name} ${med.strength}` : med.name;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle(med)}`}
      accessibilityHint="Opens details"
      onPress={() => router.push({ pathname: '/meds/[id]', params: { id: med.id } })}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
    >
      <IconTile icon="pill" size={48} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" style={{ fontSize: 16 }}>
          {title}
        </Text>
        <Text variant="meta">{subtitle(med)}</Text>
        {med.isSupplement && <Text variant="meta">Supplement</Text>}
      </View>
      <Icon name="chevron" />
    </Pressable>
  );
}

export default function MyMeds() {
  const { data: meds, error, loading, reload } = useData(listMedications);
  const active = meds?.filter((m) => m.status === 'active') ?? [];
  const stopped = meds?.filter((m) => m.status === 'stopped') ?? [];
  const addMed = () => router.push('/meds/new');

  return (
    <Screen inTabs>
      <BrandBar right={<PillAction label="Add a med" icon="plus" onPress={addMed} />} />
      <PageHeader title="MyMeds" subtitle={active.length ? countLabel(active) : 'Your medications and supplements.'} />

      {loading && !meds ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} accessibilityLabel="Loading your medications" />
      ) : error && !meds ? (
        <View style={{ gap: 12 }}>
          <Notice tone="danger">{friendlyDataError(error)}</Notice>
          <Button label="Try again" variant="outline" onPress={reload} />
        </View>
      ) : active.length === 0 && stopped.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: 28, gap: 10 }}>
          <IconTile icon="pill" size={64} round />
          <Text variant="section" style={{ textAlign: 'center' }}>
            No medications yet
          </Text>
          <Text variant="subtitle" style={{ textAlign: 'center' }}>
            Add each medication and supplement you take, and when you take it.
          </Text>
          <View style={{ alignSelf: 'stretch', marginTop: 6 }}>
            <Button label="Add your first medication" icon="plus" onPress={addMed} />
          </View>
        </Card>
      ) : (
        <>
          <TextButton label="My dose times" align="start" onPress={() => router.push('/times')} />
          {active.length > 0 && (
            <View style={{ gap: 12 }}>
              <Text variant="section">My medications</Text>
              {active.map((m) => (
                <MedRow key={m.id} med={m} />
              ))}
            </View>
          )}
          {stopped.length > 0 && (
            <View style={{ gap: 12 }}>
              <Text variant="section">Stopped</Text>
              {stopped.map((m) => (
                <MedRow key={m.id} med={m} />
              ))}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    padding: 14,
  },
});
