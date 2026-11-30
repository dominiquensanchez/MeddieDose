import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { Disclaimer } from '../components/Display';
import { Icon } from '../components/Icon';
import { routes } from '../routes';

type Mode = 'current' | 'suggest' | 'edit' | 'saved';
type Times = Record<string, number>; // minutes after midnight

const doses: { id: string; med: string; at: number }[] = [
  { id: 'lis', med: 'Lisinopril 10 mg', at: 420 },
  { id: 'ser', med: 'Sertraline 50 mg', at: 420 },
  { id: 'met1', med: 'Metformin 500 mg', at: 510 },
  { id: 'vitd', med: 'Vitamin D 1,000 IU', at: 720 },
  { id: 'met2', med: 'Metformin 500 mg', at: 1080 },
  { id: 'ator', med: 'Atorvastatin 20 mg', at: 1320 },
];

/** What MeddieAI proposes, and why. */
const suggestion: Times = { ser: 1320, vitd: 510 };
const reasons: Record<string, string> = {
  ser: 'Dr. Patel suggested bedtime at your Dec 4 visit.',
  vitd: 'Moves it to breakfast, so you have one fewer reminder a day.',
};

const initial: Times = Object.fromEntries(doses.map((d) => [d.id, d.at]));

export function formatTime(minutes: number) {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm < 10 ? '0' : ''}${mm} ${h >= 12 ? 'PM' : 'AM'}`;
}

function ApprovalNote() {
  return <div className="callout callout--strong">Nothing is saved until you approve.</div>;
}

export function Routine() {
  const [mode, setMode] = useState<Mode>('current');
  const [saved, setSaved] = useState<Times>(initial);
  const [draft, setDraft] = useState<Times>(initial);

  const reviewing = mode === 'suggest' || mode === 'edit';
  const shift = (id: string, by: number) => setDraft({ ...draft, [id]: draft[id] + by });
  const cancel = () => {
    setMode('current');
    setDraft(saved);
  };

  return (
    <Screen tab="today">
      <BackLink to={routes.today}>Today</BackLink>

      {mode === 'current' && <PageHeader title="My routine" subtitle="Your dose times, your way." />}
      {mode === 'suggest' && (
        <>
          <PageHeader title="MeddieAI’s suggestion" subtitle="Review each change. Adjust anything." />
          <ApprovalNote />
        </>
      )}
      {mode === 'edit' && (
        <>
          <PageHeader title="Build my own" subtitle="Move any dose earlier or later." />
          <ApprovalNote />
        </>
      )}
      {mode === 'saved' && (
        <div className="centered">
          <span className="icon-tile icon-tile--round icon-tile--lg icon-tile--success">
            <Icon name="check" size={32} strokeWidth={2.4} />
          </span>
          <h1 className="page-title page-title--sm">Routine saved</h1>
          <p className="page-subtitle">You approved these times. They’re on Today now.</p>
        </div>
      )}

      <div className="stack stack--10">
        {doses.map((d) => {
          const from = saved[d.id];
          const now = draft[d.id];
          const changed = now !== from;
          return (
            <div key={d.id} className={`card card--compact card--gap-10${changed ? ' card--outlined' : ''}`}>
              <div className="row row--between">
                <span className="stack">
                  <span className="strong">{d.med}</span>
                  <span className="meta">
                    {changed ? `Was ${formatTime(from)}` : mode === 'saved' ? 'Saved' : 'Current time'}
                  </span>
                </span>
                <span className="serif" style={{ fontSize: 20, color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
                  {formatTime(now)}
                </span>
              </div>
              {mode === 'suggest' && changed && reasons[d.id] && (
                <span className="row row--top" style={{ gap: 6, fontSize: 13, lineHeight: 1.4 }}>
                  <span style={{ color: 'var(--color-primary)', display: 'flex', flex: 'none' }}>
                    <Icon name="sparkle" size={16} />
                  </span>
                  {reasons[d.id]}
                </span>
              )}
              {reviewing && (
                <div className="row">
                  <button type="button" className="step-btn" aria-label="30 minutes earlier" onClick={() => shift(d.id, -30)}>
                    − 30 min
                  </button>
                  <button type="button" className="step-btn" aria-label="30 minutes later" onClick={() => shift(d.id, 30)}>
                    + 30 min
                  </button>
                  {changed && (
                    <button
                      type="button"
                      className="step-btn step-btn--muted"
                      onClick={() => setDraft({ ...draft, [d.id]: from })}
                    >
                      Keep my time
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {mode === 'current' && (
        <>
          <div className="stack stack--10">
            <Button
              icon="sparkle"
              onClick={() => {
                setMode('suggest');
                setDraft({ ...saved, ...suggestion });
              }}
            >
              Let MeddieAI suggest
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setMode('edit');
                setDraft(saved);
              }}
            >
              Build my own
            </Button>
          </div>
          <Disclaimer>Suggestions use your visit notes and daily routine. Confirm timing with your pharmacist.</Disclaimer>
        </>
      )}

      {reviewing && (
        <>
          <div className="stack stack--10">
            <Button
              onClick={() => {
                setSaved(draft);
                setMode('saved');
              }}
            >
              Approve
            </Button>
            <Button to={routes.askQuestion} variant="outline">
              Ask my pharmacist first
            </Button>
            <Button variant="plain" onClick={cancel}>
              Cancel
            </Button>
          </div>
          <Disclaimer>Not medical advice. Your care team has the final say on timing.</Disclaimer>
        </>
      )}

      {mode === 'saved' && (
        <>
          <Button to={routes.today}>Back to Today</Button>
          <button type="button" className="text-link text-link--center" onClick={cancel}>
            Make another change
          </button>
        </>
      )}
    </Screen>
  );
}
