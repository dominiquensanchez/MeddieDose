import { Link } from 'react-router-dom';
import { Screen } from '../components/Screen';
import { BackLink, BrandBar, PageHeader } from '../components/Header';
import { Button, PillAction } from '../components/Button';
import { Chevron, IconTile, ListRow } from '../components/Display';
import { Icon } from '../components/Icon';
import { routes } from '../routes';

function VisitRow({ title, detail, label, badge }: { title: string; detail: string; label: string; badge?: string }) {
  return (
    <ListRow>
      <IconTile icon="calendar" />
      <span className="stack grow">
        <span className="strong">{title}</span>
        <span className="meta">{detail}</span>
        {badge && (
          <span className="tag tag--strong" style={{ alignSelf: 'flex-start', marginTop: 4 }}>
            {badge}
          </span>
        )}
      </span>
      <Link to={routes.addVisit} aria-label={`Edit ${label} visit`} className="icon-btn icon-btn--round icon-btn--outlined">
        <Icon name="pencil" size={18} />
      </Link>
    </ListRow>
  );
}

export function Appointments() {
  return (
    <Screen tab="today">
      <BackLink to={routes.today}>Today</BackLink>
      <BrandBar action={<PillAction to={routes.addVisit} icon="plus">Add a visit</PillAction>} />
      <PageHeader title="Appointments" subtitle="Plan your visits and bring your list." />

      <div className="card card--list" style={{ paddingBottom: 8 }}>
        <div className="section-head section-head--baseline">
          <h2 className="section-title">Upcoming</h2>
        </div>
        <div className="divider-space" />
        <VisitRow
          title="Dr. Patel · primary care"
          detail="Fri, Dec 4 · 10:30 AM · in person · 5 items"
          label="Dec 4"
          badge="Tomorrow"
        />
        <div className="stack stack--8" style={{ padding: '4px 0 16px' }}>
          <Button to={routes.appointment} size="md" icon="clipboard" className="btn--tall">
            Start appointment mode
          </Button>
          <Button to={routes.myList} size="md" variant="outline" className="btn--tall">
            See My List
          </Button>
        </div>
        <VisitRow title="Dr. Patel · follow-up" detail="Fri, Jan 15 · 9:00 AM · video" label="Jan 15" />
        <VisitRow title="Jordan Lee · pharmacist" detail="Tue, Jan 19 · 2:00 PM · med review" label="Jan 19" />
      </div>

      <div className="card card--list">
        <div className="section-head section-head--baseline">
          <h2 className="section-title">Past visits</h2>
        </div>
        <div className="divider-space" />
        <ListRow to={routes.afterVisit}>
          <IconTile icon="clipboard" />
          <span className="stack grow">
            <span className="strong">Dr. Patel · Nov 6</span>
            <span className="meta">3 items · 3 resolved</span>
          </span>
          <Chevron />
        </ListRow>
        <ListRow to={routes.afterVisit}>
          <IconTile icon="clipboard" />
          <span className="stack grow">
            <span className="strong">Jordan Lee · Oct 22</span>
            <span className="meta">2 items · 1 moved forward</span>
          </span>
          <Chevron />
        </ListRow>
      </div>
    </Screen>
  );
}
