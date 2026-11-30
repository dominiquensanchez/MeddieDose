import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { ChoiceField, MultiChoice, SingleChoice } from '../components/Choice';
import { Disclaimer } from '../components/Display';
import { TextField } from '../components/Form';
import { medNames } from '../data';
import { routes } from '../routes';

/** Most plans allow a refill once about 75% of the supply is used. */
export function earliestRefill(lastFilled: string, supplyDays: number) {
  const allowDay = Math.ceil(supplyDays * 0.75);
  const d = new Date(`${lastFilled}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return { date: 'Pick a date', allowDay };
  d.setUTCDate(d.getUTCDate() + allowDay);
  const date = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  return { date, allowDay };
}

export function AddRefill() {
  const [med, setMed] = useState<string | null>('Sertraline');
  const [last, setLast] = useState('2026-11-11');
  const [supply, setSupply] = useState<string | null>('30 days');
  const [remind, setRemind] = useState(['On the day']);

  const days = parseInt(supply ?? '30', 10);
  const { date, allowDay } = earliestRefill(last, days);

  return (
    <Screen tab="meds">
      <BackLink to={routes.meds}>MyMeds</BackLink>
      <PageHeader title="Add a refill" subtitle="We’ll work out your earliest refill date." />

      <ChoiceField label="Medication">
        <SingleChoice label="Medication" options={medNames} value={med} onChange={setMed} />
      </ChoiceField>
      <TextField label="Last filled" type="date" value={last} onChange={(e) => setLast(e.target.value)} />
      <ChoiceField label="Days supply">
        <SingleChoice label="Days supply" options={['30 days', '60 days', '90 days']} value={supply} onChange={setSupply} />
      </ChoiceField>

      <div className="card card--soft" style={{ gap: 6 }} aria-live="polite">
        <span className="eyebrow">Earliest refill</span>
        <span className="serif" style={{ fontSize: 24 }}>
          {date}
        </span>
        <span style={{ fontSize: 13.5, lineHeight: 1.45 }}>
          Most plans allow a refill once about 75% of your supply is used: day {allowDay} of {days}.
        </span>
        <Disclaimer>Plans differ. Your pharmacy can confirm your exact date.</Disclaimer>
      </div>

      <ChoiceField label="Remind me">
        <MultiChoice label="Reminders" options={['On the day', 'Day before']} value={remind} onChange={setRemind} />
      </ChoiceField>
      <Button to={routes.meds}>Save refill</Button>
    </Screen>
  );
}
