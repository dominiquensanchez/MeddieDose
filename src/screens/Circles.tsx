import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Screen } from '../components/Screen';
import { BrandBar, PageHeader } from '../components/Header';
import { Disclaimer, IconTile, ListRow } from '../components/Display';
import { Icon } from '../components/Icon';
import { routes } from '../routes';

function Group({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="card card--list">
      <div className="section-head section-head--baseline">
        <h2 className="section-title">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function AddLink() {
  return (
    <button type="button" className="text-link text-link--sm" style={{ minHeight: 32 }}>
      Add
    </button>
  );
}

function Person({ initials, name, role, sees }: { initials: string; name: string; role: string; sees: string }) {
  return (
    <ListRow>
      <span className="icon-tile icon-tile--round icon-tile--text">{initials}</span>
      <span className="stack grow">
        <span className="strong">{name}</span>
        <span className="meta">{role}</span>
        <span className="meta meta--xs" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          Sees: {sees}
        </span>
      </span>
    </ListRow>
  );
}

function Community({ name, members, joined, to }: { name: string; members: string; joined?: boolean; to?: string }) {
  const [isJoined, setJoined] = useState(!!joined);
  return (
    <ListRow>
      <span className="stack grow">
        {to ? (
          <Link to={to} className="strong" style={{ color: 'var(--color-ink)', minHeight: 32, display: 'inline-flex', alignItems: 'center' }}>
            {name} →
          </Link>
        ) : (
          <span className="strong">{name}</span>
        )}
        <span className="meta">{members} members · moderated</span>
      </span>
      {isJoined ? (
        <span className="tag tag--success tag--lg">Joined</span>
      ) : (
        <button type="button" className="chip chip--counter chip--outline" onClick={() => setJoined(true)}>
          Join
        </button>
      )}
    </ListRow>
  );
}

export function Circles() {
  return (
    <Screen tab="circles">
      <BrandBar />
      <PageHeader title="Circles" subtitle="Your people, on your terms. You choose what each one sees." />

      <Group title="Care team" action={<AddLink />}>
        <div style={{ height: 8 }} />
        <Person initials="DP" name="Dr. Patel" role="Primary care" sees="My List before visits" />
        <Person initials="JL" name="Jordan Lee" role="Pharmacist · Main St Pharmacy" sees="Meds and refill dates" />
      </Group>

      <Group title="Family" action={<AddLink />}>
        <div style={{ height: 8 }} />
        <Person initials="M" name="Marcus" role="Family" sees="Refill reminders and visit summaries" />
      </Group>

      <Group title="Communities">
        <div className="row" style={{ padding: '6px 0 10px', color: 'var(--color-muted)' }}>
          <Icon name="lock" size={18} />
          <span style={{ fontSize: 12.5 }}>Opt-in. You’re anonymous by default.</span>
        </div>
        <Community name="Managing refills" members="1,240" joined to={routes.circleGroup} />
        <Community name="Starting sertraline" members="860" joined to={routes.circleGroup} />
        <Community name="Blood pressure, day to day" members="2,015" />
      </Group>

      <div className="card card--gap-10">
        <span className="eyebrow">From Managing refills</span>
        <div className="row" style={{ gap: 10 }}>
          <IconTile icon="people" round className="icon-tile--sm" />
          <span className="stack" style={{ gap: 0 }}>
            <span className="strong" style={{ fontSize: 14 }}>
              Anonymous member
            </span>
            <span className="meta meta--xs">2 days ago</span>
          </span>
        </div>
        <p className="body">
          I kept getting told I was “too early.” I asked my pharmacist to line up all my refills on one day each month.
          It made everything so much easier.
        </p>
        <div className="row row--between">
          <span className="meta">24 found this helpful</span>
          <Link to={routes.askQuestion} className="text-link text-link--sm">
            Save as a question
          </Link>
        </div>
        <Disclaimer>Shared by a community member. Not medical advice. Ask your care team before making changes.</Disclaimer>
      </div>
    </Screen>
  );
}

