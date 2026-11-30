import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { BackButton, Card, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export default function Account() {
  const { session, firstName } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signOut() {
    if (!supabase) return;
    setBusy(true);
    const { error: err } = await supabase.auth.signOut();
    setBusy(false);
    // On success the app's login gate returns to Welcome by itself.
    if (err) setError('We couldn’t sign you out. Check your connection and try again.');
  }

  return (
    <Screen>
      <BackButton label="Today" fallback="/" />
      <PageHeader title="Your account" />
      <Card>
        <View style={{ gap: 2 }}>
          <Text variant="eyebrow">Name</Text>
          <Text variant="bodyStrong">{firstName || '—'}</Text>
        </View>
        <View style={{ gap: 2 }}>
          <Text variant="eyebrow">Email</Text>
          <Text variant="bodyStrong">{session?.user.email}</Text>
        </View>
      </Card>
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <Button label="Sign out" variant="outline" onPress={signOut} loading={busy} />
    </Screen>
  );
}
