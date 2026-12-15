import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, radius, spacing } from '../constants/theme';
import { PixelIcon } from './PixelIcon';
import { PressableScale } from './ui';

export interface FloatingActionButtonProps {
  onPress: () => void;
  accessibilityLabel?: string;
  buttonRef?: React.Ref<any>;
}

export function FloatingActionButton({ onPress, accessibilityLabel = 'افزودن لینک یا تورنت', buttonRef }: FloatingActionButtonProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.anchor} pointerEvents="box-none">
      <PressableScale pressableRef={buttonRef} onPress={onPress} haptic="tap" accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={styles.fab}>
        <PixelIcon name="plus" size={24} color={colors.onAccent} />
      </PressableScale>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    // end is the left in RTL. bottom is measured from the screen's own bottom edge, which sits
    // above the tab bar (the tab bar clears the system navigation bar), so spacing.lg of air
    // is all it needs; the list and the empty states reserve the same clearance.
    anchor: { position: 'absolute', end: spacing.lg, bottom: spacing.lg, zIndex: 2 },
    fab: {
      width: 56,
      height: 56,
      borderRadius: radius.lg,
      backgroundColor: c.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
