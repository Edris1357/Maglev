import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, radius, spacing, touch, type } from '../../constants/theme';
import { PixelIcon, type PixelIconName } from '../PixelIcon';
import { Button, PressableScale } from '../ui';
import { empty } from '../../constants/copy';
import { toFaDigits } from '../../constants/format';

export interface TeachingEmptyStateProps {
  /** Opens the add screen, where a link can be typed or pasted. The main button. */
  onAdd: () => void;
  onOpenFile: () => void;
  /** Opens Search. */
  onSearch: () => void;
  /** Opens the in-app Browser. */
  onBrowse: () => void;
  /** Search sources switched on, for the Search tile's subtitle. */
  searchSources: number;
}

function FinderTile({ icon, title, subtitle, onPress }: { icon: PixelIconName; title: string; subtitle: string; onPress: () => void }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
      containerStyle={styles.tileOuter}
      style={styles.finder}
    >
      <PixelIcon name={icon} size={24} color={colors.download} />
      <Text style={styles.finderTitle}>{title}</Text>
      <Text style={styles.finderSub}>{subtitle}</Text>
    </PressableScale>
  );
}

/** Shown when there are no transfers. Teaches the ways to add one: a link, a .torrent file, or finding something. */
export function TeachingEmptyState({ onAdd, onOpenFile, onSearch, onBrowse, searchSources }: TeachingEmptyStateProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const hint = empty.transfers.shareHint;
  return (
    // Scrollable, not a fixed centred column: with the clipboard card above and a large
    // system font the content is taller than the space left, and a centred column then
    // overflows both ways — the icon tile rides up over the clipboard card's buttons and
    // the share hint slides under the floating add button and tab bar. flexGrow keeps it
    // centred when it fits and lets it scroll when it does not.
    <ScrollView style={styles.scroll} contentContainerStyle={styles.root} testID="transfers-empty" showsVerticalScrollIndicator={false}>
      <View style={styles.tile}>
        <PixelIcon name="transfers" size={24} color={colors.textMuted} />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {empty.transfers.none.title}
      </Text>
      <Text style={styles.body}>{empty.transfers.none.body}</Text>
      <View style={styles.actions}>
        <Button label="افزودن لینک" icon="link" fullWidth onPress={onAdd} />
        <Button label="بازکردن فایل .torrent" icon="file" variant="ghost" fullWidth onPress={onOpenFile} />
      </View>
      <View style={styles.divider}>
        <View style={styles.rule} />
        <Text style={styles.dividerLabel}>یا چیزی پیدا کنید</Text>
        <View style={styles.rule} />
      </View>
      <View style={styles.finders}>
        <FinderTile icon="search" title="جستجو" subtitle={`${toFaDigits(searchSources)} منبع هم‌زمان`} onPress={onSearch} />
        <FinderTile icon="network" title="مرورگر" subtitle="پیداکردن ویدیوها در صفحه" onPress={onBrowse} />
      </View>
      <View style={styles.hint} accessible accessibilityLabel={hint}>
        <PixelIcon name="share" size={16} color={colors.textMuted} />
        <Text style={styles.hintText}>
          {/* The two words to look for in the other app's menus stand out. */}
          {hint.split(/(«اشتراک‌گذاری»|دانلودر ادریس)/).map((part, i) =>
            i % 2 === 1 ? <Text key={i} style={styles.hintStrong}>{part}</Text> : part,
          )}
        </Text>
      </View>
    </ScrollView>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    // paddingBottom also clears the floating add button (56 tall, spacing.lg above the tab
    // bar) so the finder tiles and hint never slide under it at a large font scale.
    scroll: { flex: 1 },
    root: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxl, paddingTop: spacing.xl, paddingBottom: spacing.xl + 56 + spacing.lg },
    tile: {
      width: 56,
      height: 56,
      borderRadius: radius.lg,
      backgroundColor: c.surfaceRaised,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { ...type.bodyStrong, fontSize: type.size.xl, lineHeight: type.lineHeight.xl, color: c.text, marginTop: spacing.lg, textAlign: 'center' },
    body: { ...type.body, fontSize: type.size.md, lineHeight: type.lineHeight.md, color: c.textMuted, marginTop: spacing.sm, textAlign: 'center', maxWidth: 300 },
    actions: { marginTop: spacing.xl, alignSelf: 'stretch', gap: spacing.sm },
    divider: { marginTop: spacing.xl, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    rule: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: c.border },
    dividerLabel: { ...type.body, fontSize: type.size.sm, lineHeight: type.lineHeight.sm, color: c.textMuted },
    finders: { marginTop: spacing.lg, alignSelf: 'stretch', flexDirection: 'row', gap: spacing.md },
    tileOuter: { flex: 1 },
    finder: {
      minHeight: touch.min,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.sm,
      borderRadius: radius.lg,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
    },
    finderTitle: { ...type.bodyStrong, fontSize: type.size.base, lineHeight: type.lineHeight.base, color: c.text, textAlign: 'center' },
    hint: { marginTop: spacing.xxl, minHeight: touch.min, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
    hintText: { ...type.body, fontSize: type.size.sm, lineHeight: type.lineHeight.sm, color: c.textMuted, textAlign: 'center', flexShrink: 1 },
    hintStrong: { ...type.bodyStrong, color: c.text },
    finderSub: { ...type.body, fontSize: type.size.sm, lineHeight: type.lineHeight.sm, color: c.textMuted, textAlign: 'center' },
  });
