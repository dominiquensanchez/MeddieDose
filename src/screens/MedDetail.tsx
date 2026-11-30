import { Screen } from '../components/Screen';
import { BackLink } from '../components/Header';
import { Button, PillAction } from '../components/Button';
import { Chevron, Disclaimer, ListRow, PillSwatch, TagList } from '../components/Display';
import { Icon } from '../components/Icon';
import { routes } from '../routes';

const learnMore = [
  { title: 'How it works', sub: 'The science, if you want more detail' },
  { title: 'Side effects', sub: 'Common ones, and when to call' },
  { title: 'Video from your pharmacist', sub: '3 min · Starting sertraline' },
];

export function MedDetail() {
  return (
    <Screen tab="meds">
      <BackLink to={routes.meds}>MyMeds</BackLink>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
        <div className="card" style={{ height: 132, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <PillSwatch colors={['#9CB7DA', '#FFFFFF']} size="lg" />
          <span className="meta meta--xs" style={{ fontWeight: 600 }}>
            Reference image
          </span>
        </div>
        <button
          type="button"
          className="stack"
          style={{
            height: 132,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            border: '2px dashed var(--color-border)',
            borderRadius: 18,
            background: 'transparent',
            color: 'var(--color-primary)',
          }}
        >
          <Icon name="camera" />
          <span style={{ fontSize: 13, fontWeight: 600 }}>Add your photo</span>
          <span className="fineprint">Of your bottle or pill</span>
        </button>
      </div>
      <Disclaimer>
        Your pill may look different if your pharmacy changes manufacturers. Ask your pharmacist if you’re unsure.
      </Disclaimer>

      <div className="row row--between" style={{ gap: 12 }}>
        <div className="stack">
          <h1 className="page-title">Sertraline</h1>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-primary)' }}>SER-truh-leen · brand: Zoloft</span>
        </div>
        <PillAction tone="soft" icon="speaker" aria-label="Hear how to say sertraline">
          Hear it
        </PillAction>
      </div>
      <TagList tags={['50 mg tablet', 'Once daily · 7:00 AM', 'For anxiety']} />

      <div className="card card--gap-10">
        <span className="eyebrow">In plain words</span>
        <p className="body" style={{ lineHeight: 1.55 }}>
          Sertraline helps balance serotonin, a natural chemical in your brain that affects mood and worry. It can take
          4 weeks or longer to feel the full effect.
        </p>
        <Disclaimer>AI summary from verified sources (MedlinePlus, FDA). Check with your care team.</Disclaimer>
      </div>

      <div className="card card--accordion">
        {learnMore.map((l) => (
          <ListRow key={l.title} to={routes.medDetail}>
            <span className="stack grow">
              <span className="strong">{l.title}</span>
              <span className="meta">{l.sub}</span>
            </span>
            <Chevron />
          </ListRow>
        ))}
      </div>

      <div className="card card--soft" style={{ gap: 8 }}>
        <span className="serif" style={{ fontSize: 18 }}>
          Next refill: Fri, Dec 4
        </span>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
          <strong>Why not sooner?</strong> Your insurance covers a refill once most of your 30-day supply is used.
          That’s day 23, so Friday is the earliest.
        </p>
        <div className="btn-row">
          <Button size="md" icon="bell">
            Remind me Dec 4
          </Button>
          <Button size="md" variant="outline" to={routes.circles}>
            Refill tips
          </Button>
        </div>
      </div>

      <Button to={routes.askQuestion} variant="outline" icon="clipboard">
        Ask a question about sertraline
      </Button>
    </Screen>
  );
}
