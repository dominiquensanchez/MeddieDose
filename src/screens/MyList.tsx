import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Screen } from '../components/Screen';
import { BrandBar, PageHeader } from '../components/Header';
import { Button, PillAction, TextLink } from '../components/Button';
import { Badge, TagList } from '../components/Display';
import { Icon } from '../components/Icon';
import { concerns, nextVisit } from '../data';
import { routes } from '../routes';

const filters = ['Improving', 'Side effect', 'Doubt', 'Timing', 'Cost'];

export function MyList() {
  const [filter, setFilter] = useState<string | null>(null);
  const [items, setItems] = useState(concerns);
  const shown = filter ? items.filter((c) => c.tags.includes(filter)) : items;

  return (
    <Screen tab="list">
      <BrandBar action={<PillAction to={routes.logConcern} icon="plus">Log a concern</PillAction>} />
      <PageHeader title="My List" subtitle="Your concerns, ready for your care team." />

      <div className="card card--primary">
        <span className="eyebrow" style={{ color: 'var(--color-on-primary-muted)', letterSpacing: '0.08em' }}>
          Next visit
        </span>
        <div className="stack">
          <span className="serif" style={{ fontSize: 22 }}>
            {nextVisit.provider}, {nextVisit.role}
          </span>
          <span style={{ fontSize: 14, color: 'var(--color-on-primary-muted)' }}>
            {nextVisit.date} · {nextVisit.time} · {items.length} items
          </span>
        </div>
        <Button to={routes.appointment} variant="inverse" icon="clipboard">
          Start appointment mode
        </Button>
      </div>

      <Link to={routes.addVisit} className="text-link text-link--start text-link--plain">
        <Icon name="plus" size={18} />
        Add a visit
      </Link>

      <div className="chip-group chip-group--scroll" role="group" aria-label="Filter by tag">
        <button type="button" className="chip chip--xs" aria-pressed={filter === null} onClick={() => setFilter(null)}>
          All {items.length}
        </button>
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            className="chip chip--xs"
            aria-pressed={filter === f}
            onClick={() => setFilter(filter === f ? null : f)}
          >
            {f}
          </button>
        ))}
      </div>

      {shown.map((c) => (
        <div key={c.text} className="card card--gap-10">
          <div className="row row--between">
            <TagList tags={c.tags} />
            {c.isNew && <Badge>NEW</Badge>}
          </div>
          <p className="body">{c.text}</p>
          <div className="row row--between">
            <span className="meta meta--xs">{c.meta}</span>
            <div className="row" style={{ gap: 4 }}>
              <button type="button" aria-label="Edit concern" className="icon-btn">
                <Icon name="pencil" size={20} />
              </button>
              <button
                type="button"
                aria-label="Delete concern"
                className="icon-btn"
                onClick={() => setItems(items.filter((i) => i !== c))}
              >
                <Icon name="trash" size={20} />
              </button>
            </div>
          </div>
        </div>
      ))}

      <TextLink to={routes.afterVisit}>Past visits</TextLink>
    </Screen>
  );
}
