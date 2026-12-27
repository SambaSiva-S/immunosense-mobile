// lib/google.ts — "Continue with Google"
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from './supabase';

const DIDNT_FINISH = "Google sign-in didn't finish. Please try again.";

/** Opens Google's sign-in page. Returns a message if something went wrong, or null. */
export async function signInWithGoogle(): Promise<string | null> {
  try {
    const redirectTo = Linking.createURL('google-auth');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
    });
    if (error || !data.url) return DIDNT_FINISH;
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    // Closed the page: nothing to say. On Android a finished sign-in can also land
    // here, and then app/google-auth.tsx completes it.
    if (result.type !== 'success') return null;
    const { queryParams } = Linking.parse(result.url);
    return await finishGoogle(queryParams ?? {});
  } catch {
    return DIDNT_FINISH;
  }
}

// The same return link can arrive twice on Android, and its code works only once.
const finished = new Map<string, Promise<string | null>>();

/** Turns the code Google sent back into a login. */
export function finishGoogle(back: { code?: unknown; error_code?: unknown }): Promise<string | null> {
  if (typeof back.code !== 'string') {
    return Promise.resolve(
      back.error_code === 'signup_disabled'
        ? 'New accounts are closed right now. Please use an account that already exists.'
        : DIDNT_FINISH,
    );
  }
  let work = finished.get(back.code);
  if (!work) {
    work = supabase.auth
      .exchangeCodeForSession(back.code)
      .then(({ error }) => (error ? DIDNT_FINISH : null), () => DIDNT_FINISH);
    finished.set(back.code, work);
  }
  return work;
}
