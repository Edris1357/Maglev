import React, { useMemo } from 'react';
import { I18nManager, ScrollView, StyleSheet, Text, View, ViewStyle, StyleProp, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, lineHeightFor, spacing, type } from '../../constants/theme';
import { IconButton } from './IconButton';
import { ScreenTitleTrace } from '../debug/UiTraceHost';
import { uiTraceOn } from '../../utils/debug/uiTrace';

export interface ScreenProps {
  /** Leave it out to keep back and actions with no title, when the screen shows its own heading. */
  title?: string;
  /** What a screen reader says for the title, when it should say more than the title shows (a name and a state). */
  titleAccessibilityLabel?: string;
  onBack?: () => void;
  /** Right-side header actions (IconButtons). */
  actions?: React.ReactNode;
  scroll?: boolean;
  /** Safe-area edges to pad. Default: top + left/right (tab bars own the bottom). */
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  contentStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  testID?: string;
}

/**
 * The least top padding a screen ever gets, in dp. The window draws behind the status bar, so the real
 * top inset is what keeps the header clear of the clock and the status icons. That inset can still read
 * as zero for a frame (before the native metrics land) or on a device that reports it late, and a header
 * painted under the status bar is unreadable, so the top padding is the larger of the real inset and this
 * floor. 28 dp covers the usual status-bar height; on a phone whose real inset is larger the real value
 * wins and nothing is added, so normal phones never get the distance twice.
 */
const MIN_TOP_INSET = 28;

export function Screen({
  title,
  titleAccessibilityLabel,
  onBack,
  actions,
  scroll = false,
  edges = ['top', 'left', 'right'],
  contentStyle,
  children,
  testID,
}: ScreenProps) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(colors, fontScale), [colors, fontScale]);
  const hasHeader = !!title || !!onBack || !!actions;
  // The top edge is padded here, not by the native SafeAreaView: the native view can only add the inset
  // it is given, and the floor above needs the larger of the two. Leaving 'top' in the native edges as
  // well would stack the real inset on top of this padding and double the distance on normal phones.
  const padTop = edges.includes('top');
  const nativeEdges = useMemo(() => edges.filter((edge) => edge !== 'top'), [edges]);
  const topInset = padTop ? Math.max(insets.top, MIN_TOP_INSET) : 0;
  return (
    <SafeAreaView style={[styles.root, { paddingTop: topInset }]} edges={nativeEdges} testID={testID}>
      {uiTraceOn() ? <ScreenTitleTrace title={title} /> : null}
      {hasHeader ? (
        <View style={styles.header}>
          {onBack ? (
            <View style={I18nManager.isRTL ? styles.mirror : undefined}>
              <IconButton icon="back" onPress={onBack} accessibilityLabel="بازگشت" />
            </View>
          ) : null}
          {title ? (
            <Text
              style={[styles.title, !onBack && styles.titleNoBack]}
              // Two lines, then an ellipsis: a long title wraps cleanly under itself instead of being
              // cut mid-word on one line or pushing the back button and actions out of the header.
              numberOfLines={2}
              ellipsizeMode="tail"
              maxFontSizeMultiplier={type.maxFontSizeMultiplier}
              accessibilityRole="header"
              accessibilityLabel={titleAccessibilityLabel}
            >
              {title}
            </Text>
          ) : (
            // No title: the screen draws its own heading below (a detail screen's name), and an empty
            // heading here would be a stop with nothing to read. The spacer keeps the actions on the right.
            <View style={styles.spacer} />
          )}
          {actions ? <View style={styles.actions}>{actions}</View> : null}
        </View>
      ) : null}
      {scroll ? (
        <ScrollView style={styles.fill} contentContainerStyle={contentStyle} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const makeStyles = (c: ThemeColors, fontScale = 1) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    mirror: { transform: [{ scaleX: -1 }] },
    fill: { flex: 1 },
    // minHeight + vertical padding, never a fixed height: at a large system font the title's line
    // box grows and the header must grow with it, or the Persian glyphs spill over the content below.
    // The hairline under the header keeps it visually separate from the content, so a heading that
    // starts right below the header never reads as part of the header itself.
    header: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.border,
    },
    title: {
      ...type.heading,
      fontSize: type.size.xl,
      lineHeight: lineHeightFor(type.size.xl, fontScale, type.maxFontSizeMultiplier),
      color: c.text,
      flex: 1,
      flexShrink: 1,
      minWidth: 0,
      marginStart: spacing.xs,
    },
    titleNoBack: { marginStart: spacing.sm },
    spacer: { flex: 1 },
    // A gap before the actions, so a long title never touches the first action button.
    actions: { flexDirection: 'row', alignItems: 'center', flexShrink: 0, gap: spacing.xs, marginStart: spacing.sm },
  });
