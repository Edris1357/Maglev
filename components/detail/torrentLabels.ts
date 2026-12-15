import type { PausedBy, TorrentState } from 'maglev-engine';
import type { ThemeColors } from '../../constants/theme';
import { formatSpeed } from '../../constants/format';
import { fileKind } from '../../utils/fileKind';
import { buildMagnet } from './magnet';
import { resolvingLine } from './fileHealthMachine';
import { reasonFor, type BlockContext } from '../../utils/blocks/reasons';
import { faDigits } from '../../utils/faDigits.ts';

export { buildMagnet };

/** Plain-language state label. Paused copy follows the `paused_by` reason the engine reports. */
export function stateLabel(
  state: TorrentState,
  pausedBy: PausedBy | null | undefined,
  extra?: { moveProgress?: number | null; resumesAt?: string | null; resolving?: { peersSeen: number | null; secs: number } | null; blocks?: BlockContext },
): string {
  switch (state) {
    case 'MOVING':
      return extra?.moveProgress != null ? `در حال جابه‌جایی فایل‌ها… ${Math.round(extra.moveProgress * 100)}٪` : 'در حال جابه‌جایی فایل‌ها…';
    case 'INITIALIZING':
      return extra?.resolving ? resolvingLine(extra.resolving.peersSeen, extra.resolving.secs) : 'در حال گرفتن اطلاعات';
    case 'QUEUED':
      return reasonFor('queued', extra?.blocks)!.short;
    case 'DOWNLOADING':
      // Torrents never carry `offline`; the engine's block list says why one is stalled.
      return extra?.blocks?.blocks?.some((b) => b.tag === 'offline') ? reasonFor('offline')!.short : 'در حال دانلود';
    case 'SEEDING':
      return 'تمام · در حال اشتراک‌گذاری';
    case 'CHECKING':
      return 'در حال بررسی';
    case 'ERROR':
      return 'خطا';
    case 'COMPLETED':
      return 'تمام';
    case 'PAUSED': {
      const short = reasonFor(pausedBy, extra?.blocks)?.short ?? 'متوقف‌شده';
      if (pausedBy === 'seed_metered') return `تمام · ${short}`;
      if (pausedBy === 'schedule' && extra?.resumesAt) return `${short} · ادامه در ${extra.resumesAt}`;
      return short;
    }
  }
}

export function stateColor(state: TorrentState, c: ThemeColors): string {
  switch (state) {
    case 'DOWNLOADING':
    case 'MOVING':
      return c.download;
    case 'SEEDING':
    case 'COMPLETED':
      return c.success;
    case 'ERROR':
      return c.danger;
    case 'PAUSED':
      return c.paused;
    default:
      return c.textMuted;
  }
}

export function fileName(path: string): string {
  return path.split('/').pop() || path;
}

export function fileExt(path: string): string {
  const m = /\.([A-Za-z0-9]{1,6})$/.exec(path);
  return m ? `.${m[1].toLowerCase()}` : 'other';
}

/** «۱۴:۲۰» with Persian digits in the device's 24-hour clock for an epoch-ms boundary. Shown to the user. */
export function clockTime(epochMs: number): string {
  const d = new Date(epochMs);
  return faDigits(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
}

export interface MoveFailure {
  text: string;
  /** Offer "انتخاب دوبارهٔ پوشه" next to the message. */
  pickAgain: boolean;
}

/** Plain-English text for a failed move, with the recovery action. */
export function moveFailure(code: string, message?: string): MoveFailure {
  switch (code) {
    case 'PERMISSION':
      return { text: "دانلودر ادریس نمی‌تواند در آن پوشه بنویسد. پوشهٔ دیگری انتخاب کنید.", pickAgain: true };
    case 'DISK_FULL':
      return { text: 'آنجا حافظهٔ آزاد کافی نیست. فضا آزاد کنید یا پوشهٔ دیگری انتخاب کنید.', pickAgain: true };
    case 'NOT_FOUND':
      return { text: 'این تورنت دیگر در فهرست شما نیست.', pickAgain: false };
    case 'UNSUPPORTED':
      return { text: message || "در حال حاضر نمی‌توان این تورنت را جابه‌جا کرد. کمی بعد دوباره تلاش کنید.", pickAgain: true };
    default:
      return { text: message || "فایل‌ها جابه‌جا نشدند. دوباره تلاش کنید.", pickAgain: false };
  }
}

/** Whether a file can be offered for streaming: video and audio only. */
export function isStreamable(path: string): boolean {
  const k = fileKind(path);
  return k === 'video' || k === 'audio';
}

const STREAM_MIN_BYTES = 8 * 1024 * 1024;

export interface StreamReadiness {
  ready: boolean;
  /** Whole percent of the file contiguously available from its start. */
  percent: number;
}

/** "آمادهٔ پخش" when finished, or when the head is large enough and the tail is present. */
export function streamReadiness(file: {
  length: number;
  progressBytes: number;
  streamReadyBytes: number;
  tailReady: boolean;
}): StreamReadiness {
  const done = file.length > 0 && file.progressBytes >= file.length;
  const percent = file.length > 0 ? Math.min(100, Math.floor((file.streamReadyBytes / file.length) * 100)) : 0;
  const need = Math.min(STREAM_MIN_BYTES, file.length * 0.05);
  return { ready: done || (file.streamReadyBytes >= need && file.tailReady), percent };
}

/** "Down ۱ مگابایت/ثانیه · Up ۵۱۲ کیلوبایت/ثانیه" for the limits that are set, or undefined when there are none. */
export function limitText(l: { downBps: number; upBps: number }): string | undefined {
  const parts: string[] = [];
  if (l.downBps > 0) parts.push(`دانلود ${formatSpeed(l.downBps)}`);
  if (l.upBps > 0) parts.push(`بارگذاری ${formatSpeed(l.upBps)}`);
  return parts.length ? parts.join(' · ') : undefined;
}
