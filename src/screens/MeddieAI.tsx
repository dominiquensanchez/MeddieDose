import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BrandBar, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { routes } from '../routes';

const suggestions = ['What is sertraline for?', 'How do I say sertraline?', 'What should I ask Dr. Patel?'];

function Composer() {
  return (
    <>
      <label style={{ flex: 1, display: 'flex' }}>
        <span className="visually-hidden">Ask MeddieAI</span>
        <input
          type="text"
          className="input"
          placeholder="Ask about a medication…"
          style={{ minHeight: 46, borderRadius: 999, padding: '0 16px' }}
        />
      </label>
      <button type="button" aria-label="Speak" className="icon-btn icon-btn--round icon-btn--lg icon-btn--outlined" style={{ background: 'var(--color-surface)' }}>
        <Icon name="mic" />
      </button>
      <button type="button" aria-label="Send" className="icon-btn icon-btn--round icon-btn--lg icon-btn--primary">
        <Icon name="send" size={20} />
      </button>
    </>
  );
}

export function MeddieAI() {
  const [dismissed, setDismissed] = useState(false);

  return (
    <Screen tab="meddie" dock={<Composer />}>
      <BrandBar
        action={
          <span className="tag row" style={{ gap: 6, padding: '6px 10px' }}>
            <Icon name="shield" size={14} />
            Verified sources
          </span>
        }
      />
      <PageHeader title="MeddieAI" subtitle="Plain-language answers about your medications." />

      <div
        style={{
          alignSelf: 'flex-end',
          maxWidth: '80%',
          background: 'var(--color-primary)',
          color: 'var(--color-on-primary)',
          borderRadius: '18px 18px 4px 18px',
          padding: '12px 14px',
          fontSize: 15,
          lineHeight: 1.45,
        }}
      >
        I feel dizzy in the mornings on sertraline. Should I take an extra dose at lunch if it isn’t working?
      </div>

      <div
        className="card card--gap-10"
        style={{ alignSelf: 'flex-start', maxWidth: '90%', borderRadius: '18px 18px 18px 4px', padding: 14 }}
      >
        <p className="body">
          Dizziness every morning is hard to deal with. I can’t suggest a dose change. Only your care team can decide
          that safely.
        </p>
        <ul className="bullets">
          <li>Dizziness is a common early side effect.</li>
          <li>It can take 4+ weeks to work fully.</li>
          <li>Extra doses can make side effects worse.</li>
        </ul>
        <a href="https://medlineplus.gov/druginformation.html" target="_blank" rel="noreferrer" className="text-link text-link--start" style={{ minHeight: 36 }}>
          Read more
        </a>
        {!dismissed && (
          <>
            <p className="body" style={{ fontWeight: 600 }}>
              Add this to My List for Friday?
            </p>
            <div className="btn-row">
              <Button to={routes.myList} size="md">
                Add to My List
              </Button>
              <Button variant="neutral" size="md" onClick={() => setDismissed(true)}>
                Not now
              </Button>
            </div>
          </>
        )}
        <div className="row" style={{ gap: 6, color: 'var(--color-primary)' }}>
          <Icon name="shield" size={16} />
          <span className="meta meta--xs" style={{ color: 'inherit', fontWeight: 600 }}>
            Sources: MedlinePlus · FDA medication guide
          </span>
        </div>
        <p className="fineprint">Not medical advice. For questions about your health, talk with your care team.</p>
      </div>

      <div className="chip-group chip-group--scroll">
        {suggestions.map((s) => (
          <button key={s} type="button" className="chip chip--suggest">
            {s}
          </button>
        ))}
      </div>
    </Screen>
  );
}
