import { router } from 'expo-router';

import { BackButton, PageHeader } from '@/components/Layout';
import { MedForm } from '@/components/MedForm';
import { Screen } from '@/components/Screen';
import { addMedication } from '@/lib/meds';

export default function AddMed() {
  return (
    <Screen>
      <BackButton label="MyMeds" fallback="/meds" />
      <PageHeader title="Add a med" subtitle="Copy it from your label. You can change anything later." />
      <MedForm
        submitLabel="Save med"
        onSubmit={async (input) => {
          await addMedication(input);
          if (router.canGoBack()) router.back();
          else router.replace('/meds');
        }}
      />
    </Screen>
  );
}
