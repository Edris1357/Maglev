/**
 * Words for Settings → Debrid services and its account sheet.
 * Service names come from the one table in utils/debridCopy.ts; the "code" a service shows is a PIN on AllDebrid.
 */
export const debridSettingsCopy = {
  rowTitle: 'سرویس‌های Debrid',
  pageTitle: 'سرویس‌های Debrid',
  hubOff: 'خاموش',
  hubSignIn: 'دوباره وارد شوید',
  intro:
    'سرویس Debrid تورنت‌ها را روی سرورهای خودش دانلود می‌کند و بعد فایل‌ها را با یک لینک مستقیم سریع برایتان می‌فرستد. این سرویسی پولی است که خودتان در آن ثبت‌نام می‌کنید. برنامه بدون آن هم همان‌طور کار می‌کند.',
  servicesHeader: 'سرویس‌ها',
  notConnected: 'متصل نیست',
  signedOut: 'خارج شده‌اید · دوباره وارد شوید',
  connectedAs: (name: string | null, plan: string | null) => ['متصل', name ? `با نام ${name}` : null].filter(Boolean).join(' ') + (plan ? ` · ${plan}` : ''),
  planFree: 'طرح رایگان',
  planTrial: 'آزمایشی',
  planPremium: 'ویژه',
  premiumUntil: (date: string) => `ویژه تا ${date}`,
  addingHeader: 'افزودن تورنت',
  useDebridTitle: 'استفاده از Debrid',
  useDebridSubtitle: 'هنگام افزودن تورنت، گزینهٔ مستقیم یا Debrid را نشان بده.',
  defaultTitle: 'پیش‌فرض برای تورنت‌های تازه',
  defaultCaption: 'افزودن تورنت با همین انتخاب شروع می‌شود. هر بار می‌توانید عوضش کنید.',
  defaultPrivacy: 'با Debrid، مگنت از راه همتایان جست‌وجو نمی‌شود.',
  /** The two segments of the one-line choice (Add torrent and this page) and the words under it. */
  directLabel: 'مستقیم',
  debridLabel: (service: string) => `Debrid · ${service}`,
  directCaption: 'از کسانی که به اشتراک گذاشته‌اند',
  debridCaption: (service: string) => `${service} آن را می‌آورد و بعد روی گوشی شما ذخیره می‌شود`,
  /** The fallback button and the "If the service doesn't have it" option. */
  downloadDirectly: 'دانلود مستقیم',
  notCachedTitle: 'اگر سرویس آن را نداشته باشد',
  notCachedCaption: 'آوردن آن یکی از دانلودهای فعال حسابتان را مصرف می‌کند.',
  notCachedAsk: 'بپرس',
  notCachedFetch: 'آنجا بیاورش',
  notCachedMaglev: 'دانلود مستقیم',
  removeDoneTitle: 'حذف از سرویس پس از دانلود',
  removeDoneSubtitle: 'وقتی فایل‌ها روی گوشی‌تان آمدند، فضای حسابتان را آزاد می‌کند.',
  seesNote: 'سرویس هر تورنتی را که برایش می‌فرستید و نشانی IP شما را می‌بیند. همتایان سرویس را می‌بینند، نه شما را.',
  bannerTitle: (service: string) => `${service} شما را خارج کرد`,
  bannerBody: 'برای ادامهٔ انتقال‌ها دوباره وارد شوید.',
  bannerAction: 'دوباره وارد شوید',
  /** Under the Services card. Every service is Experimental. */
  experimentalNote: 'همهٔ سرویس‌های Debrid اینجا آزمایشی‌اند. هرکدام به طرح پولی همان سرویس نیاز دارند و ممکن است برای هر حسابی کار نکنند.',
  /** Under a TorBox row on its Free plan. The account stays connected. */
  torboxFreeNote: 'حساب‌های رایگان TorBox از داخل برنامه‌ها قابل استفاده نیستند. وب‌سایت TorBox همچنان کار می‌کند. طرح پولی TorBox اجازه می‌دهد برنامه از آن استفاده کند.',
} as const;

/** One account sheet. `code` is "code" for TorBox and Real-Debrid, "PIN" for AllDebrid; Offcloud has only a pasted key. */
export const debridSheetCopy = {
  connectTitle: (service: string) => `اتصال ${service}`,
  connectBody: (service: string) => `در وب‌سایت ${service} وارد شوید، یا کلید API خود را بچسبانید.`,
  /** For a service with no sign-in on its website (Offcloud). */
  connectBodyKeyOnly: (service: string) => `کلید API ‏${service} خود را بچسبانید.`,
  experimental: (service: string) =>
    `آزمایشی: به طرح پولی ${service} نیاز دارد و ممکن است برای هر حسابی کار نکند. در GitHub بگویید چطور پیش رفت.`,
  signInButton: (service: string) => `ورود با ${service}`,
  pasteKeyButton: 'چسباندن کلید API',
  signedOutBody: (service: string) => `${service} شما را خارج کرد. برای ادامهٔ انتقال‌ها دوباره وارد شوید.`,
  openBody: (service: string, word: string) => `${service} را باز کنید و این ${word} را وارد کنید.`,
  codeWord: { torbox: 'کد', alldebrid: 'PIN', realdebrid: 'کد', offcloud: 'کد' },
  openButton: (service: string) => `باز کردن ${service}`,
  copyButton: (word: string) => `کپی ${word}`,
  copied: (word: string) => (word === 'PIN' ? 'PIN کپی شد.' : 'کد کپی شد.'),
  copyFailed: 'کپی ممکن نشد. متن را انتخاب و کپی کنید.',
  openFailed: (service: string) => `باز کردن ${service} ممکن نشد. کد را کپی کنید و خودتان بازش کنید.`,
  footer: (minutes: number) => `این کد ${minutes} دقیقه کار می‌کند.`,
  footerPin: 'این PIN ‏۱۰ دقیقه کار می‌کند.',
  expired: (word: string) => `آن ${word} منقضی شد.`,
  newCode: (word: string) => `گرفتن ${word} تازه`,
  denied: (service: string) => `ورود در ${service} لغو شد.`,
  tryAgain: 'دوباره تلاش کنید',
  noNetwork: (service: string) => `دسترسی به ${service} ممکن نشد. اتصال خود را بررسی کنید.`,
  waiting: 'در انتظار تأیید شما…',
  keyLabel: 'کلید API',
  keyHelp: {
    torbox: 'در TorBox زیر Settings، بخش API key پیدایش کنید.',
    alldebrid: 'در alldebrid.com/apikeys پیدایش کنید.',
    realdebrid: 'توکن خصوصی API خود را در real-debrid.com/apitoken پیدا کنید.',
    offcloud: 'در Offcloud زیر Account، بخش API key پیدایش کنید.',
  },
  connect: 'اتصال',
  keyRefused: (service: string) => `${service} این کلید را نپذیرفت.`,
  back: 'بازگشت',
  connected: (service: string) => `به ${service} متصل شد.`,
  linesName: (name: string) => `متصل با نام ${name}`,
  linesPlan: (plan: string) => `طرح: ${plan}`,
  disconnect: 'قطع اتصال',
  disconnectTitle: (service: string) => `اتصال ${service} قطع شود؟`,
  disconnectBody: (service: string) => `برنامه کلید شما را فراموش می‌کند. تورنت‌هایی که از پیش در ${service} هستند در حساب ${service} شما می‌مانند.`,
  disconnectJobs: (n: number, service: string) =>
    `${n === 1 ? '۱ انتقال با' : `${n} انتقال با`} ${service} متوقف می‌شود. فایل‌های ناتمامشان در دانلودهای شما می‌مانند و چیزی حذف نمی‌شود.`,
  cancel: 'لغو',
  disconnected: (service: string) => `اتصال از ${service} قطع شد.`,
  stopped: (n: number, service: string) => `${n === 1 ? '۱ انتقال' : `${n} انتقال`} در ${service} متوقف شد.`,
  disconnectFailed: 'قطع اتصال ممکن نشد. دوباره تلاش کنید.',
} as const;
