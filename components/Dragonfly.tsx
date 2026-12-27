// components/Dragonfly.tsx
import React, { useId } from 'react';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

export function Dragonfly({ size = 34, color = '#16211f' }: { size?: number; color?: string }) {
  // Each drawing needs its own colour id, or a second one on the page loses its wings.
  const wing = 'wing' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <LinearGradient id={wing} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#14b8a6" />
          <Stop offset="0.55" stopColor="#6faa7e" />
          <Stop offset="1" stopColor="#e0a83e" />
        </LinearGradient>
      </Defs>
      <Line x1="24" y1="9" x2="24" y2="39" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <Circle cx="24" cy="9.5" r="2.4" fill={color} />
      <Line x1="21.5" y1="30" x2="26.5" y2="30" stroke={color} strokeWidth="1" opacity="0.5" />
      <Line x1="21.8" y1="34" x2="26.2" y2="34" stroke={color} strokeWidth="1" opacity="0.5" />
      <Path d="M24 16 C16 8, 4 8, 3 15 C2.5 20, 14 20, 24 18 Z" fill={`url(#${wing})`} opacity="0.85" />
      <Path d="M24 16 C32 8, 44 8, 45 15 C45.5 20, 34 20, 24 18 Z" fill={`url(#${wing})`} opacity="0.85" />
      <Path d="M24 19 C17 15, 8 17, 7 23 C6.5 27, 16 25, 24 21 Z" fill={`url(#${wing})`} opacity="0.6" />
      <Path d="M24 19 C31 15, 40 17, 41 23 C41.5 27, 32 25, 24 21 Z" fill={`url(#${wing})`} opacity="0.6" />
    </Svg>
  );
}

