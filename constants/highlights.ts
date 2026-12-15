import type { PixelIconName } from '../components/PixelIcon';

/**
 * New-feature highlight after an update. Only versions with a headline
 * feature have an entry. Keys are "major.minor".
 */
export interface Highlight {
  title: string;
  body: string;
  icon: PixelIconName;
  /** Where the primary button goes. */
  tryRoute: string;
  tryLabel: string;
  /** Shows the Experimental tag under the title. */
  experimental?: boolean;
  /** One muted line after the body text. */
  note?: string;
  /**
   * Short lines under the body, one per headline change, for a release with more than one. Each line is a few words:
   * the card names the changes, and the release notes explain them.
   */
  points?: readonly string[];
  /** Replaces "All release notes" on the third button, for a release whose notes hold much more than the card. */
  notesLabel?: string;
}

export const HIGHLIGHTS: Record<string, Highlight> = {
  '0.30': {
    title: 'زیرنویس‌ها',
    body: 'برای ویدیوهایی که دانلود کرده‌اید از منابع رایگان زیرنویس بیابید و ذخیره کنید. نیازی به حساب نیست.',
    icon: 'subtitles',
    tryRoute: '/settings/subtitles',
    tryLabel: 'راه‌اندازی زیرنویس‌ها',
  },
  '1.0': {
    title: 'تقریباً هر پیوندی را دانلود کنید',
    body: 'پیوند YouTube یا X یا Instagram را به اشتراک بگذارید یا بچسبانید و کیفیتی برگزینید. فایل‌ها، مگنت‌ها و تورنت‌ها مانند گذشته کار می‌کنند.',
    icon: 'link',
    tryRoute: '/add-torrent',
    tryLabel: 'امتحان یک پیوند',
    experimental: true,
    note: 'پیوندهای ویدیویی تازه‌اند و برخی سایت‌ها ممکن است کار نکنند. اگر چنین شد، با «گزارش اشکال» در تنظیمات › درباره به ما بگویید.',
  },
  '1.3': {
    title: 'یک به‌روزرسانی بزرگ',
    body: 'دانلود ویدیو بالغ شد و چیزهای بسیار بیشتری همراهش آمد:',
    icon: 'play',
    tryRoute: '/add-torrent',
    tryLabel: 'امتحان یک پیوند',
    experimental: true,
    points: [
      'ویدیویی را به اشتراک بگذارید و بدون ترک برنامه‌تان دانلودش کنید',
      'صدا را با بهترین کیفیت، Opus یا M4A یا MP3 ذخیره کنید',
      'فهرست‌های پخش و ویدیوهای تقریباً هر سایتی را دانلود کنید',
      'برای ویدیوهایی که به حسابتان نیاز دارند وارد شوید',
      'به دانلود گیرکرده پیوند تازه‌ای بدهید',
      'دانلودهای تازه را بر پایهٔ گونه در پوشه‌ها مرتب کنید',
    ],
    note: 'به‌علاوهٔ بهبودها و اصلاحات کوچک بسیار. برای دیدن همه‌چیز یادداشت‌های انتشار را بخوانید.',
    notesLabel: 'دیدن همهٔ تازه‌ها',
  },
  '1.4': {
    title: 'مسدودکنندهٔ تبلیغات تازه و دبرید',
    body: 'مرورگر Edris Downloader مانند بهترین مسدودکننده‌ها تبلیغات را مسدود می‌کند و تورنت‌ها می‌توانند از راه TorBox دانلود شوند:',
    icon: 'shield',
    tryRoute: '/settings/browser-blocklists',
    tryLabel: 'دیدن فهرست‌های پالایه',
    experimental: true,
    points: [
      "بر پایهٔ موتور مسدودسازی Brave، با فهرست‌های uBlock Origin",
      'کادرهای تبلیغاتی باقی‌مانده را پنهان و سایت‌های ضد مسدودکننده را اصلاح می‌کند',
      'دانلود تورنت‌ها از راه TorBox، یک سرویس دبرید',
      'تصویر برای هر ویدیو در فهرست پخش',
      'نکته‌های بیشتر در تنظیمات › نکته‌ها',
    ],
    note: 'دبرید آزمایشی است و به طرح پولی سرویس نیاز دارد. حساب‌های رایگان TorBox از برنامه‌ها قابل استفاده نیستند. آن را در تنظیمات › سرویس‌های دبرید روشن کنید.',
    notesLabel: 'دیدن همهٔ تازه‌ها',
  },
  '1.5': {
    title: 'حالت تقویتی: وای‌فای و دادهٔ همراه با هم',
    body: 'دانلود پیوند و ویدیو می‌تواند هر دو اتصال را هم‌زمان به کار ببرد تا زودتر تمام شود. برای دادهٔ همراه محدودیت روزانه یا ماهانه می‌گذارید.',
    icon: 'bandwidth',
    tryRoute: '/settings/speed',
    tryLabel: 'روشن‌کردن حالت تقویتی',
    note: 'به‌علاوهٔ چیزهای بسیار بیشتر. برای همهٔ تازه‌ها یادداشت‌های انتشار را ببینید.',
    notesLabel: 'دیدن همهٔ تازه‌ها',
  },
};
