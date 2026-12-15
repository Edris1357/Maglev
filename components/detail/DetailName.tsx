import React, { useCallback, useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, TextLayoutEvent, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, touch, type } from '../../constants/theme';
import { longNameCopy } from '../../constants/copy';
import { PressableScale } from '../ui/PressableScale';

/**
 * Which way a file name reads, from its first strong character: a Latin name is LTR even
 * inside the RTL page, a Persian/Arabic name stays RTL. Digits and punctuation do not decide,
 * so "720p.mp4" is LTR and "۱۲۳ فیلم" is RTL.
 */
export function nameDirection(name: string): 'ltr' | 'rtl' {
  for (const ch of name) {
    if (/[A-Za-zÀ-ɏ]/.test(ch)) return 'ltr';
    if (/[֐-࿿]/.test(ch)) return 'rtl';
  }
  return 'ltr';
}

const MAX_LINES = 3;

/**
 * The detail page's file-name heading. Like the shared LongName (up to 3 lines, then
 * "نمایش بیشتر"), but direction-aware: a Latin name is laid out LTR and aligned to the
 * left so its words and numbers keep their order and break cleanly, instead of being
 * right-aligned line by line inside the RTL page. The line height is the central 1.72x token,
 * which RN scales with the system font, so a large font never squeezes Persian ascenders.
 */
export function DetailName({ name, accessibilityLabel, testID }: { name: string; accessibilityLabel?: string; testID?: string }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const dir = nameDirection(name);
  // Zero-width spaces after _ and - give a long Latin name clean break points;
  // the accessibility label below still carries the untouched name.
  const shown = dir === 'ltr' ? name.replace(/([_-])/g, '$1\u200b') : name;
  const textStyle = [
    styles.title,
    {
      writingDirection: dir,
      textAlign: dir === 'ltr' ? ('left' as const) : ('right' as const),
      lineHeight: type.lineHeight.xl,
    },
  ];
  const measureKey = `${width}:${fontScale}:${dir}:${name}`;
  const [measured, setMeasured] = useState<{ key: string; lines: number } | null>(null);
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === name;
  const overflows = measured?.key === measureKey && measured.lines > MAX_LINES;

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    setWidth((prev) => (prev === w ? prev : w));
  }, []);
  const onMeasure = useCallback(
    (e: TextLayoutEvent) => setMeasured({ key: measureKey, lines: e.nativeEvent.lines.length }),
    [measureKey],
  );

  if (!name) return null;
  return (
    <View onLayout={onLayout} testID={testID}>
      {width > 0 ? (
        <View key={measureKey} style={styles.measure} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={textStyle} onTextLayout={onMeasure} accessible={false}>
            {shown}
          </Text>
        </View>
      ) : null}
      <Text
        style={textStyle}
        numberOfLines={open ? undefined : MAX_LINES}
        ellipsizeMode="tail"
        accessibilityRole="header"
        accessibilityLabel={accessibilityLabel ?? name}
      >
        {shown}
      </Text>
      {overflows ? (
        <PressableScale
          onPress={() => setOpenFor(open ? null : name)}
          accessibilityRole="button"
          accessibilityLabel={open ? longNameCopy.less : longNameCopy.more}
          accessibilityState={{ expanded: open }}
          style={styles.toggle}
          testID={testID ? `${testID}-toggle` : undefined}
        >
          <Text style={styles.toggleText}>{open ? longNameCopy.less : longNameCopy.more}</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    title: { ...type.monoBold, fontSize: type.size.xl, color: c.text },
    measure: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0 },
    toggle: { alignSelf: 'flex-start', minHeight: touch.min, minWidth: touch.min, justifyContent: 'center' },
    toggleText: { ...type.bodyStrong, fontSize: type.size.base, color: c.accentText },
  });
