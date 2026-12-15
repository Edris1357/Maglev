import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { type } from '../../constants/theme';

/**
 * App name wordmark. This fork is named Edris Downloader (based on Maglev by
 * Harsh (Kaos599), GPL-3.0); the rest of the appearance is upstream's.
 */
export function Wordmark() {
  const { colors, dark } = useTheme();
  return (
    <Text
      accessible
      accessibilityRole="header"
      accessibilityLabel="Edris Downloader"
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.7}
      style={{
        ...type.heading,
        fontSize: type.size.xxl,
        lineHeight: type.lineHeight.xxl,
        color: dark ? colors.accent : colors.text,
        textAlign: 'center',
      }}
    >
      Edris Downloader
    </Text>
  );
}
