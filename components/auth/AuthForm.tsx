// components/auth/AuthForm.tsx — sign in, create account, forgot password
import { Dragonfly } from '@/components/Dragonfly';
import { Button, Screen, ui } from '@/components/auth/ui';
import { lightTheme as t } from '@/constants/immunoTheme';
import { signInWithGoogle } from '@/lib/google';
import { sendResetEmail, supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { isAuthRetryableFetchError, type AuthError } from '@supabase/supabase-js';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Mode = 'signin' | 'signup' | 'forgot';
const MIN_LENGTH = 8;

const TEXT = {
  signin: { title: 'Welcome back', lede: 'Good to see you again.', button: 'Sign in' },
  signup: { title: 'Create your account', lede: 'One account for the app and the website.', button: 'Create account' },
  forgot: { title: 'Reset your password', lede: "Enter your email and we'll send you a link to choose a new password.", button: 'Send reset link' },
};

function explain(error: AuthError): string {
  if (isAuthRetryableFetchError(error)) return "We can't connect right now. Check your internet and try again.";
  if (error.status === 429) return 'Too many tries. Please wait a while and try again.';
  switch (error.code) {
    case 'invalid_credentials': return "That email and password don't match. If you joined with Google, use Continue with Google.";
    case 'email_not_confirmed': return 'Please confirm your email first. Look for our message in your inbox or spam folder.';
    case 'user_already_exists':
    case 'email_exists': return "There's already an account for that email. Try signing in instead.";
    case 'signup_disabled': return 'New accounts are closed right now. Please use an account that already exists.';
    case 'weak_password': return 'That password is too easy to guess. Please choose a longer one.';
    case 'email_address_invalid':
    case 'validation_failed': return "That email address doesn't look right. Please check it.";
    default: return 'Something went wrong. Please try again.';
  }
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<'email' | 'google' | null>(null);
  const [note, setNote] = useState<{ good?: boolean; text: string } | null>(null);
  const text = TEXT[mode];
  const ready = email.trim() !== '' && (mode === 'forgot' || password !== '');

  async function submit() {
    if (!ready || busy) return;
    if (mode === 'signup' && password.length < MIN_LENGTH) return setNote({ text: `Use at least ${MIN_LENGTH} characters for your password.` });
    setNote(null);
    setBusy('email');
    const address = email.trim();
    try {
      // When someone gets signed in, the app opens by itself (see app/_layout.tsx).
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password });
        if (error) setNote({ text: explain(error) });
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: address, password });
        if (error) setNote({ text: explain(error) });
        else if (!data.session) setNote({ good: true, text: 'Almost there. Open the link we sent to your email, then come back and sign in.' });
      } else {
        const { error } = await sendResetEmail(address);
        // Same words whether or not the account exists, so this can't be used to look people up.
        setNote(error
          ? { text: explain(error) }
          : { good: true, text: "If there's an account for that email, a reset link is on its way. Check your spam folder too." });
      }
    } catch {
      setNote({ text: 'Something went wrong. Please try again.' });
    } finally {
      setBusy(null);
    }
  }

  async function google() {
    setNote(null);
    setBusy('google');
    const problem = await signInWithGoogle();
    if (problem) setNote({ text: problem });
    setBusy(null);
  }

  return (
    <Screen>
      <Dragonfly size={30} color={t.ink} />
      <Text accessibilityRole="header" style={ui.h2}>{text.title}</Text>
      <Text style={ui.lede}>{text.lede}</Text>

      {note && <Text accessibilityRole="alert" style={[ui.note, note.good ? ui.good : ui.bad]}>{note.text}</Text>}

      {mode !== 'forgot' && (
        <View style={{ marginTop: 8 }}>
          <Button kind="plain" icon="logo-google" label="Continue with Google" onPress={google} busy={busy === 'google'} disabled={!!busy} />
          <View style={s.or}><View style={s.rule} /><Text style={s.orText}>or use email</Text><View style={s.rule} /></View>
        </View>
      )}

      <Text style={s.label}>Email</Text>
      <TextInput
        accessibilityLabel="Email" style={s.input} value={email} onChangeText={setEmail}
        placeholder="you@email.com" placeholderTextColor={t.inkFaint}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="username"
        returnKeyType={mode === 'forgot' ? 'send' : 'next'} onSubmitEditing={mode === 'forgot' ? submit : undefined}
      />

      {mode !== 'forgot' && (
        <>
          <View style={s.labelRow}>
            <Text style={[s.label, { marginTop: 0 }]}>Password</Text>
            {mode === 'signin' && (
              <Text accessibilityRole="link" style={[ui.link, { fontSize: 13 }]} onPress={() => router.push('/forgot-password')}>Forgot password?</Text>
            )}
          </View>
          <View>
            <TextInput
              accessibilityLabel="Password" style={[s.input, { paddingRight: 50 }]} value={password} onChangeText={setPassword}
              placeholder={mode === 'signup' ? `At least ${MIN_LENGTH} characters` : 'Your password'} placeholderTextColor={t.inkFaint}
              secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} textContentType={mode === 'signup' ? 'newPassword' : 'password'}
              returnKeyType="go" onSubmitEditing={submit}
            />
            <Pressable accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} style={s.eye} onPress={() => setShow(!show)}>
              <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={t.inkFaint} />
            </Pressable>
          </View>
        </>
      )}

      <View style={{ marginTop: 8 }}>
        <Button label={text.button} onPress={submit} busy={busy === 'email'} disabled={!ready || !!busy} />
      </View>

      <View style={s.foot}>
        <Text style={s.footText}>{mode === 'signin' ? 'New here? ' : mode === 'signup' ? 'Already have an account? ' : 'Remembered it? '}</Text>
        <Text accessibilityRole="link" style={ui.link} onPress={() => router.replace(mode === 'signin' ? '/sign-up' : '/sign-in')}>
          {mode === 'signin' ? 'Create an account' : 'Sign in'}
        </Text>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  label: { marginTop: 14, marginBottom: 6, fontSize: 13, color: t.inkSoft, fontFamily: 'Inter_600SemiBold' },
  labelRow: { marginTop: 14, flexDirection: 'row', justifyContent: 'space-between' },
  input: { minHeight: 50, borderRadius: 12, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, color: t.ink, paddingHorizontal: 14, fontSize: 15, fontFamily: 'Inter_400Regular' },
  eye: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 48, alignItems: 'center', justifyContent: 'center' },
  or: { marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rule: { flex: 1, height: 1, backgroundColor: t.line },
  orText: { fontSize: 12.5, color: t.inkFaint, fontFamily: 'Inter_400Regular' },
  foot: { marginTop: 22, flexDirection: 'row', justifyContent: 'center' },
  footText: { fontSize: 14, color: t.inkFaint, fontFamily: 'Inter_400Regular' },
});
