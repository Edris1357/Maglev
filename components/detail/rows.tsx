import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DetailPeer, DetailTracker } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, radius, spacing, type } from '../../constants/theme';
import { formatSpeed } from '../../constants/format';
import { IconButton } from '../ui';


export function PeerRow({ peer }: { peer: DetailPeer }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.listItem} accessible accessibilityLabel={`${peer.addr}, ${peer.client || 'برنامهٔ نامشخص'}`}>
      <Text style={styles.name} numberOfLines={1}>{peer.addr}</Text>
      <Text style={[styles.meta, peer.client ? styles.metaLtr : styles.metaRtl]} numberOfLines={1}>{peer.client || 'برنامهٔ نامشخص'}</Text>
      <View style={styles.speeds}>
        <Text style={[styles.speed, { color: colors.download }]}>↓ {formatSpeed(peer.downBps)}</Text>
        <Text style={[styles.speed, { color: colors.upload }]}>↑ {formatSpeed(peer.upBps)}</Text>
      </View>
    </View>
  );
}

export function TrackerRow({ tracker, onRemove }: { tracker: DetailTracker; onRemove?: (tracker: DetailTracker) => void }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.trackerItem}>
      <Text style={styles.trackerUrl} selectable>{tracker.url}</Text>
      {onRemove ? (
        <IconButton
          icon="trash"
          color={colors.danger}
          accessibilityLabel={`حذف ردیاب ${tracker.url}`}
          onPress={() => onRemove(tracker)}
        />
      ) : null}
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      marginBottom: spacing.sm,
      paddingStart: spacing.xs,
    },
    press: { flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingEnd: spacing.md, paddingVertical: spacing.sm, gap: spacing.sm },
    body: { flex: 1 },
    name: { ...type.mono, fontSize: type.size.md, color: c.text, writingDirection: 'ltr', textAlign: 'left' },
    skipped: { color: c.textMuted },
    meta: { ...type.mono, fontSize: type.size.xs, color: c.textMuted, marginTop: 2 },
    metaLtr: { writingDirection: 'ltr', textAlign: 'left' },
    metaRtl: { writingDirection: 'rtl', textAlign: 'right' },
    bar: { marginTop: spacing.sm },
    listItem: {
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    trackerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      marginBottom: spacing.sm,
      paddingStart: spacing.md,
      paddingEnd: spacing.xs,
      minHeight: 56,
    },
    trackerUrl: { ...type.mono, fontSize: type.size.md, color: c.text, flex: 1, minWidth: 0, paddingVertical: spacing.sm, writingDirection: 'ltr', textAlign: 'left' },
    speeds: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xs, marginTop: spacing.xs },
    speed: { ...type.mono, fontSize: type.size.sm },
  });
