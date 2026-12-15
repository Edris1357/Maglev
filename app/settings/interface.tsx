import React, { useMemo, useState } from 'react';
import { I18nManager, Platform, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { AccentName, AppearanceMode } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, accents, radius, spacing, touch, type } from '../../constants/theme';
import { PixelIcon } from '../../components/PixelIcon';
import { ListRow, PressableScale, RadioCard, SegmentedControl, Toggle } from '../../components/ui';
import { Card, Caption, ChipGroup, SettingsPage } from '../../components/settings/SettingsParts';
import { useTransferNameLines, type NameLines } from '../../utils/prefs/transfers';
import { FontStyle, TelemetryDensity } from 'maglev-engine';
import { fontFamilies, resolveFontStyle } from '../../constants/fontStyles';
import { fontStyleCopy, tabsCopy } from '../../constants/copy';
import { DensityThumb } from '../../components/settings/DensityThumb';
import { DensitySheet } from '../../components/settings/DensitySheet';
import { TabsSection } from '../../components/tabs/TabsSection';
import { AppIconSection } from '../../components/settings/AppIconSection';
import type { PixelIconName } from '../../components/PixelIcon';

const MODES = [
  { value: 'oled', label: 'OLED' },
  { value: 'dim', label: 'کم‌نور' },
  { value: 'light', label: 'روشن' },
  { value: 'system', label: 'سیستم' },
] as const;
// The row's second line and its spoken label, one pair per layout.
const DENSITY_ROW: Record<TelemetryDensity, { line: string; spoken: string }> = {
  COMPACT: { line: 'فشرده: سرعت و زمان باقی‌مانده', spoken: 'صفحهٔ دانلود، فشرده، سرعت و زمان باقی‌مانده' },
  VERBOSE: { line: 'پرجزئیات: حجم‌ها، اتصال‌ها و زمان‌بندی را هم نشان می‌دهد', spoken: 'صفحهٔ دانلود، پرجزئیات، حجم‌ها، اتصال‌ها و زمان‌بندی را هم نشان می‌دهد' },
};
const ACCENTS: { name: AccentName; label: string }[] = [
  { name: 'lime', label: 'لیموئی' },
  { name: 'cyan', label: 'فیروزه‌ای' },
  { name: 'pink', label: 'صورتی' },
  { name: 'orange', label: 'نارنجی' },
  { name: 'violet', label: 'بنفش' },
  { name: 'blue', label: 'آبی' },
  { name: 'amber', label: 'کهربایی' },
  { name: 'mint', label: 'نعنایی' },
];

// UI only: the cards read it directly and it never reaches the engine.
const TRANSFER_LINE_CHOICES: readonly { value: NameLines; label: string }[] = [
  { value: 1, label: '۱' },
  { value: 2, label: '۲' },
  { value: 3, label: '۳' },
  { value: 0, label: 'نام کامل' },
];

const FONT_ICONS: Record<FontStyle, PixelIconName> = { clean: 'interface', retro: 'grid', mono: 'file' };

export default function InterfaceSettings() {
  const { settings, updateSettings } = useSettings();
  const { colors, dark } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const a = settings.appearance;
  const fontStyle = resolveFontStyle(a.fontStyle);
  const [densityOpen, setDensityOpen] = useState(false);
  const [transferNameLines, setTransferNameLines] = useTransferNameLines();
  const set = (patch: Partial<typeof a>) => updateSettings((prev) => ({ appearance: { ...prev.appearance, ...patch } }));

  return (
    <SettingsPage title="ظاهر">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <View style={s.block}>
          <Text style={s.label}>حالت</Text>
          <SegmentedControl<AppearanceMode>
            options={MODES}
            value={a.mode}
            onChange={(mode) => set({ mode })}
            accessibilityLabel="حالت"
          />
          <Caption>حالت سیستم از تنظیم تیره یا روشن گوشی شما پیروی می‌کند.</Caption>
        </View>
        <View style={s.block}>
          <Text style={s.label}>رنگ برجسته</Text>
          <View style={s.swatches} accessibilityRole="radiogroup" accessibilityLabel="رنگ برجسته">
            {ACCENTS.map(({ name, label }) => {
              const selected = a.accent === name;
              const fill = dark ? accents[name].bright : accents[name].deep;
              return (
                <PressableScale
                  key={name}
                  onPress={() => !selected && set({ accent: name })}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ selected, checked: selected }}
                  style={s.swatchItem}
                >
                  <View style={[s.swatchRing, selected && { borderColor: colors.text }]}>
                    <View style={[s.swatch, { backgroundColor: fill }]}>
                      {selected ? <PixelIcon name="check" size={16} color={colors.onAccent} /> : null}
                    </View>
                  </View>
                  <Text style={[s.swatchLabel, selected && { color: colors.text }]}>{label}</Text>
                </PressableScale>
              );
            })}
          </View>
        </View>
        <View style={s.block} accessibilityRole="radiogroup" accessibilityLabel={fontStyleCopy.label}>
          <Text style={s.label}>{fontStyleCopy.label}</Text>
          {fontStyleCopy.options.map((o) => {
            const fonts = fontFamilies[o.value];
            return (
              <RadioCard
                key={o.value}
                title={o.title}
                icon={FONT_ICONS[o.value]}
                selected={fontStyle === o.value}
                onPress={() => fontStyle !== o.value && set({ fontStyle: o.value })}
                accessibilityLabel={`${o.title}. ${o.description}`}
                description={
                  <>
                    {o.description}
                    {'\n'}
                    <Text style={{ fontFamily: fonts.mono, fontVariant: ['tabular-nums'], color: colors.text }}>
                      {fontStyleCopy.sampleName} · {fontStyleCopy.sampleSize}
                    </Text>
                  </>
                }
              />
            );
          })}
          <Caption>{fontStyleCopy.hint}</Caption>
        </View>
        {/* The "Transfers" heading, then the Download page row (the old Transfer details control is gone). */}
        <Text style={s.sectionLabel} accessibilityRole="header">
          انتقال‌ها
        </Text>
        <ListRow
          title="صفحهٔ دانلود"
          subtitle={DENSITY_ROW[a.telemetryDensity].line}
          accessory={
            <View style={s.thumbWrap}>
              <DensityThumb density={a.telemetryDensity} />
              <View style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined}><PixelIcon name="chevron-right" size={16} color={colors.textFaint} /></View>
            </View>
          }
          onPress={() => setDensityOpen(true)}
          accessibilityLabel={DENSITY_ROW[a.telemetryDensity].spoken}
          accessibilityHint="گزینه‌ها را با پیش‌نمایش باز می‌کند"
          testID="download-page-row"
        />
        <ChipGroup
          label="خط‌های نام انتقال"
          caption="نام بلند روی هر کارت در انتقال‌ها چند خط می‌تواند بگیرد. «نام کامل» همه‌اش را نشان می‌دهد."
          options={TRANSFER_LINE_CHOICES}
          value={transferNameLines}
          onChange={setTransferNameLines}
          minChipWidth={touch.min}
        />
        <ListRow
          title="مجموع سرعت‌ها"
          subtitle="مجموع سرعت دانلود و بارگذاری را بالای انتقال‌هایتان نشان می‌دهد، همراه با «توقف همه»."
          accessory={
            <Toggle
              value={a.showSpeedTotals}
              onValueChange={(showSpeedTotals) => set({ showSpeedTotals })}
              accessibilityLabel="مجموع سرعت‌ها"
            />
          }
        />
        <ListRow
          title="کشیدن برای توقف یا حذف"
          subtitle="دانلود را به راست بکشید تا متوقف یا ادامه‌دار شود، یا به چپ تا از فهرست حذف شود. فایل‌ها نگه داشته می‌شوند."
          accessory={
            <Toggle
              value={a.swipeActions}
              onValueChange={(swipeActions) => set({ swipeActions })}
              accessibilityLabel="کشیدن برای توقف یا حذف"
            />
          }
        />
        <ListRow
          title="نمایش آیکن نوع فایل در انتقال‌ها"
          subtitle="روی هر دانلود آیکن نوع فایل را نشان بده."
          accessory={
            <Toggle
              value={a.showFileIcons}
              onValueChange={(showFileIcons) => set({ showFileIcons })}
              accessibilityLabel="نمایش آیکن نوع فایل در انتقال‌ها"
            />
          }
        />
      </Card>
      {/* Tapping a card saves at once and the sheet stays open. */}
      <DensitySheet
        visible={densityOpen}
        onClose={() => setDensityOpen(false)}
        value={a.telemetryDensity}
        onChange={(telemetryDensity) => set({ telemetryDensity })}
      />
      <Card>
        <View style={s.block}>
          <Text style={s.label}>{tabsCopy.label}</Text>
        </View>
        <TabsSection />
      </Card>
      {Platform.OS === 'android' ? (
        <Card>
          <AppIconSection />
        </Card>
      ) : null}
    </SettingsPage>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    block: { padding: spacing.lg, gap: spacing.sm },
    sectionLabel: { ...type.bodyStrong, fontSize: type.size.base, color: c.textMuted, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xs },
    label: { ...type.bodyStrong, fontSize: type.size.base, color: c.text },
    // Two rows of four: each item is a quarter of the row, so 8 swatches fit a 360dp screen.
    thumbWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    swatches: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
    swatchItem: { width: '25%', alignItems: 'center', gap: spacing.xs },
    swatchLabel: { ...type.body, fontSize: type.size.sm, color: c.textMuted },
    // 44px outer target; the ring sits inside it so the swatch itself is 34px.
    swatchRing: {
      width: touch.min,
      height: touch.min,
      borderRadius: radius.md + 2, // design-exception: concentric with the 44 px swatch ring, 2 px over radius.md
      borderWidth: 2,
      borderColor: 'transparent',
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatch: { width: 34, height: 34, borderRadius: radius.md - 2, alignItems: 'center', justifyContent: 'center' }, // design-exception: swatch sits inside the 2 px ring, radius is concentric (radius.md - 2)
  });
