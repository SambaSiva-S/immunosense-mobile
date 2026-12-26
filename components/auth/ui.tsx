// components/auth/ui.tsx — shared look of the sign-in screens
import { Dragonfly } from '@/components/Dragonfly';
import { lightTheme as t } from '@/constants/immunoTheme';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={ui.body} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Brand() {
  return (
    <>
      <View style={ui.logo}><Dragonfly size={40} color={t.ink} /></View>
      <Text style={ui.wordmark}>Immuno<Text style={{ color: t.teal }}>Sense</Text></Text>
    </>
  );
}

type ButtonProps = { label: string; onPress: () => void; kind?: 'primary' | 'plain'; busy?: boolean; disabled?: boolean; icon?: 'logo-google' };

export function Button({ label, onPress, kind = 'primary', busy, disabled, icon }: ButtonProps) {
  const off = busy || disabled;
  const color = kind === 'primary' ? '#fff' : t.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [ui.btn, kind === 'primary' ? ui.primary : ui.plain, { opacity: off ? 0.55 : pressed ? 0.85 : 1 }]}>
      {busy ? <ActivityIndicator color={color} /> : icon ? <Ionicons name={icon} size={18} color={color} /> : null}
      <Text style={[ui.btnText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export const ui = StyleSheet.create({
  body: { flexGrow: 1, paddingHorizontal: 26, paddingTop: 26, paddingBottom: 30, width: '100%', maxWidth: 480, alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 24 },
  logo: { width: 66, height: 66, borderRadius: 20, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' },
  wordmark: { marginTop: 18, fontSize: 19, color: t.ink, fontFamily: 'Fraunces_600SemiBold' },
  h2: { marginTop: 16, fontSize: 25, lineHeight: 31, color: t.ink, fontFamily: 'Fraunces_600SemiBold' },
  lede: { marginTop: 8, fontSize: 14, lineHeight: 21, color: t.inkSoft, fontFamily: 'Inter_400Regular' },
  small: { marginTop: 14, fontSize: 12, lineHeight: 18, color: t.inkFaint, textAlign: 'center', fontFamily: 'Inter_400Regular' },
  btn: { marginTop: 12, minHeight: 50, borderRadius: 13, paddingHorizontal: 14, flexDirection: 'row', gap: 9, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: t.teal },
  plain: { backgroundColor: t.card, borderWidth: 1.5, borderColor: t.line },
  btnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  link: { color: t.teal, fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  note: { marginTop: 16, borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 13.5, lineHeight: 20, fontFamily: 'Inter_500Medium' },
  bad: { color: '#a3522a', backgroundColor: t.terraWash, borderColor: t.terraLine },
  good: { color: '#0a7568', backgroundColor: t.tealWash, borderColor: t.tealLine },
});
