import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { Disclaimer, IconTile, Tag } from '../components/Display';
import { Icon } from '../components/Icon';
import { routes } from '../routes';

const sorts = ['Recent', 'Most helpful', 'From pharmacists'];

function Post({
  author,
  verified,
  when,
  tag,
  body,
  extra,
  helpful,
  replies,
}: {
  author: string;
  verified?: boolean;
  when: string;
  tag: string;
  body: string;
  extra?: ReactNode;
  helpful: ReactNode;
  replies: number;
}) {
  return (
    <div className="card card--gap-10">
      <div className="row" style={{ gap: 10 }}>
        <IconTile
          icon={verified ? 'shield' : 'people'}
          round
          className={`icon-tile--sm${verified ? ' icon-tile--primary' : ''}`}
        />
        <span className="stack grow">
          <span className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            <span className="strong" style={{ fontSize: 14 }}>
              {author}
            </span>
            {verified && <span className="badge badge--soft">Verified pharmacist</span>}
          </span>
          <span className="meta meta--xs">{when}</span>
        </span>
        <Tag>{tag}</Tag>
      </div>
      <p className="body">{body}</p>
      {extra}
      <div className="row row--between">
        {helpful}
        <span className="row" style={{ gap: 12 }}>
          <button type="button" className="text-link text-link--sm">
            {replies} replies
          </button>
          <Link to={routes.askQuestion} className="text-link text-link--sm">
            Save as a question
          </Link>
        </span>
      </div>
    </div>
  );
}

function HelpfulButton({ count }: { count: number }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className="chip chip--counter" aria-pressed={on} onClick={() => setOn(!on)}>
      Helpful · {on ? count + 1 : count}
    </button>
  );
}

export function CircleGroup() {
  const [sort, setSort] = useState('Recent');

  return (
    <Screen
      tab="circles"
      dock={
        <Button to={routes.circlePost} icon="pencil">
          Write a post
        </Button>
      }
    >
      <BackLink to={routes.circles}>Circles</BackLink>
      <PageHeader title="Starting sertraline" subtitle="860 members · moderated by pharmacists" />

      <div className="notice">
        <Icon name="lock" size={18} />
        <span>
          You post as <strong>Anonymous</strong>. Change this anytime.
        </span>
      </div>

      <div className="row" role="group" aria-label="Sort posts">
        {sorts.map((s) => (
          <button key={s} type="button" className="chip chip--xs" aria-pressed={sort === s} onClick={() => setSort(s)}>
            {s}
          </button>
        ))}
      </div>

      <Post
        author="Anonymous member"
        when="3 hours ago"
        tag="Side effect"
        body="Week 3 here. The morning dizziness is easing for me. I asked my doctor about taking it at night, and that helped."
        helpful={<HelpfulButton count={18} />}
        replies={6}
      />
      <Post
        author="Anonymous member"
        when="Yesterday"
        tag="Doubt"
        body="Does anyone else feel more tired the first month? I’m not sure if it’s the med or just life right now."
        extra={
          <div className="notice" style={{ borderRadius: 12, padding: '10px 12px', gap: 8 }}>
            <Icon name="people" />
            <span>
              <strong>You’re not alone:</strong> 41 members said the same this month.
            </span>
          </div>
        }
        helpful={<span className="meta">12 found this helpful</span>}
        replies={9}
      />
      <Post
        author="Priya N., PharmD · moderator"
        verified
        when="2 days ago"
        tag="Tip"
        body="A friendly reminder: please don’t stop sertraline suddenly, even if you feel better. Talk to your care team first so they can help you plan."
        helpful={<span className="meta">64 found this helpful</span>}
        replies={3}
      />

      <Disclaimer>
        Posts are shared by members and reviewed by moderators. Not medical advice. Ask your care team before making
        changes.
      </Disclaimer>
    </Screen>
  );
}
