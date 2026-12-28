// lib/session.tsx — who is signed in
import type { Session } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useState } from 'react';

import { signOutHere } from './signOut';
import { savedSession, supabase } from './supabase';

type Value = {
  /** undefined while the saved login is being read, null when signed out */
  session: Session | null | undefined;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<Value>({ session: undefined, signOut: async () => {} });
export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Value['session']>(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      // "No session" can just mean no internet. Only a real sign-out ends the login.
      if (next) setSession(next);
      else if (event === 'SIGNED_OUT') setSession(null);
    });
    // Open the app straight away with the saved login; it is renewed in the background.
    savedSession().then((saved) => setSession((now) => (now === undefined ? saved : now)));
    return () => data.subscription.unsubscribe();
  }, []);

  async function signOut() {
    await signOutHere();
    setSession(null);
  }

  return <SessionContext.Provider value={{ session, signOut }}>{children}</SessionContext.Provider>;
}

/** First name from Google, or the start of the email address. */
export function firstName(session: Session | null | undefined): string {
  const info = session?.user.user_metadata ?? {};
  const full = String(info.given_name ?? info.full_name ?? info.name ?? '').trim();
  return full.split(/\s+/)[0] || session?.user.email?.split('@')[0] || 'there';
}
