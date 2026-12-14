import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, spacing, type } from '../constants/theme';
import { IconButton } from './ui';
import { EdrisMark } from './brand/EdrisMark';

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
        <IconButton icon="close" accessibilityLabel="Exit selection" onPress={selection.onClose} />
        <Text style={styles.selectedText} accessibilityLiveRegion="polite">
          {`${selection.count} selected`}
        </Text>
        <IconButton
          icon="select"
          accessibilityLabel={selection.allSelected ? 'All selected' : 'Select all'}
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
        <Text
          style={styles.brandTitle}
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          Edris Downloader
        </Text>
      </View>
      <View style={styles.actions}>{actions}</View>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    bar: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.sm,
      backgroundColor: c.bg,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    // zIndex: the mark flies over the action buttons when tapped.
    brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingLeft: spacing.sm, zIndex: 1 },
    brandTitle: { ...type.brand, fontSize: type.size.xl, letterSpacing: 0.2, color: c.text, flexShrink: 1 },
    actions: { flexDirection: 'row', alignItems: 'center' },
    selectedText: { ...type.bodyStrong, fontSize: type.size.xl, color: c.text, flex: 1, marginLeft: spacing.xs },
  });
