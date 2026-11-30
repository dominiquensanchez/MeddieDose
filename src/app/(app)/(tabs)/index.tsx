import { Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { BrandBar, Card, IconTile, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useAuth } from '@/lib/auth';
import { colors, fonts } from '@/theme';

function greeting(now: Date) {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function AccountButton({ initial }: { initial: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Your account"
      onPress={() => router.push('/account')}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 999,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text style={{ fontFamily: fonts.bold, color: colors.primary }}>{initial}</Text>
    </Pressable>
  );
}

export default function Today() {
  const { firstName } = useAuth();
  const now = new Date();
  const date = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <Screen inTabs>
      <BrandBar right={<AccountButton initial={(firstName[0] ?? '?').toUpperCase()} />} />
      <PageHeader title={firstName ? `${greeting(now)}, ${firstName}` : greeting(now)} subtitle={date} />

      <Card style={{ alignItems: 'center', paddingVertical: 28, gap: 10 }}>
        <IconTile icon="pill" size={64} round />
        <Text variant="section" style={{ textAlign: 'center' }}>
          No doses yet
        </Text>
        <Text variant="subtitle" style={{ textAlign: 'center' }}>
          Add your medications and choose your dose times. They’ll show up here each day.
        </Text>
        <View style={{ alignSelf: 'stretch', marginTop: 6 }}>
          <Button label="Add your first medication" icon="plus" onPress={() => router.push('/meds')} />
        </View>
      </Card>
    </Screen>
  );
}
