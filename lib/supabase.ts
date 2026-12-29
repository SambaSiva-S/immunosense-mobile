// lib/supabase.ts
import { createClient, type Session } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import 'react-native-url-polyfill/auto';

import { secureStorage } from './secureStorage';

const SUPABASE_URL = 'https://vsqdjxamurvoxafuokct.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_4E6XX1AhYmAmK1PoMwBzNw_On0z5PZM';
const STORAGE_KEY = 'immunosense-auth';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: secureStorage,
    storageKey: STORAGE_KEY,
    // Google hands back a one-time code that only this phone can use.
    flowType: 'pkce',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Renew the login while the app is open, and catch up when someone comes back to it.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/** The login saved on this phone, even if it can't be renewed right now (no internet). */
export async function savedSession(): Promise<Session | null> {
  try {
    const session = JSON.parse((await secureStorage.getItem(STORAGE_KEY)) ?? 'null');
    return session?.user && session?.refresh_token ? session : null;
  } catch {
    return null;
  }
}

/** Forgets the login on this phone. Buttons use lib/signOut.ts, which also tells our server. */
export async function forgetLogin() {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  // Without internet Supabase keeps the login. Signing out must still work.
  if (error) await secureStorage.removeItem(STORAGE_KEY);
}

/**
 * Sends a password-reset email. The link opens the website, so it works on any
 * device. It needs its own client: links from the main one open only on this phone.
 */
export function sendResetEmail(email: string) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { flowType: 'implicit', storageKey: 'immunosense-reset', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  }).auth.resetPasswordForEmail(email);
}
