// app/google-auth.tsx — where Google sends people back to the app
import { DragonflyWait } from '@/components/DragonflyWait';
import { Brand, Button, Screen, ui } from '@/components/auth/ui';
import { finishGoogle } from '@/lib/google';
import { useSession } from '@/lib/session';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

export default function GoogleReturn() {
  const { code, error_code } = useLocalSearchParams<{ code?: string; error_code?: string }>();
  const { session } = useSession();
  const router = useRouter();
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let here = true;
    finishGoogle({ code, error_code }).then((message) => { if (here) setProblem(message); });
    return () => { here = false; };
  }, [code, error_code]);

  if (session) return <Redirect href="/" />;
  return (
    <Screen>
      <View style={ui.center}>
        {problem ? (
          <>
            <Brand />
            <Text accessibilityRole="alert" style={[ui.lede, { textAlign: 'center' }]}>{problem}</Text>
          </>
        ) : <DragonflyWait text="Signing you in…" />}
      </View>
      {problem && <Button label="Back to sign in" onPress={() => router.replace('/sign-in')} />}
    </Screen>
  );
}
