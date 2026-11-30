import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { ChoiceField, MultiChoice, SingleChoice } from '../components/Choice';
import { CheckRow, TextField } from '../components/Form';
import { routes } from '../routes';

export function AddVisit() {
  const [who, setWho] = useState<string | null>('Dr. Patel');
  const [kind, setKind] = useState<string | null>('Video');
  const [remind, setRemind] = useState(['Day before']);
  const [bring, setBring] = useState(true);

  return (
    <Screen>
      <BackLink to={routes.appointments}>Appointments</BackLink>
      <PageHeader title="Add a visit" subtitle="We’ll remind you and have your list ready." />

      <ChoiceField label="With">
        <SingleChoice label="With" options={['Dr. Patel', 'Pharmacist Jordan', '+ New provider']} value={who} onChange={setWho} />
      </ChoiceField>
      <ChoiceField label="Type">
        <SingleChoice label="Visit type" options={['In person', 'Video', 'Phone']} value={kind} onChange={setKind} />
      </ChoiceField>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
        <TextField label="Date" type="date" defaultValue="2027-01-15" />
        <TextField label="Time" type="time" defaultValue="09:00" />
      </div>

      <ChoiceField label="Remind me">
        <MultiChoice label="Reminders" options={['Day before', '2 hours before']} value={remind} onChange={setRemind} />
      </ChoiceField>

      <CheckRow
        title="Bring My List to this visit"
        description="Open items will be ready in Appointment mode."
        checked={bring}
        onChange={setBring}
      />
      <Button to={routes.appointments}>Save visit</Button>
    </Screen>
  );
}
