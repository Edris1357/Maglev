import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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
    // A ScrollView, not a centred View: a flex column with justifyContent 'center' splits any overflow
    // evenly above and below its container, so at a large system font the stage heading climbed over
    // the header and into the status bar. Here the content is at least as tall as the viewport
    // (flexGrow) and centred inside that, and anything taller simply scrolls down from below the
    // header — it can never paint above its own top edge.
    <ScrollView style={styles.fill} contentContainerStyle={styles.centered} showsVerticalScrollIndicator={false} accessibilityLiveRegion="polite">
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
    </ScrollView>
  );
}

const makeStyles = (c: ThemeColors, fontScale = 1) =>
  StyleSheet.create({
    fill: { flex: 1 },
    // flexGrow, not flex: the content fills the viewport when it fits (so justifyContent centres it)
    // and grows past it when it does not, scrolling instead of overflowing over the header. The
    // vertical padding is the closest the heading ever gets to the header and the cancel button to
    // the bottom edge, however large the system font makes the block. The heading wraps inside the
    // padding instead of spilling: it is centred, stretched, and capped like the other status headings.
    centered: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.lg,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xxxl,
    },
    heading: {
      ...type.bodyStrong,
      fontSize: type.size.xl,
      lineHeight: lineHeightFor(type.size.xl, fontScale, type.maxFontSizeMultiplier),
      color: c.text,
      textAlign: 'center',
      alignSelf: 'stretch',
    },
    // Capped so the bar stays a bar on a wide screen instead of stretching edge to edge.
    loadingBar: { width: '70%', maxWidth: 340 },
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
