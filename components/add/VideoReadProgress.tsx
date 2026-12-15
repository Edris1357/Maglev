import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, lineHeightFor, spacing, type } from '../../constants/theme';
import { toFaDigits } from '../../constants/format';
import { VIDEO_READ_OVERALL_MS, videoReadStage, type VideoReadKind } from '../../utils/videoSites';
import { Button, ProgressBar } from '../ui';
import { PixelIcon } from '../PixelIcon';

interface Props {
  /** Which read is running: a video page, a guess on an unlisted page, a playlist, or the reader update. */
  kind?: VideoReadKind;
  onCancel: () => void;
}

function clock(ms: number): string {
  const s = Math.floor(ms / 1000);
  return toFaDigits(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`);
}

/**
 * The reading block of a video page: the stage the read is in (by the native attempt windows), how long it has
 * taken, and the cap it ends by. A read is never a silent spinner: it answers, or it ends on an error with a
 * retry, and Cancel stops the read itself.
 */
export function VideoReadProgress({ kind = 'video', onCancel }: Props) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(colors, fontScale), [colors, fontScale]);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Date.now() - startedAt), 1000);
    return () => clearInterval(timer);
  }, [kind]);

  const stage = videoReadStage(elapsed, kind);
  const capNote =
    kind === 'video' || kind === 'playlist'
      ? `حداکثر ${toFaDigits(Math.round(VIDEO_READ_OVERALL_MS / 1000))} ثانیه صبر می‌کنیم؛ بعد از آن خطا نشان داده می‌شود.`
      : kind === 'update'
        ? 'خوانندهٔ تازه از GitHub گرفته می‌شود؛ لغو، دانلود را متوقف می‌کند.'
        : null;

  return (
    <View style={styles.centered} accessibilityLiveRegion="polite">
      <Text style={styles.heading} maxFontSizeMultiplier={type.maxFontSizeMultiplier}>
        {stage}
      </Text>
      <View style={styles.loadingBar}>
        <ProgressBar indeterminate decorative />
      </View>
      <View style={styles.row}>
        <PixelIcon name="clock" size={16} color={colors.textMuted} />
        <Text style={styles.timer} accessibilityLabel={`${toFaDigits(Math.floor(elapsed / 1000))} ثانیه`}>
          {clock(elapsed)}
        </Text>
      </View>
      {capNote ? <Text style={styles.body}>{capNote}</Text> : null}
      <Button label="لغو" variant="ghost" onPress={onCancel} />
    </View>
  );
}

const makeStyles = (c: ThemeColors, fontScale = 1) =>
  StyleSheet.create({
    // Vertical padding keeps the heading clear of the header title above and the cancel button clear of the
    // bottom inset, however large the system font makes the centred block. The heading wraps inside the
    // padding instead of spilling: it is centred, stretched, and capped like the other status headings.
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.lg,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xl,
    },
    heading: {
      ...type.bodyStrong,
      fontSize: type.size.xl,
      lineHeight: lineHeightFor(type.size.xl, fontScale, type.maxFontSizeMultiplier),
      color: c.text,
      textAlign: 'center',
      alignSelf: 'stretch',
    },
    loadingBar: { width: '70%' },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    body: {
      ...type.body,
      fontSize: type.size.md,
      lineHeight: lineHeightFor(type.size.md, fontScale),
      color: c.textMuted,
      textAlign: 'center',
      alignSelf: 'stretch',
    },
    timer: {
      ...type.mono,
      fontSize: type.size.sm,
      lineHeight: lineHeightFor(type.size.sm, fontScale),
      color: c.textMuted,
    },
  });
