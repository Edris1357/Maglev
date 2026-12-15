import { sizeLabel } from './format.ts';

/**
 * One voice for notices, banners and empty states. Every string a notice, banner or empty state
 * shows lives here, grouped by screen, so scripts/test-copy-voice.js can lint them all.
 * (Native error messages, assistant output and the assistant system prompt are out of scope.)
 *
 * Voice (Persian; scripts/test-copy-voice.js lints these rules)
 *   - Plain, calm, second person (شما). No "!", no «با موفقیت», no «اوه»/«ای وای», no «خطا:» at the
 *     start, no emoji, no ALL CAPS Latin words (acronyms such as VPN, URL, RSS are fine), no ellipses.
 *   - No «لطفاً», no heavy «قادر به … نیستید» / «امکان … وجود ندارد»; say «نمی‌توانید» / «ممکن نیست».
 *   - Persian digits (۰۱۲۳۴۵۶۷۸۹) and Persian ی/ک, never Arabic ي/ك; no space before . ، ؟
 *   - A string starts with a Persian letter, a Persian digit, «, or a capital Latin letter.
 *   - Leftover English voice words (successfully, oops, please, could not, cannot) never appear.
 *
 * Notices (toasts)
 *   - Say what happened in the past tense, or what is true now. At most 15 words (Persian particles
 *     را/به/از and compound verbs make the same sentence longer than the old 12). Ends with a period.
 *   - An error names the cause in plain words. When the user can do something, the notice carries an
 *     action (بازگردانی, تلاش دوباره, بازکردن تنظیمات), matching AGENTS.md rule 8 (errors) and components/detail/errorActions.ts.
 *     Do not repeat that mapping here.
 *
 * Banners
 *   - A title of at most 10 words with no period, then an optional body of at most 20 words that ends
 *     with a period. At most one action.
 *
 * Empty states
 *   - A title saying what is empty: at most 7 words, no period.
 *   - One line saying how to fill it: at most 20 words, ends with a period.
 *   - At most one primary action. The same structure on every screen.
 *   - A body that comes from the engine at run time (an error message) is passed in by the screen.
 *
 * Glossary: the same word for the same thing everywhere.
 *   - دانلودها: any item in the downloads list. The tab, filters and bulk actions say «دانلودها»,
 *     never «فهرست شما» or «صف دانلود».
 *   - تورنت: an item added from a magnet link or a .torrent file («افزودن تورنت», the تورنت screen).
 *   - دانلود: an item added from a web link, and the act of downloading.
 *   - لینک مگنت: never «نشانی مگنت». پوشه: never «دایرکتوری» or «مسیر فایل».
 *   - منبع: a place جستجو looks in. Never "provider", "indexer" or «ایندکسر» on screen.
 *   Known outliers left alone because they come from outside this file: native error messages
 *   ("already in your list") and the assistant ("Already in your downloads").
 */

export const glossary = {
  transfer: { use: 'دانلودها', avoid: [/فهرست شما/, /صف دانلود/, /\bqueue item\b/i] },
  torrent: { use: 'تورنت', avoid: [/نشانی تورنت/, /\btorrent url\b/i] },
  magnet: { use: 'لینک مگنت', avoid: [/نشانی مگنت/, /\bmagnet url\b/i] },
  folder: { use: 'پوشه', avoid: [/دایرکتوری/, /مسیر فایل/, /\bdirectory\b/i, /\bfile path\b/i] },
  source: { use: 'منبع', avoid: [/\bprovider\b/i, /\bindexer\b/i, /ایندکسر/] },
} as const;

/** Words that may be written in capitals. */
export const ACRONYMS = ['VPN', 'URL', 'RSS', 'SD', 'DHT', 'IP', 'ID', 'USB', 'UI', 'OK', 'API', 'VLC', 'HTTP', 'HTTPS', 'UPnP'] as const;

/** Capitalised words that may appear mid-sentence. */
export const PROPER_WORDS = ['Edris', 'Downloader', 'Maglev', "Maglev's", 'Android', 'Wi-Fi', 'TorBox', 'YouTube', 'Instagram', 'Debrid', 'Inter', 'Atom'] as const;

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
/** Persian digits for a plain number; names, file names and links pass through unchanged. */
export const faNum = (s: string | number): string => String(s).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
const toName = (s: string | number) => (/^[0-9][0-9.,]*$/.test(String(s)) ? faNum(s) : String(s));

// ---------------------------------------------------------------------------------------------
// Notices
// ---------------------------------------------------------------------------------------------
export const notices = {
  statsForgotten: 'تاریخچهٔ آمار فراموش شد.',
  statsForgetFailed: "تاریخچهٔ آمار فراموش نشد. دوباره تلاش کنید.",
  statsTicketFailed: "بلیت به اشتراک گذاشته نشد. دوباره تلاش کنید.",
  /** Used by more than one screen. */
  common: {
    retryFailed: "تلاش دوباره ممکن نشد.",
  },
  /** Inline errors set by a screen and shown in a banner or sheet. */
  inline: {
    notTorrentFile: "این فایل .torrent نیست.",
    openFileFailed: "آن فایل باز نشد.",
    clipboardEmpty: 'حافظهٔ موقت شما خالی است.',
    startDownloadFailed: "این دانلود شروع نشد.",
    folderPickerFailed: "انتخابگر پوشه باز نشد. دوباره تلاش کنید.",
    folderNotDirect: "دانلودر ادریس نمی‌تواند مستقیم در آن پوشه ذخیره کند. پوشهٔ دیگری انتخاب کنید.",
    storageRefused: 'دسترسی به حافظه رد شد. فایل‌ها به‌جای آن در حافظهٔ برنامه ذخیره می‌شوند.',
    readFileFailed: "آن فایل خوانده نشد. فایل دیگری انتخاب کنید.",
    removeTorrentFailed: "این تورنت حذف نشد. دوباره تلاش کنید.",
    shareFailed: "اشتراک‌گذاری ممکن نشد. دوباره تلاش کنید.",
    resumeFailed: "ادامهٔ تورنت ممکن نشد.",
    streamFailed: "پخش جریانی شروع نشد.",
    noPlayer: 'پخش‌کنندهٔ ویدیو پیدا نشد. VLC یا پخش‌کنندهٔ دیگری نصب کنید.',
    readInfoFailed: "اطلاعات تورنت خوانده نشد.",
    apiKeyFailed: "کلید API روی این دستگاه ذخیره نشد. دوباره تلاش کنید.",
  },
  /** context/EngineContext.tsx */
  engine: {
    removed: (name: string | number) => `«${toName(name)}» حذف شد.`,
    removedMany: (count: string | number) => `${toName(count)} دانلود حذف شد.`,
    removeFailed: (name: string | number) => `«${toName(name)}» حذف نشد. دوباره تلاش کنید.`,
    removeFailedMany: (count: string | number) => `${toName(count)} دانلود حذف نشد. دوباره تلاش کنید.`,
    /** A finished file couldn't be moved into the chosen folder (deleted, say). It stays in app storage. */
    copyFailed: "ذخیره در پوشهٔ دانلود ممکن نیست. آن را در تنظیمات حافظه دوباره انتخاب کنید.",
    pauseFailed: (label: string | number) => `«${toName(label)}» متوقف نشد. دوباره تلاش کنید.`,
    resumeFailed: (label: string | number) => `ادامهٔ «${toName(label)}» ممکن نشد. دوباره تلاش کنید.`,
    pauseAllFailed: "همه متوقف نشدند. دوباره تلاش کنید.",
    resumeAllFailed: "ادامهٔ همه ممکن نشد. دوباره تلاش کنید.",
    downloadActionFailed: (verb: string | number) => `انجام نشد. دوباره تلاش کنید.`,
  },
  /** Multi-select actions on دانلودها. */
  bulk: {
    someFailed: (done: string | number, failed: string | number, verb: string | number) =>
      `${toName(done)} انجام شد. ${toName(failed)} تمام نشد.`,
    allFailed: (failed: string | number, verb: string | number) => `${toName(failed)} انجام نشد.`,
  },
  browser: {
    popup: 'یک پنجرهٔ بازشو مسدود شد.',
    scheme: 'لینکی که برنامهٔ دیگری را باز می‌کند مسدود شد.',
    permission: 'درخواست دوربین، میکروفون یا موقعیت شما مسدود شد.',
    notFound: "این سایت پیدا نشد. نشانی را بررسی کنید.",
    redirectNotFound: "این سایت شما را به صفحه‌ای ناموجود فرستاد. برگردید یا دوباره تلاش کنید.",
    drm: "این ویدیو محافظت‌شده است. دانلودر ادریس نمی‌تواند آن را ذخیره کند.",
    blob: "این پخش‌کننده به روشی پخش می‌کند که دانلودر ادریس نمی‌تواند ذخیره کند.",
    /** Copying a file the page built itself (a دانلود or Export button). */
    fileBusy: 'در حال گرفتن فایل از صفحه.',
    fileFailed: "این فایل از این صفحه ذخیره نشد.",
    fileTooBig: 'این فایل برای ذخیره از صفحه بیش از حد بزرگ است.',
    fileNoSpace: "برای ذخیرهٔ این فایل فضای کافی نیست.",
    linkCopied: 'لینک کپی شد.',
    linkCopyFailed: "لینک کپی نشد.",
    addedToTransfers: 'به دانلودها اضافه شد.',
    /** The summary after a batch. `duplicate` is files already in دانلودها. */
    batchDone: (added: string | number, duplicate: string | number, failed: string | number) => {
      const a = Number(added);
      const d = Number(duplicate);
      const f = Number(failed);
      if (a === 0 && d === 0) return `${toName(f)} فایل اضافه نشد.`;
      return [a > 0 ? `${toName(a)} اضافه شد.` : '', d > 0 ? `${toName(d)} از قبل در دانلودها بود.` : '', f > 0 ? `${toName(f)} ناموفق بود.` : ''].filter(Boolean).join(' ');
    },
    adsAllowed: (site: string | number) => `مسدودسازی در ${toName(site)} خاموش شد.`,
    adsBlocked: (site: string | number) => `مسدودسازی برای ${toName(site)} روشن شد.`,
    listAddressAdded: 'نشانی فهرست اضافه شد.',
    dataCleared: 'داده‌های مرور پاک شد.',
    dataClearFailed: "داده‌های مرور پاک نشد.",
    historyCleared: 'تاریخچه پاک شد.',
    historyClearFailed: "تاریخچه پاک نشد.",
    historyRemoved: 'از تاریخچه حذف شد.',
    historyHostRemoved: (count: string | number, host: string | number) =>
      `${toName(count)} صفحه از ${toName(host)} حذف شد.`,
    historyRemoveFailed: "آن صفحه حذف نشد.",
    historyRestoreFailed: "بازگردانی ممکن نشد.",
    /** Filter list update errors, keyed by the native error code. Blocking always keeps the lists in use. */
    listError: {
      BLOCKED: 'توسط تنظیمات شبکهٔ شما مسدود شد.',
      INVALID_STATE: 'مسدودسازی مشغول است. کمی بعد دوباره تلاش کنید.',
      OTHER: "فهرست‌ها به‌روز نشدند. مسدودسازی هنوز از نسخه‌های روی گوشی شما استفاده می‌کند.",
    },
  },
  addDownload: {
    duplicate: 'این لینک از قبل در دانلودها است.',
    /** Shown on افزودن a link above the name of the finished download that has the same link. */
    alreadyDownloaded: 'این را قبلاً دانلود کرده‌اید.',
  },
  addTorrent: {
    addedWaiting: 'اضافه شد. وقتی جزئیاتش برسد می‌توانید فایل‌ها را انتخاب کنید.',
    addFailed: 'مشکلی پیش آمد. دوباره تلاش کنید.',
  },
  detail: {
    keepOneFile: 'دست‌کم یک فایل را نگه دارید.',
    skippedSome: (n: number | string) => `${toName(n)} فایل رد شد. فایل‌های تمام‌شده را نمی‌توان رد کرد. از حذف استفاده کنید.`,
    finishedCantSkip: "فایل‌های تمام‌شده را نمی‌توان رد کرد. برای پاک‌کردنشان از حذف استفاده کنید.",
    priorityFailed: "اولویت فایل تغییر نکرد.",
    lookingForPeers: 'در حال جستجوی همتاهای بیشتر.',
    retryIn: (seconds: string | number) => `${toName(seconds)} ثانیهٔ دیگر دوباره تلاش کنید.`,
    peersFailed: "درخواست همتاهای بیشتر ممکن نشد.",
    magnetCopied: 'لینک مگنت کپی شد.',
    magnetCopyFailed: "لینک مگنت کپی نشد.",
    magnetShareFailed: "لینک مگنت به اشتراک گذاشته نشد.",
    torrentSaveFailed: "فایل .torrent ذخیره نشد.",
    limitFailed: "محدودیت سرعت تغییر نکرد.",
    moving: 'در حال جابه‌جایی فایل‌ها.',
    checking: 'در حال بررسی فایل‌ها.',
    openFolderFailed: "پوشه باز نشد.",
    stateFailed: "وضعیت تورنت تغییر نکرد.",
    resumedToStream: 'برای پخش جریانی ادامه یافت.',
  },
} as const;

// ---------------------------------------------------------------------------------------------
// Banners (inline notices with a title, an optional body and at most one action)
// ---------------------------------------------------------------------------------------------
export const banners = {
  settings: {
    notificationsOff: { title: 'اعلان‌ها خاموش‌اند', body: 'دانلودها ممکن است در پس‌زمینه متوقف شوند.' },
    batteryRestricted: { title: 'اندروید ممکن است دانلودها را برای باتری متوقف کند' },
    legacyStorageDenied: { title: 'دسترسی به حافظه رد شد', body: 'فایل‌ها به‌جای آن در حافظهٔ برنامه ذخیره می‌شوند.' },
  },
  storage: {
    folderAccessLost: { title: 'دسترسی به پوشه از دست رفت', body: 'دانلودر ادریس دیگر نمی‌تواند در پوشهٔ انتخابی شما بنویسد.' },
    appStorageFallback: { title: 'فایل‌ها در حافظهٔ برنامه ذخیره می‌شوند', body: "پوشهٔ دانلود در حال حاضر در دسترس نیست." },
  },
  browser: {
    installer: { title: 'این یک نصب‌کنندهٔ برنامه است', body: 'فقط اگر به سایت اعتماد دارید دانلودش کنید.' },
    sslRefused: { title: "این صفحه به‌صورت امن باز نشد", body: "گواهی سایت مورد اعتماد نیست، پس دانلودر ادریس متوقف شد." },
    localRefused: { title: 'دستگاهی در شبکهٔ شما مسدود شد', body: "صفحه‌ها نمی‌توانند شما را به آنجا بفرستند. اگر اعتماد دارید نشانی را خودتان بنویسید." },
    streamProtected: { title: 'این ویدیو محافظت‌شده است' },
    streamLive: { title: 'این پخش زنده است' },
    streamUnsupported: { title: "دانلودر ادریس این نوع پخش جریانی را نمی‌تواند ذخیره کند" },
    streamFailed: { title: "این پخش جریانی خوانده نشد" },
  },
  addDownload: {
    notEnoughSpace: { title: 'فضای کافی نیست', body: 'کمی حافظه آزاد کنید، بعد دوباره تلاش کنید.' },
  },
  addTorrent: {
    addFailed: { title: "این تورنت اضافه نشد" },
  },
  feeds: {
    loadFailed: (name: string | number) => ({ title: `«${toName(name)}» بارگذاری نشد` }),
  },
  transfers: {
    magnetInClipboard: { title: 'مگنتی را که کپی کردید اضافه کنم؟' },
    torrentLinkInClipboard: { title: 'لینک تورنتی را که کپی کردید اضافه کنم؟' },
    linkInClipboard: { title: 'لینکی را که کپی کردید اضافه کنم؟' },
  },
  detail: {
    updatesPaused: { title: 'به‌روزرسانی‌ها متوقف شده‌اند' },
    // A magnet that has found no one to ask for its file list after a couple of minutes.
    noMetadata: {
      title: 'هنوز کسی فهرست فایل‌ها را نفرستاده است',
      body: "برخی فهرست‌ها دیگر به اشتراک گذاشته نمی‌شوند. صفحهٔ سایت یا فایل .torrent شاید هنوز کار کند.",
      openPage: 'باز کردن صفحه',
      tryTorrent: 'امتحان .torrent',
    },
    torrentProblem: { title: 'این تورنت مشکلی دارد' },
    deleteFailed: { title: "پاک نشد" },
    removeFailed: { title: "حذف نشد" },
    shareFailed: { title: "به اشتراک گذاشته نشد" },
    actionFailed: { title: "انجام نشد" },
    moveFailed: { title: "جابه‌جا نشد" },
  },
  sources: {
    unsafe: { title: 'منبع ناامن' },
  },
} as const;

// ---------------------------------------------------------------------------------------------
// Empty states: a title (what is empty) and a body (how to fill it)
// ---------------------------------------------------------------------------------------------
/** Prompt shown when switched-off sources could have answered. */
export const SEARCH_TURN_ON_MORE = 'منابع بیشتری را روشن کنید';
export const offSourcesSentence = (k: number): string => (k === 1 ? '۱ منبع دیگر خاموش است.' : `${toName(k)} منبع دیگر خاموش است.`);

export const empty = {
  statsCargo: { title: 'اینجا چیزی تمام نشده است', body: 'دانلودهای تمام‌شده در این بازه اینجا بر اساس منشأشان نشان داده می‌شوند.' },
  statsSites: { title: 'هنوز سایتی نیست', body: 'دانلودها از سایت‌های ویدیویی، لینک‌ها و مرورگر سایتشان را اینجا نشان می‌دهند. تورنت‌ها سایت ندارند.' },
  statsQuality: { title: 'هنوز دانلودی از سایت نیست', body: 'هنگام دانلود از سایت ویدیویی کیفیتی انتخاب کنید تا اینجا نشان داده شود.' },
  statsSpeed: { title: 'هنوز دانلود کافی نیست', body: 'پس از ۵ دانلود تمام‌شده، شلوغ‌ترین روز و ساعت شما اینجا نشان داده می‌شود.' },
  statsBlocker: { title: 'هنوز چیزی مسدود نشده است', body: 'صفحه‌ای در مرورگر باز کنید تا تبلیغات و ردیاب‌های مسدودشده اینجا نشان داده شوند.' },
  statsStreak: { title: 'هنوز رشته‌ای نیست', body: 'امروز یک دانلود را تمام کنید تا رشته شروع شود.' },
  statsAll: { title: 'هنوز چیزی دانلود نشده است', body: 'چیزی دانلود کنید تا نخستین ساختمانتان اینجا پدیدار شود.' },
  transfers: {
    none: { title: 'چیزی در حال دانلود نیست', body: 'لینک ویدیو، فایل، مگنت یا تورنت را بچسبانید، یا چیزی پیدا کنید.' },
    /** Under the finder tiles: the اشتراک‌گذاری route, which the screen's buttons don't cover. */
    shareHint: 'در برنامهٔ دیگر روی «اشتراک‌گذاری» بزنید، بعد دانلودر ادریس.',
    noMatch: { title: 'دانلود همخوانی نیست', body: 'جستجوی دیگری را امتحان کنید.' },
    noneInFilter: (filter: string | number) => ({
      title: `دانلودی در این بخش نیست`,
      body: 'برای دیدن موارد بیشتر فیلتر دیگری انتخاب کنید.',
    }),
  },
  search: {
    unavailable: { title: 'جستجو در حال حاضر در دسترس نیست', body: 'اتصال خود را بررسی و دوباره تلاش کنید.' },
    noSource: { title: 'هیچ منبعی این دسته را پوشش نمی‌دهد', body: 'منبعی را که آن را جستجو می‌کند روشن کنید.' },
    /** Every source is off, so no category (including همه) can be searched. */
    noneOn: { title: 'هیچ منبعی روشن نیست', body: 'در تنظیمات ← منابع جستجو یک منبع را روشن کنید.' },
    idle: (sources: number | string) => ({
      title: `جستجوی هم‌زمان در ${toName(sources)} منبع`,
      body: 'برای دیدن جستجوهای اخیر روی کادر بزنید.',
    }),
    noAnswer: { title: 'هیچ منبعی پاسخ نداد', body: 'اتصال خود را بررسی کنید یا منابع دیگر را امتحان کنید.' },
    /** `off`: the sources that are switched off and could have answered. */
    noResults: (query: string | number, off = 0) => ({
      title: 'نتیجه‌ای نیست',
      body: `چیزی با «${toName(query)}» همخوان نیست. واژه‌های کمتر یا دستهٔ دیگری را امتحان کنید.${off > 0 ? ` ${offSourcesSentence(off)}` : ''}`,
    }),
  },
  feeds: {
    none: { title: 'هنوز خوراکی نیست', body: 'خوراکی را دنبال کنید تا انتشارهای تازه اینجا دیده شوند.' },
    nothingNew: { title: 'هنوز چیز تازه‌ای نیست', body: 'برای بررسی انتشارهای تازه به پایین بکشید.' },
  },
  addTorrent: {
    noFiles: { title: 'فایلی فهرست نشده است', body: 'این تورنت فایلی برای انتخاب ندارد.' },
    noMatchingFiles: { title: 'فایل همخوانی نیست', body: 'جستجوی دیگری را امتحان کنید یا فیلتر را پاک کنید.' },
    duplicate: { title: 'از قبل در دانلودها است', body: 'این تورنت از قبل اضافه شده است.' },
    timedOut: { title: "اطلاعات تورنت پیدا نشد" },
    timedOutMagnet: 'هیچ همتایی به‌موقع پاسخ نداد. دوباره تلاش کنید، یا به هر حال اضافه‌اش کنید تا جستجو ادامه یابد.',
    timedOutFile: 'هیچ همتایی به‌موقع پاسخ نداد.',
    readFailed: { title: "این تورنت خوانده نشد" },
  },
  addDownload: {
    waitingForNetwork: { title: 'در انتظار Wi-Fi' },
    deviceOnNetwork: { title: 'دستگاهی در شبکهٔ شما' },
    badLink: { title: "از این لینک نمی‌شد استفاده کرد" },
  },
  detail: {
    notFound: { title: 'تورنت پیدا نشد', body: 'شاید حذف شده باشد.' },
    /** The page of a link download whose id is not in the list (removed, or a stale link). */
    downloadNotFound: { title: 'دانلود پیدا نشد', body: 'شاید حذف شده باشد.' },
    loadFailed: { title: "این تورنت بارگذاری نشد" },
    noFiles: { title: 'هنوز فایلی نیست', body: 'وقتی فرادادهٔ تورنت برسد، اطلاعات فایل پدیدار می‌شود.' },
    noMatchingFiles: { title: 'فایل همخوانی نیست', body: 'جستجوی دیگری را امتحان کنید یا فیلتر را پاک کنید.' },
    peersUnavailable: (connected: string | number) => ({
      title: "جزئیات همتاها هنوز در دسترس نیست",
      body: `${toName(connected)} متصل‌اند. فهرست به‌زودی کامل می‌شود.`,
    }),
    noPeers: { title: 'همتایی متصل نیست', body: 'همتاها هنگام اجرای تورنت پدیدار می‌شوند.' },
    noTrackers: { title: 'ردیابی نیست', body: 'بدون ردیاب هم می‌توان همتا پیدا کرد. برای جستجوی بیشتر ردیابی اضافه کنید.' },
  },
  browser: {
    start: { title: 'هنوز چیزی باز نیست', body: 'بالا نشانی بنویسید یا چیزی را جستجو کنید.' },
    crashed: { title: 'این صفحه از کار افتاد', body: 'برای تلاش دوباره بازبارگذاری کنید.' },
    noFiles: { title: 'هنوز فایلی پیدا نشده است', body: 'ویدیویی پخش کنید یا صفحه‌ای با فایل باز کنید. دانلودر ادریس یافته‌ها را اینجا فهرست می‌کند.' },
    noAllowedSites: { title: 'سایت مجاز نیست', body: 'سایت‌هایی که مسدودسازی را در آن‌ها خاموش می‌کنید اینجا نشان داده می‌شوند.' },
    historyEmpty: { title: 'هنوز تاریخچه‌ای نیست', body: 'صفحه‌هایی که در مرورگر باز می‌کنید اینجا نشان داده می‌شوند.' },
    historyOff: { title: 'تاریخچه خاموش است', body: 'برای نگه‌داشتن صفحه‌های بازشده، آن را در تنظیمات مرورگر روشن کنید.' },
    historyNoResults: { title: 'همخوانی نیست', body: 'واژهٔ دیگر یا بخشی از نشانی را امتحان کنید.' },
    historyFailed: { title: "تاریخچه در دسترس نیست", body: "دانلودر ادریس نتوانست آن را باز کند. دوباره تلاش کنید." },
  },
  engineError: {
    title: "دانلودکننده شروع نشد",
  },
  /** utils/addErrorNotice.ts, app/add-تورنت.tsx, app/engine-error.tsx */
  engineStopped: {
    title: 'دانلودکننده متوقف شد',
    noReason: "دوباره شروع نشد.",
  },
} as const;

/**
 * The پالایش فایل‌ها box on افزودن تورنت and on a تورنت's فایل‌ها tab, and the buttons that act on the files that match.
 * Short labels and button names, not sentences.
 */
export const addTorrentFilterCopy = {
  placeholder: 'پالایش فایل‌ها',
  clear: 'پاک‌کردن فیلتر فایل',
  label: 'پالایش فایل‌ها بر اساس نام',
  clearButton: 'پاک‌کردن فیلتر',
  match: 'همخوان',
  matches: 'همخوان',
  selectAllMatching: 'انتخاب همهٔ فایل‌های همخوان',
  selectAll: 'انتخاب همهٔ فایل‌ها',
  deselectAllMatching: 'لغو انتخاب همهٔ فایل‌های همخوان',
  deselectAll: 'لغو انتخاب همهٔ فایل‌ها',
  /** فایل‌ها tab: starts selecting with every matching file ticked, so First, Normal, Skip or حذف act on them. */
  selectThese: 'انتخاب این‌ها',
} as const;

/** The selection card on افزودن تورنت: how many files are ticked and whether they fit on the phone. */
export const addTorrentSpaceCopy = {
  selected: (n: number, of: number) => `${toName(n)} از ${toName(of)} انتخاب شده`,
  fits: (leaves: string, afterOthers: boolean) => `جا می‌شود. ${leaves} آزاد می‌ماند${afterOthers ? ' پس از تمام‌شدن دانلودهای دیگرتان' : ''}.`,
  tight: (leaves: string, afterOthers: boolean) => `به‌سختی جا می‌شود. ${leaves} آزاد می‌ماند${afterOthers ? ' پس از تمام‌شدن دانلودهای دیگرتان' : ''}.`,
  over: (over: string, othersUseRest: boolean) =>
    `${over} بیش از حد مجاز است. برای جا شدن تیک فایل‌ها را بردارید.${othersUseRest ? ' دانلودهای دیگرتان بقیه را استفاده می‌کنند.' : ''}`,
  picked: (size: string) => `${size} انتخاب شده`,
  roomFor: (size: string) => `جا برای ${size}`,
  biggestFirst: 'بزرگ‌ترین‌ها اول',
  biggestFirstHint: 'تیک بزرگ‌ترین فایل‌ها را بردارید تا بقیه جا شود',
  skipToFit: 'تیک این را بردارید تا جا شود',
  stagingMaglev: 'حافظهٔ دانلودر ادریس',
  stagingTarget: 'پوشهٔ مقصد',
  stagingFree: (size: string) => `${size} آزاد`,
  stagingNote: 'فایل‌ها پیش از جابه‌جایی در حافظهٔ دانلودر ادریس می‌مانند، پس فضای آنجا دو بار حساب می‌شود.',
  barLabel: (picked: string, room: string, over: boolean) =>
    `${picked} انتخاب شده. جا برای ${room}.${over ? ' بیش از فضای موجود.' : ''}`,
} as const;

/** Labels for مرورگر history: the screen, the suggestions, the clear sheet and its settings. */
/** The full-screen address surface while the address bar is being edited. */
export const addressCopy = {
  back: 'برگشت',
  clear: 'پاک‌کردن',
  thisPage: 'این صفحه',
  copyLink: 'کپی لینک',
  share: 'اشتراک‌گذاری',
  edit: 'ویرایش نشانی',
  bookmarks: 'نشانک‌ها',
  recent: 'اخیر',
  surfaceLabel: 'پیشنهادهای نشانی',
  searchFor: (engine: string, text: string) => `جستجوی «${text}» در ${engine}`,
  goTo: (address: string) => `رفتن به ${address}`,
  addMagnet: 'افزودن این لینک مگنت',
  copiedLink: 'لینکی که کپی کردید',
  copiedMagnet: 'لینک مگنِتی که کپی کردید',
  copiedText: 'جستجوی متنی که کپی کردید',
  fill: (title: string) => `گذاشتن «${title}» در نوار نشانی`,
} as const;

export const historyCopy = {
  title: 'تاریخچه',
  menuRow: 'تاریخچه',
  searchPlaceholder: 'جستجوی تاریخچه',
  searchLabel: 'جستجوی تاریخچه',
  clear: 'پاک‌کردن تاریخچه',
  clearLabel: 'پاک‌کردن تاریخچه',
  today: 'امروز',
  yesterday: 'دیروز',
  rowMenuLabel: (title: string | number) => `گزینه‌های «${title}»`,
  remove: 'حذف',
  removeHost: (host: string | number) => `حذف همه از ${host}`,
  loadMore: 'در حال بارگذاری بیشتر',
  retry: 'تلاش دوباره',
  suggestionsLabel: 'پیشنهادها از تاریخچه',
  bookmarkHint: 'نشانک',
  /** The ⋮ sheet title: with a page open, and on a blank tab. */
  menuTitlePage: 'این صفحه',
  menuTitleBlank: 'مرورگر',
  /** "اخیر" on the new-tab page. */
  recent: { title: 'اخیر', label: 'صفحه‌های اخیر', seeAll: 'مشاهدهٔ همه', seeAllLabel: 'مشاهدهٔ همهٔ تاریخچه' },
  settings: {
    section: 'تاریخچه',
    private: 'مرور خصوصی',
    privateSubtitle: "تاریخچه یا زبانه‌های باز نگه داشته نمی‌شوند و هنگام خروج از مرورگر، کوکی‌ها و صفحه‌های نهان سایت‌های بازدیدشده پاک می‌شوند. حافظهٔ سایت و کوکی‌های شخص ثالث ممکن است بمانند.",
    privateIndicator: 'مرور خصوصی روشن است',
    keepSiteChoices: 'نگه‌داشتن انتخاب‌های پنجرهٔ بازشو و تبلیغات زبانه‌های خصوصی',
    keepSiteChoicesSubtitle:
      'خاموش: سایت‌هایی که در زبانهٔ خصوصی مجاز یا مسدود می‌کنید، هنگام خروج از مرور خصوصی به حالت عادی برمی‌گردند.',
    save: 'ذخیرهٔ تاریخچه',
    saveSubtitle: 'صفحه‌هایی را که باز می‌کنید روی این گوشی نگه می‌دارد.',
    suggest: 'پیشنهاد از تاریخچه',
    suggestSubtitle: 'هنگام نوشتن نشانی، صفحه‌های همخوان را نشان می‌دهد.',
    clearOnClose: 'پاک‌کردن تاریخچه هنگام بسته‌شدن دانلودر ادریس',
    clearOnCloseSubtitle: 'تاریخچه را هنگام بستن دانلودر ادریس و دوباره هنگام شروع بعدی پاک می‌کند.',
    open: 'تاریخچه',
    clear: 'پاک‌کردن تاریخچه',
  },
  sheet: {
    rangeTitle: 'پاک‌کردن تاریخچه',
    rangeSubtitle: 'صفحه‌هایی را که در مرورگر باز کرده‌اید حذف می‌کند.',
    dataTitle: 'پاک‌کردن داده‌های مرور',
    dataSubtitle: 'کوکی‌ها شما را از سایت‌ها خارج می‌کنند. پاک‌کردنشان بررسی‌هایی را هم که جستجو با Cloudflare گذرانده بازنشانی می‌کند.',
    ranges: { hour: 'ساعت گذشته', today: 'امروز', week: '۷ روز گذشته', all: 'همهٔ زمان‌ها' },
    history: 'تاریخچه',
    cookies: 'کوکی‌ها و داده‌های سایت',
    cache: 'حافظهٔ نهان',
    clear: 'پاک‌کردن',
    cancel: 'لغو',
    retry: 'تلاش دوباره',
    clearing: 'در حال پاک‌کردن',
  },
} as const;

/** Labels for مرورگر tabs, the link menu and pop-ups. */
export const browserTabs = {
  tabButtonLabel: (count: number | string) => `زبانه‌ها، ${toName(count)} باز`,
  /** Shown in the tab button above 99. */
  tabButtonMany: ':D',
  switcher: {
    title: 'زبانه‌ها',
    newTab: 'زبانهٔ تازه',
    menuLabel: 'گزینه‌های زبانه',
    closeAll: 'بستن همهٔ زبانه‌ها',
    closeTabLabel: (title: string | number) => `بستن «${title}»`,
    blankTitle: 'زبانهٔ تازه',
  },
  closedTab: 'زبانه بسته شد.',
  closedAll: 'همهٔ زبانه‌ها بسته شدند.',
  undo: 'بازگردانی',
  capNotice: '۵۰ زبانه باز دارید. برای بازکردن بیشتر چندتا را ببندید.',
  longPress: {
    openNewTab: 'بازکردن در زبانهٔ تازه',
    openBackground: 'بازکردن در زبانهٔ پس‌زمینه',
    copyLink: 'کپی لینک',
    downloadLink: 'دانلود لینک',
    shareLink: 'اشتراک‌گذاری لینک',
    openImageNewTab: 'بازکردن تصویر در زبانهٔ تازه',
    downloadImage: 'دانلود تصویر',
    copyImageLink: 'کپی لینک تصویر',
    shareImageLink: 'اشتراک‌گذاری لینک تصویر',
    addTorrent: 'افزودن تورنت',
  },
  openedInNewTab: 'در زبانهٔ تازه باز شد.',
  switchTo: 'تعویض',
  popup: {
    windowTitle: 'این صفحه می‌خواهد پنجرهٔ بازشو باز کند',
    redirectTitle: 'این صفحه می‌خواهد شما را به سایت دیگری ببرد',
    appTitle: 'این لینک می‌خواهد برنامهٔ دیگری را باز کند',
    open: 'باز کردن',
    block: 'مسدود کردن',
    alwaysAllow: (host: string | number) => `همیشه در ${host} مجاز باشد`,
    moreBlocked: (n: number | string) => `و ${toName(n)} مورد دیگر مسدود شد`,
    noApp: 'هیچ برنامه‌ای نمی‌تواند این لینک را باز کند.',
  },
  thisPage: {
    popupsRow: 'پنجره‌های بازشو',
    blockedOnPage: (n: number | string) => `${toName(n)} مورد در این صفحه مسدود شد`,
    clearSiteRow: "پاک‌کردن داده‌های این سایت",
    clearSiteTitle: "داده‌های این سایت پاک شود؟",
    clearSiteBody: (host: string) => `از ${host} خارج می‌شوید.`,
    clearSiteAction: 'پاک‌کردن',
    clearSiteDone: "داده‌های این سایت پاک شد",
  },
  settings: {
    section: 'پنجره‌های بازشو و تغییرمسیرها',
    ask: 'از من بپرس',
    block: 'همیشه مسدود کن',
    allow: 'همیشه مجاز کن',
    allowedSites: 'سایت‌های مجاز به بازکردن پنجرهٔ بازشو',
    remove: 'حذف',
    darkPages: 'صفحه‌های تیره',
    darkPagesSubtitle: 'صفحه‌هایی را که فقط ظاهر روشن دارند، وقتی دانلودر ادریس تیره است تیره کن.',
  },
} as const;

/** Labels on the مرورگر's found-files list. Short field names, not notices. */
export const foundTray = {
  title: 'فایل‌ها',
  count: (n: string | number) => `${toName(n)} مورد در این صفحه پیدا شد`,
  clear: 'پاک‌کردن',
  clearLabel: 'پاک‌کردن فهرست فایل‌های پیدا شده',
  remove: (name: string | number) => `حذف «${name}» از فهرست`,
  hideSmall: 'پنهان‌کردن فایل‌های کوچک',
  hidden: (n: string | number) => `${toName(n)} مورد پنهان`,
  showHidden: (n: string | number) => `نمایش ${toName(n)} فایل کوچک پنهان`,
  hideAgain: 'پنهان‌کردن دوبارهٔ فایل‌های کوچک',
  inTransfers: 'در دانلودها',
  view: 'مشاهده',
  downloading: (n: string | number) => `${toName(n)} در حال دانلود`,
  downloadingLabel: (text: string) => `${text}. بازکردن دانلودها`,
  selectAll: 'انتخاب همه',
  selectNone: 'انتخاب هیچ‌کدام',
  cancelSelect: 'لغو',
  downloadN: (n: string | number) => `دانلود (${toName(n)})`,
  copyLink: 'کپی لینک',
  selectedLabel: (n: string | number) => `${toName(n)} انتخاب شده`,
  capNote: (n: string | number) => `حداکثر ${toName(n)} فایل هم‌زمان.`,
  batchTitle: (n: string | number) => `دانلود ${toName(n)} فایل`,
  batchKnown: (size: string) => `در مجموع ${size}`,
  unknownSizes: (n: string | number) => (Number(n) === 1 ? '۱ فایل اندازهٔ مشخصی ندارد، پس حساب نمی‌شود.' : `${toName(n)} فایل اندازهٔ مشخصی ندارند، پس حساب نمی‌شوند.`),
  scanAgain: 'اسکن دوباره',
  scanAgainLabel: 'فراموش‌کردن این فهرست و اسکن دوبارهٔ صفحه',
  undo: 'بازگردانی',
  removed: (name: string | number) => `«${name}» حذف شد.`,
  cleared: (n: string | number) => `${toName(n)} فایل پاک شد.`,
} as const;

/** Labels for the one-download folder choice in the مرورگر's download sheet. Short field names. */
export const saveTo = {
  title: 'ذخیره در',
  defaultFolder: 'پوشهٔ پیش‌فرض',
  subfolder: 'زیرپوشه',
  namePlaceholder: 'نام پوشه',
  onlyThis: 'فقط برای این دانلود.',
  nameNeeded: 'برای ادامه نام پوشه را بنویسید.',
} as const;

/** Labels on the مرورگر's stream sheet. Not linted as notices; they are short field names. */
export const streamSheet = {
  title: 'پخش جریانی ویدیو',
  reading: 'در حال خواندن پخش جریانی',
  quality: 'کیفیت',
  audio: 'صدا',
  name: 'نام',
} as const;

// ---------------------------------------------------------------------------------------------
// Onboarding: what each step says. Plain, concrete, no hype.
// ---------------------------------------------------------------------------------------------
export const onboarding = {
  welcome: {
    title: 'تقریباً هر لینکی را دانلود کنید',
    body: 'آن را به دانلودر ادریس بفرستید یا اینجا بچسبانید. تورنت‌ها هم کار می‌کنند.',
    detail: 'هم‌زمان در منابع زیادی جستجو کنید، در مرورگر ویدیو پیدا کنید و برای انتشارهای تازه خوراک‌ها را دنبال کنید.',
  },
  notifications: {
    title: 'بدانید کی تمام می‌شود',
    body: 'دانلودر ادریس وقتی دانلودی تمام شود خبرتان می‌کند و هنگام اجرا در پس‌زمینه پیشرفت را نشان می‌دهد.',
  },
  folder: {
    title: 'پوشهٔ دانلود',
    body: 'فایل‌های تمام‌شده اینجا ذخیره می‌شوند. بعداً در تنظیمات می‌توانید تغییرش دهید.',
  },
  background: {
    title: 'ادامهٔ اجرا',
    body: 'اندروید ممکن است برای صرفه‌جویی در باتری دانلودها را متوقف کند. به دانلودر ادریس اجازه می‌دهید به اجرا ادامه دهد؟',
  },
  mobileData: {
    title: 'دانلود با دادهٔ موبایل؟',
    body: 'دانلودهای بزرگ می‌توانند بخش زیادی از بستهٔ دادهٔ شما را مصرف کنند.',
  },
};
/** The + button's menu (components/add/AddMenuSheet.tsx). */
export const addMenu = {
  title: 'افزودن',
  magnet: 'لینک مگنت',
  copyFirst: 'اول لینکی کپی کنید',
  typeHint: 'هر لینکی، از جمله لینک مگنت، وارد کنید',
  fileHint: 'یکی را از گوشی‌تان انتخاب کنید',
  searchHint: 'در منابع‌تان بگردید',
  browseHint: 'فایل یا ویدیویی در صفحهٔ وب پیدا کنید',
  multipleTitle: 'افزودن چند لینک',
  multipleHint: 'فهرستی بچسبانید یا فایل .txt وارد کنید',
} as const;

/** افزودن چند لینک: the افزودن a link field's count, the review screen, and what افزودن says. */
export const linkBatchCopy = {
  title: 'بازبینی لینک‌ها',
  fieldLabel: 'لینک‌ها',
  found: (n: number) => `${toName(n)} لینک پیدا شد`,
  foundInFile: (file: string, n: number) => `${file}: ${toName(n)} لینک پیدا شد`,
  noneFound: 'در این متن لینکی پیدا نشد.',
  review: (n: number) => `بازبینی ${toName(n)} لینک`,
  importTxt: 'واردکردن فایل .txt',
  fileTooBig: 'این فایل برای خواندن بیش از حد بزرگ است. تقسیمش کنید و دوباره تلاش کنید.',
  fileUnreadable: "این فایل خوانده نشد.",
  counts: {
    found: (n: number) => `${toName(n)} پیدا شد`,
    ticked: (n: number) => `${toName(n)} تیک خورده`,
    inTransfers: (n: number) => `${toName(n)} از قبل در دانلودها`,
    cantAdd: (n: number) => `${toName(n)} اضافه نمی‌شود`,
  },
  filters: { all: 'همه', ticked: 'تیک‌خورده', notTicked: 'تیک‌نخورده', selectAll: 'انتخاب همه', clear: 'پاک‌کردن' },
  add: (n: number) => `افزودن ${toName(n)} لینک`,
  addNone: 'دست‌کم یک لینک را تیک بزنید',
  capNote: (n: number) => `فقط ${toName(n)} مورد اول اضافه می‌شود`,
  lines: {
    torrent: 'لینک مگنت',
    hash: 'هش اطلاعات. برای افزودن به‌صورت تورنت تیکش بزنید.',
    hashName: 'تورنت با هش اطلاعات',
    serviceOn: 'سرویس ذخیره‌شدهٔ شما روشن است. این را جداگانه اضافه کنید.',
    torrentFile: (host: string) => `فایل تورنت · ${host}`,
    video: (host: string) => `صفحهٔ ویدیو · ${host}`,
    stream: (host: string) => `پخش جریانی · ${host}`,
    file: (host: string) => `فایل · ${host}`,
    link: (host: string) => `لینک · ${host}`,
    playlist: 'فهرست پخش است. برای انتخاب ویدیوها جداگانه اضافه‌اش کنید.',
    ownNetwork: 'در شبکهٔ خودتان است. جداگانه اضافه‌اش کنید.',
    unsupported: "لینک وب نیست. دانلودر ادریس نمی‌تواند اضافه‌اش کند.",
    inTransfers: 'از قبل در دانلودها است',
    overCap: 'بیش از حد مجاز یک افزودن',
    later: 'لینک · هنگام افزودن بررسی می‌شود',
  },
  notices: {
    adding: (n: number) => `${toName(n)} لینک در صف قرار گرفت.`,
    added: (ok: number, total: number) => `${toName(ok)} از ${toName(total)} لینک اضافه شد.`,
    someFailed: (n: number) => `${toName(n)} مورد اضافه نشد.`,
  },
  undo: 'بازگردانی',
  /** The options row above افزودن: folder, video quality (only when a video page is ticked) and when it starts. */
  options: {
    row: (folder: string, videos: string | null, paused: boolean) =>
      ['گزینه‌ها', folder, videos, paused ? 'افزودن به‌صورت متوقف' : 'شروع فوری'].filter(Boolean).join(' · '),
    title: 'گزینه‌های این لینک‌ها',
    saveTo: 'ذخیره در',
    change: 'تغییر',
    videoPages: 'صفحه‌های ویدیو',
    videoNote: (q: string) => `هر ویدیو بلندترین تصویر تا ${q} را می‌گیرد. صدا از تنظیمات صدای شما پیروی می‌کند.`,
    audioNote: 'هر ویدیو فقط به‌صورت صدا، با قالب تنظیمات صدای شما ذخیره می‌شود.',
    whenAdded: 'هنگام افزودن',
    startNow: 'شروع فوری',
    addPaused: 'افزودن به‌صورت متوقف',
    network: 'از تنظیمات › شبکه پیروی می‌کند. با روشن‌بودن «فقط Wi-Fi» این‌ها منتظر Wi-Fi می‌مانند.',
    done: 'تمام',
  },
  saveFailed: "فهرست لینک‌ها ذخیره نشد. دوباره تلاش کنید.",
  /** The دانلودها line for a batch. */
  line: {
    adding: (at: number, total: number) => `در حال افزودن لینک‌ها: ${toName(at)} از ${toName(total)}`,
    videos: (n: number) => `${toName(n)} صفحهٔ ویدیو یکی‌یکی خوانده می‌شود.`,
    waitingWifi: 'در انتظار Wi-Fi',
    waitingTurn: 'در انتظار فهرست پیش از آن',
    removing: 'در حال حذف لینک‌هایی که اضافه کردید',
  },
  /** Words for an entry's result on the details screen. `failed` entries use the one-link messages. */
  results: {
    added: 'اضافه شد',
    duplicate: 'از قبل در دانلودها است',
    no_space: 'اضافه نشد: حافظه پر است',
    stopped: 'اضافه نشد: شما متوقف کردید',
    listStopped: 'اضافه نشد: سایت این‌ها را متوقف کرد',
    timeout: 'بیش از حد طول کشید',
    removed: 'حذف شد',
    waiting: 'در انتظار',
    reading: 'در حال خواندن…',
    adding: 'در حال افزودن…',
  },
  /** `failed` counts only real failures: already in دانلودها and stopped by you are not failures. */
  summary: (added: number, total: number, failed: number) =>
    failed > 0 ? `${toName(added)} از ${toName(total)} اضافه شد. ${toName(failed)} مورد اضافه نشد.` : `${toName(added)} از ${toName(total)} اضافه شد.`,
  summaryUndone: 'لینک‌هایی که اضافه کرده بودید حذف شدند.',
  detailsTitle: 'لینک‌ها',
  notAFile: 'فایل نیست و ویدیویی هم در صفحه نیست.',
  siteStopped: (site: string) => `${site} این‌ها را متوقف کرد. بقیه ادامه دادند.`,
  shareGone: "این فهرست اشتراکی دیگر اینجا نیست.",
} as const;

// ---------------------------------------------------------------------------------------------
// موبایل data note on the add screens (one quiet line; the size is formatted at run time)
// ---------------------------------------------------------------------------------------------
/**
 * The one line the add screens show under the size. Null when there is nothing to say: not روی دادهٔ موبایل,
 * or روی دادهٔ موبایل with Wi-Fi only off and no known size. With Wi-Fi only on the download waits, so the
 * size doesn't matter.
 */
export function mobileDataLine(onMetered: boolean, wifiOnly: boolean, sizeBytes: number | null, exact = true): string | null {
  if (!onMetered) return null;
  if (wifiOnly) return 'این منتظر Wi-Fi می‌ماند.';
  if (sizeBytes == null || !(sizeBytes > 0)) return null;
  return `روی دادهٔ موبایل هستید. حجم این ${sizeLabel(sizeBytes, exact)} است.`;
}
/** The count form of `mobileDataLine` for a list: sizes aren't known before افزودن, so it says how many links and when sizes arrive. */
export function mobileDataCountLine(onMetered: boolean, wifiOnly: boolean, n: number): string | null {
  if (!onMetered) return null;
  if (wifiOnly) return 'این منتظر Wi-Fi می‌ماند.';
  if (!(n > 0)) return null;
  return `روی دادهٔ موبایل هستید. ${toName(n)} لینک. حجم هرکدام پس از بررسی مشخص می‌شود.`;
}
/**
 * تنظیمات > Interface > فونت. Each description is linted by scripts/test-copy-voice.js like a
 * banner body: at most 16 words, ends with a period. The sample is a made-up file shown in each style.
 */
export const fontStyleCopy = {
  label: 'فونت',
  hint: 'به‌محض انتخاب اعمال می‌شود.',
  sampleName: 'Big Buck Bunny 1080p',
  sampleSize: '۶۹۱ مگابایت',
  options: [
    { value: 'clean', title: 'ساده', description: 'وزیرمتن برای عنوان‌ها و متن. Inter برای نام‌ها و عددها.' },
    { value: 'retro', title: 'قدیمی', description: 'وزیرمتن برای عنوان‌ها و متن. عددهای هم‌عرض، مثل پایانه‌های قدیمی.' },
    { value: 'mono', title: 'تک‌عرض', description: 'نام‌ها و عددهای هم‌عرض. عنوان‌ها و متن با وزیرمتن خوانا می‌مانند.' },
  ],
} as const;

/** تنظیمات > Interface > زبانه‌ها. */
export const tabsCopy = {
  label: 'زبانه‌ها',
  hint: 'انتخاب کنید کدام زبانه‌ها و با چه ترتیبی نشان داده شوند. به‌محض تغییر اعمال می‌شود.',
  reorderHint: 'زبانه‌ای را نگه دارید و بکشید تا ترتیب عوض شود.',
  alwaysShown: 'همیشه نشان داده می‌شود',
  assistantNote: 'دستیار را در تنظیمات روشن کنید تا زبانه‌اش اینجا اضافه شود.',
  names: {
    index: 'دانلودها',
    search: 'جستجو',
    feeds: 'خوراک‌ها',
    assistant: 'دستیار',
    browse: 'مرورگر',
    settings: 'تنظیمات',
  },
} as const;

/** تنظیمات > Appearance > آیکن برنامه. The hint is linted like a banner body: at most 16 words, ends with a period. */
export const appIconCopy = {
  label: 'آیکن برنامه',
  hint: 'وقتی از دانلودر ادریس بیرون بروید تغییر می‌کند. صفحهٔ اصلی ممکن است کمی طول بکشد تا به‌روز شود.',
  /** "Teal app icon, selected" */
  a11y: (name: string, selected: boolean) => `آیکن برنامهٔ ${name}${selected ? '، انتخاب‌شده' : ''}`,
} as const;

/** The screen shown when a screen crashes, and the crash log row in تنظیمات > About. */
export const errorScreenCopy = {
  title: 'مشکلی پیش آمد',
  body: 'دانلودر ادریس در این صفحه به مشکلی خورد. برای تلاش دوباره بازبارگذاری کنید.',
  reload: 'بازبارگذاری',
  copy: 'کپی گزارش خرابی',
  copied: 'گزارش کپی شد',
  copyFailed: 'گزارش کپی نشد',
  about: {
    title: 'گزارش خرابی',
    subtitle: 'فقط روی همین گوشی ذخیره می‌شود. چیزی فرستاده نمی‌شود.',
    clear: 'پاک‌کردن گزارش خرابی',
  },
} as const;

// ---------------------------------------------------------------------------------------------
// play (0.19: پخش هنگام دانلود)
// ---------------------------------------------------------------------------------------------
export const playCopy = {
  label: 'پخش',
  a11y: (name: string) => `پخش «${name}»`,
  needsResume: 'اول دانلود را ادامه دهید.',
  storageFull: 'حافظهٔ گوشی پر است. برای ادامهٔ دانلود فضا آزاد کنید.',
  noFile: "هنوز چیزی برای پخش در این تورنت نیست.",
  failed: "پخش شروع نشد.",
  resumedToPlay: 'ادامه یافت تا پخش شود.',
} as const;

// ---------------------------------------------------------------------------------------------
// storage (0.19: low-storage protection and the آزادکردن فضا screen)
// ---------------------------------------------------------------------------------------------
export const storageCopy = {
  /** Same words as the notification: StorageGuard.PAUSED_TITLE / PAUSED_TEXT. */
  pausedTitle: 'متوقف شد: حافظهٔ گوشی تقریباً پر است',
  freeUp: 'آزادکردن فضا',
  screenTitle: 'آزادکردن فضا',
  freeLabel: 'آزاد در حال حاضر',
  reserveLabel: 'آزاد نگه داشته‌شده برای گوشی‌تان',
  unknown: '—',
  listTitle: 'دانلودهای تمام‌شده، بزرگ‌ترین‌ها اول',
  emptyTitle: 'چیز تمام‌شده‌ای برای حذف نیست',
  emptyBody: 'تورنت‌ها و دانلودهای تمام‌شده اینجا، بزرگ‌ترین‌ها اول، نشان داده می‌شوند.',
  removeAction: 'حذف و پاک‌کردن فایل‌ها',
  removeSelected: (n: number) => `حذف و پاک‌کردن ${toName(n)} مورد`,
  confirmTitle: 'فایل‌ها از گوشی‌تان پاک شوند؟',
  confirmBody: (count: number, size: string) =>
    `این کار ${toName(count)} مورد را حذف و ${size} را از گوشی‌تان پاک می‌کند. بازگردانی ندارد.`,
  removed: (count: number) => `${toName(count)} مورد حذف شد.`,
  removeFailed: "همه‌چیز حذف نشد. دوباره تلاش کنید.",
  selectNone: 'انتخاب هیچ‌کدام',
  selectAll: 'انتخاب همه',
} as const;

export const sortByTypeCopy = {
  toggle: {
    title: 'مرتب‌سازی بر اساس نوع',
    subtitle: 'دانلودهای تازه به پوشهٔ نوع خودشان می‌روند، مثل ویدیوها یا موسیقی.',
  },
  section: {
    title: 'پوشه‌های نوع',
    caption: 'فقط دانلودهای تازه مرتب می‌شوند. فایل‌هایی که از قبل دارید سر جایشان می‌مانند. پوشه‌ای که برای یک دانلود انتخاب می‌کنید همان‌طور استفاده می‌شود.',
    captionOff: 'برای تغییر نام این‌ها «مرتب‌سازی بر اساس نوع» را روشن کنید.',
  },
  subtitles: {
    videos: 'فیلم‌ها، قسمت‌ها، کلیپ‌ها و زیرنویس‌ها',
    music: 'ترانه‌ها، آلبوم‌ها، دانلودهای فقط صدا',
    documents: 'PDFها، کتاب‌ها، فایل‌های متنی و اداری',
    archives: 'Zip و RAR و 7z و تصویر دیسک‌ها',
    apps: 'فایل‌های APK',
    images: 'عکس‌ها و تصویرها',
    other: 'هر چیز دیگر',
  },
  examples: {
    videos: 'اینجا می‌رود: mp4 و mkv و avi و mov و بیشتر.',
    music: 'اینجا می‌رود: mp3 و flac و m4a و opus و بیشتر.',
    documents: 'اینجا می‌رود: pdf و epub و docx و txt و بیشتر.',
    archives: 'اینجا می‌رود: zip و rar و 7z و iso و بیشتر.',
    apps: 'اینجا می‌رود: apk و xapk و apks و aab و بیشتر.',
    images: 'اینجا می‌رود: jpg و png و webp و heic و بیشتر.',
    other: 'اینجا می‌رود: bin و cue و هر چیز دیگر.',
  },
  unwritableBanner: {
    title: (folderName: string) => `از پوشهٔ ${folderName} نمی‌توان استفاده کرد`,
    body: (rootName: string) =>
      `دانلودهای تازهٔ این نوع به‌جای آن مستقیم به ${rootName} می‌روند. نام پوشه را عوض کنید یا آن را در فایل‌ها بررسی کنید.`,
    action: 'تغییر نام',
  },
  renameSheet: {
    title: (folderName: string) => `تغییر نام پوشهٔ ${folderName}`,
    label: 'نام پوشه',
    help: 'فایل‌های موجود در پوشهٔ قدیمی همان‌جا می‌مانند.',
    rename: 'تغییر نام',
    useDefault: (def: string) => `استفاده از «${def}»`,
    cancel: 'لغو',
    emptyError: 'نام پوشه را وارد کنید.',
    takenError: (otherName: string) => `${otherName} از قبل از این نام استفاده می‌کند.`,
  },
  preview: {
    sortedByType: 'مرتب‌شده بر اساس نوع',
    pickedAsIs: 'پوشه‌ای که انتخاب می‌کنید همان‌طور استفاده می‌شود.',
    sortedCopiedWhenDone: 'مرتب‌شده بر اساس نوع. وقتی دانلود تمام شود اینجا کپی می‌شود.',
    torrentLargestDecides: (fileName: string) => `مرتب‌شده بر اساس نوع. بزرگ‌ترین فایل تیک‌خورده تعیین می‌کند: ${fileName}.`,
    pickedWhenItStarts: 'پوشه: هنگام شروع انتخاب می‌شود',
    batchSaveTo: (root: string) => `ذخیره در ${root}، هر فایل در پوشهٔ نوع خودش.`,
    unwritableFallback: (folderName: string, rootName: string) =>
      `از پوشهٔ ${folderName} نمی‌توان استفاده کرد، پس این به ${rootName} می‌رود.`,
  },
  transferRow: {
    savedToRoot: (rootName: string) => `تمام · در پوشهٔ ${rootName} ذخیره شد`,
  },
  detailBanner: {
    title: (rootName: string) => `در پوشهٔ ${rootName} ذخیره شد`,
    body: (folderName: string) => `دانلودر ادریس نتوانست در ${folderName} بنویسد، پس اینجا ذخیره کرد.`,
  },
} as const;

// ---- backup (تنظیمات > پشتیبان‌گیری و بازیابی) ----
export const backupCopy = {
  title: 'پشتیبان‌گیری و بازیابی',
  /** The name of the queue a restore hands its video downloads to. */
  restoredQueueTitle: 'دانلودهای بازیابی‌شده',
  export: { title: 'برون‌بری پشتیبان', subtitle: 'تنظیمات، نشانک‌ها و فهرست‌هایتان را در یک فایل ذخیره کنید.' },
  restore: { title: 'بازیابی از پشتیبان', subtitle: 'فایل پشتیبانی از این گوشی انتخاب کنید.' },
  includeStats: { title: 'شامل آمار باشد', restore: 'آمار', note: 'آمار شامل نام دانلودهایتان و سایت‌های منشأشان است.' },
  last: (when: string) => `آخرین پشتیبان ${when}`,
  never: 'هنوز پشتیبانی نیست',
  secrets: 'گذرواژه‌ها، کلیدهای API و توکن‌ها هرگز در پشتیبان ذخیره نمی‌شوند.',
  notIncluded: 'فایل‌های دانلودشده، تاریخچهٔ مرور، تاریخچهٔ گفتگو و گزارش خرابی شامل نمی‌شوند.',
  exportDone: 'پشتیبان ذخیره شد',
  /** The file name goes in the body with break points after each dash and dot, so a narrow screen wraps it between words, not inside one. */
  exportDoneName: (name: string) => name.replace(/([-.])/g, '$1\u{200b}'),
  exportFailed: "پشتیبان ذخیره نشد",
  exportFailedFolder: "آن پوشه دیگر آنجا نیست. پوشهٔ دیگری انتخاب کنید.",
  exportFailedOther: 'دوباره تلاش کنید یا پوشهٔ دیگری انتخاب کنید.',
  readFailed: "آن فایل خوانده نشد",
  previewTitle: 'بازیابی این پشتیبان',
  partsHeader: 'چه چیزی بازیابی شود',
  parts: {
    settings: 'تنظیمات',
    search: 'منابع جستجو',
    feeds: 'خوراک‌ها، قاعده‌ها و عنوان‌های زیر نظر',
    schedule: 'زمان‌بندی',
    assistant: 'دستیار',
    torrents: 'تورنت‌ها',
    downloads: 'دانلودها',
  },
  torrentsNote: 'تورنت‌ها و دانلودها به‌صورت متوقف اضافه می‌شوند. فایل‌ها در پشتیبان نیستند، پس دانلودر ادریس اول پوشهٔ ذخیره‌شده را بررسی می‌کند.',
  settingsConfirm: {
    title: 'تنظیمات‌تان جایگزین شود؟',
    body: 'تنظیمات این پشتیبان جایگزین تنظیمات این گوشی می‌شود. نشانک‌ها به نشانک‌های شما اضافه می‌شوند.',
    action: 'جایگزینی و بازیابی',
  },
  restoreAction: 'بازیابی',
  restoring: 'در حال بازیابی',
  doneTitle: 'بازیابی تمام شد',
  added: (n: number) => `${toName(n)} اضافه شد`,
  skipped: (n: number) => `${toName(n)} از قبل اینجا بود، رد شد`,
  failed: (n: number) => `${toName(n)} مورد اضافه نشد`,
  queued: (n: number) => (n === 1 ? '۱ دانلود ویدیو در حال خواندن است و وقتی آماده شد در دانلودها نشان داده می‌شود' : `${toName(n)} دانلود ویدیو در حال خواندن است و وقتی آماده شدند در دانلودها نشان داده می‌شوند`),
  expired: (n: number) => (n === 1 ? "۱ دانلود بازیابی نشد چون لینکش منقضی شده بود" : `${toName(n)} دانلود بازیابی نشد چون لینک‌هایشان منقضی شده بود`),
  signInAgain: (name: string) => `دوباره وارد ${name} شوید`,
  openDebrid: 'بازکردن سرویس‌های Debrid',
  defaultFolder: (n: number) => `${toName(n)} در پوشهٔ پیش‌فرض ذخیره شد، چون پوشهٔ قدیمی روی این گوشی نیست`,
  sortFoldersReset: (defaults: string[]) =>
    defaults.length === 1
      ? `بازیابی شد. نام یک پوشه معتبر نبود، پس ${defaults[0]} به پیش‌فرض برگشت.`
      : `بازیابی شد. نام برخی پوشه‌ها معتبر نبود، پس ${defaults.join('، ')} به پیش‌فرض برگشتند.`,
  restartNote: 'برخی تغییرها پس از راه‌اندازی دوبارهٔ دانلودر ادریس نشان داده می‌شوند.',
  startAll: 'شروع همه',
  started: (n: number) => `${toName(n)} شروع شد`,
  done: 'تمام',
} as const;

// ---- stats (آمار screen) ----
export const statsCopy = {
  title: 'آمار',
  ranges: { week: 'هفته', month: 'ماه', year: 'سال', all: 'همه' },
  allTitle: 'همهٔ زمان‌ها',
  sections: { overview: 'نمای کلی', cargo: 'بار', saved: 'ذخیره‌شده', speed: 'سرعت', blocker: 'مسدودکننده', records: 'رکوردها' },
  sectionBarLabel: 'بخش‌های آمار',
  hero: {
    week: 'دانلودشده در این هفته', weekOpen: 'دانلودشده در این هفته تا کنون',
    month: (m: string) => `دانلودشده در ${m}`, monthOpen: (m: string) => `دانلودشده در ${m} تا کنون`,
    year: (y: string) => `دانلودشده در ${y}`, yearOpen: (y: string) => `دانلودشده در ${y} تا کنون`,
    all: 'دانلودشده با دانلودر ادریس',
    vs: (size: string, more: boolean, what: string, soFar: boolean) => `${size} ${more ? 'بیشتر' : 'کمتر'} از ${what}${soFar ? ' تا کنون' : ''}`,
    same: (what: string) => `همانند ${what}`,
    since: (d: string) => `از ${d}`,
  },
  tiles: {
    finished: 'تمام‌شده', failed: (n: string) => `${n} ناموفق`, noneFailed: 'هیچ‌کدام ناموفق نبود',
    time: 'زمان صرف‌شده', timeSub: 'هنگام دانلود',
    topSource: 'مکان برتر', ofBytes: (p: number) => `${toName(p)}٪ از بایت‌های تمام‌شده`, notEnough: 'هنوز کافی نیست',
    blocked: 'مسدودشده', blockedSub: 'تبلیغات و ردیاب‌ها', countingFromToday: 'شمارش از امروز',
  },
  vias: { torrent: 'تورنت‌ها', video: 'سایت‌های ویدیویی', link: 'لینک‌های فایل', browser: 'مرورگر', debrid: 'Debrid', share: 'فرستاده‌شده به دانلودر ادریس', unknown: 'نامشخص (پیش از به‌روزرسانی)' },
  viaShort: { torrent: 'تورنت', video: 'سایت ویدیویی', link: 'لینک فایل', browser: 'مرورگر', debrid: 'debrid', share: 'اشتراکی' },
  cargo: {
    title: 'از کجا آمده است', size: 'حجم', count: 'تعداد', measureLabel: 'سنجش بر اساس',
    biggest: 'بزرگ‌ترین سهم', selected: 'انتخاب‌شده', ofDownloads: 'از همهٔ دانلودها',
    items: (n: string) => `${n} مورد`,
    olderLeftOut: "برخی دانلودهای قدیمی‌تر اینجا حساب نمی‌شوند",
    ofFinishedBytes: 'از بایت‌های تمام‌شده',
  },
  sites: {
    title: 'ایستگاه‌های برتر', rankLabel: 'رتبه‌بندی سایت‌ها بر اساس', lead: 'جایی که بارتان بارگیری شد. تورنت‌ها سایت ندارند و کنار گذاشته می‌شوند.',
    debridTag: 'سرویس debrid', mainTag: 'ایستگاه اصلی',
  },
  saved: {
    title: 'آنچه ذخیره کردید',
    video: 'ویدیو', videoSub: 'تماشای ذخیره‌شده', videoOnly: 'فقط سایت‌های ویدیویی',
    songs: 'ترانه‌ها', albums: (n: string, count: number) => `در ${n} آلبوم یا فهرست پخش`,
    photos: 'عکس‌ها', photosSub: 'تصویرها و پست‌ها',
    files: 'فایل‌های دیگر', filesSub: 'برنامه‌ها، بایگانی‌ها، سندها',
    records: 'رکوردها', noNames: 'نامی نشان داده نمی‌شود',
    biggest: 'بزرگ‌ترین', longestVideo: 'طولانی‌ترین ویدیو', longestWait: 'طولانی‌ترین انتظار',
  },
  quality: {
    title: 'کیفیت و قالب',
    mostly: (q: string) => `بیشتر ${q}.`, picked4k: (n: string) => ` ${n} بار 4K انتخاب کردید.`,
    video: 'ویدیو', audio: 'فقط صدا', photo: 'عکس‌ها',
    videos: (n: number) => (n === 1 ? 'ویدیو' : 'ویدیو'), tracks: (n: number) => (n === 1 ? 'قطعه' : 'قطعه'), photosUnit: (n: number) => (n === 1 ? 'عکس' : 'عکس'),
    lowest: '480p یا کمتر', original: 'اصلی',
    favouriteNote: 'مربع‌های فیروزه‌ای محبوب شما در هر گروه‌اند.',
  },
  speed: {
    title: 'گوشهٔ سرعت', scope: 'برای خوره‌ها',
    fastest: 'سریع‌ترین دانلود', bySource: 'سرعت میانگین بر اساس منشأ',
    debridFaster: (x: string) => `Debrid ‏${x} برابر سریع‌تر از تورنت‌هایتان بود.`,
    boostFaster: (x: string) => `دانلودهای تقویت‌شده ${x} برابر سریع‌تر از بقیهٔ دانلودهایتان از همان سایت بودند.`,
    boost: 'حالت تقویت', boosted: 'دانلود تقویت‌شده', boostOf: 'از بایت‌های دانلودهای تقویت‌شده.',
    wifi: 'Wi-Fi', mobile: 'موبایل',
    busiest: 'شلوغ‌ترین روز و ساعت', usually: (h: string) => `دانلودها معمولاً حدود ${h} تمام می‌شوند`,
    heatHint: 'برای خواندن مربع‌ها روی آن‌ها بزنید یا بکشید.', heatLabel: 'دانلودهای تمام‌شده بر اساس روز هفته و ساعت',
    heatRead: (d: string, from: string, to: string, n: string, busiest: boolean) => `${d} ${from} تا ${to} · ${n} تمام‌شده${busiest ? ' · شلوغ‌ترین' : ''}`,
    histTitle: 'دانلودهایتان چقدر سریع بودند، بر حسب مگابایت/ثانیه',
    histMost: (a: string, b: string) => `بیشترشان با ${a} تا ${b} مگابایت/ثانیه بودند. برای خواندن روی میله بزنید.`,
    histTop: (a: string) => `بیشترشان با ${a} مگابایت/ثانیه یا بیشتر بودند. برای خواندن روی میله بزنید.`,
    histRead: (k: string, n: string) => `${k} مگابایت/ثانیه · ${n} دانلود`,
  },
  blocker: {
    title: 'مسدودکنندهٔ تبلیغات', lead: 'مسدودشده در مرورگر', sub: 'تبلیغات، ردیاب‌ها و اطلاعیه‌های کوکی',
    ads: 'تبلیغات', trackers: 'ردیاب‌ها', cookies: 'اطلاعیه‌های کوکی', adsAndTrackers: 'تبلیغات و ردیاب‌ها',
    dataSaved: 'دادهٔ بارگذاری‌نشده', timeSaved: 'زمان انتظارنکشیده', estimate: 'برآورد', about: 'حدود',
    howTitle: 'برآوردها چطور کار می‌کنند',
    how: 'هر درخواست مسدودشده حدود ۲۴ کیلوبایت و ۰٫۳ ثانیه حساب می‌شود، میانگین درخواست‌های تبلیغات و ردیاب. اطلاعیه‌های کوکی پنهان حساب نمی‌شوند. عددهای واقعی در هر سایت بسیار فرق می‌کند، پس این‌ها گرد شده‌اند و همیشه می‌گویند «حدود».',
    since: (d: string) => `شمارش از ${d}`,
  },
  streak: {
    title: 'رشته‌ها و نقطه‌های عطف', scope: 'همهٔ زمان‌ها',
    inARow: 'روزهای پیاپی', longest: (n: string, span: string) => `طولانی‌ترین: ${n}، ${span}`,
    stripLabel: '۲۸ روز گذشته، مربع پر یعنی روزی که چیزی تمام شده است',
    today: 'امروز',
    quiet: 'بلیت تازه بی‌سروصدا اینجا مهر می‌شود. بدون انفجار و پنجرهٔ بازشو.',
    notYet: 'هنوز نه', fresh: 'تازه', ticketsLabel: 'بلیت‌های نقطهٔ عطف',
    milestones: {
      gb100: 'نخستین ۱۰۰ گیگابایت', dl1000: '۱٬۰۰۰ دانلود', first4k: 'نخستین ویدیوی 4K', streak: 'طولانی‌ترین رشته',
      firstDebrid: 'نخستین دانلود debrid', night50: '۵۰ دانلود پس از نیمه‌شب',
      tb1: (gb: string) => `${gb} از ۱٬۰۲۴ گیگابایت`, dl5000: (n: string) => `${n} از ۵٬۰۰۰`,
    },
  },
  year: {
    title: 'مرور سال',
    band: (y: string) => `دانلودر ادریس · ${y}`, noSites: 'هنوز سایت کافی نیست',
    teaser: (y: string) => `بلیت ${y} شما ۱ دسامبر می‌رسد`, teaserSub: 'تا ۳۱ ژانویه اینجا می‌ماند.',
    here: (y: string) => `بلیت ${y} شما تا ۳۱ ژانویه اینجاست. انتخاب کنید چه نشان دهد، بعد به اشتراکش بگذارید.`,
    shareTicket: 'اشتراک‌گذاری بلیت', shareLabel: 'اشتراک‌گذاری بلیت سال', nothing: 'هنوز چیزی برای گذاشتن روی بلیت نیست',
    sheetTitle: (y: string) => `بلیت ${y} شما`,
    sheetLead: 'روی همین گوشی ساخته شده است. تا تصویر را به اشتراک نگذارید چیزی از آن بیرون نمی‌رود.',
    show: 'نمایش روی بلیت',
    options: { total: 'مجموع، دانلودها، ساعت‌ها و ترانه‌ها', sites: '۳ سایت برتر', hour: 'ساعت معمول', streak: 'طولانی‌ترین رشته', quality: 'کیفیت محبوب', ads: 'تبلیغات مسدودشده' },
    privacyNote: 'فقط شمارش‌ها و نام سایت‌ها. هرگز عنوان‌ها، نام فایل‌ها، نشانی صفحه‌ها یا واژه‌های جستجو نه.',
    shareImage: 'اشتراک‌گذاری تصویر', close: 'بستن',
    admit: (from: string, to: string) => `ورود یک نفر · ${from} تا ${to}`,
    rows: { sites: 'ایستگاه‌های برتر', hour: 'معمولاً حرکت می‌کند', nightTrain: '، قطار شبانه', streak: 'طولانی‌ترین مسیر', streakValue: (n: string) => `${n} روز پیاپی`, quality: 'کیفیت محبوب', ads: 'تبلیغات مسدودشده' },
    stub: { year: 'سال', no: (n: string) => `شمارهٔ ${n}` },
  },
  board: {
    title: 'جزئیات خوره‌ها', button: 'تابلوی حرکت', sub: 'عددهای خام این بازه',
    head: { platform: 'سکو', number: 'شماره' },
    p1: 'سکوی ۱ · تورنت‌ها', p2: 'سکوی ۲ · شبکه', p3: 'سکوی ۳ · قابلیت اطمینان', p4: 'سکوی ۴ · زمان',
    downloaded: 'دانلودشده', uploaded: 'بارگذاری‌شده', ratio: 'نسبت اشتراک‌گذاری',
    wifi: 'روی Wi-Fi', mobile: 'روی دادهٔ موبایل', boost: 'بایت‌های موبایل حالت تقویت', debrid: 'از راه debrid',
    firstTry: 'تمام‌شده در تلاش اول', retried: 'تلاش دوباره‌شده', failed: 'ناموفق', cancelled: 'لغوشده',
    downloading: 'در حال دانلود', avgWait: 'میانگین انتظار تا پایان', kept: 'رکوردهای نگه‌داشته‌شده',
  },
  tabsLabel: 'بازه', prev: (k: string) => `${k} قبلی`, next: (k: string) => `${k} بعدی`,
  footer: 'آمار روی همین گوشی می‌ماند.', privacyLink: 'حریم خصوصی',
  privacy: {
    title: 'آمار چه نگه می‌دارد',
    rows: { title: 'یک ردیف برای هر دانلود تمام‌شده', keep: '۱ سال', what: 'حجم، زمان، بایت‌های Wi-Fi و موبایل، تلاش‌های دوباره، نوع، نام فایل، منشأ، نام سایت (فقط میزبان)، قالب، مدت.' },
    days: { title: 'مجموع‌های روزانه', keep: 'تا وقتی فراموششان کنید', what: 'بایت‌ها، تمام‌شده، ناموفق، زمان صرف‌شده، تبلیغات و ردیاب‌های مسدودشده (فقط کلی).' },
    months: { title: 'مجموع‌های ماهانه', keep: 'تا وقتی فراموششان کنید', what: 'ردیف‌های قدیمی‌تر از ۱ سال اینجا ادغام می‌شوند.' },
    names: 'نام فایل‌ها روی همین گوشی می‌ماند. هرگز روی بلیت اشتراکی نمی‌رود.',
    never: 'هرگز نگه داشته نمی‌شود: نشانی صفحه‌ها، عنوان صفحه‌ها، واژه‌های جستجو.',
    backup: 'آمار، با داده‌های تازه، وقتی تیکشان بزنید در پشتیبان می‌رود.',
    forget: 'فراموش‌کردن تاریخچه', close: 'بستن',
  },
  forget: {
    title: 'تاریخچهٔ آمار فراموش شود؟',
    body: "این کار همهٔ دانلودها، روزها و ماه‌های ثبت‌شده را حذف می‌کند. فایل‌های دانلودشده‌تان می‌مانند. قابل بازگردانی نیست.",
    confirm: 'فراموش‌کردن تاریخچه', cancel: 'لغو',
  },
  off: { title: 'آمار خاموش است', body: "دانلودر ادریس در حال حاضر آمار نگه نمی‌دارد.", turnOn: 'روشن‌کردن آمار', card: 'آمار را روشن کنید تا دانلودهایتان را اینجا ببینید. وقتی خاموش است چیزی ثبت نمی‌شود.' },
  failedRead: { title: "آمار خوانده نشد", body: 'بعداً دوباره تلاش کنید.' },
} as const;

// region photos
/**
 * عکس, the third choice beside ویدیو and صدا for a post with photos (Instagram): on دانلود options, and on the
 * Quick card (share/QuickShareText.kt holds the card's words; scripts/test-video-sites.js keeps them equal).
 */
export const photoCopy = {
  label: 'عکس',
  listLabel: 'عکس‌ها',
  row: (position: number) => `عکس ${toName(position)}`,
  size: (width: number | null, height: number | null) => (width && height ? `${width} × ${height}` : 'اندازهٔ کامل'),
  one: (width: number | null, height: number | null) => (width && height ? `عکس · ${toName(width)} × ${toName(height)}` : 'عکس'),
  youllGetOne: (width: number | null, height: number | null) => (width && height ? `عکس را می‌گیرید · ${toName(width)} × ${toName(height)}` : "عکس را می‌گیرید"),
  youllGetSome: (n: number) => (n === 1 ? "۱ عکس می‌گیرید" : `${toName(n)} عکس می‌گیرید`),
  cardAll: (n: number) => `همهٔ ${toName(n)} عکس را می‌گیرید`,
  oneByOne: 'اندازهٔ کامل، یکی پس از دیگری ذخیره می‌شود.',
  picked: (k: number, n: number) => `${toName(k)} از ${toName(n)} انتخاب شده`,
  pickAll: 'انتخاب همه',
  clearAll: 'پاک‌کردن همه',
  pickOne: 'دست‌کم یک عکس انتخاب کنید.',
  /** The file names of a carousel: the name you type, then each photo's place in the post. */
  namesHint: (ext: string) => `هر عکس شماره‌اش را می‌گیرد: ۲.${ext} و ۳.${ext}…`,
  /** همه: a post with photos and videos, every item saved, photos as photos and videos as video. Where such a post opens. */
  allLabel: 'همه',
  itemsLabel: 'عکس‌ها و ویدیوها',
  videoRow: (position: number) => `ویدیو ${toName(position)}`,
  youllGetItems: (photos: number, videos: number) =>
    photos === 0
      ? `${videos === 1 ? '۱ ویدیو' : `${toName(videos)} ویدیو`} می‌گیرید`
      : videos === 0
        ? `${photos === 1 ? '۱ عکس' : `${toName(photos)} عکس`} می‌گیرید`
        : `${photos === 1 ? '۱ عکس' : `${toName(photos)} عکس`} و ${videos === 1 ? '۱ ویدیو' : `${toName(videos)} ویدیو`} می‌گیرید`,
  allOneByOne: (quality: string) =>
    quality === 'best' ? 'عکس‌ها اندازهٔ کامل، ویدیوها با بهترین کیفیت، یکی پس از دیگری ذخیره می‌شوند.' : `عکس‌ها اندازهٔ کامل، ویدیوها تا ${quality}، یکی پس از دیگری ذخیره می‌شوند.`,
  itemNamesHint: 'هر عکس و ویدیو جای خود در پست را به‌عنوان شماره می‌گیرد.',
  pickOneItem: 'دست‌کم یک عکس یا ویدیو انتخاب کنید.',
} as const;
// endregion photos
// region snapchat
/**
 * Snapchat's read errors. Its reader breaks whenever Snapchat changes its pages and catches up when the video reader
 * updates itself, so the message says to come back later rather than to try again or open the مرورگر. Kotlin's
 * `VideoSites` and `QuickShareText` hold the same words; scripts/test-video-sites.js keeps them equal.
 */
export const snapchatCopy = {
  downTitle: 'بعداً دوباره Snapchat را امتحان کنید',
  down: "Snapchat در حال حاضر کار نمی‌کند. دانلودر ادریس خوانندهٔ ویدیوی خود را خودش به‌روز می‌کند، پس بعداً دوباره تلاش کنید.",
  storyTitle: "دانلودر ادریس نمی‌تواند این را از Snapchat ذخیره کند",
  story: "استوری‌ها و نمایه‌های Snapchat ذخیره نمی‌شوند.",
} as const;
// endregion snapchat

// region quick share
/** The card that floats over the app you اشتراکی from. Mirrored in share/QuickShareText.kt; scripts/test-quick-share.js keeps them equal. */
export const quickShareCopy = {
  setting: {
    title: 'افزودن بدون پرسش',
    subtitle: 'مگنت‌ها، فایل‌های تورنت و لینک‌های فایل اشتراکی با همهٔ فایل‌هایشان فوری شروع می‌شوند. فایل تورنتی که از فایل‌منیجر باز شود هنوز می‌پرسد کدام فایل‌ها، و صفحه‌های وب هنوز کارت را نشان می‌دهند.',
  },
  gettingDetails: 'در حال گرفتن جزئیات…',
  magnetName: 'لینک مگنت',
  torrentName: 'فایل تورنت',
  adding: 'در حال افزودن…',
  sizeUnknown: 'حجم نامشخص',
  savesTo: 'ذخیره می‌شود در',
  download: 'دانلود',
  downloadAnyway: 'به هر حال دانلود کن',
  openInMaglev: 'بازکردن در دانلودر ادریس',
  freeUpSpace: 'آزادکردن فضا',
  findVideos: 'پیداکردن ویدیوها در این صفحه',
  close: 'بستن',
  webPage: 'این صفحهٔ وب است، نه فایل',
  /** A link whose name doesn't say what it is, while the card asks its server (at most 5 s). */
  checking: 'در حال بررسی لینک…',
  /** The server answered 429 or 503 when the card asked what the link is. */
  serverBusy: 'سرور مشغول است',
  /** The card got no usable answer (no network, an error, or 5 s passed). It is not a claim that the link is a page. */
  couldNotCheck: "این لینک بررسی نشد",
  tryAgain: 'تلاش دوباره',
  noLink: 'در آنچه به اشتراک گذاشتید لینکی نیست',
  copyDetails: 'کپی جزئیات',
  detailsCopied: 'کپی شد. در گزارش اشکالتان بچسبانید.',
  alreadyIn: 'از قبل در دانلودر ادریس است',
  added: 'به دانلودر ادریس اضافه شد',
  addedServiceLater: 'به دانلودر ادریس اضافه شد. وقتی برنامه را باز کنید شروع می‌شود.',
  couldNotAdd: "آن اضافه نشد. دوباره تلاش کنید.",
  /** A magnet sent to the default سرویس debrid without the card. The service gets it a few seconds later, so this
   * says it is on its way, not that it arrived. Mirrored in share/QuickShareText.kt sendingTo. */
  sendingTo: (service: string) => `در حال فرستادن به ${service}`,
  engineFailed: "دانلودر ادریس شروع نشد. برنامه را باز کنید و دوباره تلاش کنید.",
  /** The low-space line. Same wording as freeUpLine in utils/admissionCopy.ts; mirrored in QuickShareText.kt notEnoughSpace. */
  notEnoughSpace: (shortfall: string, othersPending: boolean) =>
    `فضای کافی نیست. برای دانلود این ${shortfall} آزاد کنید.${othersPending ? ' دانلودهای دیگرتان بقیه را استفاده می‌کنند.' : ''}`,
  /** Mirrored in share/QuickShareText.kt someKept. */
  someKept: (kept: number, total: number) => `${toName(kept)} از ${toName(total)} فایل اضافه شد. بقیه خوانده نشدند.`,
  /**
   * The bar a share shows with دانلود فوری on (share/QuickShareBar.kt): "در حال افزودن به دانلودر ادریس" with بازگردانی and باز کردن,
   * its muted line is the site and what will be saved (`video.upTo`, the audio format), never a claim حدود the video.
   */
  bar: {
    startsLater: 'وقتی برنامه را باز کنید شروع می‌شود.',
    already: 'در حال افزودن این ویدیو است',
    cancelled: 'لغوشده',
    undo: 'بازگردانی',
    open: 'باز کردن',
  },
  /** The Quick card for a video link (share/QuickVideoFlow.kt) and its background job's notices (VideoJobs.kt). */
  video: {
    experimental: 'آزمایشی',
    readingVideo: 'در حال خواندن ویدیو…',
    lookingForVideo: 'در حال جستجوی ویدیو در این صفحه…',
    readingPlaylist: 'در حال خواندن فهرست پخش…',
    stillReading: 'هنوز در حال خواندن است. برخی سایت‌ها کمی طول می‌کشند.',
    gettingReady: 'در حال آماده‌کردن پشتیبانی ویدیو…',
    moreOptions: 'گزینه‌های بیشتر',
    pickQuality: 'کیفیتی انتخاب کنید',
    readThisVideo: 'خواندن این ویدیو',
    pageLinkTitle: 'لینکی به صفحهٔ ویدیو',
    partOfPlaylist: 'بخشی از فهرست پخش',
    getPlaylist: 'گرفتن فهرست پخش',
    chooseVideos: 'انتخاب ویدیوها',
    openInBrowser: "بازکردن در مرورگر دانلودر ادریس",
    updateNow: 'به‌روزرسانی فوری',
    addingToMaglev: 'در حال افزودن به دانلودر ادریس',
    slowTitle: 'این سایت بیش از حد طول می‌کشد',
    slowBody: "دانلودر ادریس کمی بیشتر تلاش می‌کند. می‌توانید آن را در مرورگر دانلودر ادریس هم باز کنید.",
    playlistTitle: 'این لینک فهرست پخش است',
    playlistBody: 'انتخاب کنید کدام ویدیوها دانلود شوند.',
    tooLongBody: "دوباره تلاش کنید یا آن را در مرورگر دانلودر ادریس باز کنید.",
    noSpaceTitle: 'برای این ویدیو فضای کافی نیست',
    alreadyBody: "در دانلودها است.",
    /** A background job whose add the engine refused because the download folder can't be written. */
    storageTitle: "دانلودر ادریس نمی‌تواند در پوشهٔ دانلود شما ذخیره کند",
    storageBody: 'پوشه را در تنظیمات حافظه دوباره انتخاب کنید.',
    openStorage: 'بازکردن تنظیمات حافظه',
    show: 'نمایش',
    /** Under the quality chips when دانلود فوری is on and ویدیو quality is بپرس each time; تغییر opens the setting. */
    askHint: 'برای کیفیت ویدیو «هر بار بپرس» را انتخاب کردید. برای دانلود بدون این کارت، در تنظیمات › سایت‌های ویدیویی کیفیتی انتخاب کنید.',
    change: 'تغییر',
    /** Under the title when دانلود فوری is on but notifications are off, so the card opened. */
    needsNotifications: '«دانلود فوری» به اعلان نیاز دارد. آن‌ها را در تنظیمات روشن کنید.',
    upTo: (quality: string) => `تا ${quality === '720p' ? '720p' : '1080p'}`,
    postVideos: (n: number) => `این پست ${toName(n)} ویدیو دارد. دانلودر ادریس اولی را ذخیره می‌کند.`,
    tooLong: (host: string) => `${host} برای پاسخ بیش از حد طول کشید`,
    freeUp: (size: string) => `برای دانلودش ${size} آزاد کنید.`,
    /** Error titles, banner style. The bodies are VIDEO_SITE_MESSAGES' wording. */
    errorTitles: {
      SITE_NOT_SUPPORTED: 'اینجا ویدیویی که دانلودر ادریس بخواند نیست',
      SITE_STREAM_ONLY: "این را از مرورگر دانلودر ادریس ذخیره کنید",
      SITE_NO_FORMAT: "دانلودر ادریس نمی‌تواند این ویدیو را ذخیره کند",
      SITE_PROTECTED: 'این ویدیو قفل است',
      SITE_UNAVAILABLE: "این ویدیو در دسترس نیست",
      SITE_NEEDS_LOGIN: 'به حساب شما نیاز دارد',
      SITE_SIGN_IN_REFUSED: "حساب شما نمی‌تواند این را تماشا کند",
      SITE_BLOCKED_WITH_SIGN_IN: 'YouTube آن را مسدود کرد',
      SITE_RATE_LIMITED: 'فعلاً ویدیوهای زیادی است',
      SIGN_IN_PRIVATE: 'مرور خصوصی روشن است',
      SIGN_IN_BROWSER_UNSUPPORTED: "از مرورگر دانلودر ادریس نمی‌توان استفاده کرد",
      SIGN_IN_MISSING: 'به حساب شما نیاز دارد',
      /** `SIGN_IN_MISSING` from your cookies file. */
      SIGN_IN_MISSING_FILE: 'در فایل کوکی‌های شما نیست',
      SIGN_IN_FILE_UNREADABLE: 'فایل کوکی‌هایتان را دوباره وارد کنید',
      SIGN_IN_UNAVAILABLE: "از حساب شما نمی‌شد استفاده کرد",
      SITE_NO_VIDEO: 'در این پست ویدیویی نیست',
      SITE_SNAPCHAT_DOWN: snapchatCopy.downTitle,
      SITE_SNAPCHAT_STORY: snapchatCopy.storyTitle,
      STREAM_LIVE: 'این پخش زنده است',
      SITE_UPCOMING: "این ویدیو هنوز شروع نشده است",
      NETWORK: "آفلاین هستید",
      VIDEO_SITES_OUTDATED: 'پشتیبانی ویدیو به به‌روزرسانی نیاز دارد',
      PLAYLIST_EMPTY: 'در این فهرست پخش چیزی برای دانلود نیست',
      LAN_ADDRESS: 'این نشانی در شبکهٔ خودتان است',
      SITE_FAILED: "این ویدیو خوانده نشد",
    },
  },
} as const;
// endregion quick share

// region watch
/** زیر نظر بگیر for a title. Screens: تنظیمات > زیرنظرها, the زیر نظر بگیر button on جستجو. */
export const watchCopy = {
  title: 'زیرنظرها',
  rowTitle: 'زیرنظرها',
  rowValue: (n: number) => (n === 0 ? 'هیچ‌کدام' : n === 1 ? '۱ عنوان' : `${toName(n)} عنوان`),
  intro: 'دانلودر ادریس در پس‌زمینه نسخه‌های تازهٔ یک عنوان را بررسی می‌کند و وقتی یکی پدیدار شد خبرتان می‌کند.',
  empty: 'هنوز چیزی را زیر نظر ندارید. عنوانی جستجو کنید و روی «زیر نظر بگیر» بزنید.',
  watchButton: 'زیر نظر بگیر',
  watchHint: 'زیرنظرگرفتن این جستجو',
  watching: (q: string) => `در حال تماشای «${q}»`,
  watchingBody: 'وقتی نسخهٔ تازه‌ای پدیدار شود اعلان می‌گیرید. در تنظیمات، زیرنظرها تغییرش دهید.',
  capNotice: 'می‌توانید تا ۲۰ عنوان را زیر نظر بگیرید. اول یکی را پاک کنید.',
  alreadyNotice: 'آن را از قبل زیر نظر دارید.',
  mobileData: 'استفاده از دادهٔ موبایل',
  mobileDataHint: 'خاموش یعنی فقط Wi-Fi.',
  pause: 'توقف موقت',
  resume: 'ادامه',
  paused: 'متوقف‌شده',
  delete: 'پاک‌کردن',
  deleteTitle: 'این زیرنظر پاک شود؟',
  deleteBody: 'دیگر برای آن اعلان نمی‌گیرید.',
  lastNew: (name: string) => `آخرین تازه: ${name}`,
  noneNew: 'هنوز چیز تازه‌ای نیست',
  every: 'بررسی در هر',
  backgroundNote: 'اندروید زمان دقیق را تعیین می‌کند، پس بررسی ممکن است دیرتر از انتخاب شما بیاید. پس از توقف اجباری دانلودر ادریس اجرا نمی‌شود تا دوباره بازش کنید.',
  riskyRow: 'دانلود از منابع پرخطر',
  riskyHint: 'خاموش: نسخهٔ تازه‌ای که فقط در منبعی شناخته‌شده برای جعلی یا بدافزار است جستجو را باز می‌کند، جایی که هشدار را می‌بینید.',
  riskyHintNoWarnings: 'اول «هشدار دربارهٔ منابع پرخطر» را در تنظیمات، منابع جستجو روشن کنید.',
  /** The افزودن screen banner for a copy a watch found only on risky sources. Same words as the جستجو row. */
  riskyBanner: (names: string) => `منبع پرخطر: ${names}`,
} as const;
// endregion watch

// region updates
/** In-app updates and گزارش اشکال. Screens: تنظیمات > About. */
export const updateCopy = {
  versionBadge: 'به‌روزرسانی موجود است',
  check: {
    title: 'بررسی به‌روزرسانی',
    checking: 'در حال بررسی…',
    upToDate: "به‌روز هستید",
    failed: "بررسی ممکن نشد. دوباره تلاش کنید.",
    /** GitHub's rate limit, and github.com's own address couldn't answer either. `time` is local, like 14:20. */
    busy: (time: string | null) => (time ? `GitHub در حال حاضر مشغول است. پس از ${time} دوباره تلاش کنید.` : 'GitHub در حال حاضر مشغول است. بعداً دوباره تلاش کنید.'),
    unverified: "اطلاعات به‌روزرسانی تأیید نشد",
    noKey: "این نسخه نمی‌تواند به‌روزرسانی بررسی کند",
  },
  /** The newest release needs a newer Android than this phone has. */
  newerAndroid: (version: string, needs: string, stays: string, here: string) =>
    `دانلودر ادریس ${version} به اندروید ${needs} نیاز دارد. این گوشی روی ${stays} می‌ماند، آخرین نسخه برای اندروید ${here}.`,
  /** تنظیمات > به‌روزرسانی‌ها: the manual check that reads GitHub's tags and digests, not the signed update information. */
  unsigned: {
    title: 'بررسی به‌روزرسانی به روشی دیگر',
    subtitle: 'فقط وقتی بررسی معمول ناموفق بود از این استفاده کنید. دانلودر ادریس اول می‌پرسد.',
    dialogTitle: 'بررسی بدون امضا؟',
    dialogBody:
      "دانلودر ادریس معمولاً فقط انتشارهایی را عرضه می‌کند که اطلاعات به‌روزرسانی‌شان امضا شده است. این بررسی به‌جای آن فهرست انتشار GitHub را می‌خواند. دانلودر ادریس و اندروید هنوز پیش از نصب بررسی می‌کنند فایل از ماست و تازه‌تر است. خودش نصب نمی‌شود و چیزی که پیدا کند به یاد نمی‌ماند.",
    confirm: 'بررسی GitHub',
    cancel: 'لغو',
  },
  available: (version: string) => `دانلودر ادریس ${version} موجود است`,
  managedBy: (by: 'fdroid' | 'obtainium' | 'play' | 'accrescent' | 'store') =>
    by === 'accrescent'
      ? 'به‌روزرسانی‌ها از Accrescent می‌آید.'
      : by === 'store'
        ? 'به‌روزرسانی‌ها از فروشگاه برنامه‌ای می‌آید که دانلودر ادریس را از آن نصب کردید.'
        : `به‌روزرسانی‌ها از ${by === 'fdroid' ? 'F-Droid' : by === 'obtainium' ? 'Obtainium' : 'Google Play'}.`,
  updatesRow: { title: 'به‌روزرسانی‌ها', autoCheck: 'بررسی خودکار', autoCheckHint: 'روزی یک بار، دانلودر ادریس آخرین نسخه را از GitHub می‌پرسد.' },
  modes: [
    { value: 'ask', title: 'به من بگو', description: 'وقتی نسخهٔ تازه‌ای آمد اعلان بگیرید.' },
    { value: 'download', title: 'دانلود روی Wi-Fi، بعد بپرس', description: 'فایل روی Wi-Fi دانلود می‌شود. شما انتخاب می‌کنید کی نصب شود.' },
    { value: 'auto', title: 'نصب خودکار', description: 'روی Wi-Fi دانلود می‌کند، بعد وقتی چیزی در حال انتقال نیست نصب می‌کند.' },
  ],
  card: {
    title: (version: string) => `دانلودر ادریس ${version}`,
    whatsNew: "چه چیز تازه‌ای است",
    noNotes: 'یادداشت انتشار نیست.',
    download: 'دانلود',
    downloadSize: (size: string) => `دانلود · ${size}`,
    unsigned: "بدون امضای به‌روزرسانی پیدا شد. دانلودر ادریس هنوز پیش از نصب فایل را بررسی می‌کند و شما نصب را تأیید می‌کنید.",
    later: 'بعداً',
    openNetwork: 'بازکردن تنظیمات شبکه',
    skip: 'ردکردن این نسخه',
    checkAgain: 'بررسی دوباره',
    stillNewest: 'این هنوز تازه‌ترین نسخه است.',
    checkAgainFailed: "بررسی ممکن نشد. بعداً دوباره تلاش کنید.",
    install: 'نصب',
    retry: 'تلاش دوباره',
    allowInstalls: 'اجازهٔ نصب‌ها',
    downloading: 'در حال دانلود',
    waitingForWifi: 'در انتظار Wi-Fi',
    /** A tapped دانلود while Wi-Fi only is on and the phone is روی دادهٔ موبایل. */
    waitingForWifiRule: 'در انتظار Wi-Fi. «فقط Wi-Fi» در تنظیمات ← شبکه روشن است.',
    installing: 'در حال نصب',
    confirm: 'روی صفحه‌ای که اندروید نشان می‌دهد تأیید کنید.',
    ready: (version: string) => `دانلودر ادریس ${version} آماده است`,
  },
  /** Two-sentence status lines on the card; they name the setting and the way out, so they run past the notice length. */
  blockedBy: {
    wifi: '«فقط Wi-Fi» روشن است، پس این منتظر Wi-Fi می‌ماند. به Wi-Fi وصل شوید یا آن را در تنظیمات ← شبکه تغییر دهید.',
    vpn: '«فقط VPN» روشن است، پس این منتظر VPN می‌ماند. VPN خود را روشن کنید یا آن را در تنظیمات ← شبکه تغییر دهید.',
  },
  /** Why a file failed its checks, one short line under the notice. The keys are the engine's reason strings. */
  refusals: {
    'missing file': 'دانلود آسیب دیده بود.',
    'size mismatch': 'دانلود آسیب دیده بود.',
    'sha256 mismatch': 'دانلود آسیب دیده بود.',
    'unreadable package': 'دانلود آسیب دیده بود.',
    'installed app unreadable': "دانلودر ادریس نتوانست برنامهٔ نصب‌شده را بخواند.",
    'installed signer unreadable': "دانلودر ادریس نتوانست برنامهٔ نصب‌شده را بخواند.",
    'not a release copy': "این نسخهٔ دانلودر ادریس نمی‌تواند خودش را به‌روز کند. انتشار را از GitHub نصب کنید.",
    'wrong package': "به‌روزرسانی دانلودر ادریس نیست.",
    'different signer': "توسط دانلودر ادریس امضا نشده بود.",
    'signer unreadable': "توسط دانلودر ادریس امضا نشده بود.",
    "versionCode not the manifest's": "با انتشار اعلام‌شده همخوان نیست.",
    "versionCode not the tag's": "با انتشار اعلام‌شده همخوان نیست.",
    pulled: 'این انتشار پس گرفته شد.',
    'not newer': "از این نسخه تازه‌تر نیست.",
    'needs a newer Android': 'به نسخهٔ تازه‌تری از اندروید نیاز دارد.',
    "no code for this phone's ABI": "برای این گوشی ساخته نشده است.",
    'too large': "بیش از حد بزرگ است.",
    'unexpected address': 'از نشانی غیرمنتظره‌ای آمد.',
  } as Record<string, string>,
  notices: {
    invalid: "این به‌روزرسانی از بررسی‌های دانلودر ادریس نگذشت، پس نصب نشد.",
    needsPermission: 'برای نصب به‌روزرسانی‌ها، به دانلودر ادریس اجازهٔ نصب برنامه بدهید.',
    restartWarning: 'دانلودر ادریس برای تمام‌کردن دوباره راه می‌افتد. دانلودها از جایی که مانده بودند ادامه می‌دهند.',
    downloadFailed: "به‌روزرسانی دانلود نشد. دوباره تلاش کنید.",
    blocked: "در حال حاضر دانلود ممکن نیست. اتصال خود را بررسی و دوباره تلاش کنید.",
    storageFull: "برای به‌روزرسانی فضای کافی نیست.",
    installFailed: "اندروید به‌روزرسانی را نصب نکرد. دوباره تلاش کنید.",
    cantInstallHere: "این به‌روزرسانی روی این گوشی نصب نمی‌شود.",
    notOffered: 'این به‌روزرسانی دیگر عرضه نمی‌شود. در حال بررسی دوباره.',
    androidBlocked: 'اندروید به‌روزرسانی را مسدود کرد. برای تلاش دوباره بزنید.',
    checkFirst: "به‌روزرسانی دوباره بررسی نشد. بعداً دوباره تلاش کنید.",
    checkFirstAt: (time: string) => `به‌روزرسانی دوباره بررسی نشد. پس از ${time} دوباره تلاش کنید.`,
    /** The install never reported back, so the file is still here and نصب tries again. */
    installDidntFinish: "نصب تمام نشد. برای تلاش دوباره روی نصب بزنید.",
  },
  hints: {
    firstUpdate: 'اندروید می‌خواهد نخستین به‌روزرسانی را تأیید کنید. پس از آن، به‌روزرسانی‌ها می‌توانند خودشان نصب شوند.',
  },
  /** A copy signed with another key than the releases: Android refuses every update over it. */
  foreign: {
    body: "این نسخهٔ دانلودر ادریس را شخص دیگری ساخته است، پس نمی‌تواند خودش را به‌روز کند. نسخهٔ GitHub را یک بار نصب کنید تا از آن پس به‌روزرسانی‌ها کار کنند.",
    button: 'بازکردن GitHub',
    devBuild: "این نسخهٔ اشکال‌زدایی است، پس خودش را به‌روز نمی‌کند.",
  },
  report: {
    title: 'گزارش اشکال',
    subtitle: 'GitHub را باز می‌کند',
  },
} as const;
// endregion updates

// region self-updating lists
export const listsCopy = {
  autoUpdate: 'به‌روزرسانی خودکار فهرست‌ها',
  checkNow: 'بررسی فوری',
  checking: 'در حال بررسی',
  adList: {
    title: 'فهرست‌های پالایش',
    updated: (when: string) => `به‌روزرسانی‌شده ${when}`,
  },
  sources: {
    title: 'منابع جستجو و ردیاب‌ها',
    updated: (when: string) => `به‌روزرسانی‌شده ${when}`,
    /** After a check that found the list current or applied a new one. */
    checked: (when: string) => `بررسی‌شده ${when}`,
    builtIn: 'توکار',
  },
  /** Short results shown in the row value. */
  values: {
    upToDate: 'به‌روز',
    updated: 'به‌روزرسانی شد',
    updatedSources: (n: number | string) => `به‌روزرسانی شد. ${toName(n)} منبع تغییر کرد`,
    failed: "بررسی ممکن نشد. دوباره تلاش کنید.",
  },
  /** Sentences shown under a row. */
  hints: {
    autoUpdateSubtitle: 'فهرست‌های پالایش، منابع جستجو و ردیاب‌ها، روزی یک بار.',
    rejected: "فهرست از بررسی‌های دانلودر ادریس نگذشت، پس استفاده نشد.",
    blocked: 'تنظیمات شبکهٔ شما در حال حاضر این دانلود را مسدود می‌کند.',
  },
  providers: {
    turnedOff: 'توسط دانلودر ادریس خاموش شد',
    turnedOffWithNote: (note: string) => `توسط دانلودر ادریس خاموش شد. ${note}`,
  },
  browser: {
    upToDate: 'فهرست مسدودسازی از قبل به‌روز است.',
  },
} as const;
// endregion self-updating lists

// region مرورگر find and text size
export const findCopy = {
  menuRow: 'یافتن در صفحه',
  placeholder: 'یافتن در صفحه',
  noMatches: 'همخوانی نیست',
  count: (n: number | string, total: number | string) => `${toName(n)}/${toName(total)}`,
  matchLabel: (n: number | string, total: number | string) => `همخوان ${toName(n)} از ${toName(total)}`,
  previous: 'همخوان قبلی',
  next: 'همخوان بعدی',
  close: 'بستن جستجو',
} as const;

export const textSizeCopy = {
  menuRow: 'اندازهٔ متن',
  title: 'اندازهٔ متن',
  settingsLabel: 'اندازهٔ متن',
  value: (percent: number | string) => `${toName(percent)}٪`,
  smaller: 'متن کوچک‌تر',
  larger: 'متن بزرگ‌تر',
  reset: 'بازنشانی',
} as const;
// endregion مرورگر find and text size

// region long names: a transfer's whole name on its detail screen and above the selection bar
export const longNameCopy = {
  more: 'نمایش بیشتر',
  less: 'نمایش کمتر',
} as const;
// endregion long names

// region star prompt
export const starCopy = {
  title: 'از دانلودر ادریس لذت می‌برید؟',
  body: 'ستاره در GitHub کمک می‌کند دیگران پیدایش کنند.',
  star: 'ستاره در GitHub',
  notNow: 'الآن نه',
  never: "دوباره نپرس",
} as const;
// endregion star prompt

// region subtitle settings. Strings اشتراکی with the sheet live in utils/subtitles/copy.ts.
export const subtitleSettingsCopy = {
  languages: {
    title: 'زبان‌ها',
    caption: 'دانلودر ادریس اول زبان اول فهرست را می‌جوید، بعد بعدی را. برای پیروی از گوشی‌تان خالی بگذارید.',
    yours: 'زبان‌های شما',
    all: 'همهٔ زبان‌ها',
    search: 'جستجوی زبان‌ها',
    followsPhone: 'تا وقتی زبانی انتخاب کنید از گوشی‌تان پیروی می‌کند.',
    noMatch: (query: string) => `زبانی همخوان نیست با "${query}".`,
    moveUp: (name: string) => `بالابردن ${name}`,
    moveDown: (name: string) => `پایین‌بردن ${name}`,
    remove: (name: string) => `حذف ${name}`,
  },
  hearing: {
    title: 'کم‌شنوا',
    caption: 'زیرنویس‌هایی که صداها را هم توصیف می‌کنند. «نمایش هر دو» آن‌ها را کنار بقیه فهرست می‌کند.',
  },
  sources: {
    title: 'منابع زیرنویس',
    pageTitle: 'منابع زیرنویس',
    caption: 'دانلودر ادریس وقتی روی «یافتن زیرنویس» بزنید از منابعی که روشن کرده‌اید می‌پرسد.',
    empty: 'هنوز منبعی نیست',
    emptyBody: 'منابع با به‌روزرسانی برنامه و فهرست می‌رسند.',
    on: (n: number) => `روشن · ${toName(n)}`,
    off: 'خاموش',
    nothingOn: 'چیزی روشن نیست. منبعی را در پایین روشن کنید.',
    footer: "دانلودر ادریس هیچ زیرنویسی میزبانی نمی‌کند. منابع وب‌سایت‌های شخص ثالث‌اند.",
    listLine: (when: string) => `فهرست منابع: ${when}`,
    toggle: (name: string) => `استفاده از ${name} برای زیرنویس`,
    matchesBy: 'زیرنویس پیدا می‌کند',
    spokenLanguages: 'زبان‌ها',
    website: 'وب‌سایت',
  },
  account: {
    title: 'حساب OpenSubtitles',
    subtitle: 'برای افزایش حد روزانه‌تان وارد شوید',
  },
  opensubtitles: {
    addTitle: 'افزودن OpenSubtitles',
    addSubtitle: 'به کلید API رایگان نیاز دارد',
    title: 'OpenSubtitles',
    pageTitle: 'OpenSubtitles',
    enableTitle: 'استفاده از OpenSubtitles',
    enableSubtitle: 'بر اساس اثر انگشت فایل و عنوان جستجو می‌کند',
    enableNeedKey: 'اول در پایین کلید API اضافه کنید',
    keySection: 'کلید API',
    keyHelp: 'در opensubtitles.com زیر API Consumers کلید رایگان بسازید. در حافظهٔ امن نگه داشته می‌شود.',
    testAndSave: 'آزمایش و ذخیرهٔ کلید',
    recheck: 'بررسی دوباره',
    removeKey: 'حذف کلید',
    testing: 'در حال آزمایش',
    accountSection: 'حساب',
    modeKeyOnly: 'فقط کلید · ۵/روز',
    modeAccount: 'حساب رایگان · ۲۰/روز',
    anonNote: 'بدون ورود، OpenSubtitles هر ۲۴ ساعت برای هر IP ‏۵ دانلود اجازه می‌دهد.',
    passwordNote: 'یک بار با توکن ۲۴ ساعته عوض می‌شود. گذرواژه‌تان هرگز ذخیره نمی‌شود.',
    signIn: 'ورود',
    signingIn: 'در حال ورود',
    signOut: 'خروج',
    quotaSection: "سهمیهٔ امروز",
    useForAutoTitle: 'استفاده برای زیرنویس خودکار',
    useForAutoSubtitle: 'همخوان‌های دقیق را تا حد روزانه‌تان دانلود می‌کند.',
    privacyCaption:
      'جستجو نام فایل‌ها و اثر انگشت ۶۴ کیلوبایتی ویدیوهای تمام‌شده را به OpenSubtitles می‌فرستد. نام‌های تایپ‌شده هرگز اثر انگشت نمی‌فرستند.',
    banners: {
      rejectedTitle: "OpenSubtitles این کلید را نپذیرفت",
      rejectedBody: 'دوباره بچسبانید یا در opensubtitles.com کلید مصرف‌کنندهٔ تازه بسازید.',
      badCredentialsTitle: "ورود ممکن نشد",
      badCredentialsBody: 'نام کاربری و گذرواژهٔ OpenSubtitles را بررسی و دوباره تلاش کنید.',
      exhaustedTitle: "دانلودهای امروز OpenSubtitles را استفاده کرده‌اید",
      exhaustedBody: (time: string) => `بیشتر در ${time}. جستجو بدون دانلود هنوز کار می‌کند.`,
      offlineTitle: "به OpenSubtitles نمی‌شد رسید",
      offlineBody: 'اتصال خود را بررسی کنید، بعد دوباره آزمایش کنید.',
      tokenExpiredTitle: 'ورود OpenSubtitles منقضی شد',
      tokenExpiredBody: 'برای استفاده از ۲۰ دانلود روزانه‌تان دوباره وارد شوید.',
      saveFailedTitle: "کلید روی این گوشی ذخیره نشد",
      saveFailedBody: 'تلاش دوباره.',
    },
    sheet: {
      rejectedTitle: "OpenSubtitles این کلید را نپذیرفت",
      quotaUsedUp: (time: string) => `دانلودهای امروز OpenSubtitles را استفاده کرده‌اید. بیشتر در ${time}.`,
      openSettings: 'بازکردن تنظیمات',
      quotaLeft: (remaining: number, limit: number) => `OpenSubtitles · ${toName(remaining)} از ${toName(limit)} امروز مانده`,
    },
  },
} as const;
// endregion subtitle settings

// region new-feature highlight
export const highlightCopy = {
  notNow: 'الآن نه',
  allNotes: 'همهٔ یادداشت‌های انتشار',
  footer: 'می‌توانید این‌ها را در تنظیمات ← به‌روزرسانی‌ها خاموش کنید',
  settingTitle: 'نمایش ویژگی‌های تازه پس از به‌روزرسانی',
  settingSubtitle: 'کارت کوتاهی پس از به‌روزرسانی، وقتی ویژگی برجسته‌ای دارد.',
} as const;
// endregion new-feature highlight

// region network advanced
/** app/settings/network.tsx, app/settings/network-advanced.tsx, components/settings/NetworkRestartBanner.tsx, utils/networkStatus.ts */
export const networkAdvancedCopy = {
  rowTitle: 'پیشرفته',
  rowSubtitle: 'درگاه، رمزگذاری، یافتن همتا، پروکسی و فهرست مسدودسازی.',
  pageTitle: 'شبکهٔ پیشرفته',
  restartTitle: 'برای اعمال این تغییرها دانلودکننده را دوباره راه بیندازید',
  restartAction: 'راه‌اندازی دوباره',
  restarting: 'در حال راه‌اندازی دوباره…',
  restarted: 'دانلودکننده دوباره راه افتاد.',
  restartFailed: "دانلودکننده دوباره راه نیفتاد. دوباره تلاش کنید.",
  noFile: 'فایلی انتخاب نشده است',
  unreadable: "فهرست مسدودسازی خوانده نشد",
  rules: (count: number) => (count === 1 ? '۱ قاعده' : `${toName(count)} قاعده`),
  // Peer connection encryption. Each choice says what it costs; the note is true for all three.
  encryptionTitle: 'رمزگذاری اتصال‌های همتا',
  encryptionPrefer: 'وقتی ممکن است',
  encryptionPreferDetail: "وقتی طرف دیگر بتواند رمزگذاری می‌کند تا ارائه‌دهنده‌تان ترافیک تورنت را به‌راحتی تشخیص ندهد. وقتی نتواند به اتصال عادی برمی‌گردد و آن‌ها قابل تشخیص‌اند.",
  encryptionRequire: 'همیشه',
  encryptionRequireDetail: "همتاهایی را که از رمزگذاری پشتیبانی نمی‌کنند رد می‌کند. تشخیص برای ارائه‌دهنده‌تان سخت‌تر است، اما برخی تورنت‌ها شاید همتایی پیدا نکنند. برای رسیدن به آن‌ها به «وقتی ممکن است» عوض کنید.",
  encryptionOff: 'خاموش',
  encryptionOffDetail: "هرگز رمزگذاری نمی‌کند. همتاهایی که بر آن پافشاری کنند وصل نمی‌شوند.",
  encryptionCaption: 'تشخیص ترافیک تورنت را برای ارائه‌دهنده‌تان سخت‌تر می‌کند.',
  encryptionNote: "رمزگذاری آنچه دانلود می‌کنید یا نشانی‌تان را از همتاهای دیگر پنهان نمی‌کند. برای آن از VPN استفاده کنید.",
} as const;
// endregion network advanced

// region boost
/** components/settings/BoostCard.tsx, components/transfers/BoostStrip.tsx, components/transfers/DownloadStats.tsx. The notification's words live in Kotlin. */
export const networkCopy = {
  boost: {
    header: 'حالت تقویت',
    title: 'حالت تقویت',
    subtitle: 'برای دانلود سریع‌تر از Wi-Fi و دادهٔ موبایل با هم استفاده کنید.',
    caption: 'بخش‌هایی از هر دانلود روی دادهٔ موبایل می‌آید. باتری بیشتری مصرف می‌کند و اگر حدی گذاشته باشید در حد شما، هنگام رومینگ و وقتی VPN روشن است متوقف می‌شود.',
    limitLabel: 'حد دادهٔ موبایل',
    noLimit: 'بدون حد',
    limitRange: 'بین ۵۰ مگابایت و ۱ ترابایت انتخاب کنید.',
    limitAmountLabel: 'مقدار حد دادهٔ موبایل',
    limitUnitLabel: (unit: string) => `واحد: ${unit}. برای تغییر بزنید.`,
    periodLabel: 'شمارش دادهٔ مصرفی',
    perDay: 'در روز',
    perMonth: 'در ماه',
    monthStartTitle: 'ماه شروع می‌شود در',
    monthStartSheetTitle: 'ماه شروع می‌شود در',
    monthStartSheetBody: 'روز ماهی را که بسته‌تان تمدید می‌شود وارد کنید، از ۱ تا ۳۱. روزی پس از پایان ماه کوتاه یعنی آخرین روز آن.',
    monthStartInvalid: 'عدد صحیحی از ۱ تا ۳۱ وارد کنید.',
    chargingTitle: 'فقط هنگام شارژ',
    chargingSubtitle: 'حالت تقویت وقتی گوشی در شارژ نیست متوقف می‌شود.',
    usedDay: 'مصرف امروز',
    usedMonth: 'مصرف این ماه',
    reset: 'بازنشانی شمارش',
    disabledVpnOnly: "حالت تقویت وقتی «فقط دانلود روی VPN» روشن است اجرا نمی‌شود.",
    disabledProxy: "حالت تقویت وقتی پروکسی تنظیم شده اجرا نمی‌شود.",
    disabledWifiOnly: "حالت تقویت وقتی «فقط Wi-Fi» روشن است اجرا نمی‌شود.",
    sheetTitle: 'روشن‌کردن حالت تقویت?',
    sheetBody: 'حالت تقویت هنگام اجرا از دادهٔ موبایل و باتری بیشتری استفاده می‌کند. اگر حدی گذاشته باشید در حد شما، هنگام رومینگ و وقتی VPN روشن است متوقف می‌شود.',
    sheetNote: 'برخی سایت‌ها فقط روی یک اتصال کار می‌کنند. آن‌ها روی Wi-Fi می‌مانند.',
    sheetConfirm: 'روشن‌کردن',
    sheetCancel: 'لغو',
    stripOn: 'حالت تقویت روشن است',
    stripStarting: 'حالت تقویت در حال شروع است',
    stripWaiting: 'در انتظار دادهٔ موبایل',
    stripUnavailable: "دادهٔ موبایل در دسترس نیست",
    stripUnavailableLine: 'برای حالت تقویت دادهٔ موبایل را روشن کنید.',
    stripPaused: 'حالت تقویت متوقف است',
    stripLimitDay: (size: string) => `سهم امروزتان (${size}) را استفاده کرده‌اید. Wi-Fi ادامه می‌دهد.`,
    stripLimitMonth: (size: string) => `سهم این ماهتان (${size}) را استفاده کرده‌اید. Wi-Fi ادامه می‌دهد.`,
    stripVpn: 'حالت تقویت وقتی VPN روشن است خاموش است',
    stripVpnLine: 'VPN شما نشانی‌تان را پنهان نگه می‌دارد.',
    stripRoaming: 'حالت تقویت هنگام رومینگ خاموش است',
    stripHot: 'گوشی‌تان گرم است. حالت تقویت وقتی خنک شود برمی‌گردد.',
    stripBatterySaver: 'صرفه‌جویی باتری روشن است.',
    stripCharging: 'حالت تقویت فقط هنگام شارژ اجرا می‌شود.',
    stripDataSaver: 'حالت تقویت خاموش است',
    stripDataSaverLine: 'صرفه‌جویی داده برای دانلودر ادریس روشن است.',
    stop: 'توقف',
    changeLimit: 'تغییر محدودیت',
    openSettings: 'بازکردن تنظیمات',
    onMobileData: 'روی دادهٔ موبایل',
    connectionsOnMobile: (n: number) => `${toName(n)} روی دادهٔ موبایل`,
    oneConnection: 'این سایت روی یک اتصال کار می‌کند، پس روی Wi-Fi می‌ماند.',
  },
} as const;
// endregion boost

/** The مرورگر's ⋮ page menu: icon-row labels and the تنظیمات سایت row. */
export const pageMenuCopy = {
  back: 'برگشت',
  forward: 'جلو',
  reload: 'بازبارگذاری',
  stop: 'توقف',
  bookmark: 'نشانک',
  share: 'اشتراک‌گذاری',
  desktopSite: 'سایت دسکتاپ',
  siteSettings: 'تنظیمات سایت',
  browserSettings: 'تنظیمات مرورگر',
  closeBrowser: 'بستن مرورگر',
  adsBlocked: 'مسدودسازی روشن',
  adsAllowed: 'مسدودسازی خاموش',
  /** "بازبارگذاری بدون مسدودسازی": this visit only. */
  reloadWithout: 'بازبارگذاری بدون مسدودسازی',
  reloadWithoutLine: 'برای وقتی این صفحه خراب به نظر می‌رسد.',
  reloadWith: 'بازبارگذاری با مسدودسازی',
  reloadWithLine: 'مسدودسازی برای این بازدید خاموش است.',
  /** The note at the bottom of an exempt page. */
  visitOff: 'مسدودسازی برای این بازدید خاموش است',
  visitOn: 'دوباره روشنش کنید',
  popupsSummary: (mode: 'بپرس' | 'اجازه بده' | 'مسدود کن') => `پنجره‌های بازشو: ${mode}`,
  blockedHere: (n: number | string) => `${toName(n)} مورد اینجا مسدود شد`,
} as const;

/** The تنظیمات سایت sheet: opens from the ⋮ menu and from the padlock in the address bar. */
export const siteSheetCopy = {
  title: 'تنظیمات سایت',
  secure: 'اتصال امن',
  notSecure: 'امن نیست',
  adsSection: 'تبلیغات و ردیاب‌ها',
  adsToggle: 'مسدودسازی در این سایت',
  adsOff: 'خاموش. تبلیغات و ردیاب‌ها اینجا بارگذاری می‌شوند.',
  popupsSection: 'پنجره‌های بازشو و تغییرمسیرها',
  blockedOnPage: (n: number | string) => `${toName(n)} مورد در این صفحه مسدود شد`,
  ask: 'بپرس',
  allow: 'اجازه',
  block: 'مسدود کردن',
    askHint: 'برای کیفیت ویدیو «هر بار بپرس» را انتخاب کردید. برای دانلود بدون این کارت، در تنظیمات › سایت‌های ویدیویی کیفیتی انتخاب کنید.',
  allowHint: 'پنجره‌های بازشوی این سایت در زبانهٔ تازه باز می‌شوند.',
  blockHint: 'پنجره‌های بازشوی این سایت هرگز باز نمی‌شوند.',
  redirectToggle: 'مسدودکردن تغییرمسیرهای خودکار',
  redirectHint: 'جلوی این سایت را می‌گیرد که خودش شما را به سایت دیگری ببرد.',
  redirectBlocked: 'تغییرمسیر مسدود شد',
  redirectChoices: 'تغییرمسیرهای مسدودشده',
  redirectUnavailable: 'بازکردن دوباره در دسترس نیست',
  redirectFrom: (host: string) => `از ${host}`,
  redirectOpenOnce: 'بازکردن یک بار',
  redirectApp: 'برنامهٔ دیگر',
  clear: 'پاک‌کردن داده‌های این سایت',
  padlockLabel: 'تنظیمات سایت',
} as const;

/**
 * The مرورگر's blocked page: a filter list blocks the whole address (a scam site, a tracking redirect), or the first
 * filter engine never came. What was stopped, why in one plain sentence, and two ways out.
 */
export const blockedPageCopy = {
  siteTitle: 'دانلودر ادریس این سایت را متوقف کرد',
  linkTitle: 'دانلودر ادریس این لینک را متوقف کرد',
  /** Lists of trackers: the page is a tracking link on the way somewhere else. */
  trackerBody: (host: string, list: string) => `این لینک از ${host} می‌گذرد که در ${list} است، فهرست سایت‌هایی که شما را ردیابی می‌کنند.`,
  scamBody: (host: string, list: string) => `${host} در ${list} است، فهرست سایت‌های شناخته‌شده برای کلاهبرداری و بدافزار.`,
  adBody: (host: string, list: string) => `${host} در ${list} است، فهرست نشانی‌های تبلیغات و ردیاب.`,
  unknownBody: (host: string) => `${host} در یکی از فهرست‌های پالایش شماست.`,
  openOnce: "اگر می‌دانید امن است، می‌توانید این بار بازش کنید.",
  goBack: 'برگشت',
  openAnyway: 'به هر حال باز کن',
  couldntStartTitle: "مسدودسازی شروع نشد",
  couldntStartBody: "دانلودر ادریس نتوانست مسدودسازی تبلیغات را آماده کند، پس این صفحه را بدون آن باز نکرد.",
  tryAgain: 'تلاش دوباره',
} as const;

/** Detail screens: when a download was added and when it finished. Unknown times hide their row. */
export const timeRowsCopy = {
  started: 'شروع‌شده',
  finished: 'تمام‌شده',
} as const;

/** جستجو: the حجم سفارشی sheet under the size slider. */
export const customSizeCopy = {
  button: 'حجم سفارشی',
  title: 'حجم سفارشی',
  subtitle: 'فایل‌های با حجم نامشخص همیشه نشان داده می‌شوند.',
  smallest: 'کوچک‌ترین',
  largest: 'بزرگ‌ترین',
  noMinimum: 'بدون کمینه',
  noMaximum: 'بدون بیشینه',
  clearSmallest: 'پاک‌کردن کوچک‌ترین',
  clearLargest: 'پاک‌کردن بزرگ‌ترین',
  smallestUnit: 'کوچک‌ترین واحد',
  largestUnit: 'بزرگ‌ترین واحد',
  apply: 'اعمال',
  cancel: 'لغو',
  removeChip: 'حذف فیلتر حجم',
  errors: {
    bad: 'عددی وارد کنید، مثل ۱٫۵',
    over: "این بیش از ۱۰۲۴ ترابایت است",
    zero: 'بزرگ‌ترین باید بیش از ۰ باشد',
    order: 'کوچک‌ترین باید کمتر از بزرگ‌ترین باشد',
  },
} as const;

/** Playlists: the انتخاب ویدیوها screen, its result list and the lines on دانلودها. */
export const PLAYLIST_COPY = {
  title: 'انتخاب ویدیوها',
  reading: 'در حال خواندن فهرست پخش…',
  readFailedTitle: "این فهرست پخش خوانده نشد",
  tryAgain: 'تلاش دوباره',
  back: 'برگشت',
  picked: (n: number, total: number) => `${toName(n)} از ${toName(total)} انتخاب شده`,
  showingFirst: (shown: number, total: number) => `نمایش ${toName(shown)} مورد اول از ${toName(total)}`,
  selectAll: 'انتخاب همه',
  clear: 'پاک‌کردن',
  pickRange: 'انتخاب بازه',
  rangeTitle: 'انتخاب بازه',
  from: 'از',
  to: 'تا',
  pickThese: 'انتخاب این‌ها',
  rangeHelper: "به انتخاب‌های قبلی اضافه می‌شود.",
  rangeError: (total: number) => `از عددهای ۱ تا ${toName(total)} استفاده کنید، با «از» اول.`,
  loadMore: 'بارگذاری ۱۰۰ مورد دیگر',
  loadingMore: 'در حال بارگذاری…',
  qualityLabel: 'کیفیت برای همه',
  qualities: { best: 'بهترین', '720p': '720p', '480p': '480p', audio: 'فقط صدا' },
  unavailable: "دانلود نمی‌شود",
  pickAtLeastOne: 'دست‌کم یک ویدیو انتخاب کنید',
  download: (n: number) => `دانلود ${n} ${n === 1 ? 'ویدیو' : 'ویدیو'}`,
  /** One add takes this many videos (the engine keeps the same cap), so a long playlist goes in several adds. */
  addLimit: 500,
  /** Shown under the picks when more than `addLimit` are picked: the first ones go in, the rest wait for another add. */
  capNote: (limit: number, picked: number) =>
    `فقط ${toName(limit.toLocaleString('en-US'))} ویدیوی اول از ${toName(picked.toLocaleString('en-US'))} ویدیو هم‌زمان اضافه می‌شود. بقیه را بعداً دوباره انتخاب کنید.`,
  starting: 'در حال شروع…',
  startFailed: "فهرست شروع نشد. دوباره تلاش کنید.",
  /** A queue that is running: `at` is the video being added. */
  adding: (at: number, total: number) => `در حال افزودن ${toName(at)} از ${toName(total)}…`,
  stopAdding: 'توقف افزودن',
  stopping: 'در حال توقف…',
  resultsTitle: 'نتیجه‌ها',
  done: 'تمام',
  gone: "این فهرست دیگر اینجا نیست.",
  results: {
    added: 'اضافه شد',
    duplicate: 'از قبل در دانلودر ادریس است',
    timeout: 'بیش از حد طول کشید',
    no_space: 'اضافه نشد: حافظه پر است',
    stopped: 'اضافه نشد: شما متوقف کردید',
    /** An entry that never ran because the list stopped itself. The queue card's line is `signInCopy.queueListStoppedLine`. */
    listStopped: 'فهرست متوقف شد',
    waiting: 'در انتظار',
    reading: 'در حال خواندن…',
    adding: 'در حال افزودن…',
  },
  /** The line on دانلودها and the top of the result list once a queue has ended. */
  summary: {
    done: (added: number, total: number, notAdded: number) =>
      notAdded > 0
        ? `${toName(added)} از ${toName(total)} اضافه شد. ${notAdded} مورد دانلود نشد.`
        : `${toName(added)} از ${toName(total)} اضافه شد.`,
    full: (added: number, total: number) => `حافظه پر است. ${toName(added)} از ${toName(total)} اضافه شد.`,
    stopped: (added: number, total: number) => `متوقف شد. ${toName(added)} از ${toName(total)} اضافه شد.`,
  },
  showDetails: 'نمایش جزئیات',
  dismiss: 'ردکردن',
  openJob: 'باز کردن',
  jobWaiting: 'در انتظار شروع…',
  jobReading: 'در حال خواندن ویدیو…',
  jobAdding: 'در حال افزودن به دانلودر ادریس',
  jobFailedTitle: "ویدیو اضافه نشد",
  /** On a job's banner while it waits, reads or adds: stops it. */
  cancelJob: 'لغو',
} as const;

// region sign-in
/**
 * Sign-in for video sites: every word a screen shows حدود it. Built from codes only (never an engine message or a
 * code string); the card's and the notifications' copy is `share/QuickShareText.kt`, mirrored in
 * `quickShareCopy.video.errorTitles`. `{site}` in the spec is the `site` argument, `{n}` a count.
 */
export const signInCopy = {
  needsTitle: 'این ویدیو به حساب شما نیاز دارد',
  needsTitleShort: 'به حساب شما نیاز دارد',
  needsBody: (site: string) => `${site} این ویدیو را فقط به واردشده‌ها نشان می‌دهد.`,
  signInTo: (site: string) => `ورود به ${site}`,
  signInToCaption: "مرورگر دانلودر ادریس را باز می‌کند. وقتی تمام شد به اینجا برگردید.",
  tryWithAccount: 'تلاش دوباره با حساب من',
  signedInTo: (site: string) => `وارد ${site} شده‌اید`,
  anotherAccount: 'ورود با حساب دیگر',
  otherWays: 'استفاده از فایل کوکی‌ها',
  otherWaysCaption: "برای سایت‌هایی که اینجا وارد نمی‌شوند",
  askNextTime: (site: string) => `دفعهٔ بعد حسابتان در ${site} خودکار استفاده شود؟`,
  yes: 'بله',
  no: 'نه',
  ytRisk: 'استفاده از حسابتان برای دانلودهای زیاد می‌تواند آن را توسط YouTube محدود یا مسدود کند.',
  optionsRow: 'حساب شما',
  optionsDontUse: "استفاده نکن",
  optionsUse: 'استفاده از حساب من',
  checkingAgain: 'در حال بررسی دوبارهٔ ویدیو…',
  tabBar: 'وارد شدید؟ برگشت به ویدیو',
  tabNotPrivate: "این زبانه خصوصی نیست، پس وارد می‌مانید. زبانه‌های خصوصی‌تان خصوصی می‌مانند.",
  privateSignInTitle: 'مرور خصوصی روشن است',
  privateSignInBody: 'روی این گوشی، ورود فقط تا وقتی از مرورگر بیرون بروید می‌ماند.',
  openSettings: 'بازکردن تنظیمات',
  close: 'بستن',
  tryAgain: 'تلاش دوباره',
  openCookiesFile: 'بازکردن فایل کوکی‌ها',
  queueUseAccount: (n: number) => `استفاده از حساب من برای این ${toName(n)} ویدیو`,
  queueNextTime: (site: string) => `دفعهٔ بعد در ${site} هم استفاده شود`,
  queueTryWithAccount: 'امتحان این‌ها با حساب من',
  queueListStopped: 'فهرست متوقف شد',
  queueListStoppedLine: (reason: string) => `فهرست متوقف شد. ${reason}`,
  queueNeedAccount: (n: number) => `${toName(n)} مورد به حساب شما نیاز دارد`,
  queueRetryFailed: "این‌ها دوباره اجرا نشدند.",
  queueStopAccount: 'توقف استفاده از حساب من',
  /** Why a queue stopped itself, by the code that stopped it (`VideoQueue.listStoppedBy`). */
  listStoppedReasons: {
    SITE_RATE_LIMITED: 'YouTube حساب شما را تا یک ساعت محدود می‌کند.',
    SIGN_IN_PRIVATE: 'مرور خصوصی روشن است.',
    SIGN_IN_FILE_UNREADABLE: 'فایل کوکی‌هایتان را دوباره وارد کنید.',
    SIGN_IN_BROWSER_UNSUPPORTED: "مرورگر دانلودر ادریس نمی‌تواند ورودش را روی این گوشی به اشتراک بگذارد.",
  },
  listStoppedNotSignedIn: (site: string) => `دانلودر ادریس وارد ${site} نشده است.`,
  settingsRow: 'سایت‌هایی که از حسابتان استفاده می‌کنند',
  settingsRowNone: 'هنوز هیچ‌کدام',
  settingsRowMore: (site: string, n: number) => `${site} و ${toName(n)} مورد دیگر`,
  pageIntro:
    "وقتی ویدیویی به آن نیاز داشته باشد، دانلودر ادریس از حسابتان فقط برای همان سایت استفاده می‌کند. نسخه‌ای از ورود آن سایت را برای یک دانلود به دانلودکننده می‌دهد، بعد نسخه را پاک می‌کند.",
  /** The status word of a site's row (`SignInStatusWord`). */
  status: {
    signedIn: 'وارد شده',
    notSignedIn: 'وارد نشده',
    signedInHere: 'اینجا وارد شده',
    notSignedInYet: 'هنوز وارد نشده',
    file: 'از فایل کوکی‌های شما استفاده می‌کند',
    private: 'برای استفاده از آن مرور خصوصی را خاموش کنید',
  },
  addSite: 'افزودن سایت',
  siteField: 'سایت',
  add: 'افزودن',
  siteBad: "آن سایتی نیست که دانلودر ادریس بتواند حسابتان را در آن استفاده کند. چیزی مثل youtube.com امتحان کنید.",
  stopUsing: 'توقف استفاده از حساب من',
  removeTitle: (site: string) => `استفاده از حسابتان در ${site} متوقف شود؟`,
  removeKeep: 'توقف، وارد بمان',
  removeSignOut: 'توقف و خروج',
  cancel: 'لغو',
  removeSignOutCaption: (site: string) => `شما را از ${site} در مرورگر دانلودر ادریس هم خارج می‌کند.`,
  removeSignOutCaptionGoogle: "شما را از YouTube و Google (Gmail هم) در مرورگر دانلودر ادریس هم خارج می‌کند.",
  otherIntro:
    "اگر سایتی نگذارد در مرورگر دانلودر ادریس وارد شوید، می‌توانید ورودتان را از رایانه به‌صورت فایل کوکی‌ها بیاورید.",
  otherStep1: 'روی رایانه، در Chrome یا Firefox وارد سایت شوید.',
  otherStep2: 'از افزونهٔ مرورگری استفاده کنید که فایل «cookies.txt» ذخیره می‌کند.',
  otherStep3: 'فایل را به گوشی‌تان بفرستید و اینجا روی واردکردن بزنید.',
  importRow: 'واردکردن فایل کوکی‌ها',
  importCaption: 'دانلودر ادریس آن را رمزگذاری‌شده روی این گوشی نگه می‌دارد و هرگز پشتیبان نمی‌گیرد.',
  fileRow: 'فایل کوکی‌ها',
  /** `list` is up to three sites joined with commas and "and", then "and {n} more"; `date` is the short date (2 Dec). */
  fileCovers: (list: string, date: string) => `پوشش می‌دهد: ${list}. واردشده در ${date}.`,
  fileUnreadable: 'فایل کوکی‌هایتان را دوباره وارد کنید',
  imported: (n: number) => `کوکی‌های ${toName(n)} سایت وارد شد.`,
  /** The inline line under Import, by the code Kotlin answered. */
  importErrors: {
    COOKIES_FILE_UNREADABLE: "دانلودر ادریس نتوانست آن فایل را باز کند.",
    COOKIES_FILE_TOO_BIG: 'آن فایل برای فایل کوکی‌ها بیش از حد بزرگ است.',
    COOKIES_FILE_JSON: 'این فایل کوکی‌های JSON است. به‌جای آن به‌صورت cookies.txt (قالب Netscape) برون‌بری کنید.',
    COOKIES_FILE_NOT_NETSCAPE: "این فایل cookies.txt نیست. آن را با قالب Netscape برون‌بری کنید.",
    COOKIES_FILE_EMPTY: 'آن فایل کوکی‌ای که دانلودر ادریس استفاده کند ندارد. شاید منقضی شده باشند.',
    /** The engine could not save a good file just now, or answered a code this screen doesn't know. */
    SAVE_FAILED: "دانلودر ادریس در حال حاضر نتوانست ذخیره‌اش کند. دوباره تلاش کنید.",
  },
  replace: 'جایگزینی',
  removeFile: 'حذف',
  ytRotation:
    'برای YouTube از پنجرهٔ خصوصی برون‌بری کنید: وارد شوید، در همان زبانه به youtube.com/robots.txt بروید، برون‌بری کنید، بعد پنجره را ببندید. وگرنه YouTube نسخه را خارج می‌کند.',
  privateOffTitle: 'مرور خصوصی خاموش شود؟',
  privateOffBody:
    "روی این گوشی، خاموش‌کردنش شما را از همهٔ سایت‌ها در مرورگر دانلودر ادریس خارج می‌کند. برای استفاده از حسابتان باید دوباره وارد شوید.",
  privateOffYes: 'خاموش‌کردن و خروج',
  privateOffNo: 'روشن نگه دار',
  /** A title by code, for the screens (the card's shorter ones are `quickShareCopy.video.errorTitles`). */
  titles: {
    SITE_NEEDS_LOGIN: 'این ویدیو به حساب شما نیاز دارد',
    SITE_SIGN_IN_REFUSED: "حساب شما نمی‌تواند این را تماشا کند",
    SITE_BLOCKED_WITH_SIGN_IN: 'YouTube آن را مسدود کرد',
    SITE_RATE_LIMITED: 'فعلاً ویدیوهای زیادی است',
    SIGN_IN_PRIVATE: 'مرور خصوصی روشن است',
    SIGN_IN_BROWSER_UNSUPPORTED: "از مرورگر دانلودر ادریس نمی‌توان استفاده کرد",
    SIGN_IN_MISSING: 'این ویدیو به حساب شما نیاز دارد',
    SIGN_IN_FILE_UNREADABLE: 'فایل کوکی‌هایتان را دوباره وارد کنید',
    SIGN_IN_UNAVAILABLE: "از حساب شما نمی‌شد استفاده کرد",
  },
  notInCookiesFile: 'در فایل کوکی‌های شما نیست',
} as const;
// endregion sign-in

/**
 * The title of the error card when reading a video's options fails, by what went wrong: a slow site is not an
 * unusable link, and a missing video is not an outdated reader. Other codes get the general title.
 */
export function videoReadErrorTitle(code: string | null | undefined, post = false): string {
  switch (code) {
    case 'READ_TIMEOUT':
      return 'سایت بیش از حد طول کشید';
    case 'SITE_UNAVAILABLE':
      return "این ویدیو در دسترس نیست";
    case 'SITE_NEEDS_LOGIN':
      return signInCopy.needsTitle;
    case 'SITE_SIGN_IN_REFUSED':
    case 'SITE_BLOCKED_WITH_SIGN_IN':
    case 'SITE_RATE_LIMITED':
    case 'SIGN_IN_PRIVATE':
    case 'SIGN_IN_BROWSER_UNSUPPORTED':
    case 'SIGN_IN_FILE_UNREADABLE':
    case 'SIGN_IN_UNAVAILABLE':
      return signInCopy.titles[code];
    case 'SIGN_IN_MISSING':
      return signInCopy.needsTitle;
    case 'SITE_PROTECTED':
      return "دانلودر ادریس نمی‌تواند این ویدیو را ذخیره کند";
    case 'SITE_UPCOMING':
    case 'STREAM_LIVE':
      return "این ویدیو هنوز آماده نیست";
    case 'SITE_NO_VIDEO':
      return 'اینجا ویدیویی نیست';
    case 'SITE_SNAPCHAT_DOWN':
      return snapchatCopy.downTitle;
    case 'SITE_SNAPCHAT_STORY':
      return snapchatCopy.storyTitle;
    case 'SITE_NO_FORMAT':
    case 'SITE_STREAM_ONLY':
    case 'SITE_NOT_SUPPORTED':
      return "دانلودر ادریس هنوز نمی‌تواند این را ذخیره کند";
    case 'VIDEO_SITES_OUTDATED':
    case 'OUTDATED':
      return 'پشتیبانی ویدیو به به‌روزرسانی نیاز دارد';
    case 'VIDEO_SITES_UNAVAILABLE':
      return "سایت‌های ویدیویی در دسترس نیستند";
    case 'LAN_ADDRESS':
      return empty.addDownload.badLink.title;
    default:
      // A photo post is not a video: the general title names the post instead.
      return post ? "این پست خوانده نشد" : "این ویدیو خوانده نشد";
  }
}

/** Giving a link download a new link: the row, the تغییر link sheet, the choice and the مرورگر's hand-off (`specs/link-downloads`). */
export const RELINK = {
  rowTitle: 'لینک',
  change: 'تغییر',
  copy: 'کپی',
  slowHint: 'کند است؟ لینک دیگری امتحان کنید.',
  sheetTitle: 'تغییر لینک',
  pausedWhile: 'هنگام تغییر لینک متوقف شده است',
  currentLink: 'لینک فعلی',
  copyLink: 'کپی لینک',
  newLink: 'لینک تازه',
  checking: 'در حال بررسی لینک…',
  use: 'استفاده از این لینک',
  openSettings: 'بازکردن تنظیمات',
  fromPage: 'پیداکردنش در صفحه',
  fieldLabel: 'لینک تازه‌ای به همان فایل بچسبانید',
  pasteLabel: 'چسباندن',
  notALink: "آن لینک نیست.",
  clipboardEmpty: 'حافظهٔ موقت شما خالی است.',
  waitingBanner: (name: string) => `روی فایلی که می‌خواهید بزنید. دانلودر ادریس لینکش را برای «${name}» استفاده می‌کند.`,
  useForThis: 'استفاده از این لینک برای این دانلود',
  heldWifi: 'منتظر می‌ماند تا «فقط Wi-Fi» دانلودها را اجازه دهد.',
  heldVpn: 'منتظر می‌ماند تا «فقط VPN» دانلودها را اجازه دهد.',
  updated: 'لینک به‌روز شد.',
  keepOld: 'نگه‌داشتن لینک قدیمی',
  startOver: 'شروع از نو با این لینک',
  choiceBody: 'لینک قدیمی را نگه دارید یا با این یکی از ۰ شروع کنید. شروع از نو آنچه این دانلود تا کنون دارد پاک می‌کند.',
  differentFile: 'آن لینک فایل دیگری است.',
  failed: "از آن لینک نمی‌شد استفاده کرد.",
  blocked: "دانلودر ادریس نمی‌تواند لینک را بررسی کند وقتی تنظیم «فقط Wi-Fi» یا «فقط VPN» دانلودها را مسدود می‌کند. روی Wi-Fi دوباره تلاش کنید یا آن را در تنظیمات تغییر دهید.",
} as const;

/** تنظیمات › سایت‌های ویدیویی: "وقتی لینکی به اشتراک می‌گذارید", the first card on the page. */
export const videoSitesCopy = {
  shareAction: {
    label: 'وقتی لینکی به اشتراک می‌گذارید',
    card: 'نمایش کارت',
    download: 'دانلود فوری',
    captionCard: 'کارت آنچه به اشتراک گذاشتید نشان می‌دهد. کیفیتی انتخاب کنید یا روی دانلود بزنید.',
    captionDownload: 'لینک‌های ویدیو با تنظیمات پایین شروع به دانلود می‌کنند. فهرست پخش هنوز کارت را باز می‌کند.',
    captionAsk: 'کیفیت ویدیو روی «هر بار بپرس» است، پس لینک‌های ویدیو هنوز کارت را باز می‌کنند. برای ردکردنش در پایین کیفیتی انتخاب کنید.',
    captionNoNotifications: "دانلودر ادریس به اعلان نیاز دارد تا وقتی دانلودی شروع نمی‌شود خبرتان کند، پس کارت هنوز باز می‌شود.",
    turnOnNotifications: 'روشن‌کردن اعلان‌ها',
  },
} as const;

/** Needs your choice when a bigger file with the same name is already in the تورنت's folder. Adding it there would cut that file short. */
export const longerFileCopy = {
  title: 'فایلی با همین نام از قبل اینجاست و از این بزرگ‌تر است.',
  body: "دانلودر ادریس آن را دست‌نخورده گذاشت تا چیزی از آن از دست نرود. پوشهٔ دیگری برای این دانلود انتخاب کنید.",
} as const;

/**
 * The sheets for files that are already in the folder: a تورنت's files from another app, files that were there and
 * don't match, files Maglev can't use, and the file-link and video versions. One idea per sheet: a short title, at most
 * one line, short buttons that say what happens, anything more behind جزئیات. نه "provider", "hash", "piece" or "SAF".
 */
export const existingFilesCopy = {
  // The card's lead for the first minute after files that were already there were counted.
  readyLead: (ready: number, toGo: number) => `${toName(ready)} آماده · ${toName(toGo)} مانده`,
  filesHere: {
    title: (n: number) => (n === 1 ? '۱ فایل از قبل اینجاست' : `${toName(n)} فایل از قبل اینجاست`),
    // Both sentences stay true whoever saved the files: nothing differing is ever changed without asking.
    detailsContinue: 'برنامهٔ دیگری آن‌ها را ذخیره کرده است. اندروید از شما می‌خواهد این پوشه را برای دانلودر ادریس باز کنید. فایل‌های متفاوت هرگز بدون پرسش تغییر نمی‌کنند.',
    detailsNoAccess: "برنامهٔ دیگری آن‌ها را ذخیره کرده است، پس دانلودر ادریس نمی‌تواند بازشان کند. پوشهٔ تازه آن‌ها را همان‌طور نگه می‌دارد.",
    // The picker gave a folder that doesn't hold the تورنت's folder: it opens again, and this says which to pick.
    pickFolder: (name: string) => `«${name}» را انتخاب کنید.`,
    // ادامه couldn't start the copy at all.
    failed: "بررسی این فایل‌ها شروع نشد. دوباره تلاش کنید.",
  },
  differ: {
    title: (n: number) => (n === 1 ? '۱ فایل متفاوت است' : `${toName(n)} فایل متفاوت است`),
    more: (n: number) => `و ${toName(n)} مورد دیگر`,
    // برنامهٔ دیگر made the file again while Maglev swapped its copy in, so Maglev's copy was saved under a new name.
    keptAside: (names: string) => `نسخهٔ دانلودر ادریس به‌نام ${names} ذخیره شده است`,
  },
  cantUse: {
    title: "از این فایل‌ها نمی‌توان استفاده کرد",
    space: (more: string) => `فضای کافی نیست · ${more} بیشتر`,
    access: 'دسترسی به این پوشه نیست',
    removed: 'حافظه برداشته شد',
  },
  buttons: {
    continue: 'ادامه',
    newFolder: 'پوشهٔ تازه',
    notNow: 'الآن نه',
    skip: 'ردکردن آن‌ها',
    replace: 'جایگزینی',
    keep: 'نگه‌داشتن فایل',
    again: 'دانلود دوباره',
    startOver: 'شروع از نو',
  },
  checking: {
    title: 'در حال بررسی فایل‌ها',
    bar: (done: string, total: string) => `${done} از ${total} بررسی شد`,
    notHere: (n: number) => (n === 1 ? '۱ فایل' : `${toName(n)} فایل`),
    ready: 'آماده',
    different: 'متفاوت',
    checking: 'در حال بررسی',
    waiting: 'در انتظار',
    toDownload: 'اینجا نیست',
    cancel: 'لغو',
  },
} as const;

/** صدا defaults (تنظیمات › سایت‌های ویدیویی) and the صدا section of دانلود options. Codec names stay; nothing else is jargon. */
export const audioCopy = {
  qualityLabel: 'کیفیت صدا',
  qualityCaption: 'دانلودر ادریس این نرخ بیت یا نزدیک‌ترین پایین‌تر از آن را می‌گیرد.',
  qualities: {
    best: 'بهترین',
    '160': 'تا ۱۶۰ کیلوبیت/ثانیه',
    '128': 'تا ۱۲۸ کیلوبیت/ثانیه',
    '96': 'تا ۹۶ کیلوبیت/ثانیه',
    '64': 'تا ۶۴ کیلوبیت/ثانیه',
    smallest: 'کوچک‌ترین',
  },
  formatLabel: 'قالب صدا',
  formatCaption: "بهترین کیفیت بهترین صدای سایت را می‌گیرد و همان‌طور ذخیره می‌کند. اصلی فایل سایت را نگه می‌دارد. Opus برای حجمش بهترین صداست. M4A و MP3 همه‌جا پخش می‌شوند.",
  formats: { best: 'بهترین کیفیت', original: 'اصلی', opus: 'Opus', m4a: 'M4A', mp3: 'MP3' },
  mp3Label: 'نرخ بیت MP3',
  mp3Caption: 'متغیر با صدا سازگار می‌شود. نرخ بیت ثابت بالاتر از منبع فایل بزرگ‌تری می‌سازد، نه بهتر.',
  mp3Rates: { variable: 'متغیر', '320': '۳۲۰ کیلوبیت/ثانیه', '256': '۲۵۶ کیلوبیت/ثانیه', '192': '۱۹۲ کیلوبیت/ثانیه', '128': '۱۲۸ کیلوبیت/ثانیه', '96': '۹۶ کیلوبیت/ثانیه' },
  /** دانلود options: the section titles above the ladder, the format chips and the MP3 chips. */
  soundQuality: 'کیفیت صدا',
  format: 'قالب',
  mp3Bitrate: 'نرخ بیت MP3',
  /** The lead of a دانلودها row while the sound is being converted. */
  makingMp3: 'در حال ساخت MP3…',
  makingOpus: 'در حال ساخت فایل Opus…',
  /** The MP3 is set above what the site's sound has, so it only gets bigger. */
  mp3Above: (kbps: number) => `بالاتر از منبع (${toName(kbps)} کیلوبیت/ثانیه): بزرگ‌تر، نه بهتر`,
} as const;

/** دانلود notifications: the menu row that gives one download its own notification, and توقف Maglev (the row in تنظیمات and in the دانلودها menu, and its confirmation). */
export const notificationsCopy = {
  downloadsTitle: 'دانلودها در اعلان‌ها',
  summaryTitle: 'یک خلاصه',
  summaryBody: 'یک اعلان آرام برای همه‌چیز.',
  eachTitle: 'یکی برای هر دانلود',
  eachBody: 'اعلانی برای هر دانلود، تا ۵ تا.',
  bigTitle: 'اعلان جدا برای دانلودهای بزرگ',
  bigBody: 'دانلودهای بالای ۱ گیگابایت اعلان جدا می‌گیرند.',
  followTitle: 'نمایش در اعلان‌ها',
  followBody: "تا وقتی تمام شود اعلان جدا می‌گیرد.",
  stopTitle: 'توقف دانلودر ادریس',
  stopBody: 'همهٔ دانلودها را متوقف و دانلودر ادریس را می‌بندد.',
  stopConfirmTitle: 'دانلودر ادریس متوقف شود؟',
  stopConfirmBody: 'دانلودها تا وقتی دانلودر ادریس را دوباره باز کنید متوقف می‌مانند.',
  stopConfirmAction: 'توقف',
  stopFailed: "دانلودر ادریس متوقف نشد. دوباره تلاش کنید.",
  stopRetry: 'تلاش دوباره',
} as const;

// ---------------------------------------------------------------------------------------------
// small touches (#531): refresh, copied, link recognised
// ---------------------------------------------------------------------------------------------
/** The still version of the refresh train: nothing moves, so one word says it is working. */
export const refreshCopy = {
  checking: 'در حال بررسی',
};

/** Said to screen readers when a copy button turns into a check (nothing is shown as a toast). */
export const copiedCopy = {
  link: 'لینک کپی شد',
  code: (word: string) => `«${word}» کپی شد`,
};

/** The line under the افزودن a link field: what Maglev recognised, before the person taps anything. */
export const recognisedCopy = {
  line: (what: string) => `شناخته شد: ${what}`,
  /** A video page: "YouTube video". Posts and songs are named by the site's own word. */
  video: (site: string) => `ویدیوی ${site}`,
  post: (site: string) => `پست ${site}`,
  song: (site: string) => `ترانهٔ ${site}`,
  /** Any other address. */
  other: (host: string) => `لینک به ${host}`,
};

/** A .torrent link tapped in the مرورگر opens افزودن تورنت; this is the way to still keep the file itself. */
export const torrentLinkCopy = {
  opening: 'در حال بازکردن تورنت…',
  saveFile: 'ذخیرهٔ فایل .torrent',
  saved: 'فایل .torrent در دانلودها ذخیره شد.',
  alreadySaved: 'آن فایل .torrent از قبل در دانلودها است.',
  saveFailed: "فایل .torrent ذخیره نشد.",
};

/**
 * A file already in the folder when a link or video is added (the sheet on the download's page). One idea per sheet:
 * a short title, one line, buttons that say what happens. نه file-system words.
 */
export const existingFile = {
  /** The card's status line, and its one button. */
  status: 'از قبل اینجاست · انتخاب کنید',
  choose: 'انتخاب',
  /** نگه‌داشتن فایل on a file Maglev can't open adds nothing to دانلودها; this says so. */
  keptNotice: 'فایل موجود نگه داشته شد.',
  failed: "انجام نشد. تلاش دوباره.",
  notNow: 'الآن نه',
  finished: {
    titleChecked: 'از قبل دانلود شده',
    titleUnchecked: 'نام یکسان از قبل اینجاست',
    keep: 'نگه‌داشتن فایل',
    again: 'دانلود دوباره',
    /** What the check found, in the closed جزئیات row. */
    detailsLink: 'هم‌اندازهٔ لینک است و نمونه‌هایش همخوان‌اند. دانلود دوباره نسخه‌ای با نام تازه ذخیره می‌کند.',
    detailsVideo: 'هم‌مدت و هم‌اندازهٔ تصویر این ویدیو است. دانلود دوباره نسخه‌ای با نام تازه ذخیره می‌کند.',
    detailsOther: "برنامهٔ دیگری آن را ذخیره کرده است، پس دانلودر ادریس نمی‌تواند بررسی‌اش کند. دانلود دوباره نسخه‌ای با نام تازه ذخیره می‌کند.",
    detailsOwn: "دانلودر ادریس نتوانست بررسی‌اش کند. دانلود دوباره نسخه‌ای با نام تازه ذخیره می‌کند.",
  },
  part: {
    title: 'بخشی از قبل اینجاست',
    continue: 'ادامه',
    startOver: 'شروع از نو',
    picture: 'تصویر',
    sound: 'صدا',
    whole: 'دانلودشده',
    details: 'دانلودر ادریس این بخش را پیش‌تر ذخیره کرده است. شروع از نو آن را پاک و دوباره دانلود می‌کند.',
    // Another downloader's shorter file of the same name: ادامه takes it over once the folder is allowed.
    detailsOther: 'برنامهٔ دیگری آن را ذخیره کرده است. اندروید از شما می‌خواهد این پوشه را برای دانلودر ادریس باز کنید. شروع از نو نسخه‌ای با نام تازه ذخیره می‌کند.',
  },
  details: 'جزئیات',
  percent: (n: number) => `${toName(n)}٪`,
  height: (h: number) => `${h}p`,
};
