/**
 * Persian RTL + Vazirmatn defaults. Imported FIRST from index.ts, before the router entry and
 * before anything renders.
 *
 * RTL pattern (deliberately reload-free, so it can never loop):
 *  - `allowRTL(true)` + `forceRTL(true)` are persisted by React Native in native preferences.
 *  - We only call `forceRTL` when `isRTL` is still false, so every later launch is a no-op.
 *  - We never trigger an automatic reload/restart: expo-updates is not a dependency, and an
 *    unconditional "reload until RTL" is exactly how apps end up in a restart loop on builds
 *    where the flag does not stick (e.g. Expo Go).
 *  - Worst case is the very first launch after install/update: the native root surface may
 *    already have been created LTR before JS ran, so flex direction follows from the next cold
 *    start. To soften even that first launch, app/_layout.tsx also sets `direction: 'rtl'` on
 *    the root view and the stack content style (same value once forceRTL has taken effect, so
 *    there is no double-flip), and Persian text itself is bidi-correct either way.
 *
 * Font pattern: Vazirmatn (Regular + Bold) is embedded at build time by the expo-font config
 * plugin (app.json -> assets/fonts/), like Inter/Silkscreen/SpaceMono already were; there is no
 * runtime useFonts wait. The semantic slots in constants/fontStyles.ts point body/bodyStrong/
 * heading at Vazirmatn, while mono/monoBold (numbers, file names, telemetry) and brand keep the
 * Latin faces. The defaultProps below are only a safety net for any Text/TextInput that does not
 * spread a `type.*` token; an explicit style fontFamily always wins over them.
 */
import { I18nManager, Text, TextInput } from 'react-native';

I18nManager.allowRTL(true);
if (!I18nManager.isRTL) {
  I18nManager.forceRTL(true);
}

type WithDefaultProps = { defaultProps?: { style?: unknown } };

function setDefaultFont(component: unknown): void {
  try {
    const c = component as WithDefaultProps;
    const prev = c.defaultProps ?? {};
    c.defaultProps = { ...prev, style: [{ fontFamily: 'Vazirmatn' }, prev.style] };
  } catch {
    // A future React Native that drops defaultProps must not break startup; the type tokens
    // in constants/theme.ts remain the primary mechanism.
  }
}

setDefaultFont(Text);
setDefaultFont(TextInput);
