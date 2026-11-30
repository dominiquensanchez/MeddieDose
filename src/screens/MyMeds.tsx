import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Screen } from '../components/Screen';
import { BrandBar, PageHeader, SectionHeader } from '../components/Header';
import { PillAction } from '../components/Button';
import { Disclaimer, ListRow, PillSwatch, StatusTag } from '../components/Display';
import { Icon } from '../components/Icon';
import { meds, refills } from '../data';
import { routes } from '../routes';

export function MyMeds() {
  const [editing, setEditing] = useState(false);

  return (
    <Screen tab="meds">
      <BrandBar action={<PillAction to={routes.addMed} icon="plus">Add a med</PillAction>} />
      <PageHeader title="MyMeds" subtitle="4 medications · 1 supplement" />

      <div className="row">
        <label className="search">
          <Icon name="search" size={20} />
          <span className="visually-hidden">Look up a pill</span>
          <input type="text" placeholder="Look up a pill by name or imprint" />
        </label>
        <button type="button" aria-label="Take a photo of a pill or bottle" className="square-btn">
          <Icon name="camera" />
        </button>
      </div>

      <SectionHeader
        title="My medications"
        action={
          <PillAction tone="light" icon="pencil" aria-pressed={editing} onClick={() => setEditing(!editing)}>
            {editing ? 'Done' : 'Edit'}
          </PillAction>
        }
      />

      {meds.map((m) => (
        <div key={m.id} className="stack" style={{ gap: 12 }}>
          <div className="card card--row" style={{ padding: 14, gap: 12 }}>
            <Link
              to={m.hasDetail ? routes.medDetail : routes.meds}
              className="row grow"
              style={{ gap: 12, textDecoration: 'none', color: 'var(--color-ink)' }}
            >
              <span className="pill-swatch">
                <PillSwatch colors={m.pill.colors} shape={m.pill.shape} />
              </span>
              <span className="stack">
                <span className="strong" style={{ fontSize: 16 }}>
                  {m.name} {m.dose}
                </span>
                <span className="meta" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                  {m.say}
                </span>
                <span className="meta">{m.schedule}</span>
                <span className="meta meta--xs">{m.supply}</span>
              </span>
            </Link>
            <button
              type="button"
              aria-label={`Hear how to say ${m.name} ${m.dose}`}
              className="icon-btn icon-btn--round icon-btn--soft"
            >
              <Icon name="speaker" size={20} />
            </button>
          </div>
          {editing && (
            <div className="btn-row" style={{ marginTop: -6, padding: '0 4px' }}>
              <Link to={routes.routine} className="btn btn--outline btn--md" style={{ minHeight: 40, borderRadius: 10, fontSize: 13 }}>
                <Icon name="calendar" size={16} />
                Change times · {m.times}
              </Link>
              <button
                type="button"
                aria-label={`Remove ${m.name.toLowerCase()}`}
                className="square-btn"
                style={{ width: 44, height: 'auto', minHeight: 40, borderRadius: 10, color: 'var(--color-danger)', flex: 'none' }}
              >
                <Icon name="trash" size={18} />
              </button>
            </div>
          )}
        </div>
      ))}

      <div className="card card--list">
        <div className="section-head section-head--baseline">
          <h2 className="section-title">Refills</h2>
          <Link to={routes.addRefill} className="text-link text-link--plain" style={{ minHeight: 40 }}>
            <Icon name="plus" size={18} />
            Add a refill
          </Link>
        </div>
        <div className="divider-space" />
        {refills.map((r) => (
          <ListRow key={r.med}>
            <span className="stack grow">
              <span className="strong">{r.med}</span>
              <span className="meta">Earliest refill {r.date}</span>
            </span>
            {r.ready && <StatusTag check={false}>{r.ready}</StatusTag>}
          </ListRow>
        ))}
      </div>

      <Disclaimer>Pill pictures are examples. Your pill may look different if your pharmacy changes manufacturers.</Disclaimer>
    </Screen>
  );
}
