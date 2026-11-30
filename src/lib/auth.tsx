import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';

import { supabase } from './supabase';

type AuthState = {
  session: Session | null;
  /** True until the saved login (if any) has been read from the device. */
  loading: boolean;
  firstName: string;
};

const AuthContext = createContext<AuthState>({ session: null, loading: true, firstName: '' });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const firstName = (session?.user.user_metadata?.first_name as string | undefined) ?? '';

  return <AuthContext.Provider value={{ session, loading, firstName }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Turns Supabase's error messages into plain language. */
export function friendlyAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'That email and password don’t match. Check them and try again.';
  if (m.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox for our link.';
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'An account with this email already exists. Try signing in instead.';
  if (m.includes('password should be') || m.includes('weak password'))
    return 'Please choose a stronger password: at least 8 characters.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Please wait a minute and try again.';
  if (m.includes('network') || m.includes('fetch')) return 'We couldn’t reach MeddieDose. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}
