import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { concerns } from '../data';
import { routes } from '../routes';

const firstNote =
  'Common when starting. Should ease in a few weeks. Try taking it at bedtime. Don’t take extra. Call if it gets worse.';

export function Appointment() {
  const [discussed, setDiscussed] = useState(concerns.map((_, i) => i === 0));
  const [recording, setRecording] = useState(false);
  const done = discussed.filter(Boolean).length;

  return (
    <Screen>
      <div className="row row--between">
        <BackLink to={routes.myList}>My List</BackLink>
        <span className="meta" style={{ fontSize: 13, fontWeight: 600 }}>
          Fri, Dec 4 · Dr. Patel
        </span>
      </div>
      <PageHeader title="Appointment mode" subtitle="Go through your list together. Check each one off as you talk." />

      <div className="card card--gap-10">
        <div className="row row--between" style={{ alignItems: 'baseline' }}>
          <span className="serif" style={{ fontSize: 20 }}>
            Discussed
          </span>
          <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-primary)' }}>
            {done} of {concerns.length}
          </span>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={concerns.length} aria-valuenow={done}>
          <div className="progress__bar" style={{ width: `${(done / concerns.length) * 100}%` }} />
        </div>
      </div>

      <div className="card card--soft card--row" style={{ gap: 14 }}>
        <button
          type="button"
          onClick={() => setRecording(!recording)}
          aria-label={recording ? 'Stop recording' : 'Record visit'}
          aria-pressed={recording}
          className="icon-tile icon-tile--round icon-tile--lg icon-tile--primary"
          style={{ width: 56, height: 56, border: 0, background: recording ? 'var(--color-danger)' : undefined }}
        >
          <Icon name="mic" />
        </button>
        <div className="stack">
          <span className="strong">{recording ? 'Recording · tap to stop' : 'Record visit'}</span>
          <span className="meta" style={{ lineHeight: 1.4 }}>
            Ask your provider before you record. The recording stays private to you.
          </span>
        </div>
      </div>

      {concerns.map((c, i) => (
        <div key={c.text} className="card">
          <label className="row row--top" style={{ gap: 14, minHeight: 44 }}>
            <input
              type="checkbox"
              checked={discussed[i]}
              onChange={() => setDiscussed(discussed.map((v, j) => (j === i ? !v : v)))}
              style={{ width: 26, height: 26, flex: 'none', margin: '2px 0 0', accentColor: 'var(--color-primary)' }}
            />
            <span className="stack stack--4">
              <span style={{ fontSize: 18, lineHeight: 1.45, fontWeight: 500 }}>{c.short}</span>
              <span className="meta meta--xs" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                {c.tags.join(' · ')}
              </span>
            </span>
          </label>
          <label className="stack" style={{ gap: 6 }}>
            <span className="meta" style={{ fontSize: 13, fontWeight: 600 }}>
              Provider notes
            </span>
            <textarea
              className="textarea textarea--inset"
              rows={i === 0 ? 3 : 2}
              placeholder="What did your provider say?"
              defaultValue={i === 0 ? firstNote : undefined}
            />
          </label>
        </div>
      ))}

      <Button to={routes.afterVisit}>Finish visit</Button>
    </Screen>
  );
}
