/**
 * Persian digits for visible text: Latin digits become ۰۱۲۳۴۵۶۷۸۹, a decimal point between
 * digits becomes ٫ and a thousands comma becomes ٬. Already-Persian text passes through
 * unchanged, so wrapping a formatter that already localises is harmless. Units and proper
 * names (MB/s, Wi-Fi, VPN, 1080p labels built elsewhere) stay Latin on purpose.
 */
const DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function faDigits(value: string | number): string {
  const text = String(value);
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c >= '0' && c <= '9') out += DIGITS[Number(c)];
    else if (c === '.' && /\d/.test(text[i - 1] ?? '') && /\d/.test(text[i + 1] ?? '')) out += '٫';
    else if (c === ',' && /\d/.test(text[i - 1] ?? '') && /\d/.test(text[i + 1] ?? '')) out += '٬';
    else out += c;
  }
  return out;
}

/** "۴۵٪" */
export function faPercent(pct: number): string {
  return `${faDigits(pct)}٪`;
}
