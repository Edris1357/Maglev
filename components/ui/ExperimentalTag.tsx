import React, { useMemo } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, lineHeightFor, radius, spacing, type } from '../../constants/theme';

/** Small text badge for a feature that is experimental (the Assistant, a debrid service). Plain, no icon. */
export function ExperimentalTag() {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const s = useMemo(() => makeStyles(colors, fontScale), [colors, fontScale]);
  return (
    <View style={s.tag} accessible accessibilityLabel="آزمایشی">
      <Text style={s.text} maxFontSizeMultiplier={type.maxFontSizeMultiplier}>آزمایشی</Text>
    </View>
  );
}

const makeStyles = (c: ThemeColors, fontScale = 1) =>
  StyleSheet.create({
    tag: {
      alignSelf: 'flex-start',
      flexShrink: 0,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surface,
    },
    text: {
      ...type.bodyStrong,
      fontSize: type.size.xs,
      lineHeight: lineHeightFor(type.size.xs, fontScale, type.maxFontSizeMultiplier),
      color: c.textMuted,
    },
  });
