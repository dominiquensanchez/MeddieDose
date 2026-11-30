import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { Chevron, ListRow, StatusTag, Tag } from '../components/Display';
import { CheckRow, TextArea } from '../components/Form';
import { Icon } from '../components/Icon';
import { Link } from 'react-router-dom';
import { routes } from '../routes';

const outcomes: { concern: string; resolved: boolean }[] = [
  { concern: 'Dizzy in the mornings on sertraline', resolved: true },
  { concern: 'Refills on one day', resolved: true },
  { concern: 'Sleeping better on sertraline', resolved: true },
  { concern: 'Tired on lisinopril', resolved: false },
  { concern: 'Lower-cost atorvastatin', resolved: false },
];

export function AfterVisit() {
  return (
    <Screen>
      <BackLink to={routes.myList}>My List</BackLink>
      <PageHeader title="How did your visit go?" subtitle="Fri, Dec 4 · Dr. Patel" />

      <TextArea
        label="What did you learn?"
        labelSize="sm"
        rows={4}
        defaultValue="The dizziness is a common early side effect. I’ll take sertraline at bedtime now, and I won’t double up. Pharmacy will line up my refills."
      />

      <div className="card card--list" style={{ paddingBottom: 6 }}>
        <span className="serif" style={{ fontSize: 18, paddingBottom: 8 }}>
          Your concerns
        </span>
        {outcomes.map((o) => (
          <ListRow key={o.concern} tight>
            <span style={{ fontSize: 14, lineHeight: 1.4 }}>{o.concern}</span>
            {o.resolved ? <StatusTag>Resolved</StatusTag> : <Tag>Moved to Jan 15</Tag>}
          </ListRow>
        ))}
      </div>

      <div className="field">
        <span className="field__label field__label--sm">Did anything change?</span>
        <Link to={routes.routine} className="card card--row" style={{ padding: 14, borderRadius: 14, gap: 12 }}>
          <span style={{ color: 'var(--color-primary)', display: 'flex' }}>
            <Icon name="calendar" />
          </span>
          <span className="stack grow">
            <span className="strong" style={{ fontSize: 14 }}>
              Update my dose times
            </span>
            <span className="meta">Sertraline: move from 7:00 AM to bedtime</span>
          </span>
          <Chevron />
        </Link>
      </div>

      <CheckRow titleSize="sm" title="Share a summary with Marcus" description="Family · from your Circles" />
      <Button to={routes.myList}>Save visit</Button>
    </Screen>
  );
}
