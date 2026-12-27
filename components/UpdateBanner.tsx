// components/UpdateBanner.tsx — offers the newest version, already downloaded
import { lightTheme as t } from '@/constants/immunoTheme';
import * as Updates from 'expo-updates';
import React, { useEffect } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Expo looks for a new version when the app starts. This also looks when someone comes back to it. */
async function lookForUpdate() {
  try {
    const { isAvailable } = await Updates.checkForUpdateAsync();
    if (isAvailable) await Updates.fetchUpdateAsync();
  } catch {
    // No internet: it will look again next time.
  }
}

export function UpdateBanner() {
  const { isUpdatePending } = Updates.useUpdates();
  const { top } = useSafeAreaInsets();

  useEffect(() => {
    if (!Updates.isEnabled || __DEV__) return;
    const sub = AppState.addEventListener('change', (state) => { if (state === 'active') lookForUpdate(); });
    return () => sub.remove();
  }, []);

  // Never restarts by itself, so nothing being typed is lost. If it's ignored,
  // the new version is used the next time the app starts.
  if (!isUpdatePending) return null;
  return (
    <View accessibilityRole="alert" style={[s.bar, { top: top + 8 }]}>
      <Text style={s.text}>A new version is ready</Text>
      <Pressable accessibilityRole="button" style={s.btn} onPress={() => { Updates.reloadAsync().catch(() => {}); }}>
        <Text style={s.btnText}>Update now</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { position: 'absolute', left: 16, right: 16, maxWidth: 480, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingLeft: 16, paddingRight: 8, paddingVertical: 8, borderRadius: 14, backgroundColor: t.ink, elevation: 6 },
  text: { flex: 1, color: '#fff', fontSize: 14, fontFamily: 'Inter_500Medium' },
  btn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, backgroundColor: t.teal },
  btnText: { color: '#fff', fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});
