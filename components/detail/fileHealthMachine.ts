// فایل‌ها تغییر کرده‌اند outside Maglev, the به انتخاب شما نیاز دارد answers, plus the copy for the
// storage-gone and looking-for-metadata health banners.
// Pure: no React, no IO. The detail screen runs the effects.
// Anything not in the transition table is a no-op.

import { banners, existingFilesCopy, longerFileCopy } from '../../constants/copy.ts';
import { toFaDigits } from '../../constants/format.ts';

export type ResolveAction = 'stop' | 'again' | 'folder' | 'recheck' | 'skip_mismatch' | 'replace_mismatch';

/**
 * `missing`, `foreign` and `mismatch` are به انتخاب شما نیاز دارد: files deleted outside Maglev, files from an earlier install in
 * the torrent's folder, or files that were already there and match nothing in the torrent. `picking` is Android's folder picker over the app, `working` an engine call.
 */
export type FileHealthKind = 'idle' | 'missing' | 'foreign' | 'mismatch' | 'changed' | 'picking' | 'working' | 'kept';

export interface FileHealthState {
  kind: FileHealthKind;
  /** Missing file indices while `missing`, `picking` or `working` on a missing set. */
  indices: number[];
  /** The banner state to return to when a pick is cancelled or a call fails. */
  back?: 'missing' | 'changed' | 'foreign' | 'mismatch';
  error?: string;
  /** Shown on the busy button while `working`. */
  action?: ResolveAction;
}

export type FileHealthEvent =
  | { type: 'SYNC'; health: string | null; missing: number[] }
  | { type: 'STOP' }
  /** استفاده از همان پوشه, for deleted files: download the missing parts again in place. */
  | { type: 'AGAIN' }
  | { type: 'PICK_FOLDER' }
  | { type: 'FOLDER_PICKED'; dir: string }
  | { type: 'FOLDER_CANCELLED' }
  | { type: 'PICK_FAILED' }
  | { type: 'RECHECK' }
  /** Files that were there and match nothing: leave them as they are, or delete them and download them again. */
  | { type: 'SKIP_MISMATCH' }
  | { type: 'REPLACE_MISMATCH' }
  | { type: 'STOP_SHARING' }
  | { type: 'RESULT_OK' }
  | { type: 'RESULT_ERR'; code: string; message: string };

export type FileHealthEffect =
  /** Android's folder picker, opened at the torrent's own folder so the person starts from where the files are. */
  | { type: 'pickFolder' }
  | { type: 'call'; action: ResolveAction; indices: number[]; dir: string }
  | { type: 'haptic'; style: 'success' | 'warning' };

export interface FileHealthStep {
  state: FileHealthState;
  effects: FileHealthEffect[];
}

export const FILE_HEALTH_INITIAL: FileHealthState = { kind: 'idle', indices: [] };

/** The engine's answer to a folder choice for a torrent that already got one. */
export const ALREADY_HAS_FOLDER = 'این تورنت از قبل پوشه دارد.';

/** Copy for a failed resolve. Known codes get fixed text; anything else shows the native message. */
export function resolveErrorCopy(code: string, message: string): string {
  switch (code) {
    case 'FILES_MISSING':
      return message || "آن فایل‌ها در آن پوشه نیستند.";
    case 'PERMISSION':
      return message || "دانلودر ادریس نمی‌تواند در آن پوشه بنویسد. پوشهٔ دیگری انتخاب کنید.";
    case 'INVALID_STATE':
      // A second انتخاب پوشه answer after the first one went through: say so, rather than "wait".
      if (message === ALREADY_HAS_FOLDER) return message;
      return 'منتظر بمانید جابه‌جایی یا بررسی تمام شود.';
    case 'NOT_FOUND':
      return 'این تورنت رفته است.';
    default:
      return message || "انجام نشد. دوباره تلاش کنید.";
  }
}

/** One step of the file-health machine. Returns the next state and the effects to run. */
export function fileHealthStep(state: FileHealthState, event: FileHealthEvent): FileHealthStep {
  const same: FileHealthStep = { state, effects: [] };
  if (event.type === 'SYNC') {
    // A running call or an open picker owns the state until it answers.
    if (state.kind === 'working' || state.kind === 'picking') return same;
    if (event.health === 'files_missing' && event.missing.length > 0) {
      if (state.kind === 'missing') return { state: { ...state, indices: event.missing }, effects: [] };
      return { state: { kind: 'missing', indices: event.missing }, effects: [] };
    }
    // Held before it was added: nothing of it is on disk for this install, so there is no file list to wait for.
    if (event.health === 'files_foreign') {
      if (state.kind === 'foreign') return same;
      return { state: { kind: 'foreign', indices: [] }, effects: [] };
    }
    // Files of Maglev's own that were there and match nothing: the check has ended, nothing was written.
    if (event.health === 'files_mismatch') {
      if (state.kind === 'mismatch') return same;
      return { state: { kind: 'mismatch', indices: [] }, effects: [] };
    }
    if (event.health === 'files_changed') {
      if (state.kind === 'changed' || state.kind === 'kept') return same;
      return { state: { kind: 'changed', indices: [] }, effects: [] };
    }
    return state.kind === 'idle' ? same : { state: FILE_HEALTH_INITIAL, effects: [] };
  }
  switch (state.kind) {
    case 'missing': {
      if (event.type === 'STOP' || event.type === 'AGAIN') {
        const action: ResolveAction = event.type === 'STOP' ? 'stop' : 'again';
        return {
          state: { kind: 'working', indices: state.indices, back: 'missing', action },
          effects: [{ type: 'call', action, indices: state.indices, dir: '' }],
        };
      }
      if (event.type === 'PICK_FOLDER') {
        return {
          state: { kind: 'picking', indices: state.indices, back: 'missing', action: 'folder' },
          effects: [{ type: 'pickFolder' }],
        };
      }
      return same;
    }
    case 'foreign': {
      // انتخاب پوشه is the only way forward: Android doesn't let this install write to an earlier install's files,
      // so there is no استفاده از همان پوشه here. The picked folder is checked again by the engine.
      if (event.type === 'PICK_FOLDER') {
        return {
          state: { kind: 'picking', indices: [], back: 'foreign', action: 'folder' },
          effects: [{ type: 'pickFolder' }],
        };
      }
      return same;
    }
    case 'mismatch': {
      if (event.type === 'SKIP_MISMATCH' || event.type === 'REPLACE_MISMATCH') {
        const action: ResolveAction = event.type === 'SKIP_MISMATCH' ? 'skip_mismatch' : 'replace_mismatch';
        return {
          state: { kind: 'working', indices: [], back: 'mismatch', action },
          effects: [{ type: 'call', action, indices: [], dir: '' }],
        };
      }
      // New folder: the same picker as for any held torrent; the engine adds the torrent there and checks it again.
      if (event.type === 'PICK_FOLDER') {
        return {
          state: { kind: 'picking', indices: [], back: 'mismatch', action: 'folder' },
          effects: [{ type: 'pickFolder' }],
        };
      }
      return same;
    }
    case 'changed': {
      if (event.type === 'RECHECK') {
        return {
          state: { kind: 'working', indices: [], back: 'changed', action: 'recheck' },
          effects: [{ type: 'call', action: 'recheck', indices: [], dir: '' }],
        };
      }
      // Keep it paused. The banner goes away until the tag changes.
      if (event.type === 'STOP_SHARING') return { state: { kind: 'kept', indices: [] }, effects: [] };
      return same;
    }
    case 'picking': {
      const back = state.back === 'foreign' ? 'foreign' : state.back === 'mismatch' ? 'mismatch' : 'missing';
      if (event.type === 'FOLDER_PICKED') {
        return {
          state: { ...state, kind: 'working', back, action: 'folder' },
          effects: [{ type: 'call', action: 'folder', indices: state.indices, dir: event.dir }],
        };
      }
      // Backing out of the picker changes nothing: the choice is back as it was.
      if (event.type === 'FOLDER_CANCELLED') return { state: { kind: back, indices: state.indices }, effects: [] };
      if (event.type === 'PICK_FAILED') {
        return {
          state: { kind: back, indices: state.indices, error: "انتخابگر پوشه باز نشد. دوباره تلاش کنید." },
          effects: [{ type: 'haptic', style: 'warning' }],
        };
      }
      return same;
    }
    case 'working': {
      if (event.type === 'RESULT_OK') return { state: FILE_HEALTH_INITIAL, effects: [{ type: 'haptic', style: 'success' }] };
      if (event.type === 'RESULT_ERR') {
        return {
          state: { kind: state.back ?? 'missing', indices: state.indices, error: resolveErrorCopy(event.code, event.message) },
          effects: [{ type: 'haptic', style: 'warning' }],
        };
      }
      return same;
    }
    default:
      return same;
  }
}

export type BannerButtonId =
  | 'stop'
  | 'again'
  | 'folder'
  | 'recheck'
  | 'skip'
  | 'replace'
  | 'stopSharing'
  | 'freeSpace'
  | 'move'
  | 'keepTrying'
  | 'remove'
  | 'openPage'
  | 'tryTorrent';

export interface BannerButton {
  id: BannerButtonId;
  label: string;
  variant: 'primary' | 'secondary';
}

export interface HealthBanner {
  tone: 'warning' | 'danger' | 'info';
  title: string;
  /** A line under the title, when the banner has no error text of its own to show there. */
  body?: string;
  buttons: BannerButton[];
}

/**
 * The به انتخاب شما نیاز دارد buttons for an earlier install's files: انتخاب پوشه only. Android refuses this install's
 * writes to those files even with the folder granted, so استفاده از همان پوشه would only lead back here.
 */
const FOREIGN_BUTTONS: BannerButton[] = [{ id: 'folder', label: 'انتخاب پوشه', variant: 'primary' }];

const FOREIGN_TITLE = 'فایل‌های نصب قبلی در این پوشه‌اند.';
/** The one-line reason under the title, in plain words. */
export const FOREIGN_REASON = "اندروید نمی‌گذارد این نصب دانلودر ادریس فایل‌هایی را که نصب قبلی ساخته تغییر دهد.";
const MISSING_TITLE = 'برخی فایل‌ها بیرون از دانلودر ادریس پاک شدند.';

/** Why a `files_foreign` hold waits, from the snapshot: `longer` is a bigger file of the same name in the folder. */
export type HoldReason = 'longer' | null | undefined;

/** The file-health banner for the machine's state, or null when none shows. */
export function fileHealthBanner(state: FileHealthState, holdReason?: HoldReason, mismatchCount = 0): HealthBanner | null {
  if (state.kind === 'mismatch' || ((state.kind === 'picking' || state.kind === 'working') && state.back === 'mismatch')) {
    return {
      tone: 'warning',
      title: existingFilesCopy.differ.title(Math.max(1, mismatchCount)),
      buttons: [
        { id: 'skip', label: existingFilesCopy.buttons.skip, variant: 'primary' },
        { id: 'replace', label: existingFilesCopy.buttons.replace, variant: 'secondary' },
        { id: 'folder', label: existingFilesCopy.buttons.newFolder, variant: 'secondary' },
      ],
    };
  }
  if (state.kind === 'foreign' || ((state.kind === 'picking' || state.kind === 'working') && state.back === 'foreign')) {
    return { tone: 'warning', title: holdReason === 'longer' ? longerFileCopy.title : FOREIGN_TITLE, buttons: FOREIGN_BUTTONS };
  }
  if (state.kind === 'missing' || (state.kind === 'picking') || (state.kind === 'working' && state.back === 'missing')) {
    const n = state.indices.length;
    return {
      tone: 'warning',
      title: n === 1 ? '۱ فایل بیرون از دانلودر ادریس پاک شد.' : `${toFaDigits(n)} فایل بیرون از دانلودر ادریس پاک شد.`,
      buttons: [
        { id: 'stop', label: 'توقف دانلود آن‌ها', variant: 'secondary' },
        { id: 'again', label: 'استفاده از همان پوشه', variant: 'primary' },
        { id: 'folder', label: 'انتخاب پوشه', variant: 'secondary' },
      ],
    };
  }
  if (state.kind === 'changed' || (state.kind === 'working' && state.back === 'changed')) {
    return {
      tone: 'warning',
      title: 'فایل‌ها پس از دانلود تغییر کرده‌اند. پیش از اشتراک‌گذاری دوباره بررسی شوند؟',
      buttons: [
        { id: 'recheck', label: 'بررسی دوباره', variant: 'primary' },
        { id: 'stopSharing', label: 'توقف اشتراک‌گذاری', variant: 'secondary' },
      ],
    };
  }
  return null;
}

export interface FolderChoiceDialog {
  title: string;
  body: string;
  /** استفاده از همان پوشه (deleted files only) and انتخاب پوشه; Cancel is always added by the dialog itself. */
  buttons: BannerButton[];
}

/**
 * The به انتخاب شما نیاز دارد dialog, or null when the torrent doesn't need a choice right now (or a picker or a call owns
 * the screen). The screen shows it only for something the person did there: adding, resuming or opening the torrent,
 * or tapping its Choose folder button. Background checks only change the row.
 */
export function folderChoiceDialog(state: FileHealthState, holdReason?: HoldReason): FolderChoiceDialog | null {
  if (state.kind === 'foreign' && holdReason === 'longer') {
    // The same hold, but the file isn't an earlier install's: there's nothing Android refuses, only a file to keep.
    return { title: longerFileCopy.title, body: longerFileCopy.body, buttons: FOREIGN_BUTTONS };
  }
  if (state.kind === 'foreign') {
    return {
      title: FOREIGN_TITLE,
      body: `${FOREIGN_REASON} پوشهٔ دیگری انتخاب کنید، نه آنکه فایل‌های قدیمی را دارد. فایل‌های قدیمی سر جایشان می‌مانند.`,
      buttons: FOREIGN_BUTTONS,
    };
  }
  if (state.kind === 'missing') {
    return {
      title: MISSING_TITLE,
      body: '«استفاده از همان پوشه» بخش‌های گمشده را اینجا دوباره دانلود می‌کند. فایل‌های موجود پیشرفت‌شان را نگه می‌دارند.',
      buttons: [
        { id: 'again', label: 'استفاده از همان پوشه', variant: 'primary' },
        { id: 'folder', label: 'انتخاب پوشه', variant: 'secondary' },
      ],
    };
  }
  return null;
}

/** Storage-gone and looking-for-metadata banners keyed by health tag. The file-changed tags have their own machine. */
export function healthBannerFor(tag: string | null | undefined): HealthBanner | null {
  switch (tag) {
    case 'storage_full':
      return {
        tone: 'warning',
        title: 'حافظه پر است.',
        buttons: [
          { id: 'freeSpace', label: 'آزادکردن فضا', variant: 'primary' },
          { id: 'move', label: 'جابه‌جایی', variant: 'secondary' },
        ],
      };
    case 'storage_unavailable':
      return {
        tone: 'warning',
        title: "کارت SD آنجا نیست.",
        buttons: [{ id: 'move', label: 'جابه‌جایی', variant: 'secondary' }],
      };
    case 'no_peers':
      return {
        tone: 'info',
        title: 'هنوز کسی این را به اشتراک نمی‌گذارد',
        buttons: [
          { id: 'keepTrying', label: 'ادامهٔ تلاش', variant: 'primary' },
          { id: 'remove', label: 'حذف', variant: 'secondary' },
        ],
      };
    default:
      return null;
  }
}

/** Short state label for a health tag held in `paused_by`, or undefined for any other value. */
export function healthLabel(tag: string | null | undefined): string | undefined {
  switch (tag) {
    case 'files_missing':
    case 'files_foreign':
    case 'files_mismatch':
      return 'به انتخاب شما نیاز دارد';
    case 'files_changed':
      return 'فایل‌ها تغییر کرده‌اند';
    case 'storage_full':
      return 'حافظه پر است';
    case 'storage_unavailable':
      return 'کارت SD برداشته شد';
    case 'no_peers':
      return 'کسی به اشتراک نمی‌گذارد';
    default:
      return undefined;
  }
}

/** "45s", "3m 05s", "1h 02m". */
export function formatElapsed(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  if (s < 60) return `${toFaDigits(s)} ثانیه`;
  if (s < 3600) return `${toFaDigits(Math.floor(s / 60))} دقیقه و ${toFaDigits(s % 60)} ثانیه`;
  return `${toFaDigits(Math.floor(s / 3600))} ساعت و ${toFaDigits(Math.floor((s % 3600) / 60))} دقیقه`;
}

/** The line while a magnet looks for its metadata. */
export function resolvingLine(peersSeen: number | null, secs: number): string {
  // These are addresses the network handed back, not peers known to have the torrent: a hash nobody shares
  // can still return a few hundred. So they are called addresses, and no count shows until there is one.
  const found = peersSeen ? ` · امتحان ${toFaDigits(peersSeen)} نشانی` : '';
  // After this long the usual wait is over: say so plainly instead of promising peers.
  if (secs >= STUCK_MAGNET_SECS) return `هنوز کسی فهرست فایل‌ها را نفرستاده است${found} · ${formatElapsed(secs)}`;
  return `در حال جستجوی اشتراک‌گذاران${found} · ${formatElapsed(secs)}`;
}

/** A magnet with no file list after this many seconds is called stuck. */
export const STUCK_MAGNET_SECS = 120;

/**
 * The banner for a magnet that is stuck without a file list, with a way out when the add's page or `.torrent` link
 * is known. Null before the wait is long enough. The banner shows even with no link, so the wait is explained.
 */
export function stuckMagnetBanner(i: { secs: number | null; pageUrl?: string; torrentUrl?: string }): HealthBanner | null {
  if (i.secs == null || i.secs < STUCK_MAGNET_SECS) return null;
  const c = banners.detail.noMetadata;
  const buttons: BannerButton[] = [];
  if (i.torrentUrl) buttons.push({ id: 'tryTorrent', label: c.tryTorrent, variant: 'primary' });
  if (i.pageUrl) buttons.push({ id: 'openPage', label: c.openPage, variant: i.torrentUrl ? 'secondary' : 'primary' });
  return { tone: 'info', title: c.title, body: c.body, buttons };
}
