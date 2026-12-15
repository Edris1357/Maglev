import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import type { TorrentState } from 'maglev-engine';
import { IconActionRow, ListRow, Sheet, Toggle } from '../ui';
import { spacing } from '../../constants/theme';
import { entrySubtitle, type EntryMode } from '../subtitles/flow';
import { FIND_SUBTITLES } from '../../utils/subtitles/copy';
import { notificationsCopy } from '../../constants/copy';

interface Props {
  visible: boolean;
  onClose: () => void;
  state: TorrentState;
  onCopyMagnet: () => void;
  onShareMagnet: () => void;
  onSaveTorrent: () => void;
  onSpeedLimit: () => void;
  onMove: () => void;
  /** Short summary of the per-torrent limit, or undefined when none is set. */
  limitSummary?: string;
  onOpenFolder: () => void;
  onDelete: () => void;
  /** Opens the رفع مشکل‌ها sheet (the caller closes this menu first). */
  onFixProblems: () => void;
  /** Find subtitles…: finished with exactly one video. Default hidden. */
  subtitles?: EntryMode;
  onFindSubtitles?: () => void;
  /** Show in notifications: left out unless the torrent is unfinished. */
  follow?: { on: boolean; onChange: (on: boolean) => void };
}

/** Detail overflow: four quick actions, then the settings-like rows, then رفع مشکل‌ها. */
export function TorrentMoreSheet({
  visible,
  onClose,
  state,
  onCopyMagnet,
  onShareMagnet,
  onSaveTorrent,
  onSpeedLimit,
  onMove,
  limitSummary,
  onOpenFolder,
  onDelete,
  onFixProblems,
  subtitles = 'hidden',
  onFindSubtitles,
  follow,
}: Props) {
  const busy = state === 'CHECKING' || state === 'INITIALIZING' || state === 'MOVING';
  const styles = useMemo(() => makeStyles(), []);
  return (
    <Sheet visible={visible} onClose={onClose} title="گزینه‌های تورنت">
      <IconActionRow
        actions={[
          { key: 'folder', icon: 'folder', label: 'پوشه', onPress: onOpenFolder },
          { key: 'share', icon: 'share', label: 'اشتراک‌گذاری', onPress: onShareMagnet },
          { key: 'copy', icon: 'magnet', label: 'کپی لینک', onPress: onCopyMagnet },
          { key: 'delete', icon: 'trash', label: 'پاک‌کردن', destructive: true, onPress: onDelete },
        ]}
      />
      <ListRow title="محدودیت سرعت" value={limitSummary ?? 'بدون حد'} icon="speed-limit" onPress={onSpeedLimit} />
      {follow ? (
        <ListRow
          title={notificationsCopy.followTitle}
          subtitle={notificationsCopy.followBody}
          icon="bell"
          accessory={<Toggle value={follow.on} onValueChange={follow.onChange} accessibilityLabel={notificationsCopy.followTitle} />}
        />
      ) : null}
      <ListRow
        title="جابه‌جایی به…"
        subtitle={state === 'MOVING' ? 'در حال جابه‌جایی' : busy ? 'منتظر بمانید گام فعلی تمام شود' : undefined}
        icon="move"
        disabled={busy}
        onPress={onMove}
      />
      {subtitles !== 'hidden' ? (
        <ListRow
          title={FIND_SUBTITLES}
          subtitle={entrySubtitle(subtitles)}
          icon="file-doc"
          disabled={subtitles !== 'enabled'}
          onPress={onFindSubtitles}
        />
      ) : null}
      <ListRow
        title="ذخیرهٔ فایل .torrent"
        subtitle={state === 'INITIALIZING' ? 'وقتی جزئیات تورنت بارگذاری شد در دسترس است' : undefined}
        icon="file"
        disabled={state === 'INITIALIZING' || state === 'MOVING'}
        onPress={onSaveTorrent}
      />
      <View style={styles.gap} />
      <ListRow title="رفع مشکل‌ها…" icon="recheck" onPress={onFixProblems} />
    </Sheet>
  );
}

interface FixProps {
  visible: boolean;
  onClose: () => void;
  state: TorrentState;
  /** Whole seconds until "یافتن همتاهای بیشتر" is allowed again, or 0. */
  retryInSecs: number;
  onRecheck: () => void;
  onReannounce: () => void;
  /** The SD card is gone, so Recheck is off. */
  storageGone?: boolean;
}

/** Second sheet of the torrent menu: بررسی دوبارهٔ فایل‌ها and یافتن همتاهای بیشتر. */
export function FixProblemsSheet({ visible, onClose, state, retryInSecs, onRecheck, onReannounce, storageGone = false }: FixProps) {
  const canReannounce = state === 'DOWNLOADING' || state === 'SEEDING';
  const waiting = canReannounce && retryInSecs > 0;
  const peersSubtitle = waiting
    ? `تلاش دوباره در ${retryInSecs} ثانیه`
    : canReannounce
      ? 'اکنون دوباره از ردیاب‌ها می‌پرسد'
      : 'هنگام دانلود یا اشتراک‌گذاری در دسترس است';
  return (
    <Sheet visible={visible} onClose={onClose} title="رفع مشکل‌ها" subtitle="وقتی دانلودی گیر کرده یا فایلی اشتباه به نظر می‌رسد از این‌ها استفاده کنید.">
      <ListRow
        title="بررسی دوبارهٔ فایل‌ها"
        subtitle={storageGone ? "کارت SD آنجا نیست." : 'هر قطعه را با تورنت بررسی می‌کند'}
        icon="recheck"
        disabled={state === 'INITIALIZING' || state === 'CHECKING' || state === 'MOVING' || storageGone}
        onPress={onRecheck}
      />
      <ListRow title="یافتن همتاهای بیشتر" subtitle={peersSubtitle} icon="reannounce" disabled={!canReannounce || waiting} onPress={onReannounce} />
    </Sheet>
  );
}

const makeStyles = () => StyleSheet.create({ gap: { height: spacing.sm } });
