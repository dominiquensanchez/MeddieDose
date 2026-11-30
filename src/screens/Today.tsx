import { useState, type CSSProperties, type ReactNode } from 'react';
import { Screen } from '../components/Screen';
import { BrandBar, PageHeader, SectionHeader } from '../components/Header';
import { PillAction, TextLink } from '../components/Button';
import { Badge, NavCard, StatusTag } from '../components/Display';
import { SingleChoice } from '../components/Choice';
import { Icon } from '../components/Icon';
import { routes } from '../routes';

type DayState = 'full' | 'half' | 'today' | 'future';
const week: [string, DayState][] = [
  ['M', 'full'],
  ['T', 'full'],
  ['W', 'half'],
  ['T', 'today'],
  ['F', 'future'],
  ['S', 'future'],
  ['S', 'future'],
];

const dayDot: Record<DayState, CSSProperties> = {
  full: { background: 'var(--color-primary)' },
  half: { background: 'linear-gradient(90deg, var(--color-primary) 50%, var(--color-primary-soft) 50%)' },
  today: { background: 'var(--color-surface)', border: '2.5px solid var(--color-primary)' },
  future: { background: 'var(--color-primary-soft)' },
};

function WeekStrip() {
  return (
    <div className="card">
      <span className="strong" style={{ fontSize: 14 }}>
        This week
      </span>
      <div style={{ display: 'flex' }}>
        {week.map(([d, state], i) => (
          <div key={i} className="stack" style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <span className="meta meta--xs" style={{ fontWeight: 600 }}>
              {d}
            </span>
            <span style={{ width: 26, height: 26, borderRadius: 999, ...dayDot[state] }} />
          </div>
        ))}
      </div>
      <p className="meta meta--xs" style={{ margin: 0 }}>
        Filled: all logged · Half: some logged
      </p>
    </div>
  );
}

function DoseLine({ name, detail, right }: { name: string; detail: string; right: ReactNode }) {
  return (
    <div className="row row--between">
      <div className="stack">
        <span className="strong">{name}</span>
        <span className="meta" style={{ fontSize: 13 }}>
          {detail}
        </span>
      </div>
      {right}
    </div>
  );
}

function TimeLabel({ children }: { children: ReactNode }) {
  return <span className="meta meta--xs" style={{ fontWeight: 600 }}>{children}</span>;
}

/** A finished dose time that folds open to show what was taken. */
function DoneSlot({
  label,
  taken,
  doses,
}: {
  label: string;
  taken: number;
  doses: { name: string; detail: string; at: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card card--accordion">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="row row--between"
        style={{ minHeight: 52, border: 0, background: 'transparent', padding: 0, color: 'inherit', textAlign: 'left' }}
      >
        <span className="eyebrow">{label}</span>
        <span className="row">
          <StatusTag>{taken} taken</StatusTag>
          <span
            style={{
              display: 'flex',
              color: 'var(--color-muted)',
              transform: `rotate(${open ? 90 : 0}deg)`,
              transition: 'transform 0.15s',
            }}
          >
            <Icon name="chevron" size={18} />
          </span>
        </span>
      </button>
      {open && (
        <div className="stack" style={{ gap: 12, padding: '4px 0 14px' }}>
          {doses.map((d) => (
            <DoseLine key={d.name} name={d.name} detail={d.detail} right={<StatusTag>{d.at}</StatusTag>} />
          ))}
        </div>
      )}
    </div>
  );
}

type NoonState = 'due' | 'taken' | 'later' | 'skip';

function UndoButton({ onClick }: { onClick: () => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <button type="button" className="text-link text-link--sm text-link--underline" onClick={onClick}>
        Undo
      </button>
    </div>
  );
}

function NowSlot({ state, setState }: { state: NoonState; setState: (s: NoonState) => void }) {
  const [reason, setReason] = useState<string | null>(null);
  const undo = () => {
    setState('due');
    setReason(null);
  };
  const vitD = (right: ReactNode) => <DoseLine name="Vitamin D" detail="1,000 IU · with lunch" right={right} />;

  return (
    <div className="card card--outlined">
      <div className="row">
        <span className="eyebrow">12:00 PM · Lunch</span>
        <Badge>NOW</Badge>
      </div>
      {state === 'due' && (
        <>
          {vitD(<TimeLabel>Due 12:00 PM</TimeLabel>)}
          <div className="btn-row">
            <button type="button" className="btn btn--primary btn--md" onClick={() => setState('taken')}>
              Taken
            </button>
            <button type="button" className="btn btn--outline btn--md" onClick={() => setState('later')}>
              Later
            </button>
            <button type="button" className="btn btn--outline btn--md" onClick={() => setState('skip')}>
              Skip
            </button>
          </div>
        </>
      )}
      {state === 'taken' && (
        <>
          {vitD(<StatusTag>12:04 PM</StatusTag>)}
          <UndoButton onClick={undo} />
        </>
      )}
      {state === 'later' && (
        <>
          {vitD(<TimeLabel>Reminder at 12:30 PM</TimeLabel>)}
          <UndoButton onClick={undo} />
        </>
      )}
      {state === 'skip' && (
        <>
          {vitD(<TimeLabel>Skipped</TimeLabel>)}
          <span className="strong" style={{ fontSize: 13 }}>
            Want to say why? (optional)
          </span>
          <SingleChoice
            label="Reason for skipping"
            size="sm"
            options={['Forgot', 'Side effects', 'Ran out', 'Other']}
            value={reason}
            onChange={setReason}
          />
          <UndoButton onClick={undo} />
        </>
      )}
    </div>
  );
}

function UpcomingSlot({ label, name, detail, time }: { label: string; name: string; detail: string; time: string }) {
  return (
    <div className="card">
      <span className="eyebrow">{label}</span>
      <DoseLine name={name} detail={detail} right={<TimeLabel>{time}</TimeLabel>} />
    </div>
  );
}

export function Today() {
  const [noon, setNoon] = useState<NoonState>('due');

  return (
    <Screen tab="today">
      <BrandBar action={<PillAction to={routes.logConcern} icon="plus">Log a concern</PillAction>} />
      <PageHeader
        title="Good afternoon, Amber"
        subtitle={`Thursday, December 3 · ${noon === 'due' ? '1 dose due now' : 'Next dose at 6:00 PM'}`}
      />
      <WeekStrip />
      <NavCard tone="soft" to={routes.checkIn} title="How are you feeling?" subtitle="Daily check-in · 30 seconds" />

      <SectionHeader
        title="Today’s doses"
        action={
          <PillAction to={routes.routine} tone="light" icon="pencil">
            Edit times
          </PillAction>
        }
      />
      <DoneSlot
        label="7:00 AM · Wake up"
        taken={2}
        doses={[
          { name: 'Lisinopril', detail: '10 mg · blood pressure', at: '7:12 AM' },
          { name: 'Sertraline', detail: '50 mg · anxiety', at: '7:12 AM' },
        ]}
      />
      <DoneSlot
        label="8:30 AM · Breakfast"
        taken={1}
        doses={[{ name: 'Metformin', detail: '500 mg · blood sugar', at: '8:41 AM' }]}
      />
      <NowSlot state={noon} setState={setNoon} />
      <UpcomingSlot label="6:00 PM · Dinner" name="Metformin" detail="500 mg · blood sugar" time="6:00 PM" />
      <UpcomingSlot label="10:00 PM · Bedtime" name="Atorvastatin" detail="20 mg · cholesterol" time="10:00 PM" />

      <SectionHeader title="Coming up" action={<TextLink to={routes.appointments}>All appointments</TextLink>} />
      <NavCard to={routes.medDetail} icon="pill" title="Sertraline refill" subtitle="Ready Fri, Dec 4 · See why" />
      <NavCard
        to={routes.appointments}
        icon="clipboard"
        title="Next visit: Dr. Patel"
        subtitle="Fri, Dec 4 · 10:30 AM · 5 items"
      />
    </Screen>
  );
}
