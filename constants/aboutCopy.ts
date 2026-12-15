import { REPO_URL } from '../components/settings/StarTicket';

export const LICENCE_URL = `${REPO_URL}/blob/main/LICENSE`;

export const SPONSORS_URL = 'https://github.com/sponsors/Kaos599';
export const KOFI_URL = 'https://ko-fi.com/kaos599';
export const REDDIT_URL = 'https://www.reddit.com/r/MaglevDownloader/';
export const UPI_ID = 'dayal.28@superyes';
// The UPI ID stays literal: its @ must not be escaped. Name and note are escaped. No amount, so the payer chooses it.
export const UPI_URL = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent('Maglev')}&tn=${encodeURIComponent('Maglev tip')}&cu=INR`;

export const aboutExtrasCopy = {
  tagline: 'تقریباً هر لینکی را دانلود می‌کند: ویدیو، فایل، مگنت و تورنت.',
  licence: { title: 'مجوز متن‌باز', value: 'GPL-3.0', hint: 'صفحهٔ مجوزها را باز می‌کند' },
  reddit: { title: 'انجمن Reddit', subtitle: 'r/MaglevDownloader', hint: 'انجمن Maglev در Reddit را باز می‌کند' },
  releaseNotes: 'یادداشت‌های انتشار',
  releaseNotesFor: (version: string) => `یادداشت‌های انتشار نسخهٔ ${version}`,
  licences: {
    title: 'مجوزها',
    intro: 'این برنامه نرم‌افزار آزاد است و تحت مجوز عمومی GNU نسخهٔ ۳٫۰ (GPL-3.0) منتشر می‌شود؛ بر پایهٔ Maglev ساختهٔ Harsh (Kaos599).',
    read: 'خواندن متن مجوز',
    readHint: 'متن مجوز را در GitHub باز می‌کند',
    builtWith: 'ساخته‌شده با',
    rowHint: 'صفحهٔ پروژه را باز می‌کند',
  },
  debugLog: {
    title: 'خروجی‌گرفتن از گزارش اشکال‌زدایی',
    subtitle: 'برای گزارش خطا',
    dialogTitle: 'گزارش اشکال‌زدایی به اشتراک گذاشته شود؟',
    dialogBody: 'این گزارش ممکن است نام فایل‌ها و نشانی وب‌سایت‌ها را در بر داشته باشد. آن را فقط برای کسی بفرستید که به او اعتماد دارید.',
    share: 'اشتراک‌گذاری',
    cancel: 'لغو',
    failed: 'ساختن گزارش اشکال‌زدایی ممکن نشد.',
  },
  notes: {
    title: 'تازه‌ها',
    none: 'برای این نسخه یادداشتی وجود ندارد.',
  },
  support: {
    // The row on the About list.
    row: { title: 'حمایت از Maglev', subtitle: 'کمک کنید رایگان و بدون تبلیغ بماند', hint: 'راه‌های حمایت از Maglev را باز می‌کند' },
    sheetTitle: 'حمایت از Maglev',
    intro:
      'Maglev رایگان و متن‌باز است، بدون تبلیغ و بدون نسخهٔ پولی. حمایت شما هزینهٔ زمانی را می‌پردازد که صرف رفع خطاها، آزمایش روی گوشی‌های واقعی و ساختن چیزهایی می‌شود که مردم می‌خواهند.',
    sponsors: {
      title: 'GitHub Sponsors',
      subtitle: 'ماهانه یا یک‌باره',
      hint: 'GitHub Sponsors را باز می‌کند',
      linkCopied: 'باز کردن لینک ممکن نشد. لینک کپی شد.',
      linkFailed: (url: string) => `باز کردن لینک ممکن نشد. ${url}`,
    },
    kofi: {
      title: 'Ko-fi',
      subtitle: 'کمک یک‌باره',
      hint: 'Ko-fi را باز می‌کند',
      linkCopied: 'باز کردن لینک ممکن نشد. لینک کپی شد.',
      linkFailed: (url: string) => `باز کردن لینک ممکن نشد. ${url}`,
    },
    upi: {
      title: 'UPI',
      subtitle: 'کد را اسکن کنید یا برنامهٔ UPI خود را باز کنید',
      hint: 'کد و شناسهٔ UPI را نشان می‌دهد',
      back: 'بازگشت',
      backHint: 'به گزینه‌های حمایت برمی‌گردد',
      noApp: 'برنامهٔ UPI پیدا نشد. شناسهٔ UPI کپی شد.',
      noAppNoCopy: `برنامهٔ UPI پیدا نشد. شناسهٔ UPI: ${UPI_ID}`,
      copied: 'شناسهٔ UPI کپی شد',
      copyFailed: `UPI ID: ${UPI_ID}`,
      qrLabel: `کد QR ‏UPI برای ${UPI_ID}`,
      copy: 'کپی شناسهٔ UPI',
      open: 'باز کردن برنامهٔ UPI',
      note: 'اگر برنامهٔ UPI شما از روی لینک پرداخت نمی‌کند، شناسه را کپی کنید یا QR را اسکن کنید.',
    },
    ticket: {
      top: 'رایگان · بدون تبلیغ · متن‌باز',
      title: 'از Maglev راضی هستید؟ از آن حمایت کنید',
      body: 'از راه GitHub Sponsors، ‏Ko-fi یا UPI. هر کمکی آن را زنده نگه می‌دارد.',
      stub: 'کمک',
      label: 'از Maglev راضی هستید؟ از آن حمایت کنید',
      hint: 'گزینه‌های حمایت را باز می‌کند',
    },
  },
  carousel: {
    region: 'پیشنهادها، ۲ مورد',
    slide: (n: number, total: number, name: string) => `${n} از ${total}: ${name}`,
    starName: 'به Maglev در GitHub ستاره بدهید',
    supportName: 'حمایت از Maglev',
    indicator: (n: number, total: number) => `پیشنهادها، بلیت ${n} از ${total}`,
    position: (n: number, total: number) => `${n} از ${total}`,
  },
} as const;

