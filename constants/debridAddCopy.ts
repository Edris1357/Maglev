import { debridSettingsCopy } from './debridSettingsCopy';

/**
 * Words for the "Download with" choice on Add torrent. Service names come from the one table in utils/debridCopy.ts.
 * Kept apart from the Settings and Transfers words so the three screens can change without touching each other.
 */
export const debridAddCopy = {
  directLabel: debridSettingsCopy.directLabel,
  debridLabel: debridSettingsCopy.debridLabel,
  /** The caption under the one-line choice: it follows what is picked. */
  directCaption: debridSettingsCopy.directCaption,
  debridCaption: debridSettingsCopy.debridCaption,
  choiceLabel: 'دانلود با',
  serviceSheetTitle: 'سرویس Debrid',
  chooseService: 'یک سرویس انتخاب کنید',
  checking: (service: string) => `در حال بررسی ${service}`,
  ready: (service: string) => `آماده در ${service}`,
  checkFailed: (service: string) => `بررسی ${service} ممکن نشد`,
  willCheck: (service: string) => `${service} بررسی می‌کند که آیا این را دارد یا نه.`,
  notThereTitle: (service: string) => `${service} هنوز این را ندارد`,
  notThereBody: (service: string) =>
    `${service} می‌تواند آن را برایتان بیاورد؛ این کار یکی از دانلودهای فعال شما در آنجا را مصرف می‌کند. یا آن را مستقیم از کسانی که به اشتراک گذاشته‌اند دانلود کنید.`,
  fetchIt: (service: string) => `آوردن در ${service}`,
  sendTo: (service: string) => `ارسال به ${service}`,
  /** The preview's main button once the service has the files. */
  startDownload: (size: string) => `شروع دانلود · ${size}`,
  download: 'دانلود',
  sent: (service: string) => `به ${service} ارسال شد.`,
  useMaglev: (service: string) => `${service} این را ندارد. دانلود مستقیم انجام می‌شود.`,
  sizeUnknown: (service: string) => `حجم تا وقتی ${service} آن را نداشته باشد معلوم نیست`,
  fileOnly: (service: string) => `${service} هنوز فایل .torrent نمی‌پذیرد. به‌جای آن مستقیم دانلود کنید.`,
  sendFailed: (service: string) => `ارسال این به ${service} ممکن نشد.`,
  alreadyThere: 'این تورنت از پیش در انتقال‌ها هست.',
  /** The saved default service is signed out: Add torrent waits instead of reading the magnet from peers. */
  signInAgainTitle: (service: string) => `${service} لازم دارد دوباره وارد شوید`,
  /** The accounts could not be read, so Maglev can't tell whether the default service works. */
  unreadableTitle: (service: string) => `بارگذاری حساب ${service} شما ممکن نشد`,
  blockedBody: (service: string) => `تورنت‌ها تنظیم شده‌اند که با ${service} دانلود شوند. برای ادامه وارد شوید، یا این یکی را مستقیم دانلود کنید.`,
  signIn: 'ورود',
  downloadDirectly: debridSettingsCopy.downloadDirectly,
} as const;
