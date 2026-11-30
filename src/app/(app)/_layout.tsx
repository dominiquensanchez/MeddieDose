import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/lib/auth';
import { colors } from '@/theme';

/** Everything in here needs an account; signed-out people go to Welcome. */
export default function AppLayout() {
  const { session } = useAuth();
  if (!session) return <Redirect href="/welcome" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
