// Age of a result written out, for result rows. Pure: no React, no IO.
import { faDigits } from '../faDigits.ts';
const MIN = 60_000;
const DAY = 86_400_000;

/** Age written out for result rows: "همین حالا", "۵ دقیقه پیش", "۳ ماه پیش", "۱ سال پیش". Empty when unknown. */
export function formatAgeLong(publishedAt: number | undefined, now = Date.now()): string {
  if (!publishedAt || publishedAt > now + DAY) return '';
  const diff = now - publishedAt;
  const unit = (n: number, word: string) => `${faDigits(n)} ${word} پیش`;
  if (diff < 2 * MIN) return 'همین حالا';
  if (diff < 60 * MIN) return unit(Math.round(diff / MIN), 'دقیقه');
  if (diff < DAY) return unit(Math.round(diff / (60 * MIN)), 'ساعت');
  const days = Math.round(diff / DAY);
  if (days < 30) return unit(days, 'روز');
  if (days < 365) return unit(Math.round(days / 30), 'ماه');
  return unit(Math.round(days / 365), 'سال');
}
