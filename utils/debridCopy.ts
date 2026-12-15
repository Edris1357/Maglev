/**
 * What a stopped debrid job says and offers, per error code.
 * Pure: no React. Rust picks the code; these are the words. A code the app doesn't know reads as `DEBRID_UNKNOWN`.
 * Every code has a way out, and every stopped job can fall back to Download directly.
 */
import type { DebridCode, DebridService } from 'maglev-engine';
import { faDigits } from './faDigits.ts';

export type DebridErrorAction =
  | 'signInAgain'
  | 'tryAgain'
  | 'downloadWithMaglev'
  | 'remove'
  | 'disconnect'
  | 'sendAgain';

export interface DebridErrorCopy {
  title: string;
  body: string;
  /** In the order they are shown. */
  actions: DebridErrorAction[];
}

export const DEBRID_NAMES: Record<DebridService, string> = {
  torbox: 'TorBox',
  alldebrid: 'AllDebrid',
  realdebrid: 'Real-Debrid',
  offcloud: 'Offcloud',
};

/**
 * Every service is marked Experimental: each needs a paid plan with that service, and none has been proven across
 * account types. TorBox's Free plan is refused every app call, which only a real account showed.
 */
export const DEBRID_EXPERIMENTAL: ReadonlySet<DebridService> = new Set<DebridService>(['torbox', 'alldebrid', 'realdebrid', 'offcloud']);

export const isExperimentalService = (service: DebridService): boolean => DEBRID_EXPERIMENTAL.has(service);

const CODES: ReadonlySet<string> = new Set<DebridCode>([
  'DEBRID_SIGN_IN', 'DEBRID_CONFIRM', 'DEBRID_ACCOUNT_CLOSED', 'DEBRID_PLAN', 'DEBRID_PLAN_NO_APPS', 'DEBRID_TOO_LARGE', 'DEBRID_LIMIT', 'DEBRID_QUOTA', 'DEBRID_UNAVAILABLE',
  'DEBRID_FAILED', 'DEBRID_REFUSED', 'DEBRID_NETWORK_REFUSED', 'DEBRID_GONE', 'DEBRID_OTHER_ACCOUNT', 'DEBRID_UNKNOWN',
]);

export function isDebridCode(code: string): code is DebridCode {
  return CODES.has(code);
}

/**
 * `vpnOnly`: the user's VPN only setting is on, which changes what a refused network should try. `freePlan`: the
 * service's account is on its Free plan, which is when the size cap is worth naming.
 */
export function debridErrorCopy(code: string, service: DebridService, opts: { vpnOnly?: boolean; freePlan?: boolean } = {}): DebridErrorCopy {
  const n = DEBRID_NAMES[service];
  const c: DebridCode = isDebridCode(code) ? code : 'DEBRID_UNKNOWN';
  switch (c) {
    case 'DEBRID_SIGN_IN':
      return { title: `${n} شما را خارج کرد`, body: 'برای ادامه دوباره وارد شوید.', actions: ['signInAgain', 'downloadWithMaglev'] };
    case 'DEBRID_CONFIRM':
      return {
        title: `${n} می‌خواهد این ورود را تأیید کند`,
        body: `ایمیلی را که ${n} برایتان فرستاد باز کنید، بعد دوباره تلاش کنید.`,
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_ACCOUNT_CLOSED':
      return { title: `${n} این حساب را بسته است`, body: 'آن را قطع کنید، یا به‌جایش مستقیم دانلود کنید.', actions: ['disconnect', 'downloadWithMaglev'] };
    case 'DEBRID_PLAN':
      return { title: `طرح ${n} شما این را اجازه نمی‌دهد`, body: 'به‌جایش مستقیم دانلودش کنید.', actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_PLAN_NO_APPS':
      return {
        title: `طرح ${n} شما از برنامه‌ها استفاده نمی‌شود`,
        body: `مستقیم دانلودش کنید، یا به طرح پولی ${n} بروید.`,
        actions: ['downloadWithMaglev', 'remove'],
      };
    case 'DEBRID_TOO_LARGE':
      return {
        title: `برای طرح ${n} شما خیلی بزرگ است`,
        body: opts.freePlan
          ? `حساب‌های رایگان ${n} تورنت تا ۱۰ GB می‌گیرند. مستقیم دانلودش کنید، یا از طرح پولی ${n} استفاده کنید.`
          : `این تورنت از سقف حجم طرح ${n} شما بزرگ‌تر است. به‌جایش مستقیم دانلودش کنید.`,
        actions: ['downloadWithMaglev', 'remove'],
      };
    case 'DEBRID_LIMIT':
      return {
        title: `حساب ${n} شما پر است`,
        body: 'همهٔ دانلودهای فعالش در حال استفاده‌اند. وقتی یکی تمام شد دوباره تلاش کنید.',
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_QUOTA':
      return { title: `سهمیهٔ دانلود امروز ${n} را استفاده کرده‌اید`, body: 'بعداً دوباره تلاش کنید، یا مستقیم دانلودش کنید.', actions: ['tryAgain', 'downloadWithMaglev'] };
    case 'DEBRID_UNAVAILABLE':
      return { title: `${n} جواب نمی‌دهد`, body: 'برنامه خودش دوباره تلاش می‌کند.', actions: ['downloadWithMaglev'] };
    case 'DEBRID_FAILED':
      return { title: `${n} نتوانست این تورنت را بگیرد`, body: 'ممکن است هیچ‌کس آن را به اشتراک نگذاشته باشد.', actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_REFUSED':
      return { title: `${n} این تورنت را رد کرد`, body: 'به‌جایش مستقیم دانلودش کنید.', actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_NETWORK_REFUSED':
      return {
        title: `${n} این شبکه را اجازه نمی‌دهد`,
        body: opts.vpnOnly
          ? "تنظیم «فقط VPN» برنامه شما را روی VPN نگه می‌دارد. به‌جایش مستقیم دانلودش کنید."
          : 'VPN را خاموش کنید یا شبکهٔ دیگری را امتحان کنید.',
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_GONE':
      return { title: `این تورنت دیگر در ${n} نیست`, body: 'آنجا حذف شده است.', actions: ['sendAgain', 'downloadWithMaglev', 'remove'] };
    case 'DEBRID_OTHER_ACCOUNT':
      return { title: `این با حساب دیگری از ${n} فرستاده شده بود`, body: 'آن را با حسابی که الان استفاده می‌کنید دوباره بفرستید.', actions: ['sendAgain', 'remove'] };
    case 'DEBRID_UNKNOWN':
    default:
      return { title: `${n} مشکلی داشت`, body: 'مشکلی پیش آمد. دوباره تلاش کنید، یا مستقیم دانلودش کنید.', actions: ['tryAgain', 'downloadWithMaglev'] };
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Transfers row and detail screen. Words only; the phase logic is in components/transfers/model.ts.
// ---------------------------------------------------------------------------------------------------------------------

/** What a debrid row or the detail screen can offer. The label is `debridActionLabel`. */
export type DebridRowActionKind =
  | 'fetch'
  | 'maglev'
  | 'remove'
  | 'retry'
  | 'chooseFiles'
  | 'downloadAll'
  | 'pause'
  | 'resume'
  | 'signIn'
  | 'resend'
  | 'disconnect'
  | 'open'
  | 'openFolder'
  | 'share';

/** The error table's action names, as row actions. */
export const ERROR_ACTION_KIND: Record<DebridErrorAction, DebridRowActionKind> = {
  signInAgain: 'signIn',
  tryAgain: 'retry',
  downloadWithMaglev: 'maglev',
  remove: 'remove',
  disconnect: 'disconnect',
  sendAgain: 'resend',
};

export function debridActionLabel(kind: DebridRowActionKind, service: DebridService): string {
  switch (kind) {
    case 'fetch':
      return `در ${DEBRID_NAMES[service]} بگیرش`;
    case 'maglev':
      return 'دانلود مستقیم';
    case 'remove':
      return 'حذف';
    case 'retry':
      return 'تلاش دوباره';
    case 'chooseFiles':
      return 'انتخاب فایل‌ها';
    case 'downloadAll':
      return 'دانلود همه';
    case 'pause':
      return 'توقف';
    case 'resume':
      return 'ادامه';
    case 'signIn':
      return 'ورود دوباره';
    case 'resend':
      return 'ارسال دوباره';
    case 'disconnect':
      return 'قطع اتصال';
    case 'open':
      return 'باز کردن';
    case 'openFolder':
      return 'باز کردن پوشه';
    case 'share':
      return 'اشتراک‌گذاری';
  }
}

/** The status line of a row, one phrase per phase (the error table has the rest). */
export const debridRowCopy = {
  via: (service: DebridService) => `از راه ${DEBRID_NAMES[service]}`,
  checking: (service: DebridService) => `در حال بررسی ${DEBRID_NAMES[service]}`,
  adding: (service: DebridService) => `در حال ارسال به ${DEBRID_NAMES[service]}`,
  ask: (service: DebridService) => `${DEBRID_NAMES[service]} هنوز این را ندارد`,
  limit: (service: DebridService) => `حساب ${DEBRID_NAMES[service]} شما پر است`,
  fetching: (service: DebridService) => `${DEBRID_NAMES[service]} در حال گرفتن آن است`,
  noPeers: (service: DebridService) => `${DEBRID_NAMES[service]} هنوز کسی را که این را به اشتراک بگذارد پیدا نکرده است`,
  /** A torrent that was already on the account waits for its owner to pick the files there. Maglev doesn't pick for them. */
  chooseOnService: (service: DebridService) => `اول فایل‌ها را در ${DEBRID_NAMES[service]} انتخاب کنید`,
  choose: (service: DebridService) => `در ${DEBRID_NAMES[service]} آماده است · فایل‌ها را انتخاب کنید`,
  ready: (service: DebridService) => `در حال گرفتن پیوند از ${DEBRID_NAMES[service]}`,
  freshLink: (service: DebridService | null) => (service ? `در حال گرفتن پیوند تازه از ${DEBRID_NAMES[service]}` : 'در حال گرفتن پیوند تازه'),
  signIn: (service: DebridService) => `دوباره وارد ${DEBRID_NAMES[service]} شوید`,
  failed: (service: DebridService) => `${DEBRID_NAMES[service]} نتوانست این را بگیرد`,
  removing: (service: DebridService) => `در حال حذف از ${DEBRID_NAMES[service]}`,
  done: 'دانلود شد',
  paused: 'متوقف شد',
  /** The phone is offline: the transfer waits for its link to come back, nothing is wrong. */
  offline: 'منتظر اتصال است',
  /** "TorBox isn't answering. Trying again in 2 min." `retryAtMs` is the next try; whole minutes, at least 1. */
  notAnswering: (service: DebridService, retryAtMs: number | null, nowMs: number) => {
    const n = DEBRID_NAMES[service];
    if (retryAtMs == null) return `${n} جواب نمی‌دهد`;
    const mins = Math.max(1, Math.ceil((retryAtMs - nowMs) / 60_000));
    return `${n} جواب نمی‌دهد. ${faDigits(mins)} دقیقهٔ دیگر دوباره تلاش می‌کند.`;
  },
};

/** The detail screen. */
export const debridDetailCopy = {
  /** Before the engine's first list after a cold start (a notification tap): the job may well be there. */
  loading: 'در حال بارگذاری…',
  missingTitle: 'این انتقال دیگر نیست',
  missingBody: 'ممکن است حذف شده باشد.',
  back: 'بازگشت به دانلودها',
  filesHeading: 'فایل‌ها',
  noFiles: 'فهرست فایل‌ها وقتی سرویس تورنت را گرفت نشان داده می‌شود.',
  askBody: (service: DebridService) => `${DEBRID_NAMES[service]} می‌تواند آن را برایتان بگیرد، که یکی از دانلودهای فعالتان آنجا را استفاده می‌کند. یا مستقیم از کسانی که به اشتراک گذاشته‌اند دانلودش کنید.`,
  chooseTitle: 'انتخاب فایل‌ها',
  chooseHint: 'انتخاب کنید چه چیزی دانلود شود. بقیه در سرویس می‌ماند.',
  chooseStart: (count: number, bytes: string) => (count === 0 ? 'برای شروع فایلی انتخاب کنید' : `شروع دانلود · ${bytes}`),
  allNone: { all: 'همه', none: 'هیچ‌کدام' },
  copyMagnet: 'کپی پیوند مگنت',
  magnetCopied: 'پیوند مگنت کپی شد',
  magnetFailed: "پیوند مگنت کپی نشد",
  removeTitle: 'این انتقال حذف شود؟',
  removeAlso: (service: DebridService) => `از ${DEBRID_NAMES[service]} هم حذف می‌شود.`,
  /** The torrent was already on the service before Maglev sent it, so Remove leaves that copy alone. */
  removeStays: (service: DebridService) => `در ${DEBRID_NAMES[service]} می‌ماند، چون پیش از فرستادن شما آنجا بود.`,
  removeKeep: 'حذف (فایل‌ها بمانند)',
  removeDelete: 'حذف و پاک کردن فایل‌ها',
  stillOnService: (service: DebridService) => `هنوز در ${DEBRID_NAMES[service]} هست.`,
  openService: (service: DebridService) => `باز کردن ${DEBRID_NAMES[service]}`,
  archives: (n: number, ext: string) => `همان‌طور که آمدند ذخیره شدند: ${faDigits(n)} فایل ${ext}.`,
  fileSkipped: 'دانلود نمی‌شود',
  fileWaiting: 'منتظر پیوند است',
  handedToMaglev: 'در حال دانلود مستقیم است.',
  actionFailed: "انجام نشد. دوباره تلاش کنید.",
  viaLine: (service: DebridService) => `از راه ${DEBRID_NAMES[service]}`,
};

/**
 * The line on the Remove sheet about the service's copy: a torrent Maglev put there comes off again (until the job is
 * over); one that was already there stays. Null when an older engine did not say, or nothing is left to say.
 */
export function debridRemoveNote(job: { service: DebridService; phase: string; addedByMaglev?: boolean }): string | null {
  if (job.addedByMaglev === true) return job.phase !== 'done' ? debridDetailCopy.removeAlso(job.service) : null;
  if (job.addedByMaglev === false) return debridDetailCopy.removeStays(job.service);
  return null;
}

/** Service sites the detail screen can open ("It's still on TorBox"). Plain pages, no account data. */
export const DEBRID_SITES: Record<DebridService, string> = {
  torbox: 'https://torbox.app',
  alldebrid: 'https://alldebrid.com',
  realdebrid: 'https://real-debrid.com',
  offcloud: 'https://offcloud.com',
};

/** What a failed call says: the error table's title for a debrid code, else the plain "couldn't do that". Never the engine's own text. */
export function debridFailText(code: string | undefined, service: DebridService): string {
  return code && isDebridCode(code) ? debridErrorCopy(code, service).title : debridDetailCopy.actionFailed;
}
