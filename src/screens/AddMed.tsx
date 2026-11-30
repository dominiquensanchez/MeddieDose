import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { ChoiceField, MultiChoice, SingleChoice } from '../components/Choice';
import { CheckRow } from '../components/Form';
import { Icon } from '../components/Icon';
import { doseTimes } from '../data';
import { routes } from '../routes';

const results = [
  { label: 'Amlodipine 2.5 mg', sub: 'Tablet · blood pressure' },
  { label: 'Amlodipine 5 mg', sub: 'Tablet · blood pressure' },
  { label: 'Amlodipine 10 mg', sub: 'Tablet · blood pressure' },
];

export function AddMed() {
  const [query, setQuery] = useState('amlod');
  const [pick, setPick] = useState<string | null>(null);
  const [often, setOften] = useState<string | null>('Once daily');
  const [times, setTimes] = useState<string[]>([doseTimes[0]]);
  const [supply, setSupply] = useState<string | null>('30 days');
  const [photo, setPhoto] = useState(false);

  const matches = results.filter((r) => query.trim() && r.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Screen tab="meds">
      <BackLink to={routes.meds}>MyMeds</BackLink>
      <PageHeader title="Add a med" subtitle="Search, scan your bottle, or type it in." />

      <div className="row">
        <label className="search search--active">
          <Icon name="search" size={20} />
          <span className="visually-hidden">Search by name or imprint</span>
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} style={{ fontSize: 15 }} />
        </label>
        <button type="button" aria-label="Scan your bottle" className="square-btn square-btn--wide">
          <Icon name="camera" size={20} />
          Scan
        </button>
      </div>

      {matches.length > 0 && (
        <div className="chip-group chip-group--column" role="group" aria-label="Search results">
          {matches.map((r) => (
            <button
              key={r.label}
              type="button"
              className="option option--result"
              aria-pressed={pick === r.label}
              onClick={() => setPick(r.label)}
            >
              <span className="stack">
                <span className="strong">{r.label}</span>
                <span className="meta">{r.sub}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {pick && (
        <>
          <div className="card card--compact card--row row--between" style={{ gap: 10 }}>
            <span className="stack">
              <span className="serif" style={{ fontSize: 20 }}>
                {pick}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-primary)' }}>am-LOE-di-peen</span>
            </span>
            <button type="button" aria-label="Hear how to say amlodipine" className="icon-btn icon-btn--round icon-btn--soft icon-btn--44">
              <Icon name="speaker" />
            </button>
          </div>

          <ChoiceField label="How often?">
            <SingleChoice label="How often" options={['Once daily', 'Twice daily', 'As needed']} value={often} onChange={setOften} />
          </ChoiceField>
          <ChoiceField label="Add to which dose time?">
            <MultiChoice label="Dose times" options={[...doseTimes, '+ New time']} value={times} onChange={setTimes} />
          </ChoiceField>
          <ChoiceField label="Days supply">
            <SingleChoice label="Days supply" options={['30 days', '60 days', '90 days']} value={supply} onChange={setSupply} />
          </ChoiceField>

          <CheckRow
            title="Add a photo of my bottle"
            description="Optional. Shows next to the reference image."
            checked={photo}
            onChange={setPhoto}
          />
          <Button to={routes.meds}>Save med</Button>
        </>
      )}
    </Screen>
  );
}
