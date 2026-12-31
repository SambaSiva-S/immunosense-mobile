// components/DragonflyWait.tsx — shown while something loads
// A grey dragonfly turns behind thin colored rings, so its wings seem to change color.
// Same drawing as web/src/components/DragonflyWait.tsx in the main repo.
import { Dragonfly } from '@/components/Dragonfly';
import { lightTheme as t } from '@/constants/immunoTheme';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

// [ring color, color behind it]. The first slice has no rings and shows the true grey.
const SLICES: [string | null, string][] = [
  [null, '#f3f1ea'], ['#00b5a5', '#ffc9b8'], ['#f5a300', '#c3cbff'],
  ['#ff5a3c', '#bff0e6'], ['#3f74ff', '#ffeaa6'], ['#e24aa3', '#cdf0bf'],
];
const GAP = 2.3; // from one ring to the next, on a wheel 100 wide
const SIZE = 160;

const at = (r: number, deg: number) =>
  `${(r * Math.sin((deg * Math.PI) / 180)).toFixed(2)} ${(-r * Math.cos((deg * Math.PI) / 180)).toFixed(2)}`;
const arc = (r: number, i: number) => `${at(r, i * 60 - 30)}A${r} ${r} 0 0 1 ${at(r, i * 60 + 30)}`;
const slice = (i: number) => `M0 0L${arc(50, i)}Z`;
const rings = (i: number) => {
  let d = '';
  for (let r = GAP; r < 50; r += GAP) d += `M${arc(+r.toFixed(2), i)}`;
  return d;
};

const HIDDEN = 500; // quick loads show nothing, so the screen doesn't flicker
const TURN = 7000;
const TURNS = 2; // then the rings fade and the logo stays: stripes shouldn't move for long
const SLOW = 5000; // the server can take up to a minute to wake after a quiet spell

export function DragonflyWait({ text }: { text: string }) {
  const still = useReducedMotion();
  const shown = useSharedValue(still ? 1 : 0);
  const turn = useSharedValue(0);
  const logo = useSharedValue(still ? 1 : 0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW);
    if (!still) {
      shown.value = withDelay(HIDDEN, withTiming(1, { duration: 400 }));
      turn.value = withDelay(HIDDEN, withRepeat(withTiming(360, { duration: TURN, easing: Easing.linear }), TURNS));
      logo.value = withDelay(HIDDEN + TURN * TURNS, withTiming(1, { duration: 900 }));
    }
    return () => clearTimeout(timer);
  }, [still, shown, turn, logo]);

  const all = useAnimatedStyle(() => ({ opacity: shown.value }));
  const trick = useAnimatedStyle(() => ({ opacity: 1 - logo.value }));
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const end = useAnimatedStyle(() => ({ opacity: logo.value }));

  return (
    <Animated.View accessibilityLiveRegion="polite" style={[s.all, all]}>
      <View style={s.wheel} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={[StyleSheet.absoluteFill, trick]}>
          <Svg style={StyleSheet.absoluteFill} viewBox="-50 -50 100 100">
            {SLICES.map(([, back], i) => <Path key={i} d={slice(i)} fill={back} />)}
          </Svg>
          <Animated.View style={[StyleSheet.absoluteFill, spin]}>
            <Svg width={SIZE} height={SIZE} viewBox="-50 -50 100 100">
              <G fill="#8c8c8c">
                <Path d="M2 -8C15 -32 41 -32 44 -17C45 -6 22 -1 2 -2Z" />
                <Path d="M-2 -8C-15 -32 -41 -32 -44 -17C-45 -6 -22 -1 -2 -2Z" />
                <Path d="M2 0C19 0 43 4 41 17C38 30 14 20 2 5Z" />
                <Path d="M-2 0C-19 0 -43 4 -41 17C-38 30 -14 20 -2 5Z" />
              </G>
              <G fill="#6f6f6f">
                <Path d="M-3.6 4L-1.5 41A1.5 1.5 0 0 0 1.5 41L3.6 4Z" />
                <Ellipse cx="0" cy="-2.5" rx="4.8" ry="9.5" />
                <Circle cx="-2.4" cy="-15" r="3.8" />
                <Circle cx="2.4" cy="-15" r="3.8" />
              </G>
            </Svg>
          </Animated.View>
          <Svg style={StyleSheet.absoluteFill} viewBox="-50 -50 100 100">
            {SLICES.map(([ring], i) => ring && (
              <Path key={i} d={rings(i)} fill="none" stroke={ring} strokeWidth={GAP / 2} />
            ))}
          </Svg>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, s.logo, end]}><Dragonfly size={120} color={t.ink} /></Animated.View>
      </View>
      <Text style={s.text}>{text}</Text>
      {slow && <Text style={s.slow}>This is taking a little longer than usual.</Text>}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  all: { alignItems: 'center' },
  wheel: { width: SIZE, height: SIZE },
  logo: { alignItems: 'center', justifyContent: 'center' },
  text: { marginTop: 18, fontSize: 18, color: t.ink, textAlign: 'center', fontFamily: 'Fraunces_500Medium' },
  slow: { marginTop: 8, fontSize: 13, color: t.inkSoft, textAlign: 'center', fontFamily: 'Inter_400Regular' },
});
