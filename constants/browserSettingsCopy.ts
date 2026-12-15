/**
 * Copy for Settings › Browser: the hub, its section screens and the site lists.
 * Kept apart from copy.ts so the browser settings land in one place. Titles are the visible labels the settings
 * search index matches (utils/settingsIndex.ts).
 */
import type { BrowserPrefs, PopupPolicy } from '../utils/prefs/browser';
import type { CustomEngine, SearchEngine } from '../utils/browserUrl';

export type HubSection = 'general' | 'startPage' | 'privacy' | 'blocking' | 'more';

export const searchEngineNames: Record<SearchEngine, string> = {
  duckduckgo: 'DuckDuckGo',
  google: 'Google',
  bing: 'Bing',
  brave: 'Brave',
};

/** The name shown for the selected engine: a preset's, or the saved name of a custom one. */
export function engineName(id: string, customs: readonly CustomEngine[]): string {
  // No runtime import of utils/browserUrl here: the settings checks load this file on its own.
  const custom = customs.find((c) => `custom:${c.id}` === id);
  if (custom) return custom.name;
  return searchEngineNames[id as SearchEngine] ?? searchEngineNames.duckduckgo;
}

const popupShort: Record<PopupPolicy, string> = { ask: 'بپرس', block: 'مسدود کن', allow: 'اجازه بده' };
const faNum = (n: number) => n.toLocaleString('fa-IR');

export const browserSettingsCopy = {
  hubTitle: 'مرورگر',
  sections: {
    general: 'عمومی',
    startPage: 'صفحهٔ آغاز',
    privacy: 'حریم خصوصی و داده‌های سایت',
    blocking: 'تبلیغات و پنجره‌های بازشو',
    blocklists: 'فهرست‌های پالایه',
    extras: 'فایل‌های یافت‌شده و امنیت',
  },
  /** Hub group headers, then the section headers on each screen. */
  groups: { browsing: 'مرورگری', privacySafety: 'حریم خصوصی و امنیت', pages: 'صفحه‌های شما', more: 'بیشتر' },
  headers: {
    searchEngine: 'موتور جستجو',
    textSize: 'اندازهٔ متن',
    pages: 'صفحه‌ها',
    ads: 'تبلیغات',
    popups: 'پنجره‌های بازشو و تغییرمسیرها',
    history: 'تاریخچه',
    cookies: 'کوکی‌ها و داده‌های سایت',
    blankTab: 'در زبانهٔ خالی',
    foundFiles: 'فایل‌های یافت‌شده',
    security: 'امنیت',
    blockList: 'فهرست مسدودی',
    listAddresses: 'نشانی فهرست‌ها',
    otherApps: 'پیوندهای برنامه‌های دیگر',
  },
  /** One line under each pop-up choice. */
  popupLines: {
    ask: 'پیش از باز شدن پنجرهٔ بازشو، کارتی می‌پرسد.',
    block: 'پنجره‌های بازشو هرگز باز نمی‌شوند. تنظیمات سایت و «پنجره‌های بازشوی مسدودشده» آن‌ها را می‌شمارند.',
    allow: 'پنجره‌های بازشو در زبانهٔ جدید باز می‌شوند.',
  },
  textPreview: 'روباه قهوه‌ای چابک از روی سگ تنبل می‌پرد.',
  privacy: {
    blockCookies: 'مسدود کردن کوکی‌های سایت‌های دیگر',
    blockCookiesSubtitle: 'نمی‌گذارد سایت‌های دیگر شما را در صفحه‌ها دنبال کنند.',
    gpc: 'از سایت‌ها بخواه داده‌هایم را نفروشند یا به اشتراک نگذارند',
    gpcSubtitle: 'از راه «کنترل جهانی حریم خصوصی» (Global Privacy Control) به هر سایتی که می‌بینید می‌گوید. سایت‌هایی که آن را روی سرورشان می‌خوانند، فقط وقتی خودتان نشانی را باز کنید آن را می‌بینند.',
  },
  advanced: {
    httpsFirst: 'نخست https را امتحان کن',
    httpsFirstSubtitle: 'اگر نسخهٔ امن سایت باشد، همان را باز می‌کند.',
  },
  general: {
    desktopSite: 'سایت رایانه‌ای به‌صورت پیش‌فرض',
    desktopSiteSubtitle: 'به‌صورت پیش‌فرض نسخهٔ رایانه‌ای سایت‌ها را بخواه.',
    engineCaption: 'وقتی به‌جای نشانی، واژه تایپ می‌کنید به کار می‌رود.',
    openLinks: 'باز کردن پیوندهای برنامه‌های دیگر',
    openLinksSubtitle: 'وقتی روی پیوندی «باز کردن با» را می‌زنید، Edris Downloader را نشان می‌دهد.',
    openLinksCaption: 'صفحه‌ها در مرورگر Edris Downloader باز می‌شوند. پیوندهای فایل و ویدیو کارتی باز می‌کنند که از آن می‌توانید دانلودشان کنید.',
    openLinksDefaultNote: 'Edris Downloader مرورگر پیش‌فرض شماست. اگر این را خاموش کنید، اندروید از مرورگر دیگری استفاده می‌کند یا از شما می‌پرسد.',
    openLinksOffNotice: 'Edris Downloader دیگر مرورگر پیش‌فرض شما نیست.',
    openLinksFailed: 'تغییر نشد. دوباره امتحان کنید.',
    addEngine: 'افزودن موتور جستجو',
    addEngineSubtitle: 'سایتی مانند SearXNG یا Kagi را به کار ببرید.',
    editEngine: 'ویرایش موتور جستجو',
    nameField: 'نام',
    namePlaceholder: 'SearXNG',
    addressField: 'نشانی جستجو',
    addressHelper: 'به‌جای واژه‌های جستجو %s بگذارید، مانند https://example.com/search?q=%s',
    save: 'ذخیره',
    full: (max: number) => `تا ${faNum(max)} موتور جستجو می‌توانید بیفزایید. برای افزودن یکی دیگر، یکی را حذف کنید.`,
    editLabel: (name: string) => `ویرایش ${name}`,
    deleteLabel: (name: string) => `حذف ${name}`,
    deleted: (name: string) => `${name} حذف شد.`,
    deletedFallback: (name: string) => `${name} حذف شد. اکنون با DuckDuckGo جستجو می‌شود.`,
    undo: 'واگرد',
  },
  startPage: {
    showFrequent: 'نمایش سایت‌های پرتکرار',
    showFrequentSubtitle: 'سایت‌هایی که بیشتر باز می‌کنید، از تاریخچهٔ شما.',
    showBookmarks: 'نمایش نشانک‌ها',
    showBookmarksSubtitle: 'صفحه‌های ذخیره‌شدهٔ شما، به‌صورت کاشی.',
    caption: 'وقتی تاریخچه ذخیره شود، صفحه‌های اخیر همچنان زیر صفحهٔ آغاز نشان داده می‌شوند.',
    allHidden: { title: 'صفحهٔ آغاز خالی است', body: 'بخشی را در «صفحهٔ آغاز» در تنظیمات مرورگر دوباره روشن کنید.' },
  },
  blocking: {
    adBlock: 'مسدودسازی تبلیغات',
    adBlockSubtitle: 'تبلیغات و ردیاب‌های صفحه‌هایی را که باز می‌کنید مسدود می‌کند.',
    blocklists: 'فهرست‌های پالایه',
    blocklistsSubtitle: 'فهرست تبلیغات و ردیاب‌هایی که Edris Downloader مسدود می‌کند.',
    /** "7 lists on, updated 3 h ago". */
    listsSummary: (n: number, when: string | null) => `${faNum(n)} فهرست روشن${when ? `، به‌روز شده ${when}` : ''}`,
    offSummary: 'تا وقتی مسدودسازی تبلیغات خاموش است، خاموش است',
    adSites: 'سایت‌های مجاز',
    adSitesCaption: 'سایت‌هایی که «مسدودسازی در این سایت» برایشان خاموش است. آن را از منوی ⋮ صفحه، در تنظیمات سایت خاموش کنید. برای مسدودسازی دوباره، سایت را حذف کنید.',
    sitesCount: (n: number) => (n === 0 ? 'هیچ' : n === 1 ? '۱ سایت' : `${faNum(n)} سایت`),
    hint: 'مسدودسازی را برای یک سایت از منوی ⋮ صفحه خاموش کنید.',
    offHint: 'صفحه‌ها با تبلیغات و ردیاب‌ها بار می‌شوند. فهرست‌ها همچنان به‌روز می‌شوند تا هنگام روشن‌کردن دوباره آماده باشند.',
    siteRules: 'سایت‌های دارای تنظیم جداگانه',
  },
  siteRules: {
    add: 'افزودن سایت',
    addHint: 'نشانی سایتی را وارد کنید تا گزینه‌های پنجرهٔ بازشو و تغییرمسیرش را تنظیم کنید.',
    invalidSite: 'نشانی یک سایت را وارد کنید.',
    empty: { title: 'سایتی افزوده نشده', body: 'سایت‌های دارای تنظیم جداگانهٔ پنجرهٔ بازشو یا تغییرمسیر اینجا نشان داده می‌شوند.' },
    popups: 'پنجره‌های بازشو',
    useDefault: 'استفاده از پیش‌فرض مرورگر',
    useDefaultHint: 'از گزینهٔ پنجرهٔ بازشو در تنظیمات مرورگر استفاده می‌کند.',
    popupAllowed: 'پنجره‌های بازشو مجاز',
    popupBlocked: 'پنجره‌های بازشو مسدود',
    redirectsBlocked: 'تغییرمسیرها مسدود',
    reset: 'بازنشانی تنظیمات سایت',
    allowRedirect: 'همیشه اجازه بده',
    redirectScope: (from: string, to: string) => `از ${from} به ${to}`,
    destinations: 'مقصدهای مجاز تغییرمسیر',
    addDestination: 'افزودن مقصد',
    addDestinationHint: (host: string) => `تغییرمسیر از ${host} به این نشانی را اجازه بده، از جمله صفحه‌هایی که خودشان شما را به آنجا می‌فرستند. نام‌های الفباهای دیگر برایتان تبدیل می‌شوند.`,
    addSubmit: 'افزودن',
    remove: 'حذف',
    destinationPlaceholder: 'example.com',
    from: (host: string) => `از ${host}`,
    removeDestination: (from: string, to: string) => `حذف تغییرمسیر از ${from} به ${to}`,
    sameDestination: 'نشانی سایتی دیگر را وارد کنید.',
    duplicateDestination: 'این تغییرمسیر از پیش مجاز است.',
  },
  blocklists: {
    unavailable: 'فهرست‌های پالایه در این نسخه در دسترس نیستند.',
  },
  media: {
    hideSmall: 'پنهان‌کردن فایل‌های کوچک در «یافتن ویدیوها»',
    hideSmallSubtitle: 'ویدیو و صدای زیر ۱ مگابایت و تصویرهای زیر ۵۰ کیلوبایت را در فهرست فایل‌های یافت‌شده پنهان می‌کند.',
  },
  sites: {
    search: 'جستجوی سایت‌ها',
    noMatch: 'سایتی یافت نشد',
    noMatchBody: 'بخش دیگری از نشانی را امتحان کنید.',
    popupEmpty: { title: 'سایت مجازی نیست', body: 'سایت‌هایی که اجازهٔ باز کردن پنجرهٔ بازشو داده‌اید اینجا نشان داده می‌شوند.' },
    blockInstead: 'به‌جای آن مسدود کن',
  },
  popupCard: {
    block: 'مسدود کن',
    allowOnce: 'یک بار اجازه بده',
    alwaysAllowShort: 'همیشه اجازه بده',
    alwaysAllow: (host: string) => `در ${host} همیشه اجازه بده`,
    /** The 5 s notice after Block. */
    blockedOn: (host: string) => `پنجره‌های بازشو در ${host} مسدود شدند`,
    undo: 'واگرد',
  },
  /** The site's pop-up choice in the ⋮ page menu. */
  popupSite: {
    ask: 'بپرس',
    allow: 'اجازه بده',
    block: 'مسدود کن',
    hint: { ask: 'هر بار می‌پرسد', allow: 'اینجا همیشه مجاز است', block: 'اینجا همیشه مسدود است' },
  },
  blockedPopups: {
    title: 'پنجره‌های بازشوی مسدودشده',
    row: 'پنجره‌های بازشوی مسدودشده',
    none: 'هیچ',
    empty: { title: 'هنوز چیزی مسدود نشده', body: 'پنجره‌های بازشویی که مسدود می‌کنید، همراه سایتشان، اینجا نشان داده می‌شوند.' },
    countLine: (n: number, last: string) => (last ? `${faNum(n)} مسدودشده · آخرین ${last}` : `${faNum(n)} مسدودشده`),
    alwaysBlocked: 'همیشه مسدود',
    /** What a blocked link was: a new window, a redirect, or another app. */
    kinds: { window: 'پنجرهٔ بازشو', redirect: 'تغییرمسیر', app: 'برنامهٔ دیگری را باز می‌کند' } as Record<string, string>,
    siteTitle: 'پیوندهای مسدودشده',
    siteEmpty: { title: 'پیوند مسدودشده‌ای نیست', body: 'برای این سایت پنجرهٔ بازشوی مسدودشده‌ای ذخیره نشده است.' },
    copyHint: 'برای رونوشت پیوند، روی آن بزنید یا نگه دارید.',
    copied: 'پیوند رونوشت شد.',
    unblock: 'رفع مسدودی',
    unblockBody: 'این سایت دیگر همیشه مسدود نیست. پنجره‌های بازشویش دوباره از شما می‌پرسند.',
    allowInstead: 'به‌جای آن اجازه بده',
    allowInsteadBody: 'پنجره‌های بازشوی این سایت اجازهٔ باز شدن می‌یابند.',
    clearLog: 'پاک‌کردن گزارش',
    clearLogBody: 'پیوندهای مسدودشدهٔ ذخیره‌شده برای این سایت را حذف می‌کند. خود مسدودی می‌ماند.',
  },
} as const;

/** The live one-line summaries the hub shows under each section. */
export function hubSummaries(p: BrowserPrefs): Record<HubSection, string> {
  const start = [p.showFrequentSites && 'سایت‌های پرتکرار', p.showBookmarksOnStart && 'نشانک‌ها'].filter(Boolean);
  return {
    general: `${engineName(p.searchEngine, p.customEngines)} · متن ${faNum(p.browserTextZoom)}٪ · ${p.darkPages ? 'صفحه‌های تیره روشن' : 'صفحه‌های تیره خاموش'}`,
    startPage: start.length ? start.join(' · ') : 'چیزی نشان داده نمی‌شود',
    privacy: `${p.privateBrowsing ? 'مرورگری خصوصی روشن' : 'مرورگری خصوصی خاموش'} · ${p.saveHistory ? 'تاریخچه ذخیره می‌شود' : 'تاریخچه ذخیره نمی‌شود'}`,
    blocking: `${p.adBlock ? 'تبلیغات مسدود' : 'تبلیغات مجاز'} · پنجره‌های بازشو: ${popupShort[p.popupPolicy]}`,
    more: `${p.hideSmallFiles ? 'پنهان‌کردن فایل‌های کوچک' : 'نمایش فایل‌های کوچک'} · ${p.httpsFirst ? 'HTTPS نخست' : 'HTTPS نخست خاموش'}`,
  };
}
