// app/(tabs)/you.tsx — account
import { Button } from '@/components/auth/ui';
import { radius, lightTheme as t, type as ty } from '@/constants/immunoTheme';
import { getMe } from '@/lib/api';
import { firstName, useSession } from '@/lib/session';
import { signOutOthers } from '@/lib/signOut';
import * as Updates from 'expo-updates';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

const RESULT = {
  now: 'Every other device is signed out.',
  soon: 'Other devices are being signed out. It can take up to an hour.',
  failed: "That didn't work. Please try again.",
};

export default function You() {
  const { session, signOut } = useSession();
  const [busy, setBusy] = useState<'here' | 'others' | null>(null);
  const [note, setNote] = useState<string | null>(null);

  // Adds this phone to the account's list of devices, and notices if it was signed out elsewhere.
  useEffect(() => { getMe().catch(() => {}); }, []);

  async function others() {
    setBusy('others');
    setNote(null);
    setNote(RESULT[await signOutOthers().catch(() => 'failed' as const)]);
    setBusy(null);
  }

  const withGoogle = session?.user.app_metadata?.providers?.includes('google');

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={s.scroll}>
      <Text accessibilityRole="header" style={s.h1}>You</Text>
      <View style={s.card}>
        <Text style={s.name}>{firstName(session)}</Text>
        <Text style={s.line}>{session?.user.email}</Text>
        <Text style={s.line}>{withGoogle ? 'Google is connected' : 'Signed in with email'}</Text>
      </View>
      <Text style={s.hint}>Use the same email on the website to see the same account.</Text>
      <Button kind="plain" label="Sign out" busy={busy === 'here'} disabled={!!busy} onPress={async () => { setBusy('here'); await signOut(); }} />
      <Text style={s.hint}>This signs out only this phone.</Text>
      <Button kind="plain" label="Sign out all other devices" busy={busy === 'others'} disabled={!!busy} onPress={others} />
      <Text accessibilityLiveRegion="polite" style={s.hint}>{note ?? 'Use this if you lost a phone or used a shared computer.'}</Text>
      {Updates.createdAt && (
        <Text style={s.hint}>App version from {Updates.createdAt.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</Text>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: 22, paddingTop: 72, paddingBottom: 60 },
  h1: { fontSize: ty.h1, color: t.ink, fontFamily: 'Fraunces_500Medium' },
  card: { marginTop: 16, padding: 20, borderRadius: radius.card, backgroundColor: t.card, borderWidth: 1, borderColor: t.line },
  name: { fontSize: 20, color: t.ink, fontFamily: 'Fraunces_600SemiBold' },
  line: { marginTop: 6, fontSize: 14, color: t.inkSoft, fontFamily: 'Inter_400Regular' },
  hint: { marginTop: 12, fontSize: 12.5, lineHeight: 18, color: t.inkFaint, fontFamily: 'Inter_400Regular' },
});
