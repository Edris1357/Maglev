import { PROVIDERS } from '../../utils/search/aggregate';
import type { Category, SearchProvider } from '../../utils/search/types';
import type { SearchPrefs } from '../../utils/prefs/search';
import { applyListOverrides, listDisabled } from '../../utils/lists/store';

export const CATEGORY_LABEL: Record<Category, string> = {
  all: 'همه',
  movies: 'فیلم‌ها',
  tv: 'تلویزیون',
  anime: 'انیمه',
  music: 'موسیقی',
  apps: 'برنامه‌ها',
  games: 'بازی‌ها',
  books: 'کتاب‌ها',
  other: 'دیگر',
  adult: 'بزرگسالان',
};

/** The part of a provider the UI needs. Built-ins and user Torznab entries both fit. */
export type ProviderInfo = Pick<
  SearchProvider,
  'id' | 'name' | 'abbr' | 'method' | 'categories' | 'nsfw' | 'unsafeReason' | 'mirrors' | 'enabledByDefault' | 'cloudflare'
> & {
  custom?: boolean;
  /** Turned off by the source list: `note` is shown with the row, and the toggle can't be used. */
  turnedOff?: { note: string | null };
};

export const TORZNAB_PREFIX = 'torznab:';

/** Built-in providers followed by the user's Torznab indexers. */
export function allProviderInfo(prefs: SearchPrefs): ProviderInfo[] {
  const custom: ProviderInfo[] = prefs.torznab.map((t) => ({
    id: `${TORZNAB_PREFIX}${t.id}`,
    name: t.name,
    abbr: t.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'TZ',
    method: 'torznab',
    categories: t.categories,
    nsfw: t.categories.includes('adult'),
    mirrors: [t.url],
    enabledByDefault: false,
    custom: true,
  }));
  const builtIn: ProviderInfo[] = PROVIDERS.map((p) => {
    const q: ProviderInfo = applyListOverrides(p);
    const off = listDisabled(p.id);
    return off ? { ...q, turnedOff: off } : q;
  });
  return [...builtIn, ...custom];
}

export function providerMap(prefs: SearchPrefs): Map<string, ProviderInfo> {
  return new Map(allProviderInfo(prefs).map((p) => [p.id, p]));
}

export function methodLine(method: SearchProvider['method']): string {
  switch (method) {
    case 'json':
      return 'رابط JSON';
    case 'rss':
      return 'خوراک RSS';
    case 'html':
      return 'صفحهٔ وب، خوانده‌شده مستقیم';
    case 'torznab':
      return 'نمایه‌ساز Torznab';
  }
}

/** Short plain-English summary of what a provider covers. */
export function coverage(p: ProviderInfo): string {
  const cats = p.categories.filter((c) => c !== 'all');
  if (cats.length === 0) return 'همه‌چیز دیگر';
  const nonAdult = cats.filter((c) => c !== 'adult');
  if (nonAdult.length >= 8) return 'همه‌چیز';
  if (nonAdult.length === 0) return 'بزرگسالان';
  const shown = nonAdult.slice(0, 3).map((c) => CATEGORY_LABEL[c]);
  return nonAdult.length > 3 ? `${shown.join('، ')} و بیشتر` : shown.join('، ');
}

const MIN = 60_000;
const DAY = 86_400_000;

/** Compact age: "3 d", "2 mo", "3 yr". Empty when unknown. */
export function formatAge(publishedAt: number | undefined, now = Date.now()): string {
  if (!publishedAt || publishedAt > now + DAY) return '';
  const diff = now - publishedAt;
  if (diff < 60 * MIN) return `${Math.max(1, Math.round(diff / MIN)).toLocaleString('fa-IR')} دقیقه`;
  if (diff < DAY) return `${Math.round(diff / (60 * MIN)).toLocaleString('fa-IR')} ساعت`;
  const days = Math.round(diff / DAY);
  if (days < 30) return `${days.toLocaleString('fa-IR')} روز`;
  if (days < 365) return `${Math.round(days / 30).toLocaleString('fa-IR')} ماه`;
  return `${Math.round(days / 365).toLocaleString('fa-IR')} سال`;
}

export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toLocaleString('fa-IR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ثانیه`;
}
