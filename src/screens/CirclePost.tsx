import { useState } from 'react';
import { Screen } from '../components/Screen';
import { BackLink, PageHeader } from '../components/Header';
import { Button } from '../components/Button';
import { ChoiceField, SingleChoice } from '../components/Choice';
import { TextArea } from '../components/Form';
import { routes } from '../routes';

export function CirclePost() {
  const [topic, setTopic] = useState<string | null>(null);
  const [postAs, setPostAs] = useState<string | null>('Anonymous');

  return (
    <Screen tab="circles">
      <BackLink to={routes.circleGroup}>Starting sertraline</BackLink>
      <PageHeader title="Write a post" subtitle="Share what’s helped, or ask the group." />

      <TextArea label="Your post" rows={5} placeholder="What would you like to share?" />

      <ChoiceField label="Topic">
        <SingleChoice
          label="Topic"
          options={['Side effect', 'Doubt', 'Tip', 'Refills', 'Just sharing']}
          value={topic}
          onChange={setTopic}
        />
      </ChoiceField>

      <ChoiceField label="Post as">
        <SingleChoice label="Post as" options={['Anonymous', 'First name only']} value={postAs} onChange={setPostAs} />
      </ChoiceField>

      <div className="card" style={{ padding: '14px 16px', gap: 6, borderRadius: 16 }}>
        <span className="strong" style={{ fontSize: 14 }}>
          Keep it safe
        </span>
        <ul className="bullets" style={{ paddingLeft: 18, gap: 4, fontSize: 13.5 }}>
          <li>Leave out names, doctors and pharmacies.</li>
          <li>Share your experience, not dosing advice.</li>
          <li>Moderators review posts before they go live.</li>
        </ul>
      </div>

      <Button to={routes.circleGroup}>Post to group</Button>
    </Screen>
  );
}
