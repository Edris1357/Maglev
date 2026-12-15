import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { maglevEngine, type DetailFile, type PausedBy, type TorrentState } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { formatBytes } from '../../constants/format';
import { Banner, Button, ListRow, Sheet } from '../ui';
import { fileName, isStreamable, streamReadiness } from './torrentLabels';
import { banners, notices } from '../../constants/copy';
import { entrySubtitle, type EntryMode } from '../subtitles/flow';
import { FIND_SUBTITLES } from '../../utils/subtitles/copy';

interface DeleteSheetProps {
  visible: boolean;
  name: string;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onRemove: () => void;
  onDeleteFiles: () => void;
  /** The SD card is gone, so deleting files is off. */
  storageGone?: boolean;
}

export function DeleteSheet({ visible, name, busy, error, onClose, onRemove, onDeleteFiles, storageGone = false }: DeleteSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <Sheet visible={visible} onClose={onClose} title="تورنت پاک شود؟" subtitle={name}>
      {error ? <Banner tone="danger" title={banners.detail.deleteFailed.title} body={error} /> : null}
      <View style={styles.stack}>
        <Button label="حذف از فهرست" variant="secondary" fullWidth loading={busy} onPress={onRemove} />
        <Button label="پاک‌کردن با فایل‌ها" variant="danger" fullWidth disabled={busy || storageGone} onPress={onDeleteFiles} />
        {storageGone ? <Text style={styles.hint}>کارت SD آنجا نیست.</Text> : null}
        <Button label="لغو" variant="ghost" fullWidth disabled={busy} onPress={onClose} />
      </View>
    </Sheet>
  );
}

interface RemoveFilesSheetProps {
  visible: boolean;
  /** How many files will be removed. */
  count: number;
  /** Downloaded bytes of those files, which is what the phone gets back. */
  bytes: number;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

/** Confirm sheet for removing files' data from a torrent. There is no undo. */
export function RemoveFilesSheet({ visible, count, bytes, busy, error, onClose, onConfirm }: RemoveFilesSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <Sheet visible={visible} onClose={onClose} title={`${count} فایل حذف شود؟`}>
      {error ? <Banner tone="danger" title={banners.detail.removeFailed.title} body={error} /> : null}
      <Text style={styles.hint}>
        {`${formatBytes(bytes)} را از گوشی‌تان پاک می‌کند و دانلود ${count === 1 ? 'آن' : 'آن‌ها'} را متوقف می‌کند. فایل‌های دیگر ادامه می‌دهند.`}
      </Text>
      <View style={styles.stack}>
        <Button label="حذف" icon="trash" variant="danger" fullWidth loading={busy} onPress={onConfirm} />
        <Button label="لغو" variant="ghost" fullWidth disabled={busy} onPress={onClose} />
      </View>
    </Sheet>
  );
}

interface SavedTorrentSheetProps {
  /** The result of `exportTorrent`, or null when the sheet is closed. */
  saved: { path: string; name: string; folder: string } | null;
  onClose: () => void;
}

/** Shown after "ذخیرهٔ فایل .torrent": where it went, and a Share button. */
export function SavedTorrentSheet({ saved, onClose }: SavedTorrentSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [saved]);

  const share = async () => {
    if (!saved) return;
    try {
      const res = await maglevEngine.shareExportedTorrent(saved.path);
      if (!res.ok) setError(res.debugMessage || notices.inline.shareFailed);
      else onClose();
    } catch {
      setError(notices.inline.shareFailed);
    }
  };

  return (
    <Sheet visible={!!saved} onClose={onClose} title="ذخیره شد" subtitle={saved ? `${saved.folder}/${saved.name}` : undefined}>
      {error ? <Banner tone="danger" title={banners.detail.shareFailed.title} body={error} /> : null}
      <Text style={styles.hint}>فایل ردیاب‌های فعلی این تورنت را نگه می‌دارد.</Text>
      <View style={styles.stack}>
        <Button label="اشتراک‌گذاری" icon="share" variant="secondary" fullWidth onPress={share} />
        <Button label="تمام" variant="ghost" fullWidth onPress={onClose} />
      </View>
    </Sheet>
  );
}

interface FileSheetProps {
  id: string;
  file: DetailFile | null;
  torrentState: TorrentState;
  pausedBy: PausedBy | null;
  /** Resumes the torrent; resolves true on success. */
  onResume: () => Promise<boolean>;
  onNotice: (text: string) => void;
  onClose: () => void;
  /** Find subtitles…: hidden, disabled with "When this file starts" (nothing on disk yet), or enabled. Default hidden. */
  subtitles?: EntryMode;
  onFindSubtitles?: (file: DetailFile) => void;
  /** The file health scan found this file deleted outside Maglev: nothing here can open, share or stream it. */
  missing?: boolean;
}

/** Open and Share for finished files; Stream for video and audio, finished or not. */
export function FileActionsSheet({ id, file, torrentState, pausedBy, onResume, onNotice, onClose, subtitles = 'hidden', onFindSubtitles, missing = false }: FileSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setError(null);
    setBusy(false);
  }, [file]);

  // A deleted file still counts as downloaded to the engine until it is resolved, so missing wins over done.
  const done = !missing && !!file && file.length > 0 && file.progressBytes >= file.length;
  const streamable = !missing && !!file && isStreamable(file.path);
  const skipped = !!file && file.priority === 'skip';
  const moving = torrentState === 'MOVING';
  const readiness = file ? streamReadiness(file) : null;

  const run = async (call: Promise<{ ok: boolean; debugMessage?: string }>, fallback: string) => {
    try {
      const res = await call;
      if (!res.ok) setError(res.debugMessage || fallback);
      else onClose();
    } catch {
      setError(fallback);
    }
  };

  const stream = async () => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const userPaused = torrentState === 'PAUSED' && pausedBy === 'user';
      if (userPaused && !(await onResume())) {
        setError(notices.inline.resumeFailed);
        return;
      }
      const url = await maglevEngine.streamUrl(id, file.index);
      if (!url.ok) {
        setError(url.debugMessage || notices.inline.streamFailed);
        return;
      }
      const res = await maglevEngine.openStream(url.url, url.mime, fileName(file.path));
      if (!res.ok) {
        setError(res.debugMessage || notices.inline.noPlayer);
        return;
      }
      if (userPaused) onNotice(notices.detail.resumedToStream);
      onClose();
    } catch {
      setError(notices.inline.streamFailed);
    } finally {
      setBusy(false);
    }
  };

  const streamSubtitle = skipped
    ? "فایل‌های ردشده پخش جریانی نمی‌شوند. اول اولویت بگذارید."
    : moving
      ? 'منتظر بمانید جابه‌جایی تمام شود'
      : readiness?.ready
        ? 'آمادهٔ پخش'
        : `شروع ممکن است برای بافر متوقف شود (${readiness?.percent ?? 0}٪ آماده)`;

  return (
    <Sheet visible={!!file} onClose={onClose} title={file ? fileName(file.path) : 'فایل'}>
      {error ? <Banner tone="danger" title={banners.detail.actionFailed.title} body={error} /> : null}
      {file && done ? (
        <>
          <ListRow title="باز کردن" icon="file" onPress={() => run(maglevEngine.openFile(id, file.index), 'هیچ برنامه‌ای نمی‌تواند این فایل را باز کند.')} />
          <ListRow title="اشتراک‌گذاری" icon="share" onPress={() => run(maglevEngine.shareFile(id, file.index), 'اشتراک‌گذاری ناموفق بود.')} />
        </>
      ) : null}
      {file && streamable ? (
        <ListRow title="پخش جریانی" subtitle={streamSubtitle} icon="stream" disabled={skipped || moving || busy} onPress={stream} />
      ) : null}
      {file && subtitles !== 'hidden' ? (
        <ListRow
          title={FIND_SUBTITLES}
          subtitle={entrySubtitle(subtitles)}
          icon="file-doc"
          disabled={subtitles !== 'enabled'}
          onPress={() => onFindSubtitles?.(file)}
        />
      ) : null}
      {file && missing ? <Text style={styles.hint}>این فایل بیرون از دانلودر ادریس پاک شده است. بنر این صفحه می‌گوید چه کنید.</Text> : null}
      {file && !missing && !done && !streamable ? <Text style={styles.hint}>وقتی دانلود فایل تمام شد در دسترس است.</Text> : null}
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    stack: { gap: spacing.sm, marginTop: spacing.sm },
    hint: { ...type.body, fontSize: type.size.md, color: c.textMuted, paddingVertical: spacing.md },
  });
