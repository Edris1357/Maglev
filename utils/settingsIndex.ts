/**
 * Searchable index of the settings rows and controls on every page in app/settings.
 * Used by the search box on the Settings tab. Titles are the visible labels.
 */


export interface SettingEntry {
  id: string;
  /** Visible label of the row or control. */
  title: string;
  /** Route segment under app/settings, for example 'network' for app/settings/network.tsx. */
  page: string;
  /** Title of that page. */
  pageTitle: string;
  section?: string;
  /** Extra words people might type for this setting. */
  keywords: string[];
  /**
   * Whole queries (ignoring case, spaces and punctuation) for which this entry is the first result, when several
   * rows would otherwise tie, such as "folder" (Download folder, not Type folders).
   */
  lead?: string[];
  /** A screen outside app/settings that holds the row, for example '/stats'. Replaces the /settings/<page> route. */
  route?: string;
}

const e = (
  id: string,
  title: string,
  page: string,
  pageTitle: string,
  keywords: string[],
  section?: string,
  extra?: { lead?: string[]; route?: string },
): SettingEntry => ({
  id,
  title,
  page,
  pageTitle,
  section,
  keywords,
  ...extra,
});

const ALL_SETTINGS: SettingEntry[] = [
  // Debrid services
  e(
    "debrid-services",
    "سرویس‌های Debrid",
    "debrid",
    "سرویس‌های Debrid",
    ["debrid", "torbox", "alldebrid", "all debrid", "real-debrid", "realdebrid", "real debrid", "offcloud", "off cloud", "premium", "cloud", "cached", "cache", "debrid account", "experimental", "Debrid services", "سرویس‌های Debrid", "دبرید", "ابری", "تورنت ابری", "خاموش ابری", "ویژه", "کش‌شده", "کش", "آزمایشی"],
  ),
  e(
    "debrid-use",
    "استفاده از Debrid",
    "debrid",
    "سرویس‌های Debrid",
    ["use debrid", "debrid", "turn on", "turn off", "enable", "disable", "switch", "torbox", "alldebrid", "real-debrid", "offcloud", "cloud", "premium", "Use debrid", "Debrid services", "استفاده از Debrid", "سرویس‌های Debrid", "روشن", "خاموش", "روشن کردن", "خاموش کردن", "کلید", "ابری", "ویژه"],
  ),
  e(
    "debrid-torbox",
    "TorBox",
    "debrid",
    "سرویس‌های Debrid",
    ["torbox", "debrid", "connect", "sign in", "api key", "account", "disconnect", "code", "TorBox", "Debrid services", "Services", "سرویس‌های Debrid", "سرویس‌ها", "اتصال", "ورود", "API کلید", "حساب", "قطع اتصال", "کد"],
    "سرویس‌ها",
  ),
  e(
    "debrid-alldebrid",
    "AllDebrid",
    "debrid",
    "سرویس‌های Debrid",
    ["alldebrid", "all debrid", "debrid", "pin", "connect", "sign in", "api key", "account", "disconnect", "experimental", "AllDebrid", "Debrid services", "Services", "سرویس‌های Debrid", "سرویس‌ها", "اتصال", "ورود", "API کلید", "حساب", "قطع اتصال", "آزمایشی"],
    "سرویس‌ها",
  ),
  e(
    "debrid-realdebrid",
    "Real-Debrid",
    "debrid",
    "سرویس‌های Debrid",
    ["real-debrid", "realdebrid", "real debrid", "rd", "debrid", "code", "connect", "sign in", "api token", "api key", "account", "disconnect", "experimental", "Real-Debrid", "Debrid services", "Services", "سرویس‌های Debrid", "سرویس‌ها", "کد", "اتصال", "ورود", "API کلید", "حساب", "قطع اتصال", "آزمایشی"],
    "سرویس‌ها",
  ),
  e(
    "debrid-offcloud",
    "Offcloud",
    "debrid",
    "سرویس‌های Debrid",
    ["offcloud", "off cloud", "debrid", "connect", "api key", "account", "disconnect", "experimental", "Offcloud", "Debrid services", "Services", "سرویس‌های Debrid", "سرویس‌ها", "خاموش ابری", "اتصال", "API کلید", "حساب", "قطع اتصال", "آزمایشی"],
    "سرویس‌ها",
  ),
  e(
    "debrid-default",
    "پیش‌فرض برای تورنت‌های تازه",
    "debrid",
    "سرویس‌های Debrid",
    ["default", "download torrents with", "download with", "direct", "debrid", "torbox", "service", "peers", "send to", "Default for new torrents", "Debrid services", "Adding torrents", "پیش‌فرض برای تورنت‌های تازه", "سرویس‌های Debrid", "افزودن تورنت", "پیش‌فرض", "دانلود تورنت‌ها با", "دانلود با", "مستقیم", "همتایان"],
    "افزودن تورنت",
  ),
  e(
    "debrid-not-cached",
    "اگر سرویس آن را نداشته باشد",
    "debrid",
    "سرویس‌های Debrid",
    ["not cached", "uncached", "cache", "cached", "fetch", "slot", "wait", "fallback", "torbox", "alldebrid", "debrid", "real-debrid", "If the service doesn't have it", "Debrid services", "Adding torrents", "اگر سرویس آن را نداشته باشد", "سرویس‌های Debrid", "افزودن تورنت", "نه کش‌شده", "کش", "کش‌شده", "صبر"],
    "افزودن تورنت",
  ),
  e(
    "debrid-remove-done",
    "حذف از سرویس پس از دانلود",
    "debrid",
    "سرویس‌های Debrid",
    ["delete", "clean up", "remove", "space", "slot", "cloud", "cache", "torbox", "alldebrid", "debrid", "real-debrid", "Remove from the service after download", "Debrid services", "Adding torrents", "حذف از سرویس پس از دانلود", "سرویس‌های Debrid", "افزودن تورنت", "حذف", "ابری", "کش"],
    "افزودن تورنت",
  ),
  // About
  e(
    "updates-version",
    "نسخهٔ برنامه",
    "updates",
    "به‌روزرسانی‌ها",
    ["version", "build", "release", "about", "App version", "Updates", "App", "نسخهٔ برنامه", "به‌روزرسانی‌ها", "برنامه", "نسخه", "انتشار", "درباره"],
    "برنامه",
  ),
  e(
    "about-report-bug",
    "گزارش اشکال",
    "about",
    "درباره",
    ["bug", "issue", "github", "problem", "feedback", "report", "Report a bug", "About", "گزارش خطا", "درباره", "خطا", "اشکال", "باگ", "گیت‌هاب", "گزارش"],
  ),
  e(
    "about-export-debug-log",
    "خروجی‌گرفتن از گزارش اشکال‌زدایی",
    "about",
    "درباره",
    ["logs", "log", "debug", "bug report", "diagnostics", "support", "share", "Export debug log", "About", "خروجی‌گرفتن از گزارش اشکال‌زدایی", "درباره", "گزارش", "اشکال‌زدایی", "خطا گزارش", "حمایت", "اشتراک‌گذاری"],
  ),
  e(
    "about-built-by",
    "بر پایهٔ Maglev ساختهٔ Harsh (Kaos599)",
    "about",
    "درباره",
    ["author", "developer", "kaos", "source code", "github", "Built by Kaos", "About", "بر پایهٔ Maglev ساختهٔ Harsh (Kaos599)", "درباره", "سازنده", "طراح", "ادریس", "صالح زاده", "مگلو", "منبع کد", "گیت‌هاب"],
  ),
  e(
    "about-designer",
    "طراح و سازنده: ادریس صالح زاده",
    "about",
    "درباره",
    ["designer", "creator", "edris", "طراح و سازنده: ادریس صالح زاده", "درباره", "طراح", "سازنده", "ادریس", "صالح زاده", "دانلودر ادریس"],
  ),
  e(
    "about-support-maglev",
    "حمایت از Maglev",
    "about",
    "درباره",
    ["support", "donate", "sponsors", "حمایت از Maglev", "درباره", "حمایت", "کمک", "حامیان"],
  ),
  e(
    "about-reddit",
    "انجمن Reddit",
    "about",
    "درباره",
    ["reddit", "community", "subreddit", "forum", "chat", "help", "questions", "maglevdownloader", "Reddit community", "About", "انجمن Reddit", "درباره", "انجمن", "گفت‌وگو", "راهنما"],
  ),
  e(
    "about-crash-log",
    "پاک‌کردن گزارش خرابی",
    "about",
    "درباره",
    ["crash", "error", "log", "report", "copy crash report", "Clear crash log", "About", "پاک کردن گزارش خرابی", "درباره", "خرابی", "گزارش", "کپی خرابی گزارش"],
  ),

  // Tips (the deck at app/settings/tips.tsx)
  e(
    "tips-open",
    "نکته‌ها",
    "tips",
    "نکته‌ها",
    ["tips", "help", "how to", "guide", "tutorial", "learn", "what can maglev do", "change link", "expired link", "link stopped working", "new link", "dead link", "Tips", "App", "نکته‌ها", "برنامه", "نکته", "راهنما", "آموزش", "چطور", "تغییر لینک", "تازه لینک", "مرده لینک"],
    "برنامه",
  ),

  // Updates (new page)
  e(
    "updates-check",
    "بررسی به‌روزرسانی",
    "updates",
    "به‌روزرسانی‌ها",
    ["update", "version", "new version", "upgrade", "latest", "app update", "new version of maglev", "update maglev", "Check for updates", "Updates", "App", "بررسی به‌روزرسانی", "به‌روزرسانی‌ها", "برنامه", "به‌روزرسانی", "نسخه جدید", "آپدیت", "نسخه", "تازه نسخه", "برنامه به‌روزرسانی"],
    "برنامه",
    {lead: ["update","updates","app update"]},
  ),
  e(
    "updates-mode",
    "وقتی به‌روزرسانی پیدا شد",
    "updates",
    "به‌روزرسانی‌ها",
    ["tell me", "download on wi-fi, then ask", "install automatically", "auto", "install", "download", "wifi", "notify", "ask", "automatic", "When an update is found", "Updates", "App", "وقتی به‌روزرسانی پیدا شد", "به‌روزرسانی‌ها", "برنامه", "نصب خودکار", "خودکار", "نصب", "دانلود", "وای‌فای", "پرسیدن"],
    "برنامه",
  ),
  e(
    "updates-unsigned",
    "بررسی به‌روزرسانی به روشی دیگر",
    "updates",
    "به‌روزرسانی‌ها",
    ["unsigned", "signature", "verify", "couldn't verify", "github", "manual", "update", "check", "tags", "check github", "update signature", "without signature", "Check for updates another way", "Updates", "App", "بررسی به‌روزرسانی به راهی دیگر", "به‌روزرسانی‌ها", "برنامه", "بدون امضا", "گیت‌هاب", "به‌روزرسانی", "بررسی", "بررسی گیت‌هاب"],
    "برنامه",
  ),
  e(
    "updates-auto-check",
    "بررسی خودکار",
    "updates",
    "به‌روزرسانی‌ها",
    ["daily", "schedule", "automatic", "github", "Check automatically", "Updates", "App", "بررسی خودکار", "به‌روزرسانی‌ها", "برنامه", "زمان‌بندی", "گیت‌هاب"],
    "برنامه",
  ),
  e(
    "updates-lists-auto",
    "به‌روزرسانی خودکار فهرست‌ها",
    "updates",
    "به‌روزرسانی‌ها",
    ["lists", "daily", "automatic", "block list", "trackers", "sources", "Update lists automatically", "Updates", "Lists", "به‌روزرسانی خودکار فهرست‌ها", "به‌روزرسانی‌ها", "فهرست‌ها", "مسدود فهرست", "ردیاب‌ها", "منابع"],
    "فهرست‌ها",
  ),
  e(
    "updates-ad-list",
    "فهرست‌های پالایش",
    "updates",
    "به‌روزرسانی‌ها",
    ["ads", "adblock", "ad blocking", "block list", "easylist", "ublock", "list", "browser", "trackers", "Filter lists", "Updates", "Lists", "فهرست‌های پالایش", "به‌روزرسانی‌ها", "فهرست‌ها", "تبلیغ‌ها", "تبلیغ مسدودی", "مسدود فهرست", "فهرست", "مرورگر", "ردیاب‌ها"],
    "فهرست‌ها",
  ),
  e(
    "updates-sources",
    "منابع جستجو و ردیاب‌ها",
    "updates",
    "به‌روزرسانی‌ها",
    ["search", "providers", "trackers", "sources", "list", "torrent", "Search sources and trackers", "Updates", "Lists", "منابع جست‌وجو و ردیاب‌ها", "به‌روزرسانی‌ها", "فهرست‌ها", "جست‌وجو", "ردیاب‌ها", "منابع", "فهرست", "تورنت"],
    "فهرست‌ها",
  ),
  e(
    "updates-highlights",
    "نمایش ویژگی‌های تازه پس از به‌روزرسانی",
    "updates",
    "به‌روزرسانی‌ها",
    ["highlights", "what's new", "new features", "whats new", "release notes", "popup", "card", "after update", "Show new features after updates", "Updates", "App", "نمایش ویژگی‌های تازه پس از به‌روزرسانی", "به‌روزرسانی‌ها", "برنامه", "برجسته‌ها", "تازه ویژگی‌ها", "تازه‌ها تازه", "انتشار یادداشت‌ها", "کارت", "پس از به‌روزرسانی"],
    "برنامه",
  ),

  // Subtitles
  e(
    "subtitles-enabled",
    "زیرنویس‌ها",
    "subtitles",
    "زیرنویس‌ها",
    ["subtitles", "captions", "srt", "cc", "closed captions", "find subtitles", "switch", "on", "off", "video", "Subtitles", "زیرنویس‌ها", "زیرنویس", "کلید", "روشن", "خاموش", "ویدیو"],
  ),
  e(
    "subtitles-auto-new-videos",
    "گرفتن زیرنویس برای ویدیوهای تازه",
    "subtitles",
    "زیرنویس‌ها",
    ["subtitles", "captions", "automatic", "auto", "new videos", "once a video starts", "download", "add", "switch", "on", "off", "Get subtitles for new videos", "Subtitles", "گرفتن زیرنویس برای ویدیوهای تازه", "زیرنویس‌ها", "خودکار", "تازه ویدیوها", "دانلود", "افزودن", "کلید", "روشن", "خاموش"],
  ),
  e(
    "subtitles-languages",
    "زبان‌ها",
    "subtitles",
    "زیرنویس‌ها",
    ["subtitles", "captions", "language", "languages", "phone language", "order", "english", "foreign", "Languages", "Subtitles", "Looking for", "زبان‌ها", "زیرنویس‌ها", "دنبال چه", "زبان زیرنویس", "فارسی", "زبان"],
    "دنبال چه",
  ),
  e(
    "subtitles-hearing",
    "کم‌شنوا",
    "subtitles",
    "زیرنویس‌ها",
    ["hearing impaired", "sdh", "deaf", "captions", "sounds", "closed captions", "cc", "show both", "prefer", "avoid", "Hearing impaired", "Subtitles", "Looking for", "کم‌شنوایی", "زیرنویس‌ها", "دنبال چه"],
    "دنبال چه",
  ),
  e(
    "subtitles-sources",
    "منابع زیرنویس",
    "subtitles",
    "زیرنویس‌ها",
    ["subtitles", "sources", "providers", "opensubtitles", "websites", "where from", "turn on", "turn off", "Subtitle sources", "Subtitles", "Where from", "منابع زیرنویس", "زیرنویس‌ها", "از کجا", "منابع", "وب‌سایت‌ها", "کجا از", "روشن", "خاموش"],
    "از کجا",
  ),
  e(
    "subtitles-opensubtitles-account",
    "OpenSubtitles",
    "subtitles",
    "زیرنویس‌ها",
    ["opensubtitles", "add opensubtitles", "account", "api key", "login", "sign in", "subtitles", "captions", "download limit", "fingerprint", "hash", "OpenSubtitles", "Subtitles", "Where from", "زیرنویس‌ها", "از کجا", "حساب", "API کلید", "ورود", "دانلود محدودیت"],
    "از کجا",
  ),
  e(
    "opensubtitles-enabled",
    "استفاده از OpenSubtitles",
    "opensubtitles",
    "OpenSubtitles",
    ["opensubtitles", "enable", "disable", "api key", "fingerprint", "moviehash", "subtitles", "account", "sign in", "allowance", "quota", "Use OpenSubtitles", "OpenSubtitles", "استفاده از OpenSubtitles", "زیرنویس", "کلید", "روشن کردن", "خاموش کردن", "API کلید", "زیرنویس‌ها", "حساب", "ورود"],
  ),
  e(
    "opensubtitles-auto",
    "استفاده برای زیرنویس خودکار",
    "opensubtitles",
    "OpenSubtitles",
    ["opensubtitles", "automatic", "auto", "allowance", "daily limit", "quota", "subtitles", "Use for automatic subtitles", "OpenSubtitles", "Today's allowance", "استفاده برای زیرنویس خودکار", "سهمیهٔ امروز", "خودکار", "زیرنویس‌ها"],
    "سهمیهٔ امروز",
  ),
  e(
    "subtitles-privacy",
    "حریم خصوصی زیرنویس",
    "subtitles",
    "زیرنویس‌ها",
    ["privacy", "fingerprint", "file name", "sent", "what is sent", "subtitles", "lookup", "Subtitle privacy", "Subtitles", "حریم خصوصی زیرنویس", "زیرنویس‌ها", "حریم خصوصی", "فایل نام"],
  ),
  e(
    "subtitle-languages-yours",
    "زبان‌های شما",
    "subtitle-languages",
    "زبان‌ها",
    ["subtitles", "language", "languages", "order", "move up", "move down", "remove", "phone language", "captions", "Your languages", "Languages", "زبان‌های شما", "زبان‌ها", "زیرنویس‌ها", "زبان", "جابه‌جایی", "حذف"],
    "زبان‌های شما",
  ),
  e(
    "subtitle-languages-all",
    "همهٔ زبان‌ها",
    "subtitle-languages",
    "زبان‌ها",
    ["subtitles", "language", "languages", "search languages", "add language", "captions", "All languages", "Languages", "همهٔ زبان‌ها", "زبان‌ها", "زیرنویس‌ها", "زبان", "جست‌وجو زبان‌ها", "افزودن زبان"],
    "همهٔ زبان‌ها",
  ),
  e(
    "subtitle-sources-list",
    "منابع زیرنویس",
    "subtitle-sources",
    "منابع زیرنویس",
    ["subtitles", "sources", "providers", "opensubtitles", "fingerprint", "imdb", "turned off by maglev", "list updated", "on", "off", "captions", "Subtitle sources", "منابع زیرنویس", "زیرنویس‌ها", "منابع", "روشن", "خاموش"],
  ),

  // Appearance
  e(
    "appearance-mode",
    "حالت",
    "interface",
    "ظاهر",
    ["dark", "light", "oled", "dim", "night", "theme", "black", "system", "color", "colour", "day", "Mode", "Appearance", "حالت", "ظاهر", "تیره", "روشن", "دارک", "تم", "شب", "رنگ", "روز"],
  ),
  e(
    "appearance-accent",
    "رنگ برجسته",
    "interface",
    "ظاهر",
    ["color", "colour", "theme", "lime", "cyan", "pink", "orange", "highlight", "violet", "blue", "amber", "mint", "purple", "magenta", "yellow", "green", "Accent", "Appearance", "رنگ برجسته", "ظاهر", "رنگ", "تم"],
  ),
  e(
    "appearance-font",
    "فونت",
    "interface",
    "ظاهر",
    ["font style", "typeface", "text", "clean", "retro", "mono", "inter", "pixel", "change font", "font size", "Font", "Appearance", "فونت", "ظاهر", "قلم", "متن", "تغییر فونت", "فونت اندازه"],
  ),
  // The row is named "Download page"; the ListRow title matches, so opening it scrolls to the row and does not open the sheet.
  e(
    "appearance-transfer-details",
    "صفحهٔ دانلود",
    "interface",
    "ظاهر",
    ["compact", "detailed", "download page", "transfer page", "details", "stats", "peers", "ratio", "density", "Download page", "Appearance", "صفحهٔ دانلود", "ظاهر", "فشرده", "پرجزئیات", "دانلود صفحه", "انتقال صفحه", "جزئیات", "آمار", "همتایان", "نسبت", "تراکم"],
  ),
  e(
    "appearance-transfer-name-lines",
    "خط‌های نام انتقال",
    "interface",
    "ظاهر",
    ["name lines", "long names", "long name", "full name", "title", "wrap", "lines", "cut off", "truncated", "filename", "transfers", "cards", "Transfer name lines", "Appearance", "خط‌های نام انتقال", "ظاهر", "نام خط‌ها", "کامل نام", "خط‌ها", "انتقال‌ها", "کارت‌ها"],
  ),
  e(
    "appearance-speed-totals",
    "مجموع سرعت‌ها",
    "interface",
    "ظاهر",
    ["speed", "total", "pause all", "transfers", "Speed totals", "Appearance", "مجموع سرعت‌ها", "ظاهر", "سرعت", "مجموع", "توقف همه", "انتقال‌ها"],
  ),
  e(
    "appearance-tabs",
    "زبانه‌ها",
    "interface",
    "ظاهر",
    ["tab bar", "navigation", "hide tab", "reorder", "order", "remove tab", "Tabs", "Appearance", "زبانه‌ها", "ظاهر", "زبانه", "تب", "زبانه نوار", "پنهان زبانه", "حذف زبانه"],
  ),
  e(
    "appearance-app-icon",
    "آیکن برنامه",
    "interface",
    "ظاهر",
    ["icon", "launcher", "home screen", "teal", "logo", "theme", "App icon", "Appearance", "آیکن برنامه", "ظاهر", "آیکن", "ایکن", "خانه صفحه", "تم"],
  ),

  // Assistant
  e(
    "assistant-enable",
    "دستیار",
    "assistant",
    "دستیار",
    ["ai", "chat", "bot", "llm", "experimental", "tab", "enable", "on", "off", "Assistant", "دستیار", "هوش مصنوعی", "چت", "گفت‌وگو", "آزمایشی", "زبانه", "روشن کردن", "روشن", "خاموش"],
  ),
  e(
    "assistant-tokens",
    "توکن‌های مصرف‌شده",
    "assistant",
    "دستیار",
    ["usage", "tokens", "cost", "input", "output", "billing", "Tokens used", "Assistant", "توکن‌های مصرف‌شده", "دستیار", "استفاده", "توکن‌ها"],
  ),
  e(
    "assistant-notice",
    "نمایش دوبارهٔ اطلاعیهٔ استفاده",
    "assistant",
    "دستیار",
    ["notice", "warning", "privacy", "usage", "sent", "Show the usage notice again", "Assistant", "نمایش دوبارهٔ اطلاعیهٔ استفاده", "دستیار", "اطلاعیه", "هشدار", "حریم خصوصی", "استفاده"],
  ),
  e(
    "assistant-provider-address",
    "نشانی",
    "assistant",
    "دستیار",
    ["provider", "url", "endpoint", "server", "ollama", "local", "base url", "api", "Address", "Assistant", "Provider", "نشانی", "دستیار", "ارائه‌دهنده", "محلی"],
    "ارائه‌دهنده",
  ),
  e(
    "assistant-provider-paste-key",
    "استفاده از ارائه‌دهندهٔ دیگر یا چسباندن کلید",
    "assistant",
    "دستیار",
    ["api key", "key", "provider", "openai", "token", "model", "secret", "chatgpt", "chat gpt", "gemini", "claude", "Use another provider or paste a key", "Assistant", "Provider", "استفاده از ارائه‌دهندهٔ دیگر یا چسباندن کلید", "دستیار", "ارائه‌دهنده", "API کلید", "کلید", "مدل"],
    "ارائه‌دهنده",
  ),

  // Backup
  e(
    "backup-export",
    "برون‌بری پشتیبان",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["save", "backup", "file", "export", "settings", "lists", "Export backup", "Backup and restore", "خروجی پشتیبان", "پشتیبان‌گیری و بازیابی", "پشتیبان", "بکاپ", "ذخیره", "فایل", "خروجی", "تنظیمات", "فهرست‌ها"],
  ),
  e(
    "backup-restore",
    "بازیابی از پشتیبان",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "import", "backup", "file", "load", "Restore from backup", "Backup and restore", "بازیابی از پشتیبان", "پشتیبان‌گیری و بازیابی", "بازیابی", "وارد کردن", "پشتیبان", "فایل"],
  ),
  e(
    "backup-part-settings",
    "تنظیمات",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "preferences", "config", "Settings", "Backup and restore", "What to restore", "تنظیمات", "پشتیبان‌گیری و بازیابی", "چه چیزی بازیابی شود", "بازیابی"],
    "چه چیزی بازیابی شود",
  ),
  e(
    "backup-part-search",
    "منابع جستجو",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "providers", "search", "Search sources", "Backup and restore", "What to restore", "منابع جست‌وجو", "پشتیبان‌گیری و بازیابی", "چه چیزی بازیابی شود", "بازیابی", "جست‌وجو"],
    "چه چیزی بازیابی شود",
  ),
  e(
    "backup-part-feeds",
    "خوراک‌ها، قاعده‌ها و عنوان‌های زیر نظر",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "rss", "auto-download", "rules", "Feeds, rules and watched titles", "Backup and restore", "What to restore", "خوراک‌ها، قانون‌ها و عنوان‌های زیر نظر گرفته", "پشتیبان‌گیری و بازیابی", "چه چیزی بازیابی شود", "بازیابی", "خودکار دانلود", "قانون‌ها"],
    "چه چیزی بازیابی شود",
  ),
  e(
    "backup-part-schedule",
    "زمان‌بندی",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "timer", "night", "rules", "Schedule", "Backup and restore", "What to restore", "زمان‌بندی", "پشتیبان‌گیری و بازیابی", "چه چیزی بازیابی شود", "بازیابی", "شب", "قانون‌ها"],
    "چه چیزی بازیابی شود",
  ),
  e(
    "backup-part-assistant",
    "دستیار",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "ai", "chat", "Assistant", "Backup and restore", "What to restore", "دستیار", "پشتیبان‌گیری و بازیابی", "چه چیزی بازیابی شود", "بازیابی", "هوش مصنوعی", "گفت‌وگو"],
    "چه چیزی بازیابی شود",
  ),
  e(
    "backup-part-torrents",
    "تورنت‌ها",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "transfers", "magnet", "added paused", "Torrents", "Backup and restore", "What to restore", "تورنت‌ها", "پشتیبان‌گیری و بازیابی", "چه چیزی بازیابی شود", "بازیابی", "انتقال‌ها", "مگنت"],
    "چه چیزی بازیابی شود",
  ),
  e(
    "backup-part-downloads",
    "دانلودها",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "files", "transfers", "Downloads", "Backup and restore", "What to restore", "دانلودها", "پشتیبان‌گیری و بازیابی", "چه چیزی بازیابی شود", "بازیابی", "فایل‌ها", "انتقال‌ها"],
    "چه چیزی بازیابی شود",
  ),

  // Browser
  e(
    "browser-ad-blocking",
    "مسدودسازی تبلیغات",
    "browser-blocking",
    "مرورگر ‹ تبلیغات و پنجره‌های بازشو",
    ["ads", "adblock", "trackers", "block", "ad block", "privacy", "Ad blocking", "Browser · Ads and pop-ups", "Ads", "مسدودی تبلیغ", "مرورگر ‹ تبلیغ‌ها و پنجره‌های بازشو", "تبلیغ‌ها", "تبلیغ", "ادبلاک", "ردیاب‌ها", "مسدود", "تبلیغ مسدود", "حریم خصوصی"],
    "تبلیغات",
    {lead: ["ads", "ad blocking"]},
  ),
  e(
    "browser-list-easylist",
    "EasyList",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["easylist", "ad list", "filter list", "EasyList", "Browser · Filter lists", "Built in", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "تبلیغ فهرست", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-ubo-filters",
    "uBlock Origin filters",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["ublock", "ubo", "pop-ups", "filter list", "uBlock Origin filters", "Browser · Filter lists", "Built in", "پالایه‌های uBlock Origin", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-easyprivacy",
    "EasyPrivacy",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["trackers", "privacy", "tracking", "easyprivacy", "filter list", "EasyPrivacy", "Browser · Filter lists", "Built in", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "ردیاب‌ها", "حریم خصوصی", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-ubo-privacy",
    "uBlock Origin privacy",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["ublock", "trackers", "tracking links", "privacy", "filter list", "uBlock Origin privacy", "Browser · Filter lists", "Built in", "حریم خصوصی uBlock Origin", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "ردیاب‌ها", "حریم خصوصی", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-ubo-badware",
    "uBlock Origin badware",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["scam", "malware", "phishing", "security", "ublock", "filter list", "uBlock Origin badware", "Browser · Filter lists", "Built in", "بدافزار uBlock Origin", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "امنیت", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-ubo-unbreak",
    "uBlock Origin unbreak",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["broken sites", "fixes", "unbreak", "ublock", "filter list", "uBlock Origin unbreak", "Browser · Filter lists", "Built in", "رفع خرابی uBlock Origin", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-ubo-quick-fixes",
    "uBlock Origin quick fixes",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["quick fixes", "broken sites", "ublock", "filter list", "uBlock Origin quick fixes", "Browser · Filter lists", "Built in", "رفع‌های سریع uBlock Origin", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-maglev-fixes",
    "اصلاحات Edris Downloader",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["maglev fixes", "one tap", "google sign in", "open in app", "app banner", "pop-ups", "filter list", "Maglev fixes", "Browser · Filter lists", "Built in", "رفع‌های Maglev", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "باز کردن برنامه", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-hagezi-pro",
    "HaGeZi Pro: ردیاب‌ها و داده‌فرستی",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["hagezi", "dns", "telemetry", "trackers", "domain list", "filter list", "HaGeZi Pro: trackers and telemetry", "Browser · Filter lists", "Built in", "HaGeZi Pro: ردیاب‌ها و داده‌های سنجشی", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "ردیاب‌ها", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-list-stevenblack",
    "StevenBlack hosts",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["hosts", "stevenblack", "malware", "ads", "filter list", "StevenBlack hosts", "Browser · Filter lists", "Built in", "میزبان‌های StevenBlack", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "تبلیغ‌ها", "پالایش فهرست"],
    "درون‌ساخت",
  ),
  e(
    "browser-group-malware",
    "بدافزار",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["urlhaus", "online malicious url blocklist", "phishing", "scam", "malicious", "filter list", "Malware", "Browser · Filter lists", "بدافزار", "مرورگر ‹ فهرست‌های پالایش", "پالایش فهرست"],
    "بدافزار",
  ),
  e(
    "browser-group-multipurpose",
    "چندمنظوره",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["peter lowe", "ad and tracking server list", "dan pollock", "hosts", "filter list", "Multipurpose", "Browser · Filter lists", "چندمنظوره", "مرورگر ‹ فهرست‌های پالایش", "پالایش فهرست"],
    "چندمنظوره",
  ),
  e(
    "browser-group-annoyances",
    "آزاردهنده‌ها",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["cookie notices", "cookie banners", "consent", "social widgets", "pop-up overlays", "filter list", "Annoyances", "Browser · Filter lists", "مزاحمت‌ها", "مرورگر ‹ فهرست‌های پالایش", "پالایش فهرست"],
    "آزاردهنده‌ها",
  ),
  e(
    "browser-list-regions",
    "منطقه‌ها",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["regional", "language", "country", "indianlist", "easylist germany", "filter list", "Regions", "Browser · Filter lists", "منطقه‌ها", "مرورگر ‹ فهرست‌های پالایش", "زبان", "پالایش فهرست"],
    "منطقه‌ها",
  ),
  e(
    "browser-add-list",
    "افزودن نشانی فهرست",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["block list", "hosts", "domain list", "custom list", "url", "https", "filter", "Add list address", "Browser · Filter lists", "Built in", "افزودن نشانی فهرست", "مرورگر ‹ فهرست‌های پالایش", "داخلی", "مسدود فهرست", "دلخواه فهرست", "پالایش"],
    "درون‌ساخت",
  ),
  e(
    "browser-update-list",
    "اکنون به‌روز کن",
    "browser-blocklists",
    "مرورگر ‹ فهرست‌های پالایه",
    ["block list", "filter lists", "refresh", "fetch", "download", "update lists", "Update now", "Browser · Filter lists", "همین حالا به‌روز کن", "مرورگر ‹ فهرست‌های پالایش", "مسدود فهرست", "پالایش فهرست‌ها", "دانلود", "به‌روزرسانی فهرست‌ها"],
  ),
  e(
    "browser-allowed-ads",
    "سایت‌های مجاز",
    "browser-blocking",
    "مرورگر ‹ تبلیغات و پنجره‌های بازشو",
    ["allow", "whitelist", "ads", "exception", "blocking off", "sites allowed to show ads", "turn off blocking", "Allowed sites", "Browser · Ads and pop-ups", "Ads", "سایت‌های مجاز", "مرورگر ‹ تبلیغ‌ها و پنجره‌های بازشو", "تبلیغ‌ها", "اجازه", "مسدودی خاموش", "سایت‌ها مجاز نمایش تبلیغ‌ها", "خاموش مسدودی"],
    "تبلیغات",
  ),
  e(
    "browser-engine-duckduckgo",
    "DuckDuckGo",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["search engine", "search", "default", "ddg", "private", "change search engine", "DuckDuckGo", "Browser · General", "Search engine", "مرورگر ‹ عمومی", "موتور جست‌وجو", "جست‌وجو موتور", "جست‌وجو", "پیش‌فرض", "خصوصی", "تغییر جست‌وجو موتور"],
    "موتور جستجو",
  ),
  e(
    "browser-add-search-engine",
    "افزودن موتور جستجو",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["custom search engine", "add search engine", "searxng", "kagi", "own search engine", "search address", "custom search", "other search engine", "Add search engine", "Browser · General", "Search engine", "افزودن موتور جست‌وجو", "مرورگر ‹ عمومی", "موتور جست‌وجو", "دلخواه جست‌وجو موتور", "افزودن جست‌وجو موتور", "خود جست‌وجو موتور", "جست‌وجو نشانی", "دلخواه جست‌وجو", "دیگر جست‌وجو موتور"],
    "موتور جستجو",
  ),
  e(
    "browser-engine-google",
    "Google",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["search engine", "search", "default", "change search engine", "Google", "Browser · General", "Search engine", "مرورگر ‹ عمومی", "موتور جست‌وجو", "جست‌وجو موتور", "جست‌وجو", "پیش‌فرض", "تغییر جست‌وجو موتور"],
    "موتور جستجو",
  ),
  e(
    "browser-engine-bing",
    "Bing",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["search engine", "search", "default", "microsoft", "change search engine", "Bing", "Browser · General", "Search engine", "مرورگر ‹ عمومی", "موتور جست‌وجو", "جست‌وجو موتور", "جست‌وجو", "پیش‌فرض", "تغییر جست‌وجو موتور"],
    "موتور جستجو",
  ),
  e(
    "browser-engine-brave",
    "Brave",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["search engine", "search", "default", "change search engine", "Brave", "Browser · General", "Search engine", "مرورگر ‹ عمومی", "موتور جست‌وجو", "جست‌وجو موتور", "جست‌وجو", "پیش‌فرض", "تغییر جست‌وجو موتور"],
    "موتور جستجو",
  ),
  e(
    "browser-open-links",
    "باز کردن پیوندهای برنامه‌های دیگر",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["open with", "default browser", "browser app", "links", "open links", "other apps", "chooser", "1dm", "download manager", "make default", "make maglev open links", "links open in maglev", "open links in maglev", "Open links from other apps", "Browser · General", "Links from other apps", "باز کردن لینک‌ها از برنامه‌های دیگر", "مرورگر ‹ عمومی", "لینک‌ها از برنامه‌های دیگر", "باز کردن با", "پیش‌فرض مرورگر", "مرورگر برنامه", "لینک‌ها", "باز کردن لینک‌ها"],
    "پیوندهای برنامه‌های دیگر",
    {lead: ["open with", "default browser"]},
  ),
  e(
    "browser-desktop-site",
    "سایت رایانه‌ای به‌صورت پیش‌فرض",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["desktop", "mobile", "user agent", "site", "pc", "request", "desktop mode", "mode", "Desktop site by default", "Browser · General", "Pages", "سایت رومیزی به‌صورت پیش‌فرض", "مرورگر ‹ عمومی", "صفحه‌ها", "رومیزی", "همراه", "سایت", "رومیزی حالت", "حالت"],
    "صفحه‌ها",
  ),
  e(
    "browser-text-size",
    "اندازهٔ متن",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["zoom", "font", "larger", "smaller", "size", "percent", "big", "small", "Text size", "Browser · General", "اندازهٔ متن", "مرورگر ‹ عمومی", "بزرگ‌نمایی", "فونت", "اندازه", "بزرگ", "کوچک"],
    "اندازهٔ متن",
  ),
  e(
    "browser-popups-ask",
    "از من بپرس",
    "browser-blocking",
    "مرورگر ‹ تبلیغات و پنجره‌های بازشو",
    ["pop-up", "popup", "redirect", "window", "block", "ask", "Ask me", "Browser · Ads and pop-ups", "Pop-ups and redirects", "از من بپرس", "مرورگر ‹ تبلیغ‌ها و پنجره‌های بازشو", "پنجره‌های بازشو و تغییرمسیرها", "تغییرمسیر", "مسدود", "پرسیدن"],
    "پنجره‌های بازشو و تغییرمسیرها",
  ),
  e(
    "browser-popups-block",
    "همیشه مسدود کن",
    "browser-blocking",
    "مرورگر ‹ تبلیغات و پنجره‌های بازشو",
    ["pop-up", "popup", "redirect", "window", "block", "block without asking", "Always block", "Browser · Ads and pop-ups", "Pop-ups and redirects", "همیشه مسدود کن", "مرورگر ‹ تبلیغ‌ها و پنجره‌های بازشو", "پنجره‌های بازشو و تغییرمسیرها", "تغییرمسیر", "مسدود"],
    "پنجره‌های بازشو و تغییرمسیرها",
  ),
  e(
    "browser-popups-allow",
    "همیشه اجازه بده",
    "browser-blocking",
    "مرورگر ‹ تبلیغات و پنجره‌های بازشو",
    ["pop-up", "popup", "redirect", "window", "open", "allow", "Always allow", "Browser · Ads and pop-ups", "Pop-ups and redirects", "همیشه اجازه بده", "مرورگر ‹ تبلیغ‌ها و پنجره‌های بازشو", "پنجره‌های بازشو و تغییرمسیرها", "تغییرمسیر", "باز کردن", "اجازه"],
    "پنجره‌های بازشو و تغییرمسیرها",
  ),
  e(
    "browser-site-list",
    "سایت‌های دارای تنظیم جداگانه",
    "browser-blocking",
    "مرورگر ‹ تبلیغات و پنجره‌های بازشو",
    ["pop-up", "popup", "redirect", "allow", "exception", "automatic redirects", "site settings", "redirect block list", "Sites with their own setting", "Browser · Ads and pop-ups", "Pop-ups and redirects", "سایت‌های دارای تنظیم جداگانه", "مرورگر ‹ تبلیغ‌ها و پنجره‌های بازشو", "پنجره‌های بازشو و تغییرمسیرها", "تغییرمسیر", "اجازه", "سایت تنظیمات", "تغییرمسیر مسدود فهرست"],
    "پنجره‌های بازشو و تغییرمسیرها",
  ),
  e(
    "browser-redirect-toggle",
    "مسدودکردن تغییرمسیرهای خودکار",
    "browser-site-list",
    "مرورگر ‹ سایت‌های دارای تنظیم جداگانه",
    ["block redirects", "automatic jumps", "site settings", "Block automatic redirects", "Browser · Sites with their own setting", "مسدود کردن تغییرمسیرهای خودکار", "مرورگر ‹ سایت‌های دارای تنظیم جداگانه", "مسدود تغییرمسیرها", "سایت تنظیمات"],
  ),
  e(
    "browser-site-redirect-destination",
    "افزودن مقصد",
    "browser-site-list",
    "مرورگر ‹ سایت‌های دارای تنظیم جداگانه",
    ["allow redirect", "redirect exceptions", "allowed redirect destinations", "saved destinations", "saved destination", "allowed destinations", "Add destination", "Browser · Sites with their own setting", "افزودن مقصد", "مرورگر ‹ سایت‌های دارای تنظیم جداگانه", "اجازه تغییرمسیر", "ذخیره‌شده مقصد"],
  ),
  e(
    "browser-site-popup-control",
    "پنجره‌های بازشو",
    "browser-site-list",
    "مرورگر ‹ سایت‌های دارای تنظیم جداگانه",
    ["pop-up exception", "allow popups", "block popups", "Pop-ups", "Browser · Sites with their own setting", "پنجره‌های بازشو", "مرورگر ‹ سایت‌های دارای تنظیم جداگانه", "اجازه پنجره‌های بازشو", "مسدود پنجره‌های بازشو"],
  ),
  e(
    "browser-redirect-add-site",
    "افزودن سایت",
    "browser-site-list",
    "مرورگر ‹ سایت‌های دارای تنظیم جداگانه",
    ["redirect", "block redirects", "website", "domain", "host", "Add site", "Browser · Sites with their own setting", "افزودن سایت", "مرورگر ‹ سایت‌های دارای تنظیم جداگانه", "تغییرمسیر", "مسدود تغییرمسیرها", "وب‌سایت", "میزبان"],
  ),
  e(
    "browser-clear-data",
    "پاک کردن داده‌های مرور",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["cookies", "cache", "history", "clear", "sign out", "site data", "privacy", "Clear browsing data", "Browser · Privacy and site data", "Cookies and site data", "پاک کردن داده‌های مرور", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "کوکی‌ها و دادهٔ سایت", "کوکی", "پاک کردن داده", "کوکی‌ها", "کش", "تاریخچه", "پاک کردن", "ورود", "سایت داده", "حریم خصوصی"],
    "کوکی‌ها و داده‌های سایت",
    {lead: ["clear cookies"]},
  ),
  e(
    "browser-private-browsing",
    "مرور خصوصی",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["private", "incognito", "history", "cookies", "tabs", "don't save", "dont save", "open tabs", "forget", "clear on leave", "private mode", "private window", "no history", "Private browsing", "Browser · Privacy and site data", "History", "مرور خصوصی", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "تاریخچه", "خصوصی", "ناشناس", "اینکوگنیتو", "کوکی‌ها", "زبانه‌ها", "باز کردن زبانه‌ها", "خصوصی حالت", "نه تاریخچه"],
    "تاریخچه",
    {lead: ["incognito"]},
  ),
  e(
    "browser-keep-private-site-choices",
    "نگه‌داشتن انتخاب‌های پنجرهٔ بازشو و تبلیغات زبانه‌های خصوصی",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["private", "incognito", "pop-ups", "popups", "ads", "site settings", "allowed sites", "blocked sites", "forget", "remember", "private pop-ups", "forget site settings", "private tab ads", "site choices", "keep site choices from private tabs", "Keep pop-up and ad choices from private tabs", "Browser · Privacy and site data", "History", "نگه داشتن انتخاب‌های پنجرهٔ بازشو و تبلیغ از زبانه‌های خصوصی", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "تاریخچه", "خصوصی", "پنجره‌های بازشو", "تبلیغ‌ها", "سایت تنظیمات", "مجاز سایت‌ها", "مسدود سایت‌ها", "خصوصی زبانه تبلیغ‌ها"],
    "تاریخچه",
  ),
  e(
    "browser-save-history",
    "ذخیرهٔ تاریخچه",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["history", "record", "pages", "log", "browsing", "Save history", "Browser · Privacy and site data", "History", "ذخیرهٔ تاریخچه", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "تاریخچه", "صفحه‌ها", "گزارش"],
    "تاریخچه",
  ),
  e(
    "browser-suggest-history",
    "پیشنهاد از تاریخچه",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["history", "suggestions", "autocomplete", "address bar", "type", "Suggest from history", "Browser · Privacy and site data", "History", "پیشنهاد از تاریخچه", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "تاریخچه", "نشانی نوار", "نوع"],
    "تاریخچه",
  ),
  e(
    "browser-clear-on-close",
    "پاک‌کردن تاریخچه هنگام بسته‌شدن دانلودر ادریس",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["history", "close", "exit", "clear", "privacy", "auto", "delete", "delete history", "app", "when app closes", "Clear history when Maglev closes", "Browser · Privacy and site data", "History", "پاک کردن تاریخچه هنگام بسته شدن برنامه", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "تاریخچه", "بستن", "پاک کردن", "حریم خصوصی", "خودکار", "حذف", "حذف تاریخچه", "برنامه"],
    "تاریخچه",
  ),
  e(
    "browser-open-bookmarks",
    "نشانک‌ها",
    "browser",
    "مرورگر",
    ["bookmark", "bookmarks", "saved pages", "favourites", "favorites", "star", "start page", "Bookmarks", "Browser", "Your pages", "نشانک‌ها", "مرورگر", "صفحه‌های شما", "نشانک", "بوکمارک", "ذخیره‌شده صفحه‌ها", "ستاره", "شروع صفحه"],
    "صفحه‌های شما",
  ),
  e(
    "browser-open-history",
    "تاریخچه",
    "browser",
    "مرورگر",
    ["history", "pages", "visited", "log", "History", "Browser", "Your pages", "تاریخچه", "مرورگر", "صفحه‌های شما", "صفحه‌ها", "گزارش"],
    "صفحه‌های شما",
  ),
  e(
    "browser-clear-history",
    "پاک‌کردن تاریخچه",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["history", "delete", "remove", "erase", "Clear history", "Browser · Privacy and site data", "History", "پاک کردن تاریخچه", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "تاریخچه", "پاک کردن", "حذف"],
    "تاریخچه",
  ),

  // Auto-download (feeds)
  e(
    "feeds-auto",
    "دانلود خودکار موارد تازه",
    "feeds",
    "دانلود خودکار",
    ["feeds", "rss", "background", "auto", "check", "torrents", "automatic", "new episodes", "episodes", "new items", "Download new items automatically", "Auto-download", "دانلود خودکار موارد تازه", "دانلود خودکار", "خوراک", "قسمت جدید", "خوراک‌ها", "خودکار", "بررسی", "تورنت‌ها", "تازه قسمت‌ها", "قسمت‌ها"],
  ),
  e(
    "feeds-interval",
    "بررسی هر",
    "feeds",
    "دانلود خودکار",
    ["interval", "minutes", "how often", "frequency", "schedule", "timer", "Check every", "Auto-download", "بررسی هر", "دانلود خودکار", "بازه", "دقیقه", "زمان‌بندی"],
  ),
  e(
    "feeds-add-rule",
    "افزودن قانون",
    "feeds",
    "دانلود خودکار",
    ["rule", "filter", "match", "include", "new rule", "Add rule", "Auto-download", "Rules", "افزودن قانون", "دانلود خودکار", "قانون‌ها", "قانون", "پالایش", "تازه قانون"],
    "قانون‌ها",
  ),
  e(
    "feeds-check-now",
    "همین حالا بررسی کن",
    "feeds",
    "دانلود خودکار",
    ["refresh", "run", "recheck", "feeds", "Check now", "Auto-download", "Status", "همین حالا بررسی کن", "دانلود خودکار", "وضعیت", "خوراک‌ها"],
    "وضعیت",
  ),
  e(
    "feeds-open",
    "باز کردن خوراک‌ها",
    "feeds",
    "دانلود خودکار",
    ["feeds", "rss", "follow", "tab", "opening", "Open Feeds", "Auto-download", "Rules", "باز کردن خوراک‌ها", "دانلود خودکار", "قانون‌ها", "خوراک‌ها", "زبانه"],
    "قانون‌ها",
  ),

  // Network
  e(
    "network-wifi-only",
    "فقط Wi-Fi",
    "network",
    "شبکه",
    ["wifi", "wlan", "wireless", "mobile data", "cellular", "data", "metered", "network", "pause", "download", "downloads", "download over wifi", "save data", "Wi-Fi only", "Network", "فقط Wi-Fi", "شبکه", "وای‌فای", "اینترنت همراه", "داده", "بی‌سیم", "همراه داده", "دادهٔ همراه", "توقف", "دانلود", "دانلودها", "ذخیره داده"],
    undefined,
    {lead: ["stop using data"]},
  ),
  e(
    "network-share-mobile",
    "اشتراک‌گذاری روی دادهٔ همراه",
    "network",
    "شبکه",
    ["seed", "upload", "mobile data", "cellular", "wifi", "data", "sharing", "torrents", "4g", "5g", "lte", "share on 4g", "seed on mobile data", "Share on mobile data", "Network", "اشتراک‌گذاری روی دادهٔ همراه", "شبکه", "اشتراک‌گذاری", "بارگذاری", "همراه داده", "دادهٔ همراه", "وای‌فای", "داده", "تورنت‌ها", "اشتراک‌گذاری روشن همراه داده"],
    undefined,
    {lead: ["cellular"]},
  ),
  e(
    "network-vpn-only",
    "دانلود فقط از راه VPN",
    "network",
    "شبکه",
    ["vpn", "privacy", "tunnel", "secure", "network", "Only download over a VPN", "Network", "دانلود فقط از راه VPN", "شبکه", "وی‌پی‌ان", "فیلترشکن", "حریم خصوصی", "امن"],
  ),
  e(
    "speed-boost",
    "حالت تقویت",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["boost", "boost mode", "speed up", "faster", "wifi and mobile data", "both networks", "combine", "dual", "bonding", "download booster", "use mobile data", "mobile data", "unlimited data", "slow download", "why is my download slow", "slow", "cost", "does it cost money", "data usage", "cellular", "Boost mode", "Speed and sharing", "Boost", "حالت تقویت", "سرعت و اشتراک‌گذاری", "تقویت", "داده همراه", "سرعت", "سریع‌تر", "وای‌فای و همراه داده", "استفاده همراه داده", "همراه داده", "نامحدود داده", "کند دانلود", "کند", "داده استفاده", "دادهٔ همراه"],
    "حالت تقویت",
  ),
  e(
    "speed-boost-limit",
    "حد دادهٔ موبایل",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["data cap", "limit", "mobile data", "cellular", "per day", "per month", "used", "unlimited", "unlimited data", "unlimited plan", "how much data", "data plan", "no limit", "no cap", "Mobile data limit", "Speed and sharing", "Boost mode", "محدودیت دادهٔ همراه", "سرعت و اشتراک‌گذاری", "حالت تقویت", "محدودیت", "همراه داده", "دادهٔ همراه", "هر روز", "هر ماه", "مصرف‌شده", "نامحدود", "نامحدود داده", "نامحدود طرح", "داده طرح", "نه محدودیت"],
    "حالت تقویت",
  ),
  e(
    "speed-boost-period",
    "شمارش دادهٔ مصرفی",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["per day", "per month", "daily", "monthly", "reset", "mobile data used", "Count data used", "Speed and sharing", "Boost mode", "شمارش دادهٔ مصرف‌شده", "سرعت و اشتراک‌گذاری", "حالت تقویت", "هر روز", "هر ماه", "همراه داده مصرف‌شده"],
    "حالت تقویت",
  ),
  e(
    "speed-boost-month-start",
    "ماه شروع می‌شود در",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["billing day", "plan renews", "month start", "reset day", "mobile data", "Month starts on", "Speed and sharing", "Boost mode", "آغاز ماه در", "سرعت و اشتراک‌گذاری", "حالت تقویت", "ماه شروع", "همراه داده"],
    "حالت تقویت",
  ),
  e(
    "speed-boost-charging",
    "فقط هنگام شارژ",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["charger", "plugged in", "battery", "boost", "Only while charging", "Speed and sharing", "Boost mode", "فقط هنگام شارژ", "سرعت و اشتراک‌گذاری", "حالت تقویت", "وصل به برق", "باتری"],
    "حالت تقویت",
  ),
  e(
    "network-ssid-enable",
    "فقط روی این شبکه‌ها",
    "network",
    "شبکه",
    ["wifi", "wi-fi", "ssid", "network name", "allow list", "whitelist", "location", "home", "home wifi", "home network", "Only on these networks", "Network", "فقط روی این شبکه‌ها", "شبکه", "وای‌فای", "شبکه نام", "اجازه فهرست", "مکان", "خانه", "خانه وای‌فای", "خانه شبکه"],
  ),
  e(
    "network-ssid-add",
    "افزودن نام شبکه",
    "network",
    "شبکه",
    ["wifi", "wi-fi", "ssid", "network name", "add", "home", "home wifi", "Add network name", "Network", "افزودن نام شبکه", "شبکه", "وای‌فای", "شبکه نام", "افزودن", "خانه", "خانه وای‌فای"],
  ),
  e(
    "network-advanced",
    "پیشرفته",
    "network",
    "شبکه",
    ["advanced", "port", "proxy", "dht", "upnp", "blocklist", "torrent", "peers", "Advanced", "Network", "پیشرفته", "شبکه", "درگاه", "پروکسی", "تورنت", "همتایان"],
  ),
  e(
    "network-port",
    "درگاه ورودی",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["port", "listening", "firewall", "peers", "connection", "Incoming port", "Advanced network", "Connection", "درگاه ورودی", "شبکهٔ پیشرفته", "اتصال", "درگاه", "همتایان"],
    "اتصال",
    {lead: ["port"]},
  ),
  e(
    "network-upnp",
    "UPnP",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["router", "port", "forward", "open port", "firewall", "upnp", "port forwarding", "UPnP", "Advanced network", "Connection", "شبکهٔ پیشرفته", "اتصال", "درگاه", "جلو", "باز کردن درگاه"],
    "اتصال",
  ),
  e(
    "network-dht",
    "DHT",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["peers", "trackers", "distributed", "find peers", "torrent", "DHT", "Advanced network", "Connection", "شبکهٔ پیشرفته", "اتصال", "همتایان", "ردیاب‌ها", "تورنت"],
    "اتصال",
  ),
  e(
    "network-lsd",
    "کشف همتای محلی",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["lan", "wifi", "wi-fi", "local", "peers", "discovery", "Local peer discovery", "Advanced network", "Connection", "کشف همتای محلی", "شبکهٔ پیشرفته", "اتصال", "وای‌فای", "محلی", "همتایان", "کشف"],
    "اتصال",
  ),
  e(
    "network-proxy-enable",
    "پروکسی SOCKS5",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["proxy", "socks", "socks5", "tunnel", "vpn", "SOCKS5 proxy", "Advanced network", "Proxy", "پروکسی SOCKS5", "شبکهٔ پیشرفته", "پروکسی"],
    "پروکسی",
  ),
  e(
    "network-proxy-host",
    "میزبان",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["proxy", "socks", "address", "ip", "server", "hostname", "Host", "Advanced network", "Proxy", "میزبان", "شبکهٔ پیشرفته", "پروکسی", "نشانی"],
    "پروکسی",
  ),
  e(
    "network-proxy-port",
    "درگاه",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["proxy", "socks", "number", "Port", "Advanced network", "Proxy", "درگاه", "شبکهٔ پیشرفته", "پروکسی", "عدد"],
    "پروکسی",
  ),
  e(
    "network-proxy-user",
    "نام کاربری",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["proxy", "socks", "login", "user", "account", "Username", "Advanced network", "Proxy", "نام کاربری", "شبکهٔ پیشرفته", "پروکسی", "ورود", "حساب"],
    "پروکسی",
  ),
  e(
    "network-proxy-pass",
    "گذرواژه",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["proxy", "socks", "login", "secret", "pass", "Password", "Advanced network", "Proxy", "گذرواژه", "شبکهٔ پیشرفته", "پروکسی", "ورود"],
    "پروکسی",
  ),
  e(
    "network-encryption",
    "رمزگذاری اتصال‌های همتا",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["encryption", "encrypt", "obfuscate", "scramble", "provider", "isp", "throttle", "require", "peers", "encrypt torrents", "encrypted", "what is encryption", "protocol encryption", "hide torrents", "private", "Encrypt peer connections", "Advanced network", "Encryption", "رمزگذاری اتصال‌های همتا", "شبکهٔ پیشرفته", "رمزگذاری", "ارائه‌دهنده", "محدود کردن", "همتایان", "رمزگذاری تورنت‌ها", "چه است رمزگذاری", "پنهان تورنت‌ها", "خصوصی"],
    "رمزگذاری",
  ),
  e(
    "network-ip-blocklist",
    "مسدود کردن نشانی‌های بد",
    "network-advanced",
    "شبکهٔ پیشرفته",
    ["ip filter", "blocklist", "block list", "peers", "firewall", "ip", "file", "block listed ips", "bad ips", "Block bad addresses", "Advanced network", "IP blocklist", "مسدود کردن نشانی‌های بد", "شبکهٔ پیشرفته", "فهرست مسدودی IP", "مسدود فهرست", "همتایان", "فایل"],
    "فهرست مسدودی IP",
  ),

  // Notifications
  e(
    "notifications-finished",
    "هشدار دانلودهای تمام‌شده",
    "notifications",
    "اعلان‌ها",
    [
      "alerts",
      "notify",
      "sound",
      "banner",
      "complete",
      "done",
      "finished",
      "downloads",
      "notifs",
      "notifications",
      "vibrate",
      "vibration",
      "silent",
      "mute",
      "ringtone",
      "alert sound", "Finished-download alerts", "Notifications", "هشدار دانلودهای تمام‌شده", "اطلاع‌رسانی‌ها", "اطلاع‌رسانی", "نوتیفیکیشن", "هشدارها", "صدا", "تمام‌شده", "دانلودها", "لرزش", "بی‌صدا", "زنگ",
    ],
    // "Downloads in notifications" has the word in its title; the shorthand still means the alerts first.
    undefined, { lead: ["notifs"] },
  ),
  e(
    "notifications-progress",
    "پیشرفت زنده در نوار وضعیت",
    "notifications",
    "اعلان‌ها",
    ["progress", "status bar", "ongoing", "persistent", "download progress", "live", "notifs", "notifications", "background", "in the background", "running in background", "Live progress in status bar", "Notifications", "پیشرفت زنده در نوار وضعیت", "اطلاع‌رسانی‌ها", "پیشرفت", "وضعیت نوار", "دانلود پیشرفت", "زنده"],
    undefined,
    {lead: ["background"]},
  ),
  e(
    "notifications-downloads",
    "دانلودها در اعلان‌ها",
    "notifications",
    "اعلان‌ها",
    ["one summary", "one per download", "each download", "grouped", "shade", "progress", "calm", "many notifications", "Downloads in notifications", "Notifications", "دانلودها در اطلاع‌رسانی‌ها", "اطلاع‌رسانی‌ها", "هر دانلود", "پیشرفت", "چند اطلاع‌رسانی‌ها"],
  ),
  e(
    "notifications-big-own",
    "اعلان جدا برای دانلودهای بزرگ",
    "notifications",
    "اعلان‌ها",
    ["big", "large", "1 GB", "own notification", "follow", "separate", "Own notification for big downloads", "Notifications", "اطلاع‌رسانی جداگانه برای دانلودهای بزرگ", "اطلاع‌رسانی‌ها", "بزرگ", "خود اطلاع‌رسانی", "جداگانه"],
  ),

  // Power
  e(
    "power-charging-only",
    "فقط هنگام شارژ",
    "power",
    "برق و باتری",
    ["battery", "charging", "plug", "power", "charger", "wall", "plugged in", "plugged in charging", "Charging only", "Power", "فقط هنگام شارژ", "برق و باتری", "باتری", "شارژ", "برق", "وصل به برق"],
    undefined,
    {lead: ["plugged", "plugged in"]},
  ),
  e(
    "video-sites-keep-working",
    "سایت‌های ویدیو را کارآمد نگه دار",
    "video-sites",
    "سایت‌های ویدیو",
    ["youtube", "yt-dlp", "ytdlp", "video sites", "update", "automatic", "daily", "instagram", "x", "twitter", "Keep video sites working", "youtube not working", "video sites not working", "Video sites", "Keeping video sites working", "سایت‌های ویدیو را کارآمد نگه دار", "سایت‌های ویدیو", "کارکرد سایت‌های ویدیو", "ویدیو سایت‌ها", "به‌روزرسانی"],
    "کارکرد سایت‌های ویدیو",
  ),
  e(
    "video-sites-update-mobile",
    "به‌روزرسانی روی دادهٔ همراه",
    "video-sites",
    "سایت‌های ویدیو",
    ["youtube", "yt-dlp", "video sites", "update", "cellular", "metered", "data", "mobile", "Update on mobile data", "Video sites", "Keeping video sites working", "به‌روزرسانی روی دادهٔ همراه", "سایت‌های ویدیو", "کارکرد سایت‌های ویدیو", "ویدیو سایت‌ها", "به‌روزرسانی", "دادهٔ همراه", "داده", "همراه"],
    "کارکرد سایت‌های ویدیو",
  ),
  e(
    "video-sites-helper",
    "دستیار سایت ویدیو",
    "video-sites",
    "سایت‌های ویدیو",
    ["youtube", "yt-dlp", "ytdlp", "video sites", "update", "version", "check now", "refused", "instagram", "x", "twitter", "video site reader", "reader", "helper", "Video site helper", "Video sites", "Keeping video sites working", "دستیار سایت ویدیو", "سایت‌های ویدیو", "کارکرد سایت‌های ویدیو", "ویدیو سایت‌ها", "به‌روزرسانی", "نسخه", "دستیار"],
    "کارکرد سایت‌های ویدیو",
  ),
  e(
    "downloads-close-when-done",
    "بستن پس از پایان",
    "downloads",
    "افزودن و پایان",
    ["exit", "quit", "shut down", "battery", "stop", "finish", "Close when done", "Adding and finishing", "When downloads finish", "بستن پس از پایان", "افزودن و پایان", "وقتی دانلودها تمام می‌شوند", "باتری", "توقف"],
    "وقتی دانلودها تمام می‌شوند",
  ),
  e(
    "downloads-resume-restart",
    "ادامه پس از راه‌اندازی دوباره",
    "downloads",
    "افزودن و پایان",
    ["restart", "reboot", "continue", "startup", "resume", "Resume after restart", "Adding and finishing", "When downloads finish", "ادامه پس از راه‌اندازی دوباره", "افزودن و پایان", "وقتی دانلودها تمام می‌شوند", "راه‌اندازی دوباره", "شروع", "ادامه"],
    "وقتی دانلودها تمام می‌شوند",
  ),
  e(
    "power-pause-below",
    "توقف زیر",
    "power",
    "برق و باتری",
    ["battery", "cutoff", "low battery", "percent", "power", "threshold", "Pause below", "Power", "توقف زیر", "برق و باتری", "باتری", "پایین باتری", "برق"],
  ),

  // Scheduling
  e(
    "scheduling-use",
    "استفاده از زمان‌بندی",
    "scheduling",
    "زمان‌بندی",
    ["timer", "time", "times", "pause", "slow", "set times", "automatic", "schedule", "downloads", "timetable", "time of day", "Use a schedule", "Scheduling", "استفاده از زمان‌بندی", "زمان‌بندی", "زمان", "توقف", "کند", "دانلودها", "زمان روز"],
  ),
  e(
    "scheduling-night",
    "فقط شب‌ها دانلود کن",
    "scheduling",
    "زمان‌بندی",
    ["night", "time", "sleep", "evening", "morning", "pause daytime", "preset", "Only download at night", "Scheduling", "فقط شب‌ها دانلود کن", "زمان‌بندی", "شب", "زمان", "پیش‌تنظیم"],
  ),
  e(
    "scheduling-add-rule",
    "افزودن قانون",
    "scheduling",
    "زمان‌بندی",
    ["rule", "time", "limit", "pause", "new rule", "speed", "Add rule", "Scheduling", "Rules", "افزودن قانون", "زمان‌بندی", "قانون‌ها", "قانون", "زمان", "محدودیت", "توقف", "تازه قانون", "سرعت"],
    "قانون‌ها",
  ),

  // Search sources
  e(
    "search-adult",
    "نمایش منابع بزرگسال",
    "search-providers",
    "منابع جستجو",
    ["adult", "nsfw", "18+", "explicit", "porn", "sources", "hide", "adult sites", "porn sites", "block", "Show adult sources", "Search sources", "What sources to show", "نمایش منابع بزرگسال", "منابع جست‌وجو", "کدام منابع نشان داده شوند", "بزرگسال", "منابع", "پنهان", "بزرگسال سایت‌ها", "مسدود"],
    "کدام منابع نشان داده شوند",
  ),
  e(
    "search-adult-in-all",
    "گنجاندن نتایج بزرگسال در «همه»",
    "search-providers",
    "منابع جستجو",
    ["adult", "nsfw", "porn", "18+", "explicit", "all", "mixed", "chip", "results", "Include adult results in All", "Search sources", "What sources to show", "گنجاندن نتایج بزرگسال در «همه»", "منابع جست‌وجو", "کدام منابع نشان داده شوند", "بزرگسال", "همه", "نتایج"],
    "کدام منابع نشان داده شوند",
  ),
  e(
    "search-warn-unsafe",
    "هشدار دربارهٔ منابع پرخطر",
    "search-providers",
    "منابع جستجو",
    ["warning", "unsafe", "malware", "virus", "fake", "harmful", "safety", "risky", "Warn about risky sources", "Search sources", "What sources to show", "هشدار دربارهٔ منابع پرخطر", "منابع جست‌وجو", "کدام منابع نشان داده شوند", "هشدار", "پرخطر"],
    "کدام منابع نشان داده شوند",
  ),
  e(
    "search-clear-checks",
    "پاک کردن گذرهای بررسی ربات",
    "search-providers",
    "منابع جستجو",
    ["cloudflare", "captcha", "check", "clearance", "site", "i'm not a robot", "not a robot", "robot", "passes", "clear site checks", "Clear robot-check passes", "Search sources", "What sources to show", "پاک کردن گذرهای بررسی ربات", "منابع جست‌وجو", "کدام منابع نشان داده شوند", "بررسی", "سایت"],
    "کدام منابع نشان داده شوند",
  ),
  e(
    "search-wait-slow",
    "صبر برای منابع کند",
    "search-providers",
    "منابع جستجو",
    ["timeout", "slow", "seconds", "wait", "time", "delay", "speed", "Wait for slow sources", "Search sources", "How search behaves", "صبر برای منابع کند", "منابع جست‌وجو", "رفتار جست‌وجو", "کند", "ثانیه", "صبر", "زمان", "سرعت"],
    "رفتار جست‌وجو",
  ),
  e(
    "search-results-per-source",
    "نتایج هر منبع",
    "search-providers",
    "منابع جستجو",
    ["limit", "count", "how many", "number", "results", "max", "per site", "per source", "Results per source", "Search sources", "How search behaves", "نتایج هر منبع", "منابع جست‌وجو", "رفتار جست‌وجو", "محدودیت", "شمارش", "چطور چند", "عدد", "نتایج", "بیشینه", "هر سایت", "هر منبع"],
    "رفتار جست‌وجو",
  ),
  e(
    "search-trusted-uploaders",
    "فقط بارگذاران مورد اعتماد",
    "search-providers",
    "منابع جستجو",
    ["trusted", "vip", "fake", "malware", "pirate bay", "tpb", "safe", "uploader", "Trusted uploaders only", "Search sources", "How search behaves", "فقط بارگذاران مورد اعتماد", "منابع جست‌وجو", "رفتار جست‌وجو", "مورد اعتماد"],
    "رفتار جست‌وجو",
  ),
  e(
    "search-hide-dead",
    "پنهان کردن تورنت‌های مرده",
    "search-providers",
    "منابع جستجو",
    ["seeds", "seeders", "dead", "no seeders", "unseeded", "results", "empty", "filter", "Hide dead torrents", "Search sources", "How search behaves", "پنهان کردن تورنت‌های مرده", "منابع جست‌وجو", "رفتار جست‌وجو", "مرده", "نتایج", "پالایش"],
    "رفتار جست‌وجو",
  ),
  e(
    "search-category",
    "نمایش منابع برای",
    "search-providers",
    "منابع جستجو",
    ["category", "movies", "tv", "anime", "music", "apps", "filter", "type", "only movies", "only", "Show sources for", "Search sources", "نمایش منابع برای", "منابع جست‌وجو", "دسته", "فیلم‌ها", "انیمه", "موسیقی", "پالایش", "نوع", "فقط فیلم‌ها", "فقط"],
    "نمایش منابع برای",
  ),
  e(
    "search-name-lines",
    "خط‌های نام نتیجه",
    "search-providers",
    "منابع جستجو",
    ["name", "title", "lines", "wrap", "filename", "results", "list", "compact", "two lines", "cut off", "cut", "truncated", "Result name lines", "Search sources", "Results", "خط‌های نام نتیجه", "منابع جست‌وجو", "نتایج", "نام", "خط‌ها", "فهرست", "فشرده"],
    "نتایج",
  ),
  e(
    "search-jackett",
    "اتصال Jackett یا Prowlarr",
    "search-providers",
    "منابع جستجو",
    ["jackett", "prowlarr", "torznab", "indexer", "api key", "private tracker", "own server", "tracker", "Connect Jackett or Prowlarr", "Search sources", "Your own indexer", "اتصال Jackett یا Prowlarr", "منابع جست‌وجو", "نمایه‌ساز خودتان", "جکت", "پرولر", "API کلید", "خصوصی ردیاب", "ردیاب"],
    "نمایه‌ساز خودتان",
  ),

  // Speed & queue
  e(
    "speed-download-limit",
    "محدودیت دانلود",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["bandwidth", "throttle", "cap", "limit", "speed", "download speed", "speed limit", "kbps", "mbps", "slow down", "Download limit", "Speed and sharing", "Speed", "محدودیت دانلود", "سرعت و اشتراک‌گذاری", "سرعت", "محدودیت سرعت", "پهنای باند", "محدود کردن", "محدودیت", "دانلود سرعت"],
    "سرعت",
  ),
  e(
    "speed-upload-limit",
    "محدودیت بارگذاری",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["bandwidth", "throttle", "cap", "limit", "speed", "upload speed", "speed limit", "seed", "share", "kbps", "mbps", "Upload limit", "Speed and sharing", "Speed", "محدودیت بارگذاری", "سرعت و اشتراک‌گذاری", "سرعت", "پهنای باند", "محدود کردن", "محدودیت", "بارگذاری سرعت", "اشتراک‌گذاری"],
    "سرعت",
  ),
  e(
    "speed-connections",
    "اتصال‌های هر تورنت",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["peers", "threads", "connections", "speed", "parallel", "per torrent", "more", "more connections", "Connections per torrent", "Speed and sharing", "Speed", "اتصال‌های هر تورنت", "سرعت و اشتراک‌گذاری", "سرعت", "همتایان", "اتصال‌ها", "هر تورنت", "بیشتر", "بیشتر اتصال‌ها"],
    "سرعت",
  ),
  e(
    "speed-active-downloads",
    "دانلودهای فعال",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["queue", "at a time", "concurrent", "simultaneous", "max", "parallel", "downloads", "at once", "downloads at once", "Active downloads", "Speed and sharing", "Queue", "دانلودهای فعال", "سرعت و اشتراک‌گذاری", "صف", "زمان", "بیشینه", "دانلودها", "یک بار", "دانلودها یک بار"],
    "صف",
    {lead: ["how many at once"]},
  ),
  e(
    "speed-peer-timeout",
    "رها کردن تورنت گیرکرده پس از",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["timeout", "peers", "stalled", "stuck", "waiting", "no one sharing", "never starts", "give up", "queue", "stop waiting for peers after", "stop waiting", "Give up on a stuck torrent after", "Speed and sharing", "Queue", "رها کردن تورنت گیرکرده پس از", "سرعت و اشتراک‌گذاری", "صف", "همتایان", "گیرکرده", "دادن"],
    "صف",
  ),
  e(
    "speed-sharing-at-once",
    "اشتراک‌گذاری هم‌زمان",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["queue", "seeding", "seed", "upload", "share", "at a time", "concurrent", "Sharing at once", "Speed and sharing", "Queue", "اشتراک‌گذاری هم‌زمان", "سرعت و اشتراک‌گذاری", "صف", "اشتراک‌گذاری", "بارگذاری", "زمان"],
    "صف",
  ),
  e(
    "speed-upload-until-shared",
    "اشتراک تا وقتی N برابر حجم بارگذاری کرده‌ام",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["ratio", "seed ratio", "share ratio", "upload", "seeding", "share", "stop seeding", "stop uploading when done", "upload until shared", "Share until I have uploaded N× the size", "Speed and sharing", "Queue", "اشتراک تا وقتی N برابر حجم بارگذاری کرده‌ام", "سرعت و اشتراک‌گذاری", "صف", "نسبت", "اشتراک‌گذاری نسبت", "بارگذاری", "اشتراک‌گذاری", "توقف اشتراک‌گذاری", "توقف در حال بارگذاری وقتی انجام شد"],
    "صف",
  ),
  e(
    "speed-share-for",
    "اشتراک حداکثر تا",
    "speed",
    "سرعت و اشتراک‌گذاری",
    ["seed time", "seeding", "hours", "minutes", "upload", "time", "stop sharing", "stop seeding", "stop uploading", "Share for at most", "Speed and sharing", "Queue", "اشتراک حداکثر تا", "سرعت و اشتراک‌گذاری", "صف", "اشتراک‌گذاری زمان", "اشتراک‌گذاری", "ساعت", "دقیقه", "بارگذاری", "زمان", "توقف اشتراک‌گذاری", "توقف در حال بارگذاری"],
    "صف",
    {lead: ["stop seeding","stop sharing","stop uploading"]},
  ),

  // Storage
  e(
    "storage-folder",
    "پوشهٔ دانلود",
    "storage",
    "فضای ذخیره‌سازی",
    ["folder", "location", "sd card", "path", "directory", "save", "where", "storage", "default folder", "Download folder", "Storage", "پوشهٔ دانلود", "فضای ذخیره‌سازی", "پوشه", "محل ذخیره", "مسیر دانلود", "مکان", "کارت حافظه کارت", "مسیر", "ذخیره", "کجا", "پیش‌فرض پوشه"],
    undefined,
    {lead: ["folder","where do downloads go"]},
  ),
  e(
    "storage-change",
    "تغییر پوشه",
    "storage",
    "فضای ذخیره‌سازی",
    ["folder", "location", "sd card", "path", "directory", "pick", "choose", "browse", "where", "files", "where files go", "move downloads", "Change folder", "Storage", "تغییر پوشه", "فضای ذخیره‌سازی", "پوشه", "مکان", "کارت حافظه کارت", "مسیر", "انتخاب", "کجا", "فایل‌ها", "کجا فایل‌ها", "جابه‌جایی دانلودها"],
  ),
  e(
    "storage-default",
    "استفاده از پوشهٔ پیش‌فرض",
    "storage",
    "فضای ذخیره‌سازی",
    ["folder", "location", "reset", "default", "path", "Use default folder", "Storage", "استفاده از پوشهٔ پیش‌فرض", "فضای ذخیره‌سازی", "پوشه", "مکان", "پیش‌فرض", "مسیر"],
  ),
  e(
    "storage-sort-by-type",
    "مرتب‌سازی بر اساس نوع",
    "storage",
    "فضای ذخیره‌سازی",
    ["subfolders", "folders", "sort", "organize", "organise", "categories", "type", "videos folder", "music folder", "documents", "apps", "archives", "1dm", "adm", "subfolder", "folder", "videos", "music", "images", "other", "sort downloads", "sort files", "organise files", "organize files", "organise downloads", "organize downloads", "sort my downloads", "file types", "tidy", "auto folders", "Sort by type", "Storage", "مرتب‌سازی بر پایهٔ نوع", "فضای ذخیره‌سازی", "مرتب‌سازی", "دسته‌ها", "نوع", "ویدیوها پوشه", "موسیقی پوشه", "پوشه", "ویدیوها", "موسیقی", "دیگر", "مرتب‌سازی دانلودها", "مرتب‌سازی فایل‌ها", "مرتب‌سازی من دانلودها"],
  ),
  e(
    "storage-type-folders",
    "پوشه‌های نوع فایل",
    "storage",
    "فضای ذخیره‌سازی",
    ["rename folder", "folders", "type folders", "sort by type", "videos", "music", "documents", "archives", "apps", "images", "other", "rename", "subfolder", "music folder", "videos folder", "rename videos", "folder names", "Type folders", "Storage", "پوشه‌های نوع فایل", "فضای ذخیره‌سازی", "تغییر نام پوشه", "ویدیوها", "موسیقی", "دیگر", "تغییر نام", "موسیقی پوشه", "ویدیوها پوشه", "تغییر نام ویدیوها"],
    "پوشه‌های نوع فایل",
  ),
  e(
    "downloads-add-without-asking",
    "افزودن بدون پرسش",
    "downloads",
    "افزودن و پایان",
    ["magnet", "torrent", "share", "quick add", "confirm", "skip", "shared links", "file links", "Add without asking", "Adding and finishing", "Adding downloads", "افزودن بدون پرسش", "افزودن و پایان", "افزودن دانلود", "مگنت", "تورنت", "اشتراک‌گذاری", "فایل لینک‌ها"],
    "افزودن دانلود",
  ),

  // Watches
  e(
    "watch-risky-sources",
    "دانلود از منابع پرخطر",
    "watch",
    "زیرنظرها",
    ["risky", "unsafe", "malware", "fake", "pirate bay", "notification", "download button", "watch", "Download from risky sources", "Watches", "دانلود از منابع پرخطر", "زیر نظر گرفته‌ها", "پرخطر", "اطلاع‌رسانی", "زیر نظر گرفتن"],
  ),
  e(
    "watch-mobile-data",
    "استفاده از دادهٔ موبایل",
    "watch",
    "زیرنظرها",
    ["wifi", "wi-fi", "cellular", "data", "metered", "check", "watch", "Use mobile data", "Watches", "استفاده از دادهٔ همراه", "زیر نظر گرفته‌ها", "وای‌فای", "دادهٔ همراه", "داده", "بررسی", "زیر نظر گرفتن"],
  ),
  e(
    "watch-interval",
    "بررسی در هر",
    "watch",
    "زیرنظرها",
    ["interval", "hours", "how often", "frequency", "watch", "timer", "Check every", "Watches", "بررسی هر", "زیر نظر گرفته‌ها", "بازه", "ساعت", "زیر نظر گرفتن"],
  ),
  e(
    "watch-list",
    "زیرنظرها",
    "watch",
    "زیرنظرها",
    ["watch", "titles", "new copies", "notify", "alerts", "search", "new episodes", "episodes", "Watches", "زیر نظر گرفته‌ها", "زیر نظر", "پایش", "زیر نظر گرفتن", "هشدارها", "جست‌وجو", "تازه قسمت‌ها", "قسمت‌ها"],
  ),
  e(
    "storage-hide-gallery",
    "پنهان از گالری",
    "storage",
    "فضای ذخیره‌سازی",
    ["photos", "gallery", "video", "media", "pictures", "scan", "hide", "apps", "Hide from gallery", "Storage", "پنهان از گالری", "فضای ذخیره‌سازی", "گالری", "ویدیو", "پنهان"],
  ),
  e(
    "downloads-offer-links",
    "پیشنهاد دانلود لینک‌های کپی‌شده",
    "downloads",
    "افزودن و پایان",
    ["clipboard", "copied", "copy", "paste", "links", "magnet", "share", "ask", "Offer to download copied links", "Adding and finishing", "Adding downloads", "پیشنهاد دانلود لینک‌های کپی‌شده", "افزودن و پایان", "افزودن دانلود", "کپی", "حافظه موقت", "کلیپ‌بورد", "حافظهٔ موقت", "چسباندن", "لینک‌ها", "مگنت", "اشتراک‌گذاری", "پرسیدن"],
    "افزودن دانلود",
  ),
  e(
    "downloads-parts",
    "بخش‌های هر دانلود",
    "downloads",
    "افزودن و پایان",
    ["parts", "threads", "split", "segments", "connections", "faster", "speed", "link", "Parts per download", "Adding and finishing", "Link downloads", "بخش‌های هر دانلود", "افزودن و پایان", "دانلود لینک", "بخش‌ها", "اتصال‌ها", "سریع‌تر", "سرعت", "لینک"],
    "دانلود لینک",
  ),
  e(
    "downloads-stream-chunks",
    "تکه‌های پخش ویدیو هم‌زمان",
    "downloads",
    "افزودن و پایان",
    ["stream", "chunks", "segments", "hls", "dash", "video", "faster", "speed", "memory", "parallel", "Video stream chunks at once", "Adding and finishing", "Link downloads", "تکه‌های پخش ویدیو هم‌زمان", "افزودن و پایان", "دانلود لینک", "پخش", "تکه‌ها", "ویدیو", "سریع‌تر", "سرعت"],
    "دانلود لینک",
  ),
  e(
    "downloads-retry",
    "تلاش دوبارهٔ دانلودهای ناموفق",
    "downloads",
    "افزودن و پایان",
    ["retry", "again", "failed", "fail", "tries", "attempts", "error", "auto retry", "Retry failed downloads", "Adding and finishing", "Link downloads", "تلاش دوبارهٔ دانلودهای ناموفق", "افزودن و پایان", "دانلود لینک", "تلاش دوباره", "دوباره", "ناموفق", "خودکار تلاش دوباره"],
    "دانلود لینک",
  ),
  e(
    "downloads-keep-trying",
    "به تلاش ادامه بده",
    "downloads",
    "افزودن و پایان",
    ["retry", "keep", "tries", "forever", "stop", "no peers", "after 3 tries", "Keep trying", "Adding and finishing", "Link downloads", "به تلاش ادامه بده", "افزودن و پایان", "دانلود لینک", "تلاش دوباره", "نگه داشتن", "توقف", "نه همتایان"],
    "دانلود لینک",
  ),
  e(
    "licenses-read",
    "خواندن متن مجوز",
    "licenses",
    "مجوزها",
    ["licence", "license", "gpl", "terms", "legal", "copyright", "Read the licence", "Licences", "خواندن متن مجوز", "مجوزها", "مجوز"],
  ),
  e(
    "licenses-built-with",
    "ساخته‌شده با",
    "licenses",
    "مجوزها",
    ["libraries", "packages", "credits", "dependencies", "open source", "software", "Built with", "Licences", "ساخته‌شده با", "مجوزها", "باز کردن منبع"],
  ),
  e(
    "about-open-source-licence",
    "مجوز متن‌باز",
    "about",
    "درباره",
    ["licence", "license", "gpl", "gpl-3.0", "legal", "open source", "Open-source licence", "About", "مجوز متن‌باز", "درباره", "مجوز", "لایسنس", "GPL", "باز کردن منبع"],
  ),
  e(
    "about-source-code",
    "بر پایهٔ Maglev ساختهٔ Harsh (Kaos599)",
    "about",
    "درباره",
    ["github", "code", "repo", "source", "open source", "Source code on GitHub", "About", "بر پایهٔ Maglev ساختهٔ Harsh (Kaos599)", "درباره", "کد منبع", "گیت‌هاب", "سازنده", "کد", "منبع", "باز کردن منبع"],
  ),
  e(
    "whats-new-latest",
    "یادداشت‌های انتشار",
    "whats-new",
    "یادداشت‌های انتشار",
    ["what's new", "whats new", "changelog", "release notes", "changes", "new", "version", "update", "Release notes", "یادداشت‌های انتشار", "تازه‌ها تازه", "انتشار یادداشت‌ها", "تازه", "نسخه", "به‌روزرسانی"],
  ),

  // Swipe, file icons, tab swipe, stats backup, crash report, rule editor
  e(
    "appearance-swipe-actions",
    "کشیدن برای توقف یا حذف",
    "interface",
    "ظاهر",
    ["swipe", "gesture", "slide", "pause", "resume", "remove", "delete", "transfers", "downloads", "list", "Swipe to pause or remove", "Appearance", "کشیدن برای توقف یا حذف", "ظاهر", "کشیدن", "حرکت", "توقف", "ادامه", "حذف", "انتقال‌ها", "دانلودها", "فهرست"],
  ),
  e(
    "appearance-file-icons",
    "نمایش آیکن نوع فایل در انتقال‌ها",
    "interface",
    "ظاهر",
    ["file icon", "file type", "icon", "icons", "media", "video", "audio", "kind of file", "transfers", "downloads", "Show file type icons in Transfers", "Appearance", "نمایش آیکن نوع فایل در انتقال‌ها", "ظاهر", "فایل آیکن", "فایل نوع", "آیکن", "ویدیو", "صدا", "انتقال‌ها", "دانلودها"],
  ),
  e(
    "browser-dark-pages",
    "صفحه‌های تیره",
    "browser-general",
    "مرورگر ‹ عمومی",
    ["dark", "night", "pages", "websites", "theme", "dark mode", "darken", "browser", "Dark pages", "Browser · General", "Pages", "صفحه‌های تیره", "مرورگر ‹ عمومی", "صفحه‌ها", "تیره", "دارک", "شب", "وب‌سایت‌ها", "تم", "تیره حالت", "مرورگر"],
    "صفحه‌ها",
  ),
  e(
    "browser-start-frequent",
    "نمایش سایت‌های پرتکرار",
    "browser-start",
    "مرورگر ‹ صفحهٔ آغاز",
    ["start page", "frequent", "often visited", "most visited", "top sites", "history", "tiles", "home", "Show often visited sites", "Browser · Start page", "On a blank tab", "نمایش سایت‌های پرمراجعه", "مرورگر ‹ صفحهٔ شروع", "در زبانهٔ خالی", "شروع صفحه", "پرمراجعه", "تاریخچه", "خانه"],
    "در زبانهٔ خالی",
  ),
  e(
    "browser-start-bookmarks",
    "نمایش نشانک‌ها",
    "browser-start",
    "مرورگر ‹ صفحهٔ آغاز",
    ["start page", "bookmarks", "saved pages", "tiles", "favourites", "favorites", "home", "Show bookmarks", "Browser · Start page", "On a blank tab", "نمایش نشانک‌ها", "مرورگر ‹ صفحهٔ شروع", "در زبانهٔ خالی", "شروع صفحه", "نشانک‌ها", "ذخیره‌شده صفحه‌ها", "خانه"],
    "در زبانهٔ خالی",
  ),
  e(
    "browser-block-lists",
    "فهرست‌های پالایه",
    "browser-blocking",
    "مرورگر ‹ تبلیغات و پنجره‌های بازشو",
    ["block list", "blocklist", "filter lists", "easylist", "ublock", "hosts", "trackers", "lists", "update", "filter", "Filter lists", "Browser · Ads and pop-ups", "Ads", "فهرست‌های پالایش", "مرورگر ‹ تبلیغ‌ها و پنجره‌های بازشو", "تبلیغ‌ها", "مسدود فهرست", "پالایش فهرست‌ها", "ردیاب‌ها", "فهرست‌ها", "به‌روزرسانی", "پالایش"],
    "تبلیغات",
  ),
  e(
    "browser-hide-small",
    "پنهان‌کردن فایل‌های کوچک در «یافتن ویدیوها»",
    "browser-more",
    "مرورگر ‹ فایل‌های یافت‌شده و امنیت",
    ["hide small", "small files", "videos", "find videos", "found files", "audio", "images", "icons", "tray", "size", "Hide small files in Find videos", "Browser · Found files and security", "Found files", "پنهان کردن فایل‌های کوچک در «پیدا کردن ویدیوها»", "مرورگر ‹ فایل‌های پیداشده و امنیت", "فایل‌های پیداشده", "پنهان کوچک", "کوچک فایل‌ها", "ویدیوها", "پیداشده فایل‌ها", "صدا", "اندازه"],
    "فایل‌های یافت‌شده",
  ),
  e(
    "video-sites-share-action",
    "وقتی لینکی به اشتراک می‌گذارید",
    "video-sites",
    "سایت‌های ویدیو",
    ["share", "quick card", "skip card", "download right away", "one tap", "instant", "without asking", "share sheet", "share link", "snaptube", "When you share a link", "Video sites", "وقتی لینکی را به اشتراک می‌گذارید", "سایت‌های ویدیو", "اشتراک‌گذاری", "اشتراک‌گذاری لینک"],
  ),
  e(
    "video-sites-type",
    "ذخیره به‌صورت",
    "video-sites",
    "سایت‌های ویدیو",
    ["video", "audio", "music", "sound only", "m4a", "default", "quick card", "youtube", "mp3", "download saves", "music only", "save as mp3", "video or audio", "podcast", "extract audio", "Save as", "Video sites", "ذخیره به‌صورت", "سایت‌های ویدیو", "ویدیو", "صدا", "موسیقی", "صدا فقط", "پیش‌فرض", "موسیقی فقط", "ویدیو یا صدا"],
  ),
  e(
    "video-sites-audio-quality",
    "کیفیت صدا",
    "video-sites",
    "سایت‌های ویدیو",
    ["sound", "sound quality", "music", "song", "songs", "bitrate", "kbps", "160 kbps", "128 kbps", "96 kbps", "64 kbps", "best audio", "smallest", "audio", "podcast", "mp3 quality", "youtube music", "quality", "Audio quality", "Video sites", "کیفیت صدا", "سایت‌های ویدیو", "صدا", "صدا کیفیت", "موسیقی", "کیفیت"],
    undefined,
    {lead: ["audio quality", "sound quality", "mp3 quality"]},
  ),
  e(
    "video-sites-audio-format",
    "قالب صدا",
    "video-sites",
    "سایت‌های ویدیو",
    ["format", "best quality", "highest quality", "best audio", "sound", "music", "song", "songs", "mp3", "opus", "m4a", "aac", "original", "webm", "ogg", "audio", "save as mp3", "convert", "podcast", "Audio format", "Video sites", "قالب صدا", "سایت‌های ویدیو", "قالب", "صدا", "موسیقی"],
    undefined,
    {lead: ["mp3", "format", "audio format", "opus", "m4a"]},
  ),
  e(
    "video-sites-mp3-bitrate",
    "نرخ بیت MP3",
    "video-sites",
    "سایت‌های ویدیو",
    ["mp3", "bitrate", "kbps", "320", "256", "192", "128", "96", "variable", "vbr", "cbr", "sound", "music", "song", "audio", "quality", "MP3 bitrate", "Video sites", "نرخ بیت MP3", "سایت‌های ویدیو", "صدا", "موسیقی", "کیفیت"],
    undefined,
    {lead: ["mp3 bitrate", "bitrate"]},
  ),
  e(
    "video-sites-quality",
    "کیفیت ویدیو",
    "video-sites",
    "سایت‌های ویدیو",
    ["quality", "resolution", "2160p", "4k", "1440p", "1080p", "720p", "480p", "360p", "hd", "stream", "streams", "ask", "video links", "youtube", "default quality", "ask each time", "always ask", "best quality", "highest quality", "preferred quality", "max quality", "high definition", "full hd", "ultra hd", "8k", "Video quality", "Video sites", "کیفیت ویدیو", "سایت‌های ویدیو", "یوتیوب", "کیفیت", "پخش", "پرسیدن", "ویدیو لینک‌ها", "پیش‌فرض کیفیت", "پرسیدن هر زمان", "همیشه پرسیدن", "بیشینه کیفیت"],
    undefined,
    {lead: ["always ask", "ask each time", "best quality"]},
  ),
  e(
    "video-sites-sound-language",
    "زبان صدا",
    "video-sites",
    "سایت‌های ویدیو",
    ["dub", "dubbed", "original", "language", "phone language", "audio track", "youtube", "anime", "japanese", "subtitles or dub", "Sound language", "Video sites", "زبان صدا", "سایت‌های ویدیو", "زبان", "انیمه"],
  ),
  e(
    "video-sites-sign-in",
    "سایت‌هایی که از حسابتان استفاده می‌کنند",
    "video-sites",
    "سایت‌های ویدیو",
    ["sign in", "signed in", "login", "log in", "account", "cookies", "private video", "age restricted", "age-restricted", "age", "members", "members-only", "bot", "confirm", "youtube", "instagram", "sign out", "log out", "logout", "remove account", "stop using my account", "not a bot", "verify you are human", "login required", "facebook", "x", "twitter", "Sites that use your account", "Video sites", "سایت‌هایی که از حسابتان استفاده می‌کنند", "سایت‌های ویدیو", "ورود", "امضاشده", "گزارش", "حساب", "کوکی‌ها", "خصوصی ویدیو", "حذف حساب", "توقف استفاده من حساب"],
    undefined,
    {lead: ["sign in","sign out","log out","logout"]},
  ),
  e(
    "video-sites-sign-in-add",
    "افزودن سایت",
    "video-sites-sign-in",
    "سایت‌هایی که از حسابتان استفاده می‌کنند",
    ["sign in", "login", "account", "site", "add", "youtube.com", "new site", "another site", "Add a site", "Sites that use your account", "افزودن یک سایت", "سایت‌هایی که از حسابتان استفاده می‌کنند", "ورود", "حساب", "سایت", "افزودن", "تازه سایت", "دیگر سایت"],
  ),
  e(
    "video-sites-sign-in-other",
    "استفاده از فایل کوکی‌ها",
    "video-sites-sign-in",
    "سایت‌هایی که از حسابتان استفاده می‌کنند",
    ["cookies", "cookies.txt", "cookies file", "netscape", "export", "computer", "desktop", "browser add-on", "extension", "file", "import", "replace", "remove", "log in", "cookie file", "chrome", "firefox", "import cookies file", "other ways to sign in", "other ways", "Use a cookies file", "Sites that use your account", "استفاده از فایل کوکی", "سایت‌هایی که از حسابتان استفاده می‌کنند", "کوکی‌ها", "کوکی‌ها فایل", "خروجی", "رومیزی", "مرورگر افزودن روشن", "فایل", "وارد کردن", "حذف", "گزارش", "کوکی فایل", "وارد کردن کوکی‌ها فایل"],
  ),
  e(
    "browser-block-cookies",
    "مسدود کردن کوکی‌های سایت‌های دیگر",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["cookies", "third-party", "third party", "tracking", "tracker", "track", "follow", "privacy", "cross-site", "other sites", "Block cookies from other sites", "Browser · Privacy and site data", "Cookies and site data", "مسدود کردن کوکی‌های سایت‌های دیگر", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "کوکی‌ها و دادهٔ سایت", "کوکی‌ها", "ردیاب", "حریم خصوصی", "دیگر سایت‌ها"],
    "کوکی‌ها و داده‌های سایت",
    {lead: ["cookies"]},
  ),
  e(
    "browser-gpc",
    "از سایت‌ها بخواه داده‌هایم را نفروشند یا به اشتراک نگذارند",
    "browser-privacy",
    "مرورگر ‹ حریم خصوصی و داده‌های سایت",
    ["global privacy control", "gpc", "do not sell", "do not share", "sec-gpc", "ccpa", "privacy signal", "tracking", "privacy", "data", "Ask sites not to sell or share my data", "Browser · Privacy and site data", "Cookies and site data", "درخواست از سایت‌ها برای نفروختن یا اشتراک ندادن داده‌های من", "مرورگر ‹ حریم خصوصی و دادهٔ سایت", "کوکی‌ها و دادهٔ سایت", "نه اشتراک‌گذاری", "حریم خصوصی", "داده"],
    "کوکی‌ها و داده‌های سایت",
  ),
  e(
    "browser-https-first",
    "نخست https را امتحان کن",
    "browser-more",
    "مرورگر ‹ فایل‌های یافت‌شده و امنیت",
    ["https", "secure", "ssl", "http", "tls", "encrypted", "padlock", "security", "upgrade", "Try https first", "Browser · Found files and security", "Security", "اول https را امتحان کن", "مرورگر ‹ فایل‌های پیداشده و امنیت", "امنیت", "امن"],
    "امنیت",
  ),
  e(
    "browser-hub-general",
    "عمومی",
    "browser",
    "مرورگر",
    ["search engine", "text size", "zoom", "dark pages", "desktop site", "settings", "General", "Browser", "Browsing", "عمومی", "مرورگر", "مرور", "جست‌وجو موتور", "متن اندازه", "بزرگ‌نمایی", "تیره صفحه‌ها", "رومیزی سایت", "تنظیمات"],
    "مرور",
  ),
  e(
    "browser-hub-start",
    "صفحهٔ آغاز",
    "browser",
    "مرورگر",
    ["home", "new tab", "frequent", "bookmarks", "recent", "tiles", "Start page", "Browser", "Browsing", "صفحهٔ شروع", "مرورگر", "مرور", "خانه", "تازه زبانه", "پرمراجعه", "نشانک‌ها"],
    "مرور",
  ),
  e(
    "browser-hub-privacy",
    "حریم خصوصی و داده‌های سایت",
    "browser",
    "مرورگر",
    ["privacy", "history", "cookies", "clear", "incognito", "site data", "private", "Privacy and site data", "Browser", "Privacy and safety", "حریم خصوصی و دادهٔ سایت", "مرورگر", "حریم خصوصی و امنیت", "حریم خصوصی", "تاریخچه", "کوکی‌ها", "پاک کردن", "سایت داده", "خصوصی"],
    "حریم خصوصی و امنیت",
  ),
  e(
    "browser-hub-blocking",
    "تبلیغات و پنجره‌های بازشو",
    "browser",
    "مرورگر",
    ["adblock", "pop-ups", "popups", "block lists", "trackers", "redirects", "blocking", "Ads and pop-ups", "Browser", "Privacy and safety", "تبلیغ‌ها و پنجره‌های بازشو", "مرورگر", "حریم خصوصی و امنیت", "پنجره‌های بازشو", "مسدود فهرست‌ها", "ردیاب‌ها", "تغییرمسیرها", "مسدودی"],
    "حریم خصوصی و امنیت",
  ),
  e(
    "browser-hub-more",
    "فایل‌های یافت‌شده و امنیت",
    "browser",
    "مرورگر",
    ["https", "secure", "ssl", "http", "advanced", "hide small", "small files", "found files", "find videos", "Found files and security", "Browser", "More", "فایل‌های پیداشده و امنیت", "مرورگر", "بیشتر", "امن", "پیشرفته", "پنهان کوچک", "کوچک فایل‌ها", "پیداشده فایل‌ها"],
    "بیشتر",
  ),
  // Site lists (list screens with a search field; the rows that open them are indexed on Blocking).
  e(
    "browser-ad-sites-search",
    "جستجوی سایت‌ها",
    "browser-ad-sites",
    "مرورگر ‹ سایت‌های مجاز",
    ["sites", "find site", "filter", "host", "domain", "allowed", "Search sites", "Browser · Allowed sites", "جست‌وجوی سایت‌ها", "مرورگر ‹ سایت‌های مجاز", "سایت‌ها", "پالایش", "میزبان", "مجاز"],
  ),
  e(
    "browser-blocking-this-site",
    "مسدودسازی در این سایت",
    "browser-ad-sites",
    "مرورگر ‹ سایت‌های مجاز",
    ["site", "turn off", "allow ads", "this site", "per site", "exception", "reload without blocking", "broken page", "Blocking on this site", "Browser · Allowed sites", "مسدودی در این سایت", "مرورگر ‹ سایت‌های مجاز", "سایت", "خاموش", "اجازه تبلیغ‌ها", "این سایت", "هر سایت"],
  ),
  e(
    "browser-site-rules-search",
    "جستجوی سایت‌ها",
    "browser-site-list",
    "مرورگر ‹ سایت‌های دارای تنظیم جداگانه",
    ["sites", "find site", "filter", "host", "domain", "allowed", "Search sites", "Browser · Sites with their own setting", "جست‌وجوی سایت‌ها", "مرورگر ‹ سایت‌های دارای تنظیم جداگانه", "سایت‌ها", "پالایش", "میزبان", "مجاز"],
  ),
  e(
    "browser-blocked-popups-search",
    "جستجوی سایت‌ها",
    "browser-blocked-popups",
    "مرورگر ‹ پنجره‌های بازشوی مسدودشده",
    ["sites", "find site", "filter", "host", "domain", "blocked", "links", "url", "Search sites", "Browser · Blocked pop-ups", "جست‌وجوی سایت‌ها", "مرورگر ‹ پنجره‌های بازشوی مسدود", "سایت‌ها", "پالایش", "میزبان", "مسدود", "لینک‌ها"],
  ),
  e(
    "browser-popups-blocked",
    "پنجره‌های بازشوی مسدودشده",
    "browser-blocking",
    "مرورگر ‹ تبلیغات و پنجره‌های بازشو",
    ["pop-up", "popup", "blocked", "remember", "log", "unblock", "always block", "block list", "allow instead", "clear log", "forget", "stop blocking", "Blocked pop-ups", "Browser · Ads and pop-ups", "Pop-ups and redirects", "پنجره‌های بازشوی مسدود", "مرورگر ‹ تبلیغ‌ها و پنجره‌های بازشو", "پنجره‌های بازشو و تغییرمسیرها", "مسدود", "گزارش", "رفع مسدودی", "همیشه مسدود", "مسدود فهرست", "پاک کردن گزارش", "توقف مسدودی"],
    "پنجره‌های بازشو و تغییرمسیرها",
  ),
  e(
    "backup-include-stats",
    "شامل آمار باشد",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["backup", "export", "stats", "statistics", "history", "downloaded", "names", "save", "Include stats", "Backup and restore", "گنجاندن آمار", "پشتیبان‌گیری و بازیابی", "پشتیبان", "خروجی", "آمار", "تاریخچه", "دانلودشده", "ذخیره"],
  ),
  e(
    "backup-part-stats",
    "آمار",
    "backup",
    "پشتیبان‌گیری و بازیابی",
    ["restore", "stats", "statistics", "history", "backup", "Stats", "Backup and restore", "What to restore", "آمار", "پشتیبان‌گیری و بازیابی", "چه چیزی بازیابی شود", "بازیابی", "تاریخچه", "پشتیبان"],
    "چه چیزی بازیابی شود",
  ),
  e(
    "about-copy-crash-report",
    "کپی گزارش خرابی",
    "about",
    "درباره",
    ["crash", "error", "log", "report", "bug", "copy", "problem", "Copy crash report", "About", "کپی گزارش خرابی", "درباره", "خرابی", "گزارش", "خطا", "کپی"],
  ),
  e(
    "feeds-rule-skip-episodes",
    "رد کردن قسمت‌هایی که دارم",
    "feeds",
    "دانلود خودکار",
    ["episodes", "new only", "duplicates", "already have", "rule", "tv", "series", "Skip episodes I already have", "Auto-download", "Rules", "رد کردن قسمت‌هایی که از پیش دارم", "دانلود خودکار", "قانون‌ها", "قسمت‌ها", "تازه فقط", "قانون", "سریال"],
    "قانون‌ها",
  ),
  e(
    "feeds-rule-start-paused",
    "آغاز در حالت مکث",
    "feeds",
    "دانلود خودکار",
    ["paused", "wait", "resume", "rule", "added torrents", "manual", "Start paused", "Auto-download", "Rules", "شروع به‌صورت متوقف", "دانلود خودکار", "قانون‌ها", "صبر", "ادامه", "قانون"],
    "قانون‌ها",
  ),
  e(
    "feeds-rule-enabled",
    "قاعده روشن است",
    "feeds",
    "دانلود خودکار",
    ["rule", "enable", "disable", "on", "off", "turn off rule", "Rule is on", "Auto-download", "Rules", "قانون روشن است", "دانلود خودکار", "قانون‌ها", "قانون", "روشن کردن", "خاموش کردن", "روشن", "خاموش", "خاموش قانون"],
    "قانون‌ها",
  ),
  e(
    "stats-open",
    "آمار",
    "stats",
    "آمار",
    ["statistics", "downloads by day", "city", "chart", "graph", "usage", "how much did i download", "Stats", "App", "آمار", "برنامه", "شهر", "استفاده"],
    "برنامه",
    {lead: ["stats","statistics"], route: "/stats"},
  ),
  e(
    "stats-forget",
    "فراموش کردن تاریخچهٔ آمار",
    "stats",
    "آمار",
    ["forget stats", "delete stats", "clear stats", "stats history", "privacy", "what stats keeps", "Forget Stats history", "Stats", "App", "فراموش کردن تاریخچهٔ آمار", "آمار", "برنامه", "حذف آمار", "پاک کردن آمار", "آمار تاریخچه", "حریم خصوصی"],
    "برنامه",
    {route: "/stats?sheet=privacy"},
  ),
  e(
    "stats-year-ticket",
    "بلیت سال",
    "stats",
    "آمار",
    ["year in review", "wrapped", "ticket", "share stats", "Year ticket", "Stats", "App", "بلیت سال", "آمار", "برنامه", "اشتراک‌گذاری آمار"],
    "برنامه",
    {route: "/stats?section=records"},
  ),
  e(
    "settings-stop-maglev",
    "توقف برنامه",
    "settings",
    "تنظیمات",
    ["stop", "shut down", "shutdown", "quit", "exit", "close", "kill", "turn off", "stop the app", "stop app", "force stop", "end", "stop everything", "stop downloads", "stop running in background", "Stop Maglev", "Settings", "توقف برنامه", "تنظیمات", "بستن برنامه", "توقف", "بستن", "خاموش", "توقف دانلودها"],
    undefined,
    {route: "/settings"},
  ),
  e(
    "video-sites-page",
    "سایت‌های ویدیو",
    "video-sites",
    "سایت‌های ویدیو",
    ["youtube", "instagram", "tiktok", "download videos", "video downloader", "video links", "Video sites", "سایت‌های ویدیو", "دانلود ویدیوها", "ویدیو لینک‌ها"],
  ),
];

/** What the search box can reach. */
export const SETTINGS_INDEX: SettingEntry[] = ALL_SETTINGS;

const MAX_RESULTS = 30;

/**
 * Concept groups for query words. A query word that belongs to a group also matches any other member of that
 * group: "cellular" finds "Share on mobile data", "plugged" finds "Charging only". Expansion applies to query words
 * only, never to the index. Typos are not expanded. Keep groups to general concepts, never to one fixture query.
 */
export const SYNONYM_GROUPS: string[][] = [
  ["cellular", "mobile", "data", "4g", "5g", "lte"],
  ["wifi", "wlan", "wireless"],
  ["battery", "charging", "charge", "plugged", "plug", "power"],
  ["reboot", "restart", "startup", "boot", "start"],
  ["ads", "ad", "adverts", "popups", "pop-ups"],
  ["web", "website", "websites", "page", "pages", "browser", "site"],
  ["big", "bigger", "large", "size", "text", "zoom"],
  ["hot", "heat", "temperature", "battery", "power"],
  ["night", "nighttime", "overnight", "schedule"],
  ["speed", "fast", "slow", "bandwidth", "bw", "throttle", "limit"],
  ["share", "seed", "seeding", "upload"],
  ["adult", "nsfw", "porn", "18"],
  ["folder", "location", "path", "directory", "storage", "sd"],
  ["notifications", "notifs", "alerts"],
  ["theme", "dark", "light", "oled", "colour", "color", "accent"],
  ["ai", "assistant", "chat", "model"],
  // Persian concept groups, same idea: «وای‌فای» finds «فقط Wi-Fi», «باتری» finds «فقط هنگام شارژ».
  ["وای‌فای", "wifi", "بی‌سیم"],
  ["داده", "همراه", "اینترنت", "موبایل"],
  ["باتری", "شارژ", "برق"],
  ["تبلیغ", "تبلیغ‌ها", "پنجره‌های بازشو", "مسدودی"],
  ["مرورگر", "سایت", "وب", "صفحه"],
  ["شب", "زمان‌بندی", "شبانه"],
  ["سرعت", "محدودیت", "کند", "سریع"],
  ["اشتراک‌گذاری", "بارگذاری", "سید"],
  ["بزرگسال", "18"],
  ["پوشه", "مسیر", "فضای ذخیره‌سازی", "حافظه"],
  ["اطلاع‌رسانی", "اطلاع‌رسانی‌ها", "هشدار", "نوتیفیکیشن"],
  ["تم", "تیره", "روشن", "رنگ", "ظاهر"],
  ["هوش مصنوعی", "دستیار", "گفت‌وگو", "مدل"],
  ["زیرنویس", "زیرنویس‌ها"],
  ["به‌روزرسانی", "نسخه", "آپدیت"],
  ["پشتیبان", "بکاپ", "بازیابی"],
  ["فیلترشکن", "vpn", "وی‌پی‌ان"],
  ["حذف", "پاک کردن", "پاک"],
  ["توقف", "بستن", "خاموش"],
  ["نشانک", "بوکمارک"],
];

/**
 * Filler words that carry no meaning for a setting search. "stop" and "use" are dropped too,
 * because no setting is titled that way. "change", "only", "off" and "night" stay: they name things.
 */
const STOP_WORDS = new Set([
  "a", "after", "an", "and", "any", "are", "at", "be", "by", "can", "do", "does", "for", "from", "get",
  "how", "i", "in", "is", "it", "make", "many", "me", "my", "of", "on", "over", "please", "set", "stop",
  "the", "this", "that", "to", "too", "turn", "use", "using", "want", "when", "will", "with", "you",
  // Persian filler: «چطور دانلود را متوقف کنم» should search for دانلود/متوقف.
  "را", "و", "در", "به", "از", "که", "این", "آن", "چطور", "چگونه", "می‌خواهم", "میخواهم", "کنم", "شود",
  "بشود", "است", "برای", "با", "هم", "لطفاً", "لطفا", "می‌شود", "میشود", "دارم", "هست", "نیست",
]);

/**
 * Words that say little on their own ("sort downloads", "best quality", "language app"). In a two-word query with one
 * of them, the other word alone is enough to qualify an entry; an entry that matches both still ranks first.
 */
const WEAK_WORDS = new Set([
  "app", "always", "best", "download", "downloads", "each", "file", "files", "option", "options", "setting", "settings", "time",
  "برنامه", "دانلود", "دانلودها", "فایل", "فایلها", "تنظیم", "تنظیمات", "گزینه", "همیشه", "بهترین", "زمان",
]);

/**
 * Lowercase and drop every character that is not a letter or digit, so "Wi-Fi", "wi fi" and "wifi" match alike.
 * Persian: Arabic ي/ك/ة/ؤ fold to ی/ک/ه/و, the ZWNJ is dropped (so «می‌شود» and «میشود» match), and
 * Persian/Arabic digits fold to Latin digits.
 */
function norm(text: string): string {
  return text
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\u200c/g, "")
    .replace(/[^a-z0-9À-￿]/g, "");
}

/** Consonant pair left by a suffix ("plugg" -> "plug"). l, s, f and z keep their pair ("call", "pass"). */
function collapseDouble(s: string): string {
  const last = s[s.length - 1];
  if (s.length >= 2 && last === s[s.length - 2] && !"aeioulsfz".includes(last)) {
    return s.slice(0, -1);
  }
  return s;
}

/**
 * Light stemming, applied to query words and index words alike. Strips -ies (to -y), -ing, -ed, -es after a
 * sibilant, -er and -s, only when the stem keeps 4 or more letters. A final "e" is then dropped from stems over
 * 4 letters, so "share", "shared" and "sharing" all become "shar".
 */
export function stem(raw: string): string {
  const w = raw;
  // Persian plurals: «دانلودها»/«سایت‌هایی» stem to the singular, like English -s.
  if (/[\u0600-\u06ff]/.test(w)) {
    if (w.endsWith("هایی") && w.length > 6) return w.slice(0, -4);
    if (w.endsWith("های") && w.length > 5) return w.slice(0, -3);
    if (w.endsWith("ها") && w.length > 4) return w.slice(0, -2);
    return w;
  }
  let s = w;
  if (w.endsWith("ies") && w.length - 3 >= 4) s = `${w.slice(0, -3)}y`;
  else if (w.endsWith("ing") && w.length - 3 >= 4) s = collapseDouble(w.slice(0, -3));
  else if (w.endsWith("ed") && w.length - 2 >= 4) s = collapseDouble(w.slice(0, -2));
  else if (w.endsWith("er") && w.length - 2 >= 4) s = collapseDouble(w.slice(0, -2));
  else if (/(s|x|z|ch|sh)es$/.test(w) && w.length - 2 >= 4) s = w.slice(0, -2);
  else if (w.endsWith("s") && !w.endsWith("ss") && w.length - 1 >= 4) s = w.slice(0, -1);
  return s.length > 4 && s.endsWith("e") ? s.slice(0, -1) : s;
}

/** Stem -> stems of the other members of every group that contains it. Built once. */
const SYNONYMS = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  const forms = group.map((g) => stem(norm(g)));
  for (const f of forms) {
    const set = SYNONYMS.get(f) ?? new Set<string>();
    for (const other of forms) if (other !== f) set.add(other);
    SYNONYMS.set(f, set);
  }
}

/** A field split into stemmed words. `flat` is the words joined, so a long word can match across a hyphen. */
interface Part {
  words: string[];
  flat: string;
}

function partOf(text: string): Part {
  const words = text
    .toLowerCase()
    .split(/\s+/)
    .map(norm)
    .filter(Boolean)
    .map(stem);
  return { words, flat: words.join("") };
}

interface Fields {
  title: Part;
  keywords: Part[];
  /** Section and page name. Never fuzzy-matched. */
  place: Part;
  /** Title and keyword words of 3+ letters, the only words a typo can match. */
  tokens: string[];
  /** Title words of 3+ letters. A typo that hits one ranks above a typo that only hits a keyword. */
  titleTokens: string[];
}

const fieldCache = new WeakMap<SettingEntry, Fields>();

function fieldsOf(entry: SettingEntry): Fields {
  let f = fieldCache.get(entry);
  if (!f) {
    const title = partOf(entry.title);
    const keywords = entry.keywords.map(partOf);
    const place = partOf(`${entry.section ?? ""} ${entry.pageTitle}`);
    const tokens = [title, ...keywords]
      .flatMap((p) => p.words)
      .filter((t) => t.length >= 3);
    f = { title, keywords, place, tokens, titleTokens: title.words.filter((t) => t.length >= 3) };
    fieldCache.set(entry, f);
  }
  return f;
}

/** True when a stemmed query word occurs in a field. Words over 3 letters match anywhere; shorter ones match a word start. */
function partMatch(part: Part, q: string): boolean {
  if (q.length > 3) return part.flat.includes(q);
  return part.words.some((w) => w.startsWith(q));
}

/** Optimal string alignment distance: insertions, deletions, substitutions and adjacent swaps. */
function editDistance(a: string, b: string): number {
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) d[i] = [i];
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/**
 * Typo rule on stems. Words of 7+ letters may be 2 edits from a title or keyword word, 4-6 letters 1 edit.
 * A 3-letter word matches a 4-letter word when deleting one letter from that word gives it ("wfi" -> "wifi").
 */
function typoMatch(q: string, token: string): boolean {
  const max = q.length >= 7 ? 2 : q.length >= 4 ? 1 : 0;
  if (max > 0) return editDistance(q, token) <= max;
  if (q.length === 3 && token.length === 4) {
    for (let i = 0; i < token.length; i++) {
      if (token.slice(0, i) + token.slice(i + 1) === q) return true;
    }
  }
  return false;
}

/**
 * Where one stemmed word matches directly: 0 title starts with it, 1 title contains it, 2 keyword,
 * 3 section or page. -1 when it does not match.
 */
function directTier(f: Fields, q: string): number {
  if (f.title.flat.startsWith(q)) return 0;
  if (partMatch(f.title, q)) return 1;
  if (f.keywords.some((k) => partMatch(k, q))) return 2;
  if (partMatch(f.place, q)) return 3;
  return -1;
}

/**
 * Where a synonym (a member of the query word's group) matches. Short members must equal a whole word, so "ad"
 * finds "Ad blocking" but not "Add rule". A synonym never ranks above a direct keyword match (tier 2), so a word
 * typed as itself always outranks the same word found only through its group.
 */
function memberTier(f: Fields, m: string): number {
  if (m.length <= 3) {
    if (f.title.words.includes(m) || f.keywords.some((k) => k.words.includes(m))) return 2.5;
    if (f.place.words.includes(m)) return 3.5;
    return -1;
  }
  const t = directTier(f, m);
  return t < 0 ? -1 : Math.max(t + 0.5, 2.5);
}

/**
 * Best tier of one query word against an entry, or -1. Tiers: 0 title start, 1 title contains, 2 keyword,
 * 3 section or page, 4 typo, and +0.5 for a synonym. With `expand`, the word's concept group is tried too.
 */
function wordTier(f: Fields, raw: string, expand: boolean): number {
  const q = stem(raw);
  let best = directTier(f, q);
  if (best < 0 && f.titleTokens.some((t) => typoMatch(q, t))) best = 4;
  else if (best < 0 && f.tokens.some((t) => typoMatch(q, t))) best = 4.5;
  if (expand) {
    for (const m of SYNONYMS.get(q) ?? []) {
      const t = memberTier(f, m);
      if (t >= 0 && (best < 0 || t < best)) best = t;
    }
  }
  return best;
}

interface Score {
  /** Query words that matched the entry. More is better. */
  matched: number;
  /** Matched words at title level (tier 0 or 1, synonyms included). More is better. */
  titleHits: number;
  /** 1 when the title or one keyword holds every matched query word (a phrase match, either language). */
  phrase: number;
  /** Words in the shortest such title/keyword; a one-word keyword beats a breadcrumb phrase. */
  phraseLength: number;
  /** Worst tier among the matched words. Lower is better. */
  worst: number;
  /** 0 the title is the query, 1 the title starts with it, 2 otherwise. Lower is better. */
  exact: number;
  /** 1 when the entry is pinned first for this exact query (its `lead` list). */
  lead: number;
  titleLength: number;
  order: number;
}

function better(a: Score, b: Score): boolean {
  if (a.lead !== b.lead) return a.lead > b.lead;
  if (a.matched !== b.matched) return a.matched > b.matched;
  if (a.phrase !== b.phrase) return a.phrase > b.phrase;
  if (a.titleHits !== b.titleHits) return a.titleHits > b.titleHits;
  if (a.phrase && a.phraseLength !== b.phraseLength) return a.phraseLength < b.phraseLength;
  if (a.exact !== b.exact) return a.exact < b.exact;
  if (a.worst !== b.worst) return a.worst < b.worst;
  if (a.titleLength !== b.titleLength) return a.titleLength < b.titleLength;
  return a.order < b.order;
}

/**
 * Settings whose title, keywords, section or page match the query.
 *
 * Filler words are dropped first (a query made only of filler words keeps its words). Words of 1-2 letters are
 * ignored unless they are the whole query. Each remaining word matches when it hits the entry directly, through its
 * synonym group, or as a typo. Soft AND: an entry qualifies when it matches at least ceil(words / 2) of them (and at
 * least one), so a single-word query must match that word. The whole query with spaces removed is also tried ("wi fi").
 *
 * A two-word query with a weak word ("sort downloads") needs only the other word. An entry can pin itself first for a
 * whole query with `lead`.
 *
 * Ranking: a pinned entry, then more matched words, then a title/keyword phrase holding every query word
 * (the English keyword phrase ranks like the Persian title phrase), then more matched words at title level, then a title that is
 * the query or starts with it, then the better worst match (title > keyword > section or page > synonym and typo),
 * then the shorter title, then index order. At most 30.
 */
export function searchSettings(
  query: string,
  index: SettingEntry[] = SETTINGS_INDEX,
): SettingEntry[] {
  const spaced = query.toLowerCase().trim();
  if (!spaced) return [];
  const all = spaced.split(/\s+/).map(norm).filter(Boolean);
  if (all.length === 0) return [];
  const kept = all.filter((w) => !STOP_WORDS.has(w));
  const content = kept.length > 0 ? kept : all;
  const matchable =
    content.length === 1
      ? content
      : content.filter((w) => w.length >= 3 || /\d/.test(w));
  const strong = matchable.filter((w) => !WEAK_WORDS.has(w));
  const relaxed = matchable.length === 2 && strong.length === 1;
  const need =
    matchable.length === 2 ? (relaxed ? 1 : 2) : Math.max(1, Math.ceil(matchable.length / 2));
  const joined = norm(spaced);
  const queryFlat = partOf(spaced).flat;

  const scored: { entry: SettingEntry; score: Score }[] = [];
  index.forEach((entry, order) => {
    const f = fieldsOf(entry);
    const titleLength = norm(entry.title).length;
    const exact = f.title.flat === queryFlat ? 0 : f.title.flat.startsWith(queryFlat) ? 1 : 2;
    const lead = entry.lead?.some((l) => norm(l) === joined) ? 1 : 0;
    let phrase = 0;
    let phraseLength = 0;
    let best: Score | null = null;

    if (matchable.length > 0) {
      let matched = 0;
      const matchedStems: string[] = [];
      let titleHits = 0;
      let worst = -1;
      let strongHit = false;
      for (const word of matchable) {
        const tier = wordTier(f, word, true);
        if (tier < 0) continue;
        matched++;
        matchedStems.push(stem(word));
        if (!WEAK_WORDS.has(word)) strongHit = true;
        if (tier <= 1) titleHits++;
        worst = Math.max(worst, tier);
      }
      if (matched >= need && (!relaxed || strongHit)) {
        const parts = [f.title, ...f.keywords].filter((part) =>
          matchedStems.every((q) => part.words.includes(q)),
        );
        phrase = parts.length > 0 ? 1 : 0;
        phraseLength = parts.length > 0 ? Math.min(...parts.map((part) => part.words.length)) : 0;
        best = { matched, titleHits, phrase, phraseLength, worst, exact, lead, titleLength, order };
      }
    }

    if (all.length > 1) {
      const tier = wordTier(f, joined, false);
      if (tier >= 0) {
        const jParts = [f.title, ...f.keywords].filter((part) => part.words.includes(stem(joined)));
        const jPhrase = jParts.length > 0 ? 1 : 0;
        const jPhraseLength = jParts.length > 0 ? Math.min(...jParts.map((part) => part.words.length)) : 0;
        const candidate: Score = {
          matched: all.length,
          titleHits: tier <= 1 ? all.length : 0,
          phrase: Math.max(phrase, jPhrase),
          phraseLength: jPhrase && (!phrase || jPhraseLength < phraseLength) ? jPhraseLength : phraseLength,
          worst: tier,
          exact,
          lead,
          titleLength,
          order,
        };
        if (!best || better(candidate, best)) best = candidate;
      }
    }

    if (!best && lead) best = { matched: all.length, titleHits: 0, phrase: 0, phraseLength: 0, worst: 0, exact, lead, titleLength, order };
    if (best) scored.push({ entry, score: best });
  });

  scored.sort((a, b) =>
    better(a.score, b.score) ? -1 : better(b.score, a.score) ? 1 : 0,
  );
  return scored.slice(0, MAX_RESULTS).map((s) => s.entry);
}
