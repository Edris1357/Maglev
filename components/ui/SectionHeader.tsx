import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, lineHeightFor, spacing, type, touch } from '../../constants/theme';
import { FocusAnchor, sectionKey } from '../settings/settingsFocus';

export interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Small element after the title, such as a tag. */
  trailing?: React.ReactNode;
}

export function SectionHeader({ title, actionLabel, onAction, trailing }: SectionHeaderProps) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(colors, fontScale), [colors, fontScale]);
  return (
    <FocusAnchor anchorKey={sectionKey(title)}>
      <View style={styles.row}>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={type.maxFontSizeMultiplier}>
          {title}
        </Text>
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <Text style={styles.actionText} maxFontSizeMultiplier={type.maxFontSizeMultiplier}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </FocusAnchor>
  );
}

const makeStyles = (c: ThemeColors, fontScale = 1) =>
  StyleSheet.create({
    row: {
      minHeight: touch.min,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.sm,
    },
    title: {
      ...type.bodyStrong,
      fontSize: type.size.sm,
      lineHeight: lineHeightFor(type.size.sm, fontScale, type.maxFontSizeMultiplier),
      color: c.textMuted,
      flexShrink: 1,
      minWidth: 0,
    },
    trailing: { marginStart: spacing.sm, marginEnd: 'auto', flexShrink: 0 },
    action: { minHeight: touch.min, justifyContent: 'center', flexShrink: 0 },
    pressed: { opacity: 0.6 },
    actionText: {
      ...type.bodyStrong,
      fontSize: type.size.sm,
      lineHeight: lineHeightFor(type.size.sm, fontScale, type.maxFontSizeMultiplier),
      color: c.accentText,
    },
  });
