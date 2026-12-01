import { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Chip, ChipRow, Field } from '@/components/Choice';
import { BackButton, Card, Notice, PageHeader } from '@/components/Layout';
import { MedForm } from '@/components/MedForm';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import {
  changeReasons,
  describeChanges,
  friendlyDataError,
  getMedication,
  listDoseTimes,
  updateMedication,
} from '@/lib/meds';
import { useData } from '@/lib/useData';
import { colors } from '@/theme';

export default function EditMed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback(() => getMedication(id), [id]);
  const { data: med, error, loading } = useData(load);
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/meds/[id]', params: { id } }));

  return (
    <Screen>
      <BackButton label="Cancel" fallback="/meds" />
      {loading && med === undefined ? (
        <ActivityIndicator color={colors.primary} accessibilityLabel="Loading" />
      ) : error || !med ? (
        <Notice tone="danger">{error ? friendlyDataError(error) : 'We couldn’t find this medication.'}</Notice>
      ) : (
        <>
          <PageHeader title={`Edit ${med.name}`} subtitle="Change anything below. We’ll keep a record of what changed and why." />
          <MedForm
            initial={med}
            submitLabel="Save changes"
            validateExtra={() => (reason ? null : 'Choose what changed, so your history makes sense later.')}
            extra={
              <Card tone="soft" style={{ gap: 14 }}>
                <Field label="What changed?" hint="This goes in the med’s history, with today’s date.">
                  <ChipRow>
                    {changeReasons.map((r) => (
                      <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(r)} />
                    ))}
                  </ChipRow>
                </Field>
                <View>
                  <TextField
                    label="Note (optional)"
                    value={note}
                    onChangeText={setNote}
                    placeholder="e.g. Dr. Patel lowered the dose at my visit"
                  />
                </View>
              </Card>
            }
            onSubmit={async (input) => {
              const times = await listDoseTimes();
              const summary = describeChanges(med, input, times) || 'No details changed';
              await updateMedication(med.id, input, reason ?? 'Other', note, summary);
              back();
            }}
          />
        </>
      )}
    </Screen>
  );
}
