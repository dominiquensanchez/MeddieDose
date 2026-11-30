import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { ChoiceField, MultiChoice, Segmented, SingleChoice } from '../components/Choice';
import { CheckRow, TextField } from '../components/Form';
import { IconTile } from '../components/Display';
import { routes } from '../routes';

const moods = ['Great', 'Good', 'Okay', 'Not great', 'Bad'];
const areas = ['Sleep', 'Energy', 'Mood', 'Dizziness', 'Appetite', 'Stomach', 'Headache', 'Other'];

function winSentence(wins: string[]) {
  if (wins.length === 0) return '';
  const names = wins.map((a) => (a === 'Other' ? 'other things' : a.toLowerCase()));
  if (names.length === 1) return `Your ${names[0]} is better.`;
  return `Your ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} are better.`;
}

export function CheckIn() {
  const [mood, setMood] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [direction, setDirection] = useState<Record<string, string>>({});
  const [when, setWhen] = useState<Record<string, string>>({});
  const [share, setShare] = useState(false);

  const worse = picked.some((a) => direction[a] === 'Worse');
  const wins = picked.filter((a) => direction[a] === 'Better');

  const save = share
    ? worse
      ? { to: routes.logConcern, label: 'Save and add details' }
      : { to: routes.myList, label: 'Save and add to My List' }
    : { to: routes.today, label: 'Save check-in' };

  return (
    <Screen>
      <BackLink to={routes.today}>Today</BackLink>
      <PageHeader title="Daily check-in" subtitle="Tap what fits. Skip anything." />

      <ChoiceField label="Overall, how do you feel?">
        <SingleChoice label="Overall mood" options={moods} value={mood} onChange={setMood} />
      </ChoiceField>

      <ChoiceField label="Anything you’d like to note?" hint="Optional. Tap any to add details.">
        <MultiChoice label="Areas to note" options={areas} value={picked} onChange={setPicked} />
      </ChoiceField>

      {picked.map((area) => (
        <div key={area} className="card card--gap-10" style={{ padding: 14 }}>
          <span className="strong">{area}</span>
          <Segmented
            label="Change"
            options={['Better', 'Same', 'Worse']}
            value={direction[area]}
            onChange={(v) => setDirection({ ...direction, [area]: v })}
          />
          <span className="meta" style={{ fontWeight: 600 }}>
            When did you notice?
          </span>
          <Segmented
            label="When"
            options={['Today', 'This week', 'Since sertraline']}
            value={when[area]}
            onChange={(v) => setWhen({ ...when, [area]: v })}
          />
        </div>
      ))}

      {wins.length > 0 && (
        <div className="card card--success card--row" style={{ gap: 12 }}>
          <IconTile icon="check" round className="icon-tile--sm icon-tile--success icon-tile--white" />
          <span className="stack">
            <span className="strong" style={{ color: 'var(--color-success)' }}>
              Glad to hear it.
            </span>
            <span style={{ fontSize: 13.5 }}>{winSentence(wins)}</span>
          </span>
        </div>
      )}

      <TextField label="Note (optional)" placeholder="In your own words" />
      <CheckRow
        tone="soft"
        title="Add to My List for Dr. Patel"
        description="What’s working matters too."
        checked={share}
        onChange={setShare}
      />
      <Button to={save.to}>{save.label}</Button>
    </Screen>
  );
}
