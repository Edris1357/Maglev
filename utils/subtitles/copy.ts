/**
 * Plain-English subtitle copy, in one place. Each error has one sentence and
 * one action. Pure.
 */
import { languageName } from './languages.ts';
import { faDigits } from '../faDigits.ts';
import type { SubtitleErrorCode } from './payload.ts';

export interface ErrorCopy {
  message: string;
  action: string;
}

export const SETTINGS_TITLE = 'زیرنویس‌ها';
export const SETTINGS_SWITCH_SUBTITLE = 'نمایش «پیدا کردن زیرنویس» روی ویدیوها';
export const HEARING_OPTIONS = { both: 'نمایش هر دو', prefer: 'ترجیح بده', avoid: 'پرهیز کن' } as const;
export const PRIVACY_LINE =
  "جست‌وجوی زیرنویس نام فایل ویدیو و اثر انگشت فایل را به منبعی که استفاده می‌کنید می‌فرستد. تا وقتی «پیدا کردن زیرنویس» را نزنید چیزی فرستاده نمی‌شود.";
export const TURNED_OFF_BY_MAGLEV = 'توسط برنامه خاموش شد';

export const FIND_SUBTITLES = 'پیدا کردن زیرنویس…';
// Shown while a video has no bytes on disk yet. Find subtitles turns on once any of the file is saved.
export const FILE_NOT_STARTED = 'وقتی این فایل شروع شد';
export const SHEET_TITLE = 'زیرنویس‌ها';
// The Download bar. It names the language of the tab once a row is chosen.
export const downloadButton = (language: string): string => `دانلود زیرنویس ${language}`;
/** The Download bar's label while sources are still being asked and nothing is chosen. */
export const DOWNLOAD_WAIT = 'دانلود';
/** The Download bar's label once every source has answered and nothing is chosen. */
export const DOWNLOAD_PICK = 'یک زیرنویس انتخاب کنید';
// The "در حال جست‌وجو برای" row: the name the search uses. The pencil turns on the edit mode.
export const SEARCHING_FOR_LABEL = 'در حال جست‌وجو برای';
export const CHANGE_NAME_LABEL = 'نام جست‌وجو را تغییر دهید';
// The edit mode.
export const SEARCH_FOR_LABEL = 'جست‌وجو برای';
export const USE_FILE_NAME = 'به‌جایش از نام فایل استفاده کن';
export const TYPE_A_TITLE = 'عنوانی بنویسید';
export const SEARCH_BUTTON = 'جست‌وجو';
export const CANCEL_EDIT_BUTTON = 'لغو';
export const CLEAR_NAME_LABEL = 'پاک کردن نام';
/** The one status line under the chips while sources are still being asked. */
export const searchingSources = (asked: number, total: number): string => `در حال جست‌وجو… ${faDigits(asked)} از ${faDigits(total)} منبع`;
const sourcesWord = (n: number): string => `${faDigits(n)} منبع`;
const noAnswerTail = (n: number): string => (n > 0 ? ` \u00B7 ${faDigits(n)} منبع جواب نداد` : '');
/** The one line under the rows once every source has answered. The last part is left out when every source answered. */
export const searchEndLine = (total: number, found: number, noAnswer: number): string => `${sourcesWord(total)} \u00B7 ${faDigits(found)} زیرنویس پیدا شد${noAnswerTail(noAnswer)}`;
// Notes under the results. An unfinished file has no fingerprint, so it is matched by name only.
export const NOTE_MATCHED_BY_NAME = 'با نام تطابق داده شد. تطابق دقیق وقتی فایل تمام شود کار می‌کند.';
export const NOTE_MATCHED_BY_TYPED = 'با نامی که نوشتید تطابق داده شد.';
/** Row tags: a fingerprint match, and a release-name match without one (shown quieter, in the normal row colour). */
export const FITS_THIS_FILE = 'برای این فایل مناسب است';
export const PROBABLY_FITS = 'احتمالاً مناسب است';
/** The line above the rows when none of them is for this exact release. The second sentence is the warning. */
export const NOT_THIS_RELEASE = 'هیچ‌کدام از این‌ها برای همین نسخه نیستند.';
export const TIMING_MAY_BE_OFF = 'زمان‌بندی ممکن است دقیق نباشد.';
/** The heading when a tab has nothing. */
export const noSubtitlesFound = (language: string): string => `زیرنویس ${languageName(language)} پیدا نشد`;
/** The detail line under it: what was searched and how many sources were asked. */
export const noResultsDetail = (name: string, total: number, noAnswer: number): string => `برای «${name}» \u00B7 ${sourcesWord(total)}${noAnswerTail(noAnswer)}`;
/** The action that opens the sources screen, when some sources are off. */
export const turnOnMoreSources = (k: number): string => `${faDigits(k)} منبع دیگر روشن کنید`;
export const OTHER_LANGUAGE_TAB = 'دیگر…';
export const HEARING_IMPAIRED_TAG = 'کم‌شنوایان';

export const NAME_TAKEN_TITLE = 'زیرنویسی با این نام از قبل هست.';
export const NAME_TAKEN_ACTIONS = { replace: 'جایگزین کن', keepBoth: 'هر دو را نگه دار', cancel: 'لغو' } as const;
export const KEEP_BOTH_NOTE = "پخش‌کننده‌ها ممکن است دومی را خودکار بارگذاری نکنند.";

/** Copies .2 to .9 all exist. */
export const COPIES_FULL_TITLE = 'از قبل ۹ نسخه هست. یکی را جایگزین کنید یا لغو کنید.';
/** Every row of this language already failed. */
export const NO_OTHER_ROWS = 'زیرنویس دیگری برای امتحان در این زبان نیست.';
/** SAF (file picker) folders. Shown on the menu row and in Settings > Subtitles. */
export const SAF_UNAVAILABLE = 'برای پوشه‌هایی که با انتخاب‌گر فایل انتخاب شده‌اند هنوز در دسترس نیست';

export const NOTICE_CONTINUE = 'ادامه';
export const NOTICE_NOT_NOW = 'الان نه';

/** Shown instead of "No English subtitles found." when a subtitle in that language already sits next to the video. */
export function alreadyHasCopy(language: string): string {
  return `این ویدیو از قبل زیرنویس ${languageName(language)} دارد.`;
}

/** One-time notice before the first lookup. `names` are the sources that are on. */
export function privacyNotice(names: readonly string[]): string {
  return `پیدا کردن زیرنویس نام فایل این ویدیو و اثر انگشت فایل را به منبع‌های روشن شما (${names.join('، ')}) می‌فرستد. آن‌ها می‌توانند ببینند چه چیزی تماشا می‌کنید.`;
}

const AMBIGUOUS_PACK = "این فایل برای چند قسمت زیرنویس دارد و برنامه نمی‌تواند بگوید کدام مال شماست.";
const UNREADABLE_TEXT = "برنامه متن این زیرنویس را نمی‌تواند بخواند.";
const UNSUPPORTED_FILE = "نوع فایل این زیرنویس پشتیبانی نمی‌شود.";

/** "1 video", "2 videos": the noun takes the singular for exactly 1. */
export const plural = (n: number, one: string, many = `${one}s`): string => (n === 1 ? one : many);

export function groupFoundLine(count: number): string {
  return `${faDigits(count)} زیرنویس`;
}

export interface CopyArgs {
  /** The source's display name. */
  source?: string;
  /** A language code; shown by its English name. */
  language?: string;
}

/** The sentence and the action for an error code. */
export function errorCopy(code: SubtitleErrorCode, a: CopyArgs = {}): ErrorCopy {
  const source = a.source ?? 'این منبع';
  switch (code) {
    case 'offline':
      return { message: "آفلاین هستید.", action: 'تلاش دوباره' };
    case 'timeout':
    case 'error':
    case 'challenge':
      return { message: `${source} پاسخ نمی‌دهد.`, action: 'دوباره تلاش کنید' };
    case 'limit':
      return { message: `${source} می‌گوید به سقف امروز رسیده‌اید.`, action: 'از منبع دیگری استفاده کنید' };
    case 'nothing':
      return { message: a.language ? `زیرنویس ${languageName(a.language)} پیدا نشد.` : 'زیرنویسی پیدا نشد.', action: 'زبان دیگر' };
    case 'missing':
      return { message: "ویدیو دیگر آنجا نیست.", action: 'بستن' };
    case 'CANT_WRITE':
      return { message: "برنامه نمی‌تواند در این پوشه بنویسد.", action: 'باز کردن پوشه' };
    case 'NO_SPACE':
      return { message: 'فضای کافی نیست.', action: 'بستن' };
    case 'VERIFY_FAILED':
      return { message: "زیرنویس درست ذخیره نشد.", action: 'دوباره تلاش کنید' };
    case 'unreadable_text':
      return { message: UNREADABLE_TEXT, action: 'یکی دیگر انتخاب کنید' };
    case 'ambiguous_pack':
      return { message: AMBIGUOUS_PACK, action: 'یکی دیگر انتخاب کنید' };
    case 'REPLACE_DENIED':
      // Replace failed because another app (or an earlier install) owns the file. Never say "can't write to this folder" here.
      return { message: 'آن فایل مال برنامهٔ دیگری است. به‌جایش نسخهٔ دومی ذخیره شود؟', action: NAME_TAKEN_ACTIONS.keepBoth };
    case 'NAME_TAKEN':
      return { message: NAME_TAKEN_TITLE, action: NAME_TAKEN_ACTIONS.replace };
    case 'unsupported_archive':
    default:
      return { message: UNSUPPORTED_FILE, action: 'یکی دیگر انتخاب کنید' };
  }
}

// ---------------------------------------------------------------- the "Added" message and requests

/** The switch's line in Settings > Subtitles. */
export const AUTO_NEW_VIDEOS_SUBTITLE = 'به زبان‌های شما، وقتی برنامه باز است';

/** The confirm sheet for the Settings switch. It always shows, because names go out in the background. */
export const AUTO_CONFIRM_TITLE = 'برای ویدیوهای تازه زیرنویس گرفته شود؟';
export const AUTO_CONFIRM_BODY =
  'وقتی برنامه باز است، نام ویدیوهای تازه‌ای را که اضافه می‌کنید به منابع زیرنویستان می‌فرستد و وقتی زیرنویس مناسبی پیدا شد ذخیره‌اش می‌کند. تطابق‌های نزدیک منتظر شما می‌مانند.';
export const AUTO_CONFIRM_TURN_ON = 'روشن کن';
export const AUTO_CONFIRM_NOT_NOW = NOTICE_NOT_NOW;

/** The sheet's text. When the one-time notice was never accepted, it comes first and Turn on accepts both. */
export function autoConfirmBody(needsNotice: boolean, names: readonly string[]): string {
  return needsNotice ? `${privacyNotice(names)}\n\n${AUTO_CONFIRM_BODY}` : AUTO_CONFIRM_BODY;
}

/** Results only in languages the user didn't pick. */
export const foundInOtherOnly = (language: string): string => `فقط به ${languageName(language)} پیدا شد`;

/** What TalkBack says for the card icon, by state. */
export const CARD_ICON_WORDS = {
  getting: 'در حال گرفتن زیرنویس',
  saved: 'زیرنویس‌ها ذخیره شدند',
  'needs-look': 'زیرنویس‌ها: یکی را انتخاب کنید',
  none: 'زیرنویسی پیدا نشد',
} as const;

// The multi-video sheet.
/** "Subtitles for 1 video", "Subtitles for 23 episodes". The singular is used for 1. */
export const multiTitle = (n: number, episodes = false): string => `زیرنویس برای ${faDigits(n)} ${episodes ? 'قسمت' : 'ویدیو'}`;
export const USES_YOUR_LANGUAGES = 'از زبان‌های زیرنویس شما استفاده می‌کند';
export const CHANGE_LANGUAGES = 'تغییر';
const MULTI_BUTTON_NONE = 'گرفتن زیرنویس';
export const multiButton = (k: number): string => (k <= 0 ? MULTI_BUTTON_NONE : `گرفتن زیرنویس برای ${faDigits(k)} مورد`);
export const SKIP_LABEL = 'رد کن';
/** Appended to a row whose title and detail match an earlier row's: " · 2nd", " · 3rd", " · 4th", " · 11th", " · 21st". */
export function ordinalSuffix(n: number): string {
  return ` \u00B7 ${faDigits(n)}ام`;
}
export const nonVideoOne = (name: string): string => `${name} موسیقی است، پس زیرنویس نمی‌گیرد.`;
export const nonVideoMany = (k: number): string => `${faDigits(k)} مورد دیگر ویدیو نیستند، پس زیرنویس نمی‌گیرند.`;

/** A phase in words. */
export const PHASE_WORDS = {
  queued: 'منتظر فایل است',
  searching: 'در حال گرفتن\u2026',
  saved: 'ذخیره شد',
  'needs-pick': 'تطابق نزدیک \u00B7 انتخاب کنید',
  none: 'چیزی پیدا نشد \u00B7 نام را ویرایش کنید',
  'has-already': 'از قبل زیرنویس دارد',
  offline: "آفلاین هستید",
  limited: 'به سقف منبع رسید',
  skipped: 'رد شد',
  failed: "منبع‌ها جواب ندادند",
  unavailable: "اینجا ذخیره نمی‌شود",
} as const;

/** Summary line of status mode, e.g. "2 saved \u00B7 1 needs you". Empty when nothing to say. */
export function statusSummary(c: { saved: number; needsYou: number; waiting: number }): string {
  const parts: string[] = [];
  if (c.saved > 0) parts.push(`${faDigits(c.saved)} ذخیره شد`);
  if (c.needsYou > 0) parts.push(`${faDigits(c.needsYou)} مورد به شما نیاز دارد`);
  if (c.waiting > 0) parts.push(`${faDigits(c.waiting)} در حال گرفتن`);
  return parts.join(' \u00B7 ');
}

// The Subtitles row on the download page.
export const ROW_LABEL = 'زیرنویس‌ها';
export const ROW_NOT_STARTED = FILE_NOT_STARTED;
export const ROW_NOT_ASKED = 'هنوز پرسیده نشده';
export const ROW_QUEUED_NO_LIST = 'وقتی فهرست فایل‌ها رسید شروع می‌شود';
export const ROW_QUEUED = 'منتظر فایل است';
export const ROW_SEARCHING = 'در حال گرفتن زیرنویس…';
export const ROW_CLOSE_MATCH = 'تطابق نزدیک پیدا شد';
export const ROW_NONE = 'هنوز تطابقی نیست';
export const ROW_OFFLINE = 'منتظر اینترنت است';
export const ROW_LIMITED = 'منبعی شلوغ است · به‌زودی دوباره تلاش می‌کند';
export const ROW_SKIPPED = 'رد شد';
// Row states for a run that failed, cannot save, or needs the user.
export const ROW_FAILED = "منبع‌ها جواب ندادند";
export const ROW_UNAVAILABLE = "در این پوشه زیرنویس ذخیره نمی‌شود";
export const ROW_NEEDS_OK = 'به تأیید شما نیاز دارد';
export const ROW_BUTTONS = {
  find: 'پیدا کن',
  cancel: 'لغو',
  change: 'تغییر',
  pick: 'یکی را انتخاب کنید',
  // While the automatic search is still going: open the sheet and choose from what has come in.
  pickNow: 'همین حالا انتخاب کنید',
  editName: 'ویرایش نام',
  findMore: 'بیشتر پیدا کن',
  seeAll: 'دیدن همه',
  tryAgain: 'دوباره تلاش کنید',
  review: 'بازبینی',
  getSubtitles: 'گرفتن زیرنویس',
} as const;
export const rowSaved = (language: string): string => `${languageName(language)} · برای این نسخه مناسب است`;
export const rowSavedNoLanguage = 'ذخیره شد';
export const rowHasAlready = (language: string | null): string => (language ? `از قبل زیرنویس ${languageName(language)} دارد` : 'از قبل زیرنویس دارد');
/** Season pack: "8 of 10 saved · 2 need you". */
export function rowPackLine(c: { saved: number; total: number; needYou: number }): string {
  const base = `${faDigits(c.saved)} از ${faDigits(c.total)} ذخیره شد`;
  return c.needYou > 0 ? `${base} · ${faDigits(c.needYou)} مورد به شما نیاز دارد` : base;
}
/** What TalkBack reads: "Subtitles, {line}, button {label}". */
export const rowLabel = (line: string, button: string | null): string => (button ? `${ROW_LABEL}، ${line}، دکمهٔ ${button}` : `${ROW_LABEL}، ${line}`);

// ---------------------------------------------------------------- sources that are off

export const TURN_ON_MORE_SOURCES = 'منبع‌های بیشتری روشن کنید';
export const MORE_SOURCES = 'منبع‌های بیشتر';

/** The sheet's line. When the video is anime and an anime source is off, it names that source. */
export function offSourcesLine(k: number, animeName: string | null = null): string {
  const line = k === 1 ? '۱ منبع زیرنویس دیگر خاموش است' : `${faDigits(k)} منبع زیرنویس دیگر خاموش است`;
  if (!animeName) return line;
  return k === 1 ? `${line} (${animeName})` : `${line}، از جمله ${animeName}`;
}

/** The multi-video sheet's summary tail, joined to the status summary. */
export const offSourcesTail = (k: number): string => (k === 1 ? '۱ منبع خاموش است' : `${faDigits(k)} منبع خاموش است`);

/** The page row's line: "No match yet · 2 sources off". */
export const rowNoneOff = (k: number): string => `${ROW_NONE} \u00B7 ${offSourcesTail(k)}`;

// ---------------------------------------------------------------- a season

/** The main line of an episode row. */
export const episodeMain = (code: string, title: string): string => (title ? `${code} \u00B7 ${title}` : code);
/** "Saved · English". */
export const episodeSaved = (language: string | null): string => (language ? `ذخیره شد \u00B7 ${languageName(language)}` : 'ذخیره شد');
/** The button in the status sheet. */
export const useBestMatchFor = (k: number): string => `استفاده از بهترین تطابق برای ${faDigits(k)} مورد`;
/** The page row's button. */
export const USE_BEST_MATCH = 'استفاده از بهترین تطابق';
/** While it runs. */
export const bulkProgress = (i: number, k: number): string => `در حال ذخیرهٔ ${faDigits(i)} از ${faDigits(k)}\u2026`;
/** The line after it finished. The second part is left out when nothing is left. */
export function bulkResult(saved: number, stillNeed: number): string {
  const head = `${faDigits(saved)} مورد ذخیره شد.`;
  return stillNeed > 0 ? `${head} ${faDigits(stillNeed)} مورد هنوز به شما نیاز دارد.` : head;
}
