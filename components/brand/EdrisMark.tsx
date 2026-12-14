import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';

/**
 * Edris Downloader mark (fork identity): a bold down-arrow landing in a gold
 * tray, ringed by an open orbit with a gold comet dot — the same geometry as
 * the launcher icon (scripts/build-edris-icons.py, assets/brand/edris-mark.svg).
 */
export function EdrisMark({ size = 40, tile = true }: { size?: number; tile?: boolean }) {
  const { dark } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 108 108" accessibilityLabel="Edris Downloader logo">
      <Defs>
        <LinearGradient id="edrisBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#0B1B45" />
          <Stop offset="0.55" stopColor="#0A2A5E" />
          <Stop offset="1" stopColor="#063B4D" />
        </LinearGradient>
        <LinearGradient id="edrisArrow" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#99F6E4" />
          <Stop offset="0.5" stopColor="#2DD4BF" />
          <Stop offset="1" stopColor="#0EA5E9" />
        </LinearGradient>
      </Defs>
      {tile ? <Rect x="2" y="2" width="104" height="104" rx="26" fill="url(#edrisBg)" /> : null}
      <Path
        d="M89.3 35.2A40 40 0 1 1 20.5 75.8A40 40 0 0 1 85.5 29.4"
        fill="none"
        stroke={dark || tile ? '#7DD3FC' : '#0369A1'}
        strokeOpacity={0.65}
        strokeWidth={4.2}
        strokeLinecap="round"
      />
      <Path d="M48 24h12v28h13L54 74 35 52h13z" fill="url(#edrisArrow)" />
      <Path d="M31 81h46v4a4 4 0 0 1-4 4H35a4 4 0 0 1-4-4z" fill="#F5C451" />
      <Circle cx="80.7" cy="24.3" r="5.2" fill="#F5C451" />
    </Svg>
  );
}
