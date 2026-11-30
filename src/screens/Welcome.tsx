import { Screen } from '../components/Screen';
import { Button, TextLink } from '../components/Button';
import { IconTile } from '../components/Display';
import type { IconName } from '../components/Icon';
import { routes } from '../routes';

const steps: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'pill',
    title: 'Add your medications',
    body: 'Look up a pill by name or imprint, or snap a photo of your bottle.',
  },
  {
    icon: 'calendar',
    title: 'Set your own dose times',
    body: 'As many as you need, named however works for you.',
  },
  {
    icon: 'lock',
    title: 'Choose who sees what',
    body: 'Care team, family and communities. Nothing is shared unless you say so.',
  },
];

export function Welcome() {
  return (
    <Screen>
      <div className="stack" style={{ flex: 1, gap: 18, paddingTop: 24 }}>
        <span className="brandbar__name">MeddieDose</span>
        <h1 className="page-title page-title--xl">Your health. Your team. Your choices.</h1>
        <p className="body" style={{ fontSize: 16, color: 'var(--color-muted)' }}>
          Keep track of your medications your way, and bring your questions to the people who can help.
        </p>
        {steps.map((s, i) => (
          <div key={s.title} className="card row row--top" style={{ flexDirection: 'row', gap: 14 }}>
            <IconTile icon={s.icon} />
            <span className="stack stack--4">
              <span className="eyebrow">Step {i + 1}</span>
              <span className="strong" style={{ fontSize: 16 }}>
                {s.title}
              </span>
              <span className="meta" style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                {s.body}
              </span>
            </span>
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <Button to={routes.today}>Get started</Button>
        <TextLink to={routes.today}>I already have an account</TextLink>
      </div>
    </Screen>
  );
}
