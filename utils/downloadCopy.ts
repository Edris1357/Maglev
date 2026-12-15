/**
 * What a download card says and offers, per state.
 * Pure: no React, so `scripts/test-url-download.js` runs it directly.
 */
import type { DownloadSnapshot } from 'maglev-engine';
import { formatBytes, formatCompactAmount, formatSpeed } from '../constants/format.ts';
import { formatEta, smoothRate } from './rates.ts';
import { doneLead } from './stats/format.ts';
import { reasonFor, wifiOverrideAllowed, type BlockContext } from './blocks/reasons.ts';
import { QUIET_MS } from '../components/transfers/flowClock.ts';
import { offersFreshLink } from './videoSiteRefresh.ts';
import { audioCopy, existingFile, sortByTypeCopy } from '../constants/copy.ts';
import { debridRowCopy } from './debridCopy.ts';
import { faDigits, faPercent } from './faDigits.ts';
import type { DebridService } from 'maglev-engine';

export type DownloadTone = 'muted' | 'accent' | 'danger' | 'download';
export type DownloadActionKind =
  | 'pause'
  | 'resume'
  | 'resumeAnyway'
  | 'retry'
  | 'restart'
  | 'downloadAgain'
  | 'newLink'
  | 'freshLink'
  | 'allowDevice'
  | 'remove'
  | 'open'
  | 'pickFolder'
  | 'openNetworkSettings'
  | 'freeSpace'
  | 'chooseExisting';

export interface DownloadAction {
  kind: DownloadActionKind;
  /** Icon name from the generated Pixelarticons set. */
  icon: 'pause' | 'play' | 'retry' | 'link' | 'trash' | 'folder' | 'settings' | 'external';
  label: string;
  /** The settings screen a settings action opens, when it is not the default for its kind. */
  route?: string;
}

/** The card line: short, so the percent and amount stay readable. */
const FOLDER_GONE_CARD = 'پوشه در دسترس نیست';
const FOLDER_GONE_TEXT = "پوشه در دسترس نیست. کارت حافظه داخل گوشی است؟";
const TOO_BIG_TEXT = "این فایل از حدی که قالب کارت اجازه می‌دهد بزرگ‌تر است (۴ GB). از حافظهٔ گوشی استفاده کنید.";
const LOCAL_BLOCKED_TEXT = 'یک تغییر مسیر خواست برنامه را به دستگاهی در شبکهٔ شما بفرستد، پس متوقف شد.';
const LAN_ADDRESS_TEXT = 'این نشانی به دستگاهی در شبکهٔ شما اشاره می‌کند.';
const LAN_ADDRESS_BODY = "اگر سرور خودتان است، این دستگاه را اجازه دهید. فقط برای دستگاه‌هایی که به آن‌ها اعتماد دارید این کار را بکنید.";
const POLICY_BLOCKED_TEXT = 'با تنظیم «فقط Wi-Fi» یا VPN شما مسدود شده است.';
const PERMISSION_TEXT = "برنامه نمی‌تواند در آن پوشه بنویسد.";
export const WIFI_ANYWAY_NOTE = 'فقط همین یکی. «فقط Wi-Fi» روشن می‌ماند.';
const NOT_A_FILE_BODY =
  'این یک صفحهٔ وب است، نه فایل. در صفحه، دکمهٔ دانلود را طولانی فشار دهید، «کپی نشانی پیوند» را بزنید، بعد اینجا بچسبانید.';
const STALLED_TEXT = 'منتظر سرور است';
const CONNECTING_SERVER_TEXT = 'در حال اتصال به سرور';
const STALLED_ERROR_TEXT = 'سرور فرستادن داده را متوقف کرد.';
const AUTH_REQUIRED_TEXT = 'این پیوند نیاز دارد دوباره وارد شوید. پیوند را دوباره بچسبانید.';
const NO_APP_TEXT = 'هیچ برنامه‌ای در این گوشی نمی‌تواند این فایل را باز کند.';
/** A finished download whose file a check found gone. Same words as the torrent banner ("1 file was deleted outside Maglev."). */
export const FILE_MISSING_LEAD = 'فایل بیرون از برنامه حذف شد';
/** A finished download whose move into the chosen folder failed. The file is safe in app storage and the move is tried again. */
export const COPY_FAILED_LEAD = "در پوشهٔ شما ذخیره نشد";
export const COPY_FAILED_TEXT = "برنامه نتوانست این فایل را به پوشهٔ دانلود شما منتقل کند. فایل در برنامه امن نگه داشته شده است. پوشه را در تنظیمات حافظه دوباره انتخاب کنید تا برنامه دوباره تلاش کند.";
const FILE_MISSING_TEXT = 'فایل بیرون از برنامه حذف یا جابه‌جا شده است. دوباره دانلودش کنید، یا از فهرست حذفش کنید.';
const PROBE_BLOCKED_BODY =
  'تنظیمات شبکهٔ شما فعلاً دانلودها را مسدود می‌کند. برای تغییرش تنظیمات را باز کنید، یا با این حال اضافه‌اش کنید تا وقتی دانلودها مجاز شدند شروع شود.';
const AUTH_BODY =
  'این سایت می‌خواهد وارد شوید. در مرورگرتان وارد سایت شوید، پیوند دانلود را دوباره کپی کنید و اینجا بچسبانید.';
/** The fresh-link button could not get a new link (the site is still refusing, or there is no connection). */
export const FRESH_LINK_FAILED_TEXT = "به‌روز نشد. اتصالتان را بررسی کنید، یا پیوند تازه‌ای بچسبانید.";

/** A video-site download refused again after the one automatic re-read of its page. */
export const VIDEO_SITES_UPDATE_LEAD = 'سایت‌های ویدیویی به به‌روزرسانی نیاز دارند';
const VIDEO_SITES_UPDATE_TEXT = 'سایت‌های ویدیویی به به‌روزرسانی نیاز دارند. «به‌روزرسانی» را بزنید تا تازه‌ترین خواننده را بگیرید و دوباره تلاش کنید.';

/** A 403 with no sign-in details (LINK_REFUSED): the site refused the link itself. */
const LINK_REFUSED_TEXT = 'سایت این پیوند را رد کرد. صفحه‌اش را دوباره باز کنید، بعد دوباره تلاش کنید.';
const LINK_REFUSED_PROBE_BODY =
  "سایت این پیوند را رد کرد. صفحه را در مرورگر برنامه باز کنید و دانلود را از آنجا شروع کنید، یا پیوند تازه‌ای بچسبانید.";

/** The phone has no usable network (Kotlin's `offline` block). A card that is not flowing says so instead of "منتظر سرور است". */
function isOffline(ctx: BlockContext): boolean {
  return !!ctx.blocks?.some((b) => b.tag === 'offline');
}

/** Reasons the engine clears by itself. The card offers no Resume for them. */
export function isGovernancePause(pausedBy: string | null | undefined): boolean {
  return !!pausedBy && pausedBy !== 'user' && pausedBy !== 'storage_full' && pausedBy !== 'storage_unavailable';
}

type ErrorKind =
  | 'fileChanged'
  | 'changedWhileDownloading'
  | 'notAFile'
  | 'checksum'
  | 'permission'
  | 'folderGone'
  | 'tooBig'
  | 'localBlocked'
  | 'lanAddress'
  | 'policyBlocked'
  | 'httpGone'
  | 'authRequired'
  | 'linkRefused'
  | 'stalled'
  | 'network'
  | 'other';

/** True for a 4xx that a second try will not change (not "request timeout" or "too many requests"). */
function isFinal4xx(status: number | null | undefined): boolean {
  const st = status ?? 0;
  return st >= 400 && st < 500 && st !== 408 && st !== 429;
}

/** Sorts an engine error code into what the card does about it. Unknown codes land in `other`. */
function errorKind(c: NonNullable<DownloadSnapshot['error']>['code'] | undefined, httpStatus?: number | null): ErrorKind {
  if (c === 'FILE_CHANGED') return 'fileChanged';
  if (c === 'CHANGED_WHILE_DOWNLOADING') return 'changedWhileDownloading';
  if (c === 'NOT_A_FILE') return 'notAFile';
  if (c === 'CHECKSUM_MISMATCH') return 'checksum';
  if (c === 'PERMISSION') return 'permission';
  if (c === 'HTTP_STATUS') return isFinal4xx(httpStatus) ? 'httpGone' : 'network';
  if (c === 'NETWORK') return 'network';
  if (c === 'FILE_TOO_LARGE') return 'tooBig';
  if (c === 'STORAGE_UNAVAILABLE') return 'folderGone';
  if (c === 'LOCAL_REDIRECT') return 'localBlocked';
  if (c === 'LAN_ADDRESS') return 'lanAddress';
  if (c === 'BLOCKED') return 'policyBlocked';
  if (c === 'AUTH_REQUIRED') return 'authRequired';
  if (c === 'LINK_REFUSED') return 'linkRefused';
  if (c === 'STALLED') return 'stalled';
  return 'other';
}

/** True when the server has not said how big the file is, so a percentage would be a guess. */
export function isSizeUnknown(d: DownloadSnapshot): boolean {
  return d.state !== 'finished' && (!d.size || d.size <= 0);
}

/**
 * True while a download is turning its sound into an MP3 or an Opus file: from the moment its parts are in, until the
 * engine has the finished file. The whole stretch says what is being made ("Making MP3…", "Making the Opus file…"), so
 * the row never falls back to a bare "در حال تمام شدن" in the middle. The name keeps its old spelling.
 */
export function isMakingMp3(d: DownloadSnapshot): boolean {
  return d.state === 'verifying' && !!d.audioConvert && !(typeof d.muxProgress === 'number' && d.muxProgress >= MUX_DONE);
}

/** The lead of a converting row: the Opus rewrap is not an MP3 and must not say so. */
export function makingLead(d: DownloadSnapshot): string {
  return d.audioConvert?.format === 'opus' ? audioCopy.makingOpus : audioCopy.makingMp3;
}

/** The engine's mark for "the file is in place, waiting for the engine to take it" (thousandths). */
const MUX_DONE = 1000;

/**
 * How far an MP3 conversion is, 0 to 1, or null when there is no real number yet (the conversion has not reported, or
 * it is done and the engine is taking the file). The engine reports thousandths for the whole conversion: the decode
 * and encode, then the copy out of app storage; 1000 means the file is in place.
 */
export function audioConvertFraction(d: DownloadSnapshot): number | null {
  if (!isMakingMp3(d)) return null;
  return typeof d.muxProgress === 'number' && d.muxProgress >= 0 && d.muxProgress < MUX_DONE ? d.muxProgress / 1000 : null;
}

/** Bar mode: indeterminate while resolving, finishing, or downloading a file of unknown size. A conversion with a real percent is not. */
export function isIndeterminate(d: DownloadSnapshot): boolean {
  if (audioConvertFraction(d) !== null) return false;
  return d.state === 'resolving' || d.state === 'verifying' || (d.state === 'downloading' && isSizeUnknown(d));
}

/** Screen-reader progress: a percentage when the size is known, bytes received when it is not. */
export function downloadProgressLabel(d: DownloadSnapshot): string {
  // A finished file is known by its size, or by the bytes it has when the server never said.
  if (d.state === 'finished') {
    const known = d.size && d.size > 0 ? d.size : d.downloaded;
    return known > 0 ? `تمام شد، ${formatBytes(known)}` : 'تمام شد';
  }
  if (audioConvertFraction(d) === null && isSizeUnknown(d)) return d.downloaded > 0 ? `${formatBytes(d.downloaded)} تا اینجا` : 'حجم نامشخص';
  return `${faDigits(Math.round(downloadProgress(d) * 100))} درصد`;
}

/** 0 to 1. Unknown size reads as 0; check `isSizeUnknown` and show an indeterminate bar instead. */
export function downloadProgress(d: DownloadSnapshot): number {
  if (d.state === 'finished') return 1;
  const converting = audioConvertFraction(d);
  if (converting !== null) return converting;
  if (!d.size || d.size <= 0) return 0;
  return Math.min(1, Math.max(0, d.downloaded / d.size));
}

export type DownloadSlot = 'speed' | 'size' | 'amount';

/** One status line, same rule as a torrent card: left is one phrase then the percent, right is one value. */
export interface DownloadStatus {
  /** Whole status for screen readers, with the amount the card may not show. */
  text: string;
  /** Left phrase: time left, "در حال دانلود", a pause reason, an error. Ellipsizes. */
  lead: string;
  /** Percent after the phrase ("34%"), shown as its own non-shrinking text. Absent when done or unknown. */
  pct?: string;
  /** Right side: speed while data flows, else the amount, else the size, else "—". */
  value?: string;
  /** While data flows: the amount, drawn in the normal telemetry colour before the speed in `value`. */
  amount?: string;
  slot?: DownloadSlot;
  tone: DownloadTone;
}

function mk(lead: string, tone: DownloadTone, pct: number | null, value?: string, slot?: DownloadSlot, extra?: string | null, amount?: string, spokenAmount?: string): DownloadStatus {
  const left = pct == null ? lead : `${lead} · ${faPercent(pct)}`;
  const head = [left, amount ? spokenAmount ?? amount : null, value].filter(Boolean).join(' · ');
  return { text: extra ? `${head}. ${extra}` : head, lead, pct: pct == null ? undefined : faPercent(pct), value, amount, slot, tone };
}

/** What a downloading link is doing, for the card and the page. Same words as `torrentSituation`. */
export type LinkSituation = 'flowing' | 'connecting' | 'waiting' | 'quiet';

/**
 * Waiting: the engine's `stalled` flag, or some downloaded and no data for QUIET_MS.
 * Connecting: nothing downloaded and not flowing. Null when the download is not downloading.
 */
export function linkSituation(
  d: Pick<DownloadSnapshot, 'state' | 'downBps' | 'downloaded' | 'stalled'>,
  opts: { speedHold?: boolean; quietMs?: number } = {},
): LinkSituation | null {
  if (d.state !== 'downloading') return null;
  if (d.stalled) return 'waiting';
  if (d.downBps > 0 || opts.speedHold) return 'flowing';
  if (!(d.downloaded > 0)) return 'connecting';
  return (opts.quietMs ?? 0) >= QUIET_MS ? 'waiting' : 'quiet';
}

/** Whole percent, or null when the size is unknown. */
function wholePercent(d: DownloadSnapshot): number | null {
  if (!(d.size && d.size > 0)) return null;
  // Only done items say 100%, and they show no percent at all.
  return Math.min(99, Math.round(downloadProgress(d) * 100));
}

/** Percent once something has arrived and the size is known. */
function startedPct(d: DownloadSnapshot): number | null {
  return d.downloaded > 0 ? wholePercent(d) : null;
}

/** "412 MB of 1.2 GB" once something has arrived (just "412 MB" with no known size), else the size, else "—". */
function amountOrSize(d: DownloadSnapshot, shortOpt: boolean | ((fullChars: number) => boolean) = false, extraChars = 0, compact = false): { value: string; slot: DownloadSlot; full?: string } {
  if (d.size && d.size > 0) {
    const size = `${d.stream ? '~' : ''}${formatBytes(d.size)}`;
    if (d.downloaded <= 0) return { value: size, slot: 'size' };
    const full = `${formatBytes(d.downloaded)} از ${size}`;
    // `extraChars` is what sits beside the amount on the right (" · 8.4 MB/s"), so the narrow-card test sees the whole text.
    const short = typeof shortOpt === 'function' ? shortOpt(full.length + extraChars) : shortOpt;
    if (!short) return { value: full, slot: 'amount' };
    // While data flows, "134/587 MB" first; the amount alone only when that does not fit either.
    if (compact) {
      const text = formatCompactAmount(d.downloaded, d.size, d.stream ? '~' : '');
      if (typeof shortOpt === 'function' && !shortOpt(text.length + extraChars)) return { value: text, slot: 'amount', full };
    }
    return { value: formatBytes(d.downloaded), slot: 'amount', full };
  }
  // Unknown total: only what has arrived.
  return d.downloaded > 0 ? { value: formatBytes(d.downloaded), slot: 'amount' } : { value: '—', slot: 'size' };
}

/** The status under the bar. `etaLabel` is the stable label from `formatEta`. */
export function downloadStatus(
  d: DownloadSnapshot,
  etaLabel?: string,
  ctx: BlockContext = {},
  opts: {
    speedHold?: boolean;
    shortAmount?: boolean | ((fullChars: number) => boolean);
    quietMs?: number;
    rootName?: string;
    /** The job that owns a debrid child: its service for "Getting a fresh link from TorBox", and the title of the stop when it stopped. */
    debrid?: { service: DebridService; stoppedTitle?: string | null } | null;
  } = {},
): DownloadStatus {
  const right = amountOrSize(d, opts.shortAmount);
  const held = (lead: string, tone: DownloadTone, note?: string) => mk(lead, tone, startedPct(d), right.value, right.slot, [right.full, note].filter(Boolean).join('. ') || null);
  switch (d.state) {
    case 'resolving':
      return mk('در حال گرفتن اطلاعات', 'muted', null, '—', 'size');
    case 'queued':
      return held(reasonFor('queued', ctx)!.short, 'muted');
    case 'downloading': {
      const situation = linkSituation(d, opts);
      // No network: say so rather than blame the server. Data that still arrives wins (the tag can lag the network).
      if (situation !== 'flowing' && isOffline(ctx)) return held(reasonFor('offline')!.short, 'muted');
      if (situation === 'waiting') return held(STALLED_TEXT, 'muted');
      if (situation === 'connecting') return mk(CONNECTING_SERVER_TEXT, 'muted', null, right.value, right.slot, right.full);
      const flowing = situation === 'flowing';
      const eta = etaLabel ?? formatEta(d.eta, null);
      const hasEta = !isSizeUnknown(d) && d.eta >= 0 && eta !== '—';
      const lead = hasEta ? `${eta} مانده` : 'در حال دانلود';
      const pct = hasEta || flowing ? wholePercent(d) : startedPct(d);
      if (flowing) {
        // Right side: the amount in the telemetry colour, then the speed.
        const speed = d.downBps > 0 ? formatSpeed(d.downBps) : '—';
        const amt = amountOrSize(d, opts.shortAmount, speed.length + 3, true);
        const full = amountOrSize(d);
        const hasAmount = amt.slot === 'amount';
        return mk(lead, 'download', pct, speed, 'speed', null, hasAmount ? amt.value : undefined, hasAmount ? full.value : undefined);
      }
      return mk(lead, 'download', pct, right.value, right.slot, right.full);
    }
    case 'paused': {
      if (d.existing) return held(existingFile.status, 'muted');
      // Same as a torrent: danger, with the card's button ("آزادکردن فضا") as the way out.
      if (d.pausedBy === 'storage_full') return held(reasonFor('storage_full')!.short, 'danger');
      if (d.pausedBy === 'storage_unavailable') return held(FOLDER_GONE_CARD, 'danger', FOLDER_GONE_TEXT);
      return held(reasonFor(d.pausedBy, ctx)?.short ?? 'متوقف شد', 'muted');
    }
    case 'verifying': {
      // A conversion (MP3 or Opus) says so for its whole length. The percent shows once the conversion has reported one; before
      // that, and when the number is unknown, the bar loops with no number. Only the last moment, with the file in
      // place and the engine about to take it, says Finishing.
      const size = d.size && d.size > 0 ? formatBytes(d.size) : '—';
      if (isMakingMp3(d)) {
        const converting = audioConvertFraction(d);
        return mk(makingLead(d), 'muted', converting === null ? null : Math.floor(Math.round(converting * 1000) / 10), size, 'size');
      }
      return mk('در حال تمام شدن', 'muted', null, size, 'size');
    }
    case 'finished':
      if (d.copyFailed) return mk(COPY_FAILED_LEAD, 'danger', null, d.size ? formatBytes(d.size) : undefined, d.size ? 'size' : undefined, COPY_FAILED_TEXT);
      if (d.fileMissing) return mk(FILE_MISSING_LEAD, 'danger', null, d.size ? formatBytes(d.size) : undefined, d.size ? 'size' : undefined, FILE_MISSING_TEXT);
      if (d.sortFallback) {
        const rootLeaf = opts.rootName || (d.folder.split(/[\\/]/).filter(Boolean).pop() || 'Maglev');
        const lead = sortByTypeCopy.transferRow.savedToRoot(rootLeaf);
        return d.size ? mk(lead, 'accent', null, formatBytes(d.size), 'size') : mk(lead, 'accent', null);
      }
      return d.size ? mk(doneLead(d.activeSecs, d.finishedAt), 'accent', null, formatBytes(d.size), 'size') : mk(doneLead(d.activeSecs, d.finishedAt), 'accent', null);
    case 'needs_link':
      // A debrid link is renewed by its job, so there is never a link to paste: the job's own words, or the job's stop.
      if (d.debridJobId) return held(opts.debrid?.stoppedTitle || debridRowCopy.freshLink(opts.debrid?.service ?? null), opts.debrid?.stoppedTitle ? 'danger' : 'muted');
      if (offersFreshLink(d)) return held(d.error?.code === 'LINK_REFUSED' ? VIDEO_SITES_UPDATE_LEAD : 'پیوند منقضی شد · به‌روزرسانی', 'danger');
      return held(
        d.error?.code === 'AUTH_REQUIRED'
          ? 'نیاز به ورود · پیوند تازه بچسبانید'
          : d.error?.code === 'LINK_REFUSED'
            ? 'سایت رد کرد · پیوند تازه بچسبانید'
            : 'پیوند منقضی شد · پیوند تازه بچسبانید',
        'danger',
      );
    case 'error':
      // The folder message is long; the card says it short and the full text stays for screen readers and the sheet.
      if (errorKind(d.error?.code, d.error?.httpStatus) === 'folderGone') return held(FOLDER_GONE_CARD, 'danger', FOLDER_GONE_TEXT);
      return held(errorLine(d), 'danger');
    default:
      return mk('در حال گرفتن اطلاعات', 'muted', null, '—', 'size');
  }
}

/**
 * Total speed of the running link downloads, each smoothed like a torrent's (utils/rates smoothRate)
 * so the header does not jump. `memo` carries each row's last value and is pruned of rows that left.
 */
export function smoothDownloadsSpeed(
  list: readonly DownloadSnapshot[],
  memo: Map<string, { down: number; up: number; at: number }>,
  now: number,
): number {
  let total = 0;
  const live = new Set<string>();
  for (const d of list) {
    if (d.state !== 'downloading') continue;
    live.add(d.id);
    const prev = memo.get(d.id);
    const sd = smoothRate(prev ? prev.down : null, d.downBps, prev ? now - prev.at : 0);
    memo.set(d.id, { down: sd, up: 0, at: now });
    total += sd;
  }
  for (const id of [...memo.keys()]) if (!live.has(id)) memo.delete(id);
  return total;
}

function errorLine(d: DownloadSnapshot): string {
  switch (errorKind(d.error?.code, d.error?.httpStatus)) {
    case 'fileChanged':
      return 'آن پیوند به فایل دیگری اشاره می‌کند · از اول شروع کنید';
    case 'changedWhileDownloading':
      return 'فایل هنگام دانلود روی سرور عوض شد · دوباره دانلود کنید';
    case 'notAFile':
      return 'این پیوند یک صفحهٔ وب باز می‌کند، نه فایل';
    case 'checksum':
      return "فایل با مجموع کنترلی یکی نیست";
    case 'permission':
      return PERMISSION_TEXT;
    case 'folderGone':
      return FOLDER_GONE_TEXT;
    case 'tooBig':
      return TOO_BIG_TEXT;
    case 'localBlocked':
      return LOCAL_BLOCKED_TEXT;
    case 'lanAddress':
      return LAN_ADDRESS_TEXT;
    case 'policyBlocked':
      return POLICY_BLOCKED_TEXT;
    case 'authRequired':
      return AUTH_REQUIRED_TEXT;
    case 'linkRefused':
      return LINK_REFUSED_TEXT;
    case 'stalled':
      return STALLED_ERROR_TEXT;
    default:
      return d.error?.message || 'مشکلی پیش آمد';
  }
}

/** A longer line the sheet shows (the card line is one row and may be cut). Null when there is none. */
export function downloadCaption(d: DownloadSnapshot, ctx: BlockContext = {}): string | null {
  if (d.state === 'downloading' && d.stalled) {
    if (!isOffline(ctx)) return STALLED_TEXT;
    const r = reasonFor('offline')!;
    return `${r.title}. ${r.body}`;
  }
  if (d.state === 'paused' && d.pausedBy === 'storage_unavailable') return FOLDER_GONE_TEXT;
  if (d.state === 'finished' && d.copyFailed) return COPY_FAILED_TEXT;
  if (d.state === 'finished' && d.fileMissing) return FILE_MISSING_TEXT;
  if (d.debridJobId && d.state === 'needs_link') return null;
  if (d.state === 'needs_link' && d.error?.code === 'AUTH_REQUIRED') return AUTH_BODY;
  if (d.state === 'needs_link' && d.error?.code === 'LINK_REFUSED') return offersFreshLink(d) ? VIDEO_SITES_UPDATE_TEXT : LINK_REFUSED_TEXT;
  if (d.state === 'error') {
    const k = errorKind(d.error?.code, d.error?.httpStatus);
    if (k === 'lanAddress') return `${LAN_ADDRESS_TEXT} ${LAN_ADDRESS_BODY}`;
    if (k === 'notAFile') return NOT_A_FILE_BODY;
    if (k === 'permission' || k === 'folderGone' || k === 'tooBig' || k === 'localBlocked' || k === 'policyBlocked' || k === 'authRequired' || k === 'linkRefused' || k === 'stalled') return errorLine(d);
  }
  return null;
}

const A = {
  pause: { kind: 'pause', icon: 'pause', label: 'توقف' },
  resume: { kind: 'resume', icon: 'play', label: 'ادامه' },
  resumeAnyway: { kind: 'resumeAnyway', icon: 'play', label: 'با این حال ادامه بده' },
  resumeMobile: { kind: 'resumeAnyway', icon: 'play', label: 'همین حالا با دادهٔ همراه دانلود کن' },
  retry: { kind: 'retry', icon: 'retry', label: 'تلاش دوباره' },
  restart: { kind: 'restart', icon: 'retry', label: 'از اول شروع کن' },
  downloadAgain: { kind: 'downloadAgain', icon: 'retry', label: 'دوباره دانلود کن' },
  removeFromList: { kind: 'remove', icon: 'trash', label: 'حذف از فهرست' },
  allowDevice: { kind: 'allowDevice', icon: 'link', label: 'اجازه دادن به این دستگاه' },
  open: { kind: 'open', icon: 'external', label: 'باز کردن' },
  newLink: { kind: 'newLink', icon: 'link', label: 'پیوند تازه بچسبانید' },
  freshLink: { kind: 'freshLink', icon: 'retry', label: 'به‌روزرسانی' },
  debridFresh: { kind: 'freshLink', icon: 'retry', label: 'گرفتن پیوند تازه' },
  remove: { kind: 'remove', icon: 'trash', label: 'حذف' },
  pickFolder: { kind: 'pickFolder', icon: 'folder', label: 'پوشه را دوباره انتخاب کنید' },
  openSettings: { kind: 'openNetworkSettings', icon: 'settings', label: 'باز کردن تنظیمات' },
  freeSpace: { kind: 'freeSpace', icon: 'trash', label: 'آزادکردن فضا' },
  chooseExisting: { kind: 'chooseExisting', icon: 'folder', label: existingFile.choose },
} as const satisfies Record<string, DownloadAction>;

/** Every action that makes sense now, the most useful first. The card shows the first; the sheet shows all. */
export function downloadActions(d: DownloadSnapshot, ctx: BlockContext = {}): DownloadAction[] {
  // A debrid file never takes a pasted link: its job gets a fresh one from the service.
  if (d.debridJobId && needsFreshDebridLink(d)) return [A.debridFresh];
  switch (d.state) {
    case 'downloading':
    case 'queued':
      return [A.pause];
    case 'paused': {
      // A file already in the folder needs its answer before anything is fetched; Resume would only be refused.
      if (d.existing) return [A.chooseExisting];
      if (d.pausedBy === 'storage_unavailable') return [A.pickFolder];
      if (d.pausedBy === 'storage_full') return [A.freeSpace];
      if (d.pausedBy === 'fgs_timeout') return [A.resume];
      if (isGovernancePause(d.pausedBy)) {
        // The table decides: a rule that allows an override offers it, then the setting that holds it.
        const reason = reasonFor(d.pausedBy, ctx);
        const out: DownloadAction[] = [];
        if (reason?.override && (d.pausedBy !== 'wifi_only' || wifiOverrideAllowed(ctx?.blocks))) out.push(d.pausedBy === 'wifi_only' ? A.resumeMobile : A.resumeAnyway);
        if (reason?.setting) out.push({ kind: 'openNetworkSettings', icon: 'settings', label: 'تغییر در تنظیمات', route: reason.setting.route });
        return out;
      }
      return [A.resume];
    }
    case 'needs_link':
      return offersFreshLink(d) ? [A.freshLink, A.newLink] : [A.newLink];
    case 'finished':
      // Open needs the file. When a check found it gone, offer what the torrent banner offers for a deleted file.
      return d.fileMissing ? [A.downloadAgain, A.removeFromList] : [A.open];
    case 'error':
      switch (errorKind(d.error?.code, d.error?.httpStatus)) {
        case 'fileChanged':
          return [A.restart];
        // The finished file is kept but can't be trusted, so it is never offered to open.
        case 'changedWhileDownloading':
          return [A.downloadAgain];
        // These will not change on a second try, so no Retry.
        case 'notAFile':
        case 'checksum':
        case 'localBlocked':
        case 'httpGone':
          return [A.remove];
        case 'authRequired':
        case 'linkRefused':
          return [A.newLink];
        case 'lanAddress':
          return [A.allowDevice, A.remove];
        case 'permission':
          return [A.pickFolder, A.retry];
        case 'folderGone':
        case 'tooBig':
          return [A.pickFolder];
        case 'policyBlocked':
          return [A.openSettings, A.retry];
        default:
          return [A.retry];
      }
    default:
      return [];
  }
}

/** A debrid file whose link stopped working: waiting for one, or refused after the job gave up on it. */
function needsFreshDebridLink(d: DownloadSnapshot): boolean {
  return d.state === 'needs_link' || (d.state === 'error' && ['authRequired', 'linkRefused'].includes(errorKind(d.error?.code, d.error?.httpStatus)));
}

/** True when the sheet should ask for a new link (the link expired, or the site wants a sign-in again). A debrid file never does. */
export function needsNewLink(d: DownloadSnapshot): boolean {
  if (d.debridJobId) return false;
  return d.state === 'needs_link' || (d.state === 'error' && ['authRequired', 'linkRefused'].includes(errorKind(d.error?.code, d.error?.httpStatus)));
}

/** What to tell the user when "اجازه دادن به این دستگاه" fails. */
export function allowDeviceFailureText(code: string | undefined, message?: string): string {
  const c = (code ?? '').toUpperCase();
  if (c === 'NETWORK') return "آن دستگاه پیدا نشد. نشانی و اتصالتان را بررسی کنید.";
  if (c === 'INVALID_STATE') return "این دانلود دیگر به آن نیاز ندارد.";
  return message || "به آن دستگاه اجازه داده نشد.";
}

/** What to tell the user when Open fails. */
export function openFailureText(code: string | undefined, message?: string): string {
  if ((code ?? '').toUpperCase() === 'NO_APP') return NO_APP_TEXT;
  return message || "آن فایل باز نشد.";
}

/** The card's one button, or null when nothing can be done now. */
export function downloadAction(d: DownloadSnapshot, ctx: BlockContext = {}): DownloadAction | null {
  return downloadActions(d, ctx)[0] ?? null;
}

/** Where the settings-style actions go. Null for the ones the engine or the sheet handles. */
export function actionRoute(kind: DownloadActionKind, route?: string | null): string | null {
  if (kind === 'pickFolder') return '/settings/storage';
  if (kind === 'openNetworkSettings') return route || '/settings/network';
  if (kind === 'freeSpace') return '/free-space';
  return null;
}

/** What the add screen says when checking a link fails, and what its main button does. */
export function probeErrorView(
  code: string | undefined,
  message: string | undefined,
  httpStatus?: number | null,
  /** 'sheet': a sheet in the browser, which has no field to paste into, so the lines send people back to the page. */
  where: 'add' | 'sheet' = 'add',
): { body: string; primary: 'pasteAnother' | 'retry' | 'blocked' | 'allowDevice' } {
  const k = (code ?? '').toUpperCase();
  if (where === 'sheet') {
    if (k === 'NOT_A_FILE') return { body: 'این یک صفحهٔ وب است، نه فایل. صفحه را باز کنید و از دکمهٔ دانلود خودش استفاده کنید.', primary: 'pasteAnother' };
    if (k === 'AUTH_REQUIRED') return { body: 'این سایت می‌خواهد وارد شوید. وارد سایت شوید، بعد دوباره از دکمهٔ دانلودش استفاده کنید.', primary: 'pasteAnother' };
    if (k === 'LINK_REFUSED') return { body: "سایت این پیوند را رد کرد. صفحه را در مرورگر برنامه باز کنید و دانلود را از آنجا شروع کنید.", primary: 'pasteAnother' };
  }
  // Trying again fails the same way; the user can change the setting or add it now and let it wait.
  if (k === 'LAN_ADDRESS') return { body: `${LAN_ADDRESS_TEXT} ${LAN_ADDRESS_BODY}`, primary: 'allowDevice' };
  if (k === 'BLOCKED') return { body: PROBE_BLOCKED_BODY, primary: 'blocked' };
  if (k === 'NOT_A_FILE') return { body: NOT_A_FILE_BODY, primary: 'pasteAnother' };
  if (k === 'AUTH_REQUIRED') return { body: AUTH_BODY, primary: 'pasteAnother' };
  if (k === 'LINK_REFUSED') return { body: LINK_REFUSED_PROBE_BODY, primary: 'pasteAnother' };
  const body = message || 'مشکلی پیش آمد.';
  // A missing file will not appear on a second try; a network drop or a busy server might.
  if (k === 'HTTP_STATUS' && isFinal4xx(httpStatus)) return { body, primary: 'pasteAnother' };
  return { body, primary: 'retry' };
}

/** Sheet copy for removing a download. A finished one can keep its file; an unfinished one has only a partial file. */
export function removeCopy(d: DownloadSnapshot): { keepLabel: string; deleteLabel: string; subtitle: string; canDelete: boolean } {
  // The file is already gone, so there is nothing to keep or delete: the row just leaves the list.
  if (d.state === 'finished' && d.fileMissing) {
    return {
      keepLabel: 'حذف از فهرست',
      deleteLabel: 'حذف از فهرست',
      subtitle: 'فایل از دستگاه شما رفته است.',
      canDelete: false,
    };
  }
  if (d.state === 'finished') {
    return {
      keepLabel: 'حذف (فایل بماند)',
      deleteLabel: 'حذف و پاک کردن فایل',
      subtitle: 'فایل می‌تواند در دستگاهتان بماند یا آن هم پاک شود.',
      canDelete: true,
    };
  }
  return {
    keepLabel: 'حذف (فایل ناقص بماند)',
    deleteLabel: 'حذف و پاک کردن فایل ناقص',
    subtitle: 'بخشی که دانلود شده می‌تواند در دستگاهتان بماند یا آن هم پاک شود.',
    canDelete: true,
  };
}

/** What to tell the user when no file manager opens the folder. */
export const OPEN_FOLDER_FAILED_TEXT = "پوشه باز نشد.";

/** What to tell the user when the share sheet can't open for a finished download. */
export const SHARE_FAILED_TEXT = "این فایل به اشتراک گذاشته نشد.";

/** What the page says when a tap copies the link. */
export const LINK_COPIED_TEXT = 'پیوند کپی شد';
/** A debrid link belongs to the user's account and expires, so Source has nothing to copy. */
export const LINK_PRIVATE_TEXT = 'این پیوند خصوصیِ حساب شماست';
/** The one-line hint under the progress card while a download that can't resume is running. */
export const CANT_RESUME_HINT = "این سرور نمی‌تواند ادامه دهد. توقف یعنی شروع از اول.";

/**
 * The "چرا متوقف شد" block of a download that needs a new link. The title is short; the text is the
 * existing sign-in copy, or the engine's own message when it gave one.
 */
export function linkProblem(d: DownloadSnapshot): { title: string; body: string } {
  if (d.error?.code === 'AUTH_REQUIRED') return { title: 'نیاز به ورود', body: AUTH_BODY };
  if (d.error?.code === 'LINK_REFUSED') return { title: 'سایت رد کرد', body: LINK_REFUSED_TEXT };
  return { title: 'پیوند منقضی شد', body: d.error?.message || 'سرور دیگر این پیوند را قبول نمی‌کند.' };
}

/** The host of a download's address and nothing after it: never the path, a query or anything more. */
export function sourceHost(urlDisplay: string): string {
  const m = /^[a-z][a-z0-9+.-]*:\/\/([^/?#\s]+)/i.exec(urlDisplay.trim());
  const host = m ? m[1] : urlDisplay.trim().split(/[/?#]/)[0];
  return host.replace(/^[^@]*@/, '');
}

// ---- "چرا هنوز شروع نشده است" and "چرا متوقف شد" ----

export const whyCopy = {
  connectingTitle: "چرا هنوز شروع نشده است",
  waitingTitle: 'چرا متوقف شد',
  torrentConnecting: 'برنامه می‌داند چه کسانی این را دارند و در حال اتصال به آن‌هاست. تورنت‌های محبوب معمولاً ظرف یک دقیقه شروع می‌شوند.',
  torrentNoPeers: 'هنوز کسی که این را به اشتراک بگذارد پیدا نشده است. برنامه همچنان از ردیاب‌ها و همتاهای دیگر می‌پرسد.',
  /** Peers are known but none has answered yet. */
  torrentNoneReached: (found: number) =>
    `برنامه ${faDigits(found.toLocaleString('en-US'))} همتا پیدا کرد ولی هنوز هیچ‌کدام جواب نداده‌اند. خیلی‌ها پشت شبکه‌های خانگی یا همراه‌اند که اتصال قبول نمی‌کنند. برنامه بقیه را همچنان امتحان می‌کند.`,
  /** Peers are connected but none has sent anything yet. */
  torrentConnectedNoData: (n: number) =>
    `به ${faDigits(n)} همتا وصل است و منتظر است یکی داده بفرستد. همتاها اغلب تازه‌وارد را کمی منتظر نگه می‌دارند.`,
  torrentWaiting: (quiet: string) => `${quiet} است که داده‌ای نیامده. همتاهایی که داشت فرستادن را متوقف کردند. برنامه همچنان جست‌وجو می‌کند.`,
  stopsWaiting: (limit: string) => ` پس از ${limit} بدون هیچ اشتراک‌گذارنده‌ای، انتظار را متوقف می‌کند.`,
  /** A torrent that has no file list yet. */
  resolvingSentence: "برنامه فهرست فایل‌های این تورنت را از کسی که آن را دارد لازم دارد.",
  resolvingNoPeers: ' هنوز کسی که آن را به اشتراک بگذارد پیدا نشده است.',
  // Addresses the network returned: nothing says they have this torrent, so they are not called peers.
  resolvingAsking: (n: number) => ` در حال امتحان ${faDigits(n.toLocaleString('en-US'))} نشانی‌ای که شبکه برگرداند.`,
  askTrackers: 'دوباره از ردیاب‌ها بپرس',
  askedWait: (secs: number) => `پرسیده شد · ${faDigits(secs)} ثانیهٔ دیگر دوباره تلاش کنید`,
  linkConnecting: (host: string) => `منتظر است ${host} فایل را بفرستد.`,
  linkWaiting: (host: string) => `${host} فرستادن را متوقف کرد. برنامه خودش دوباره تلاش می‌کند.`,
  none: '، هیچ‌کدام نمی‌فرستند',
  labels: { found: 'همتاهای پیدا‌شده', addresses: 'نشانی‌های پیدا‌شده', connected: 'متصل', trackers: 'ردیاب‌های پاسخ‌داده', trying: 'مدت تلاش', lastData: 'آخرین داده', server: 'سرور' },
} as const;

/** The block's content. The screen draws it; `askTrackers` says whether the "دوباره از ردیاب‌ها بپرس" button belongs. */
export interface WhyModel {
  kind: 'connecting' | 'waiting' | 'resolving';
  title: string;
  sentence: string;
  /** A second, muted line (the link page's "can't resume" hint). */
  note?: string;
  stats: { label: string; value: string }[];
  askTrackers: boolean;
}

/** "12 s", "4 min", "1 h 5 min": a span in plain words. */
export function formatSpan(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 60) return `${faDigits(s)} ثانیه`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${faDigits(m)} دقیقه`;
  const rest = m % 60;
  return rest ? `${faDigits(Math.floor(m / 60))} ساعت و ${faDigits(rest)} دقیقه` : `${faDigits(Math.floor(m / 60))} ساعت`;
}

/** "m:ss". */
export function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The "Stop waiting for peers after" setting as words ("10 min", "1 hour"), or null when it is Never. */
export function peerLimitText(mins: number): string | null {
  if (!(mins > 0)) return null;
  if (mins < 60) return `${faDigits(mins)} دقیقه`;
  const h = mins / 60;
  return `${faDigits(h)} ساعت`;
}

/** The "found" row, or nothing when no count was measured. */
function foundRow(peersTotal: number | null): { label: string; value: string }[] {
  return peersTotal == null ? [] : [{ label: whyCopy.labels.found, value: faDigits(peersTotal) }];
}

/**
 * The "ردیاب‌های پاسخ‌داده" row, or nothing while every tracker's status is unknown. The engine cannot see
 * per-tracker replies, so "0 of N" would claim trackers that never answered.
 */
function trackersRow(trackers: readonly { status: string }[]): { label: string; value: string }[] {
  if (trackers.every((t) => t.status === 'unknown')) return [];
  return [{ label: whyCopy.labels.trackers, value: `${faDigits(trackers.filter((t) => t.status === 'working').length)} از ${faDigits(trackers.length)}` }];
}

export interface TorrentWhyInput {
  situation: 'connecting' | 'waiting';
  /** Null when nothing measured it. */
  peersTotal: number | null;
  peersConnected: number;
  trackers: readonly { status: string }[];
  peers: readonly { downBps: number }[];
  quietMs: number;
  /** Ms since data last arrived, or null when not seen this session. */
  lastDataAgoMs: number | null;
  /** "Stop waiting for peers after", minutes. 0 = never. */
  peerTimeoutMins: number;
}

/** After a minute with nobody reached, "connecting to them" is no longer the honest sentence. */
const NONE_REACHED_AFTER_MS = 60_000;
function quietLong(ms: number): boolean {
  return ms >= NONE_REACHED_AFTER_MS;
}

/** The torrent page's block. */
export function torrentWhy(i: TorrentWhyInput): WhyModel {
  const L = whyCopy.labels;
  if (i.situation === 'connecting') {
    const stats: { label: string; value: string }[] = [
      ...foundRow(i.peersTotal),
      { label: L.connected, value: faDigits(i.peersConnected) },
      ...trackersRow(i.trackers),
    ];
    stats.push({ label: L.trying, value: formatClock(i.quietMs) });
    return {
      kind: 'connecting',
      title: whyCopy.connectingTitle,
      sentence:
        i.peersTotal === 0
          ? whyCopy.torrentNoPeers
          : i.peersConnected > 0
            ? whyCopy.torrentConnectedNoData(i.peersConnected)
            : i.peersTotal != null && quietLong(i.quietMs)
              ? whyCopy.torrentNoneReached(i.peersTotal)
              : whyCopy.torrentConnecting,
      stats,
      askTrackers: true,
    };
  }
  const limit = peerLimitText(i.peerTimeoutMins);
  const sending = i.peers.some((p) => p.downBps > 0);
  return {
    kind: 'waiting',
    title: whyCopy.waitingTitle,
    sentence: whyCopy.torrentWaiting(formatSpan(i.quietMs)) + (limit ? whyCopy.stopsWaiting(limit) : ''),
    stats: [
      ...foundRow(i.peersTotal),
      { label: L.connected, value: `${faDigits(i.peersConnected)}${sending ? '' : whyCopy.none}` },
      { label: L.lastData, value: i.lastDataAgoMs == null ? '—' : `${formatSpan(i.lastDataAgoMs)} پیش` },
    ],
    askTrackers: true,
  };
}

export interface TorrentResolvingWhyInput {
  peersTotal: number | null;
  trackers: readonly { status: string }[];
  /** Whole seconds the engine has been looking for the file list. */
  resolvingSecs: number;
}

/**
 * The block for a torrent in INITIALIZING (no file list yet). No button: the engine refuses `reannounce`
 * until the torrent is downloading or seeding (engine.rs `reannounce`, UNSUPPORTED), so offering it would only fail.
 */
export function torrentResolvingWhy(i: TorrentResolvingWhyInput): WhyModel {
  const L = whyCopy.labels;
  const stats: { label: string; value: string }[] = [...(i.peersTotal == null ? [] : [{ label: L.addresses, value: faDigits(i.peersTotal) }]), ...trackersRow(i.trackers)];
  stats.push({ label: L.trying, value: formatClock(i.resolvingSecs * 1000) });
  return {
    kind: 'resolving',
    title: whyCopy.connectingTitle,
    sentence: whyCopy.resolvingSentence + (i.peersTotal == null ? '' : i.peersTotal > 0 ? whyCopy.resolvingAsking(i.peersTotal) : whyCopy.resolvingNoPeers),
    stats,
    askTrackers: false,
  };
}

export interface LinkWhyInput {
  situation: 'connecting' | 'waiting';
  host: string;
  resumable: boolean;
  quietMs: number;
  lastDataAgoMs: number | null;
}

/** The link page's block. No button. */
export function linkWhy(i: LinkWhyInput): WhyModel {
  const L = whyCopy.labels;
  if (i.situation === 'connecting') {
    return {
      kind: 'connecting',
      title: whyCopy.connectingTitle,
      sentence: whyCopy.linkConnecting(i.host),
      stats: [{ label: L.server, value: i.host }, { label: L.trying, value: formatClock(i.quietMs) }],
      askTrackers: false,
    };
  }
  return {
    kind: 'waiting',
    title: whyCopy.waitingTitle,
    sentence: whyCopy.linkWaiting(i.host),
    note: i.resumable ? undefined : CANT_RESUME_HINT,
    stats: [{ label: L.server, value: i.host }, { label: L.lastData, value: i.lastDataAgoMs == null ? '—' : `${formatSpan(i.lastDataAgoMs)} پیش` }],
    askTrackers: false,
  };
}
