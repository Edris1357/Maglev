/**
 * Launcher icons the user can pick (Settings > Appearance > App icon). Pure data, no imports, so node tests
 * can load it. The same ids, in the same order, live in scripts/build-edris-icons.py, plugins/withAppIcons.js,
 * AppIconManager.kt and assets/app-icons/previews.ts; scripts/test-app-icons.js fails when they drift.
 */
export type AppIconGroup = 'arrow' | 'ring' | 'extra';

export interface AppIconInfo {
  id: string;
  name: string;
  group: AppIconGroup;
}

export const DEFAULT_APP_ICON = 'teal';

export const APP_ICONS: readonly AppIconInfo[] = [
  { id: 'teal', name: 'Navy', group: 'arrow' },
  { id: 'all-dark', name: 'Midnight', group: 'arrow' },
  { id: 'lime', name: 'Mint', group: 'arrow' },
  { id: 'cyan', name: 'Sky', group: 'arrow' },
  { id: 'mono', name: 'Mono', group: 'arrow' },
  { id: 'mono-black', name: 'Mono Black', group: 'arrow' },
  { id: 'mono-white', name: 'Mono White', group: 'arrow' },
  { id: 'mono-gray', name: 'Mono Gray', group: 'arrow' },
  { id: 'm-keycap-teal', name: 'Ring Teal', group: 'ring' },
  { id: 'm-keycap-lime', name: 'Ring Mint', group: 'ring' },
  { id: 'm-keycap-light', name: 'Ring Light', group: 'ring' },
  { id: 'm-keycap-mono', name: 'Ring Mono', group: 'ring' },
  { id: 'm-keycap-cyan', name: 'Ring Sky', group: 'ring' },
  { id: 'm-bare-lime', name: 'Arrow Mint', group: 'ring' },
  { id: 'm-bare-teal', name: 'Arrow Teal', group: 'ring' },
  { id: 'm-bare-mono', name: 'Arrow Mono', group: 'ring' },
  { id: 'nose', name: 'Comet', group: 'extra' },
  { id: 'dash', name: 'Swift', group: 'extra' },
  { id: 'crt', name: 'Grid', group: 'extra' },
  { id: 'amber', name: 'Gold', group: 'extra' },
];
