import React, { useCallback, useEffect, useRef, useState } from 'react';
import { I18nManager, LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView, ScrollViewInstance, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { alpha, spacing } from '../constants/theme';
import { Chip } from './ui';
import { FILTERS, TransferFilter } from './transfers/model';

export interface FilterPillsProps {
  value: TransferFilter;
  counts: Record<TransferFilter, number>;
  onChange: (f: TransferFilter) => void;
}

/** Opacity of the cover strips on the end edge, start to end (no gradient library). */
const FADE_STEPS = [0.2, 0.45, 0.7, 0.92] as const;

/**
 * The filter chips in one horizontal row. In RTL the row starts at the right (همه first) and
 * scrolls towards the left; the fade strip on the end edge (left in RTL) says there are more
 * pills until the row is scrolled to its end.
 *
 * Scroll offsets are physical: in RTL the start of the row is the largest offset and the end
 * is offset 0, the mirror of LTR. The end test below uses that directly instead of measuring
 * travel from the first offset seen — the first scroll event can fire before the native view
 * settles at the RTL start, which used to leave the fade hidden mid-row.
 */
export function FilterPills({ value, counts, onChange }: FilterPillsProps) {
  const { colors } = useTheme();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const frames = useRef(new Map<TransferFilter, { x: number; width: number }>());
  const viewport = useRef(0);
  const offset = useRef<number | null>(null);
  const settled = useRef(false);
  const [atEnd, setAtEnd] = useState(false);

  const updateAtEnd = useCallback((x: number, contentWidth: number) => {
    const max = contentWidth - viewport.current;
    const end = max <= spacing.sm || (I18nManager.isRTL ? x <= spacing.sm : x >= max - spacing.sm);
    setAtEnd((prev) => (prev === end ? prev : end));
  }, []);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize } = e.nativeEvent;
      offset.current = contentOffset.x;
      updateAtEnd(contentOffset.x, contentSize.width);
    },
    [updateAtEnd],
  );

  // Once the content first has a size, park the row at its start (the right in RTL). The native
  // view usually does this itself; doing it here too covers a first layout that measured the
  // chips narrower than they settled at a large font scale, which left the row mid-scroll with
  // the first chips cut off. Only the first sizing: later count changes never move the row.
  const onContentSizeChange = useCallback(
    (contentWidth: number) => {
      if (settled.current || contentWidth <= 0) return;
      settled.current = true;
      if (I18nManager.isRTL) scrollRef.current?.scrollToEnd({ animated: false });
      else scrollRef.current?.scrollTo({ x: 0, animated: false });
      updateAtEnd(I18nManager.isRTL ? contentWidth : 0, contentWidth);
    },
    [updateAtEnd],
  );

  // A filter chosen elsewhere (an assistant link) can sit off-screen: bring its chip fully into
  // view. A chip the user just tapped is already visible, so the row does not move under them.
  useEffect(() => {
    const frame = frames.current.get(value);
    if (!frame || offset.current === null || viewport.current <= 0) return;
    const x = offset.current;
    const pad = spacing.lg;
    if (frame.x < x + pad) scrollRef.current?.scrollTo({ x: Math.max(0, frame.x - pad), animated: true });
    else if (frame.x + frame.width > x + viewport.current - pad)
      scrollRef.current?.scrollTo({ x: frame.x + frame.width - viewport.current + pad, animated: true });
  }, [value]);

  const onChipLayout = useCallback(
    (id: TransferFilter) =>
      (e: LayoutChangeEvent) => {
        const { x, width } = e.nativeEvent.layout;
        frames.current.set(id, { x, width });
      },
    [],
  );

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        style={styles.scroll}
        scrollEventThrottle={64}
        onScroll={onScroll}
        onContentSizeChange={onContentSizeChange}
        onLayout={(e) => {
          viewport.current = e.nativeEvent.layout.width;
        }}
      >
        {FILTERS.map((f) => (
          // flexShrink 0: a chip never squeezes its label to fit the row; the row scrolls instead.
          <View key={f.id} style={styles.chipWrap} onLayout={onChipLayout(f.id)}>
            <Chip label={f.label} count={counts[f.id]} selected={value === f.id} onPress={() => onChange(f.id)} />
          </View>
        ))}
      </ScrollView>
      {atEnd ? null : (
        <View pointerEvents="none" style={styles.fade}>
          {FADE_STEPS.map((a) => (
            <View key={a} style={{ flex: 1, backgroundColor: alpha(colors.bg, a) }} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  // The fade sits on the end edge (left in RTL, right in LTR). A plain row lays the strips
  // from the start side, so the most opaque strip lands on the end edge in both directions.
  fade: { position: 'absolute', top: 0, bottom: 0, end: 0, width: 32, flexDirection: 'row' },
  row: { paddingStart: spacing.lg, paddingEnd: spacing.lg, paddingVertical: spacing.sm, gap: spacing.sm, alignItems: 'center' },
  chipWrap: { flexShrink: 0 },
});
