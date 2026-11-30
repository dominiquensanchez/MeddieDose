import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { MultiChoice, SingleChoice } from '../components/Choice';
import { CheckRow, TextArea } from '../components/Form';
import { Icon } from '../components/Icon';
import { nextVisit } from '../data';
import { routes } from '../routes';

export function LogConcern() {
  const [tags, setTags] = useState(['Side effect', 'Doubt']);
  const [med, setMed] = useState<string | null>('Sertraline 50 mg');
  const [addToVisit, setAddToVisit] = useState(true);

  return (
    <Screen>
      <BackLink to={routes.today}>Today</BackLink>
      <PageHeader title="Log a concern" subtitle="Capture it now, so you don’t have to remember it later." />

      <TextArea
        label="What’s on your mind?"
        labelSize="sm"
        rows={5}
        defaultValue="I feel dizzy in the mornings since starting sertraline. I’m not sure it’s working, and I almost took an extra dose at lunch."
      />

      <div className="field">
        <span className="field__label field__label--sm">What kind of concern?</span>
        <MultiChoice
          label="Concern type"
          size="sm"
          options={['Side effect', 'Doubt', 'Timing', 'Cost']}
          value={tags}
          onChange={setTags}
        />
        <span className="meta meta--xs">Tags help you and your care team spot patterns.</span>
      </div>

      <div className="field">
        <span className="field__label field__label--sm">Which medication?</span>
        <SingleChoice
          label="Medication"
          size="sm"
          options={['Sertraline 50 mg', 'Lisinopril', 'Metformin', 'Not sure']}
          value={med}
          onChange={setMed}
        />
      </div>

      <CheckRow
        titleSize="sm"
        title="Add to my next visit"
        description={`${nextVisit.provider} · ${nextVisit.date} · ${nextVisit.time}`}
        checked={addToVisit}
        onChange={setAddToVisit}
      />

      <div className="row row--top" style={{ gap: 10, color: 'var(--color-muted)' }}>
        <Icon name="lock" size={18} />
        <p className="meta" style={{ margin: 0, lineHeight: 1.45 }}>
          Private to you. Only an anonymous count is shared, never your words or name.
        </p>
      </div>

      <Button to={routes.concernSaved}>Save concern</Button>
    </Screen>
  );
}
