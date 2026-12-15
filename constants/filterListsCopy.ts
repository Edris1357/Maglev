/**
 * Copy for the browser's filter lists: Settings › Filter lists, and the list names the blocked page and notices use.
 * Kept apart from browserSettingsCopy.ts so its section keys (ads, privacy...) don't shadow the hub's.
 */
/** Settings › Browser › Blocking › Filter lists. One plain line per list; the names are the lists' own. */
export const filterListsCopy = {
  sections: { ads: 'تبلیغات', privacy: 'حریم خصوصی', security: 'امنیت', fixes: 'اصلاحات', hosts: 'میزبان‌ها' },
  lists: {
    easylist: { name: 'EasyList', line: 'تبلیغات بیشتر سایت‌ها.' },
    'ubo-filters': { name: 'uBlock Origin filters', line: 'تبلیغات و پنجره‌های بازشوی بیشتری که EasyList از دست می‌دهد.' },
    easyprivacy: { name: 'EasyPrivacy', line: 'ردیاب‌هایی که شما را از سایتی به سایت دیگر دنبال می‌کنند.' },
    'ubo-privacy': { name: 'uBlock Origin privacy', line: 'ردیاب‌های بیشتر و ردیابی افزوده‌شده به پیوندها.' },
    'ubo-badware': { name: 'uBlock Origin badware', line: 'سایت‌های شناخته‌شده برای کلاهبرداری و بدافزار.' },
    'ubo-unbreak': { name: 'uBlock Origin unbreak', line: 'آنچه را سایت‌ها برای کار کردن لازم دارند، راه می‌دهد.' },
    'ubo-quick-fixes': { name: 'uBlock Origin quick fixes', line: 'اصلاح سایت‌هایی که فهرست‌های دیگر خراب می‌کنند، اغلب همان روز.' },
    'maglev-fixes': { name: 'اصلاحات Edris Downloader', line: 'پنجره‌های بازشوی ورود و نوارهای «باز کردن در برنامه» که فهرست‌های دیگر از دست می‌دهند.' },
    'hagezi-pro': { name: 'HaGeZi Pro: ردیاب‌ها و داده‌فرستی', line: 'ردیابی، داده‌فرستی و سرورهای تبلیغاتی که مسدودکننده‌های DNS می‌گیرند.' },
    stevenblack: { name: 'StevenBlack hosts', line: 'فهرست بزرگی از نشانی‌های تبلیغات و بدافزار.' },
  } as Record<string, { name: string; line: string }>,
  /** The groups of uBlock Origin's catalog, in its order after Maglev's own lists. */
  groups: {
    builtIn: 'درون‌ساخت',
    ads: 'تبلیغات',
    privacy: 'حریم خصوصی',
    malware: 'بدافزار',
    annoyances: 'آزاردهنده‌ها',
    multipurpose: 'چندمنظوره',
    regions: 'منطقه‌ها',
  },
  /** Regions: a closed row with the count; the codes under a list are its countries. */
  regions: {
    count: (n: number) => `${n.toLocaleString('fa-IR')} فهرست`,
    on: (n: number) => `${n.toLocaleString('fa-IR')} روشن`,
    show: 'نمایش',
    hide: 'پنهان‌کردن',
    codes: (codes: string[]) => codes.join(' · '),
  },
  /** An address added before 1.4, shown under Hosts by its host name. */
  customLine: 'نشانی فهرستی که افزوده‌اید.',
  notOnPhone: 'تا روشنش نکنید روی گوشی‌تان نیست.',
  /** The line under the title. */
  status: {
    ready: (n: number, auto: boolean) =>
      `${n.toLocaleString('fa-IR')} فهرست روشن است.${auto ? ' Edris Downloader روزی یک بار روی وای‌فای نسخه‌های تازه را بررسی می‌کند، حتی وقتی بسته است.' : ''}`,
    applying: 'در حال اعمال تغییرات',
    applyingBody: 'صفحه‌ای که اکنون باز کنید تا پایان کار صبر می‌کند.',
    updating: (n: number) => `بررسی نسخهٔ تازهٔ ${n.toLocaleString('fa-IR')} فهرست`,
    updatingBody: 'مسدودسازی در این میان همچنان کار می‌کند.',
    starting: 'آماده‌کردن فهرست‌ها.',
  },
  /** A row's last line. */
  row: {
    updated: (when: string) => `به‌روز شده ${when}`,
    downloading: 'در حال دانلود…',
    rules: (n: number) => `${Math.round(n).toLocaleString('fa-IR')} قاعده`,
    couldntUpdate: 'به‌روز نشد',
    waiting: 'هنوز روی گوشی‌تان نیست. Edris Downloader آن را با به‌روزرسانی بعدی دانلود می‌کند، یا وقتی «اکنون به‌روز کن» را بزنید.',
    /** A first download that didn't work: the switch went back off (you tapped it) or stays on and tries again. */
    couldntDownload: 'این فهرست دانلود نشد. اتصالتان را بررسی کنید و دوباره امتحان کنید.',
    couldntDownloadRetry: 'این فهرست هنوز دانلود نشده است. Edris Downloader با به‌روزرسانی بعدی دوباره امتحان می‌کند.',
    unusable: 'فایلی که فرستاد قابل استفاده نبود. برای امتحان دوباره روشنش کنید.',
    unusableRetry: 'فایلی که فرستاد قابل استفاده نبود. Edris Downloader با به‌روزرسانی بعدی دوباره امتحان می‌کند.',
  },
  updateNow: 'اکنون به‌روز کن',
  /** Under the button while a list that is on is waiting for its first download. */
  updateNowHint: 'فهرست‌های در انتظار هم دانلود می‌شوند.',
  updating: 'در حال به‌روزرسانی',
  /** Update now's result line. Not stored; the "Updated" times are the answer when a list went live. */
  upToDate: 'به‌روز است',
  refused: (names: string) => `نسخهٔ تازهٔ ${names} به کار نرفت. مسدودسازی همچنان از رونوشت روی گوشی‌تان استفاده می‌کند.`,
  failedTitle: (n: number) => `${n.toLocaleString('fa-IR')} فهرست به‌روز نشد`,
  failedBody: (hosts: string) => `${hosts} پاسخ نداد. مسدودسازی همچنان از رونوشت‌های روی گوشی‌تان استفاده می‌کند.`,
  failedBodyNoHost: 'میزبان یک فهرست پاسخ نداد. مسدودسازی همچنان از رونوشت‌های روی گوشی‌تان استفاده می‌کند.',
  tryAgain: 'دوباره امتحان کن',
  /** A rebuild after a switch failed or ran out of time: the switch went back. */
  couldntApply: (names: string) => `آن تغییر روی ${names} اعمال نشد.`,
  addList: 'افزودن نشانی فهرست',
  addListSubtitle: 'پیوندی به یک فایل میزبان‌ها (hosts).',
  addListInvalid: 'نشانی‌ای به کار ببرید که با https آغاز شود.',
  remove: (name: string) => `حذف ${name}`,
  credit: 'فهرست‌ها از پروژه‌های سازنده‌شان می‌آیند: easylist.to و uBlock Origin و StevenBlack در GitHub.',
  /** Lists from uBlock Origin's catalog are not part of Maglev. */
  downloadedNote: 'فهرستی که روشن می‌کنید از سازندگانش روی گوشی‌تان دانلود می‌شود. فهرست فهرست‌ها از uBlock Origin می‌آید، با نسخه‌ای یک روزه یا قدیمی‌تر.',
} as const;

/** The names of uBlock Origin's catalog lists (`ubo:<id>`), filled by utils/filters/catalogStore.ts. */
export const catalogNames = new Map<string, string>();

/** The plain name of a list id, for rows, notices and the blocked page. */
export function filterListName(id: string, url?: string | null): string {
  const known = filterListsCopy.lists[id];
  if (known) return known.name;
  const fromCatalog = catalogNames.get(id);
  if (fromCatalog) return fromCatalog.replace(/^(?:[a-z]{2,3}\s+)*[a-z]{2,3}:\s*/, '');
  if (url) {
    const m = /^https:\/\/([^/?#]+)/i.exec(url);
    if (m) return m[1];
  }
  return 'فهرستی که افزوده‌اید';
}
