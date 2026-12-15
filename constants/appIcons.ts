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
  { id: 'teal', name: 'سرمه‌ای', group: 'arrow' },
  { id: 'all-dark', name: 'نیمه‌شب', group: 'arrow' },
  { id: 'lime', name: 'نعنایی', group: 'arrow' },
  { id: 'cyan', name: 'آسمانی', group: 'arrow' },
  { id: 'mono', name: 'تک‌رنگ', group: 'arrow' },
  { id: 'mono-black', name: 'تک‌رنگ مشکی', group: 'arrow' },
  { id: 'mono-white', name: 'تک‌رنگ سفید', group: 'arrow' },
  { id: 'mono-gray', name: 'تک‌رنگ خاکستری', group: 'arrow' },
  { id: 'm-keycap-teal', name: 'حلقهٔ فیروزه‌ای', group: 'ring' },
  { id: 'm-keycap-lime', name: 'حلقهٔ نعنایی', group: 'ring' },
  { id: 'm-keycap-light', name: 'حلقهٔ روشن', group: 'ring' },
  { id: 'm-keycap-mono', name: 'حلقهٔ تک‌رنگ', group: 'ring' },
  { id: 'm-keycap-cyan', name: 'حلقهٔ آسمانی', group: 'ring' },
  { id: 'm-bare-lime', name: 'پیکان نعنایی', group: 'ring' },
  { id: 'm-bare-teal', name: 'پیکان فیروزه‌ای', group: 'ring' },
  { id: 'm-bare-mono', name: 'پیکان تک‌رنگ', group: 'ring' },
  { id: 'nose', name: 'دنباله‌دار', group: 'extra' },
  { id: 'dash', name: 'چابک', group: 'extra' },
  { id: 'crt', name: 'شبکه', group: 'extra' },
  { id: 'amber', name: 'طلایی', group: 'extra' },
];
