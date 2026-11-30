import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { router } from 'expo-router';

import { Button, TextButton } from '@/components/Button';
import { BackButton, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { friendlyAuthError } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef<TextInputInstance>(null);

  async function submit() {
    setNotice('');
    if (!email.trim() || !password) return setError('Enter your email and password.');
    if (!supabase) return;
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    // On success the login gate in the root layout moves to Today by itself.
    setError(err ? friendlyAuthError(err.message) : '');
  }

  async function resetPassword() {
    setError('');
    if (!email.trim()) return setError('Enter your email above, then tap “Forgot password?” again.');
    if (!supabase) return;
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (err) setError(friendlyAuthError(err.message));
    else setNotice(`If there’s an account for ${email.trim()}, we’ve sent a link to reset the password.`);
  }

  return (
    <Screen>
      <BackButton label="Welcome" />
      <PageHeader title="Welcome back" subtitle="Sign in to see your meds and your list." />

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        submitBehavior="submit"
      />
      <TextField
        ref={passwordRef}
        label="Password"
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <TextButton label="Forgot password?" align="start" onPress={resetPassword} />

      {error ? <Notice tone="danger">{error}</Notice> : null}
      {notice ? <Notice tone="success">{notice}</Notice> : null}

      <Button label="Sign in" onPress={submit} loading={busy} disabled={!supabase} />
      <TextButton label="Create an account" onPress={() => router.replace('/sign-up')} />
    </Screen>
  );
}
