const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** Persian digits (۰۱۲۳۴۵۶۷۸۹) and decimal separator (٫) for a formatted number. */
export function toFaDigits(value: string | number): string {
  return String(value)
    .replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)])
    .replace(/\./g, '٫');
}

const BYTE_UNITS = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];

/** Total: anything that is not a positive finite number reads as "۰ بایت". Fractions below 1 B round to 0. */
export function formatBytes(bytes: number): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 1) return '۰ بایت';
  let i = Math.min(Math.max(Math.floor(Math.log(bytes) / Math.log(1024)), 0), BYTE_UNITS.length - 1);
  let val = bytes / Math.pow(1024, i);
  // A value that would print as 1024 of a unit reads as 1.0 of the next one ("۱٫۰ گیگابایت", not "۱۰۲۴ مگابایت").
  if (val >= 1023.5 && i < BYTE_UNITS.length - 1) {
    i += 1;
    val /= 1024;
  }
  // One decimal below 100 ("۳٫۲ مگابایت", "۴۵٫۵ مگابایت"); whole numbers from 100 up ("۴۱۲ مگابایت").
  return `${toFaDigits(val.toFixed(i === 0 || val >= 99.95 ? 0 : 1))} ${BYTE_UNITS[i]}`;
}

const DECIMAL_UNITS = BYTE_UNITS;

/**
 * Bytes in decimal units (1 GB = 1000 MB), the way a mobile data plan counts: "۳۱۲ مگابایت", "۱ گیگابایت", "۴٫۶ گیگابایت".
 * Used for Boost, whose limit is 1000 MB to the GB; `formatBytes` counts in 1024s and would show 1 GB as "۹۵۴ مگابایت".
 */
export function formatDecimalBytes(bytes: number): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 1) return '۰ بایت';
  let i = Math.min(Math.floor(Math.log10(bytes) / 3), DECIMAL_UNITS.length - 1);
  let val = bytes / Math.pow(1000, i);
  if (val >= 999.5 && i < DECIMAL_UNITS.length - 1) {
    i += 1;
    val /= 1000;
  }
  const digits = i === 0 || val >= 99.95 ? 0 : 1;
  return `${toFaDigits(val.toFixed(digits).replace(/\.0$/, ''))} ${DECIMAL_UNITS[i]}`;
}

/**
 * A media size as people read it: "۸۲ مگابایت" when the size is exact (the site gave the file's real length),
 * "~۸۲ مگابایت" when it is an estimate (the site's rough figure, or bitrate times length, or a lossy conversion).
 */
export function sizeLabel(bytes: number, exact: boolean): string {
  return `${exact ? '' : '~'}${formatBytes(bytes)}`;
}

/**
 * The compact amount, "۱۳۴/۵۸۷ مگابایت" when both sides format to the same unit and
 * "۸۲۰ مگابایت/۲٫۱ گیگابایت" when they differ. `done` drops a trailing "٫۰". `approx` goes before the total.
 */
export function formatCompactAmount(done: number, total: number, approx = ''): string {
  const d = formatBytes(done);
  const t = formatBytes(total);
  const [dNum, dUnit] = d.split(' ');
  const [, tUnit] = t.split(' ');
  const num = dNum.replace(/٫۰$/, '');
  return dUnit === tUnit ? `${num}/${approx}${t}` : `${num} ${dUnit}/${approx}${t}`;
}

/**
 * A speed with 3 significant digits ("۲٫۰۰ مگابایت/ثانیه", "۶۲٫۵ مگابایت/ثانیه", "۱۲۵ مگابایت/ثانیه"), and the unit
 * moves up at 1000 rather than 1024 ("۰٫۹۸ مگابایت/ثانیه", never "۱۰۰۰ کیلوبایت/ثانیه"). Bytes per second stay whole.
 */
export function formatSpeed(bytesPerSec: number): string {
  const b = typeof bytesPerSec === 'number' && Number.isFinite(bytesPerSec) && bytesPerSec >= 1 ? bytesPerSec : 0;
  let i = 0;
  let val = b;
  while (i < BYTE_UNITS.length - 1 && Number(val.toFixed(0)) >= 1000) {
    i += 1;
    val /= 1024;
  }
  if (i === 0) return `${toFaDigits(Math.round(val))} بایت/ثانیه`;
  // Round first, then pick the decimals from the rounded value, so 9.996 reads "۱۰٫۰" and 99.96 reads "۱۰۰".
  const two = val.toFixed(2);
  const one = val.toFixed(1);
  const shown = Number(two) < 10 ? two : Number(one) < 100 ? one : val.toFixed(0);
  return `${toFaDigits(shown)} ${BYTE_UNITS[i]}/ثانیه`;
}

/** The torrent page's progress text: one decimal, "۴۲٫۰٪". Takes a fraction from 0 to 1. */
export function formatProgressPercent(fraction: number): string {
  return `${toFaDigits((fraction * 100).toFixed(1))}٪`;
}

export function formatEta(seconds: number): string {
  if (seconds <= 0 || !isFinite(seconds)) return '—';
  if (seconds < 60) return `${toFaDigits(seconds)} ثانیه`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return `${toFaDigits(m)} دقیقه و ${toFaDigits(s)} ثانیه`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  return `${toFaDigits(h)} ساعت و ${toFaDigits(remM)} دقیقه`;
}
