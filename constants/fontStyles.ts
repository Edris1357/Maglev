/**
 * Font styles: Clean (default), Retro, Mono. Pure data, no imports, so node tests can load it.
 *
 * Screens never name a font file. They use semantic slots through `type` in constants/theme.ts:
 *   brand       the Edris Downloader wordmark. Inter Bold in every style (Latin wordmark).
 *   heading     screen and sheet titles. Vazirmatn Bold in every style (Persian titles;
 *               Silkscreen/SpaceMono have no Persian glyphs and would fall back to system).
 *   mono        file names, sizes, speeds and other telemetry (tabular-nums). Latin faces kept.
 *   monoBold    the same, emphasised. Latin faces kept.
 *   body        copy. Vazirmatn in every style.
 *   bodyStrong  emphasised copy. Vazirmatn Bold in every style.
 * `fontFamilies` maps each style to the font loaded under that name in app/_layout.tsx.
 */

export const FONT_STYLES = ['clean', 'retro', 'mono'] as const;
export type FontStyleName = (typeof FONT_STYLES)[number];
export const DEFAULT_FONT_STYLE: FontStyleName = 'clean';

/** Names the fonts are registered under (app/_layout.tsx loads one file per name). */
export const FONT_NAMES = {
  silkscreen: 'Silkscreen',
  spaceMono: 'SpaceMono',
  spaceMonoBold: 'SpaceMonoBold',
  inter: 'Inter',
  interMedium: 'InterMedium',
  interSemiBold: 'InterSemiBold',
  interBold: 'InterBold',
  vazirmatn: 'Vazirmatn',
  vazirmatnBold: 'VazirmatnBold',
} as const;

export const FONT_SLOTS = ['brand', 'heading', 'mono', 'monoBold', 'body', 'bodyStrong'] as const;
export type FontSlot = (typeof FONT_SLOTS)[number];

const N = FONT_NAMES;

export const fontFamilies: Record<FontStyleName, Record<FontSlot, string>> = {
  clean: {
    brand: N.interBold,
    heading: N.vazirmatnBold,
    mono: N.interMedium,
    monoBold: N.interSemiBold,
    body: N.vazirmatn,
    bodyStrong: N.vazirmatnBold,
  },
  retro: {
    brand: N.interBold,
    heading: N.vazirmatnBold,
    mono: N.spaceMono,
    monoBold: N.spaceMonoBold,
    body: N.vazirmatn,
    bodyStrong: N.vazirmatnBold,
  },
  mono: {
    brand: N.interBold,
    heading: N.vazirmatnBold,
    mono: N.spaceMono,
    monoBold: N.spaceMonoBold,
    body: N.vazirmatn,
    bodyStrong: N.vazirmatnBold,
  },
};

/**
 * Glyph advance as a share of the font size, for sizing fixed-width value slots.
 * Space Mono is 612/1000 for every glyph. Inter's tabular digits are fixed but its letters vary;
 * the widest speed and size strings average 0.579 em per glyph (measured from the TTFs), so 0.6 holds them.
 */
export const slotAdvance: Record<FontStyleName, number> = { clean: 0.6, retro: 0.612, mono: 0.612 };

/** Any stored or unknown value becomes a valid style. */
export function resolveFontStyle(raw: unknown): FontStyleName {
  return (FONT_STYLES as readonly unknown[]).includes(raw) ? (raw as FontStyleName) : DEFAULT_FONT_STYLE;
}
