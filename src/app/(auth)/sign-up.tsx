import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';
import { router } from 'expo-router';

import { Button, TextButton } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { BackButton, IconTile, Notice, PageHeader } from '@/components/Layout';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { friendlyAuthError } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { colors } from '@/theme';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUp() {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ firstName?: string; email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  async function submit() {
    const next: typeof errors = {};
    if (!firstName.trim()) next.firstName = 'What should we call you?';
    if (!emailPattern.test(email.trim())) next.email = 'Enter an email like name@example.com.';
    if (password.length < 8) next.password = 'Use at least 8 characters.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length || !supabase) return;

    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { first_name: firstName.trim() } },
    });
    setBusy(false);
    if (error) return setFormError(friendlyAuthError(error.message));
    // With email confirmation on, there's no session until they tap the link.
    // With it off, the session arrives and the app moves to Today on its own.
    if (!data.session) setSentTo(email.trim());
  }

  if (sentTo) {
    return (
      <Screen>
        <View style={{ alignItems: 'center', gap: 10, paddingTop: 48 }}>
          <IconTile icon="mail" round size={64} bg={colors.successSoft} color={colors.success} />
          <Text variant="title" style={{ fontSize: 28, textAlign: 'center' }}>
            Check your email
          </Text>
          <Text variant="subtitle" style={{ textAlign: 'center' }}>
            We sent a link to {sentTo}. Tap it to confirm your account, then come back and sign in.
          </Text>
        </View>
        <Button label="Go to sign in" onPress={() => router.replace('/sign-in')} />
        <TextButton label="Use a different email" onPress={() => setSentTo('')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <BackButton label="Welcome" />
      <PageHeader title="Create your account" subtitle="Your meds and notes stay private to you." />

      <TextField
        label="First name"
        value={firstName}
        onChangeText={setFirstName}
        error={errors.firstName}
        autoComplete="given-name"
        textContentType="givenName"
        autoCapitalize="words"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
        submitBehavior="submit"
      />
      <TextField
        ref={emailRef}
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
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
        error={errors.password}
        hint="At least 8 characters."
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
      />

      {formError ? <Notice tone="danger">{formError}</Notice> : null}

      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <Icon name="lock" size={18} color={colors.muted} />
        <Text variant="meta" style={{ flex: 1, lineHeight: 18 }}>
          Nothing is shared with anyone unless you choose to share it.
        </Text>
      </View>

      <Button label="Create account" onPress={submit} loading={busy} disabled={!supabase} />
      <TextButton label="I already have an account" onPress={() => router.replace('/sign-in')} />
    </Screen>
  );
}
