import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { IconButton } from './ui';
import { EdrisMark } from './brand/EdrisMark';
import { toFaDigits } from '../constants/format';

export interface HeaderSelection {
  count: number;
  allSelected: boolean;
  onClose: () => void;
  onSelectAll: () => void;
}

export interface HeaderBarProps {
  /** Right-side IconButtons. Omit for a brand-only header. */
  actions?: React.ReactNode;
  /** When set, the header swaps to the multi-select layout. */
  selection?: HeaderSelection;
  /** Kept for call-site compatibility; the new mark is still. */
  cruising?: boolean;
}

export function HeaderBar({ actions, selection }: HeaderBarProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  if (selection) {
    return (
      <View style={styles.bar}>
        <IconButton icon="close" accessibilityLabel="خروج از انتخاب" onPress={selection.onClose} />
        <Text style={styles.selectedText} numberOfLines={1} maxFontSizeMultiplier={type.maxFontSizeMultiplier} accessibilityLiveRegion="polite">
          {`${toFaDigits(selection.count)} انتخاب شده`}
        </Text>
        <IconButton
          icon="select"
          accessibilityLabel={selection.allSelected ? 'همه انتخاب شدند' : 'انتخاب همه'}
          selected={selection.allSelected}
          color={selection.allSelected ? colors.accentText : colors.text}
          onPress={selection.onSelectAll}
        />
      </View>
    );
  }

  return (
    <View style={styles.bar}>
      <View style={styles.brand}>
        <EdrisMark size={34} />
        <View style={styles.brandText}>
          <Text
            style={styles.brandTitle}
            accessibilityRole="header"
            numberOfLines={1}
            maxFontSizeMultiplier={type.maxFontSizeMultiplier}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            Edris Downloader
          </Text>
          <Text style={styles.brandSubtitle} numberOfLines={1} maxFontSizeMultiplier={type.maxFontSizeMultiplier}>
            دانلودر ادریس
          </Text>
        </View>
      </View>
      <View style={styles.actions}>{actions}</View>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    // minHeight + vertical padding, like Screen's header: at a large system font the two
    // brand lines grow and the bar must grow with them, never spill over the content below.
    bar: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      backgroundColor: c.bg,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    // zIndex: the mark flies over the action buttons when tapped.
    brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingStart: spacing.sm, zIndex: 1 },
    brandText: { flex: 1, flexShrink: 1, minWidth: 0, justifyContent: 'center' },
    brandTitle: { ...type.brand, fontSize: type.size.xl, lineHeight: type.lineHeight.xl, letterSpacing: 0.2, color: c.text, flexShrink: 1, textAlign: 'right' },
    brandSubtitle: { ...type.body, fontSize: type.size.xs, lineHeight: type.lineHeight.xs, color: c.textMuted, flexShrink: 1, textAlign: 'right' },
    actions: { flexDirection: 'row', alignItems: 'center' },
    selectedText: { ...type.bodyStrong, fontSize: type.size.xl, lineHeight: type.lineHeight.xl, color: c.text, flex: 1, minWidth: 0, marginStart: spacing.xs },
  });
