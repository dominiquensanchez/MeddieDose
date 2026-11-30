import { Screen } from '../components/Screen';
import { BrandBar } from '../components/Header';
import { Button, TextLink } from '../components/Button';
import { IconTile, TagList } from '../components/Display';
import { Icon } from '../components/Icon';
import { routes } from '../routes';

export function ConcernSaved() {
  return (
    <Screen>
      <BrandBar />
      <div className="centered">
        <span className="icon-tile icon-tile--round icon-tile--lg icon-tile--success">
          <Icon name="check" size={32} strokeWidth={2.4} />
        </span>
        <h1 className="page-title page-title--sm">Saved to My List</h1>
        <p className="page-subtitle">It’s ready for your visit with Dr. Patel on Friday.</p>
      </div>

      <div className="card card--gap-10">
        <p className="body">
          “I feel dizzy in the mornings since starting sertraline. I’m not sure it’s working, and I almost took an
          extra dose at lunch.”
        </p>
        <TagList tags={['Side effect', 'Doubt', 'Sertraline']} />
      </div>

      <div className="card card--soft card--row" style={{ alignItems: 'flex-start', gap: 14 }}>
        <IconTile icon="people" round className="icon-tile--white" />
        <div className="stack stack--4">
          <span className="serif" style={{ fontSize: 18 }}>
            You’re not alone
          </span>
          <span style={{ fontSize: 14, lineHeight: 1.5 }}>
            <strong>38 people</strong> on sertraline logged this too.
          </span>
        </div>
      </div>

      <p className="callout">
        <strong>Don’t change your dose on your own.</strong> Call your care team if it’s severe.
      </p>

      <Button to={routes.meddie} icon="sparkle">
        Ask MeddieAI about this
      </Button>
      <Button to={routes.myList} variant="outline">
        See My List
      </Button>
      <TextLink to={routes.today}>Back to Today</TextLink>
    </Screen>
  );
}
