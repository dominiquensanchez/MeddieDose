import { View } from 'react-native';
import { router } from 'expo-router';

import { Button, TextButton } from '@/components/Button';
import type { IconName } from '@/components/Icon';
import { Card, IconTile, Notice } from '@/components/Layout';
import { Screen, Spacer } from '@/components/Screen';
import { Text } from '@/components/Text';
import { isSupabaseConfigured } from '@/lib/supabase';
import { colors } from '@/theme';

const steps: { icon: IconName; title: string; body: string }[] = [
  { icon: 'pill', title: 'Add your medications', body: 'Look up a pill by name or imprint, or snap a photo of your bottle.' },
  { icon: 'calendar', title: 'Set your own dose times', body: 'As many as you need, named however works for you.' },
  {
    icon: 'lock',
    title: 'Choose who sees what',
    body: 'Care team, family and communities. Nothing is shared unless you say so.',
  },
];

export default function Welcome() {
  return (
    <Screen fill>
      <View style={{ gap: 18, paddingTop: 24 }}>
        <Text variant="brand">MeddieDose</Text>
        <Text variant="titleXl">Your health. Your team. Your choices.</Text>
        <Text style={{ fontSize: 16, lineHeight: 24, color: colors.muted }}>
          Keep track of your medications your way, and bring your questions to the people who can help.
        </Text>
        {steps.map((s, i) => (
          <Card key={s.title} row style={{ alignItems: 'flex-start', gap: 14 }}>
            <IconTile icon={s.icon} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant="eyebrow">Step {i + 1}</Text>
              <Text variant="bodyStrong" style={{ fontSize: 16 }}>
                {s.title}
              </Text>
              <Text style={{ fontSize: 13.5, lineHeight: 19.5, color: colors.muted }}>{s.body}</Text>
            </View>
          </Card>
        ))}
      </View>
      <Spacer />
      {!isSupabaseConfigured && (
        <Notice tone="warning">
          Developer note: the app isn’t connected to Supabase yet, so accounts can’t be created. Add the keys to
          .env (see README).
        </Notice>
      )}
      <View style={{ gap: 4 }}>
        <Button label="Get started" onPress={() => router.push('/sign-up')} />
        <TextButton label="I already have an account" onPress={() => router.push('/sign-in')} />
      </View>
    </Screen>
  );
}
