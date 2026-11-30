import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Platform, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/Button';
import { Chip, ChipRow, Field } from '@/components/Choice';
import { BackButton, Card, Notice } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import {
  deleteMedication,
  formatTime,
  friendlyDataError,
  getMedication,
  restartMedication,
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

export default function MedDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback(() => getMedication(id), [id]);
  const { data: med, error, loading, reload } = useData(load);
  const [stopping, setStopping] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  async function run(action: () => Promise<void>, after: () => void) {
    setBusy(true);
    setActionError('');
    try {
      await action();
      after();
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
      <BackButton label="MyMeds" fallback="/meds" />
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

      <Card>
        <Text variant="eyebrow">When you take it</Text>
        {med.scheduleType === 'as_needed' ? (
          <Text variant="body">As needed</Text>
        ) : med.times.length === 0 ? (
          <Text variant="body">No dose time set</Text>
        ) : (
          med.times.map((t) => (
            <View key={t.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="bodyStrong">{t.label}</Text>
              <Text variant="body" color={colors.muted}>
                {formatTime(t.time)}
              </Text>
            </View>
          ))
        )}
        {med.isSupplement && <Text variant="meta">Supplement</Text>}
      </Card>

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
