import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { ChoiceField, SingleChoice } from '../components/Choice';
import { Disclaimer } from '../components/Display';
import { TextField } from '../components/Form';
import { medNames } from '../data';
import { routes } from '../routes';

const common = [
  'How long until it starts working?',
  'Can I take it at a different time of day?',
  'Which side effects should I call about?',
  'Is it safe with my other meds?',
];

export function AskQuestion() {
  const [med, setMed] = useState<string | null>('Sertraline');
  const [question, setQuestion] = useState<string>(common[0]);
  const [who, setWho] = useState<string | null>('Dr. Patel');

  return (
    <Screen>
      <BackLink to={routes.medDetail}>Sertraline</BackLink>
      <PageHeader title="Ask a question" subtitle="Pick one or write your own. We’ll save it for your visit." />

      <ChoiceField label="About">
        <SingleChoice label="Medication" options={medNames} value={med} onChange={setMed} />
      </ChoiceField>

      <ChoiceField label="Common questions">
        <div className="chip-group chip-group--column" role="group" aria-label="Common questions">
          {common.map((q) => (
            <button key={q} type="button" className="option" aria-pressed={question === q} onClick={() => setQuestion(q)}>
              {q}
            </button>
          ))}
        </div>
      </ChoiceField>

      <TextField label="Or write your own" placeholder="Type a question…" />

      <ChoiceField label="Ask">
        <SingleChoice label="Who to ask" options={['Dr. Patel', 'Pharmacist Jordan']} value={who} onChange={setWho} />
      </ChoiceField>

      <div className="stack stack--10">
        <Button to={routes.myList}>Save for my visit</Button>
        <Button to={routes.meddie} variant="outline" icon="sparkle">
          Ask MeddieAI now
        </Button>
      </div>
      <Disclaimer>MeddieAI gives plain-language info from verified sources. Not medical advice.</Disclaimer>
    </Screen>
  );
}
