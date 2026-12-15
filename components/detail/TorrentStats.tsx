import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../constants/theme';
import { formatBytes, formatEta, formatSpeed, toFaDigits } from '../../constants/format';
import { networkCopy } from '../../constants/copy';
import type { TimingInput } from '../../utils/stats/format';
import { StatGrid } from './StatGrid';
import { TimingRow } from './TimingRow';

export interface TorrentStatsProps {
  downBps: number;
  upBps: number;
  etaSecs: number;
  ratio: number;
  peersLive: number;
  peersSeen: number | null;
  /** Of `peersLive`, peers on mobile data for Boost. */
  peersMobile?: number;
  totalBytes: number;
  timing: TimingInput;
}

/**
 * The torrent page's Detailed numbers (the six boxes and the Timing row), as one component so the
 * page and the preview in the Download page sheet draw the same thing. The row sits under the grid with the grid's own gap.
 */
export function TorrentStats(p: TorrentStatsProps) {
  const { colors } = useTheme();
  const peers = p.peersSeen == null ? toFaDigits(p.peersLive) : `${toFaDigits(p.peersLive)}/${toFaDigits(p.peersSeen)}`;
  const mobile = p.peersMobile ?? 0;
  return (
    <View style={styles.wrap}>
      <StatGrid
        stats={[
          { label: 'دانلود', value: formatSpeed(p.downBps), tint: colors.download },
          { label: 'بارگذاری', value: formatSpeed(p.upBps), tint: colors.upload },
          { label: 'زمان باقی‌مانده', value: p.etaSecs > 0 ? formatEta(p.etaSecs) : '—' },
          { label: 'نسبت', value: p.ratio >= 0 ? toFaDigits(p.ratio.toFixed(2)) : '—' },
          { label: 'همتاها', value: peers, note: mobile > 0 ? networkCopy.boost.connectionsOnMobile(mobile) : undefined },
          { label: 'حجم', value: p.totalBytes > 0 ? formatBytes(p.totalBytes) : '—' },
        ]}
      />
      <TimingRow timing={p.timing} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
});
