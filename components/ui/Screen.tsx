import React, { useMemo } from 'react';
import { I18nManager, ScrollView, StyleSheet, Text, View, ViewStyle, StyleProp, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
  const styles = useMemo(() => makeStyles(colors, fontScale), [colors, fontScale]);
  const hasHeader = !!title || !!onBack || !!actions;
  return (
    <SafeAreaView style={styles.root} edges={edges} testID={testID}>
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
              numberOfLines={1}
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
          <View style={styles.actions}>{actions}</View>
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
    header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
    title: {
      ...type.heading,
      fontSize: type.size.xl,
      lineHeight: lineHeightFor(type.size.xl, fontScale, type.maxFontSizeMultiplier),
      color: c.text,
      flex: 1,
      minWidth: 0,
      marginStart: spacing.xs,
    },
    titleNoBack: { marginStart: spacing.sm },
    spacer: { flex: 1 },
    actions: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
  });
