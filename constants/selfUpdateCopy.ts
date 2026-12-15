// Words for the parts that update themselves with no app update: the video page reader (yt-dlp) and the ad block
// list. Settings already names yt-dlp in its version line, so these may too; the add screen never does.

export const videoSitesCopy = {
  /** "yt-dlp 2026.11.23 · checked 2 h ago". */
  readerLine: (version: string | null, checked: string | null) =>
    `yt-dlp ${version ?? 'داخلی'} · ${checked ? `بررسی‌شده ${checked}` : 'هنوز بررسی نشده'}`,
  /** Under the reader line while the copy that came with the app still runs. */
  builtIn: 'هنوز همان نسخه‌ای است که همراه برنامه آمده و سایت‌ها آن را رد می‌کنند. روی Wi-Fi به‌روز می‌شود، یا «همین حالا بررسی کن» را بزنید.',
  results: {
    blocked: 'تنظیمات شبکهٔ شما فعلاً این دانلود را مسدود کرده است.',
    rolledBack: 'تازه‌ترین نسخه روی این گوشی اجرا نشد، پس برنامه همان نسخهٔ کارآمد را نگه داشت. وقتی نسخهٔ تازه‌تری بیاید دوباره تلاش می‌کند.',
    failed: (why: string | null) => (why ? `آخرین بررسی تمام نشد: ${why}` : 'آخرین بررسی تمام نشد. برنامه بعداً دوباره تلاش می‌کند.'),
  },
  notices: {
    updated: (version: string | null) => `yt-dlp به ${version ?? 'تازه‌ترین نسخه'} به‌روز شد`,
    current: (version: string | null) => `yt-dlp به‌روز است${version ? ` (${version})` : ''}`,
    rolledBack: 'تازه‌ترین yt-dlp روی این گوشی اجرا نشد، پس برنامه همان نسخهٔ کارآمد را نگه داشت.',
    blocked: 'تنظیمات شبکهٔ شما فعلاً این دانلود را مسدود کرده است.',
    failed: 'به‌روز کردن yt-dlp ممکن نشد. اتصال خود را بررسی کنید.',
  },
  /** The add screen, after a read failed on the copy that came with the app. */
  add: {
    updateNow: 'همین حالا به‌روز کن',
    updateFailed: 'به‌روز کردن پشتیبانی ویدیو ممکن نشد. اتصال خود را بررسی کنید و دوباره تلاش کنید.',
  },
} as const;
