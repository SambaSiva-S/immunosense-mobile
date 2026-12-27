import { Brand, Button, Screen, ui } from '@/components/auth/ui';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

export default function Welcome() {
  const router = useRouter();
  return (
    <Screen>
      <View style={ui.center}>
        <Brand />
        <Text accessibilityRole="header" style={[ui.h2, { textAlign: 'center' }]}>A calmer way to notice your patterns</Text>
        <Text style={[ui.lede, { textAlign: 'center' }]}>Keep a simple journal of how you feel, and see what may be worth noticing.</Text>
      </View>
      <Button label="Get started" onPress={() => router.push('/sign-up')} />
      <Button kind="plain" label="I already have an account" onPress={() => router.push('/sign-in')} />
      <Text style={ui.small}>A wellness companion, not a medical device.</Text>
    </Screen>
  );
}
