import React from 'react';
import { Stack } from 'expo-router';
import { useSettings } from '../../context/SettingsContext';
import { ListRow, SectionHeader, Toggle } from '../../components/ui';
import { Card, SettingsPage } from '../../components/settings/SettingsParts';
import { ClipboardSetting } from '../../components/settings/ClipboardSetting';
import { PartsSection } from '../../components/settings/PartsSection';
import { RetrySection } from '../../components/settings/RetrySection';
import { quickShareCopy } from '../../constants/copy';

export default function DownloadsSettings() {
  const { settings, updateSettings } = useSettings();
  const p = settings.power;
  const set = (patch: Partial<typeof p>) => updateSettings((prev) => ({ power: { ...prev.power, ...patch } }));
  return (
    <SettingsPage title="افزودن و پایان">
      <Stack.Screen options={{ headerShown: false }} />
      <SectionHeader title="افزودن دانلود" />
      <Card>
        <ListRow
          title={quickShareCopy.setting.title}
          subtitle={quickShareCopy.setting.subtitle}
          accessory={
            <Toggle
              value={settings.storage.addWithoutAsking}
              onValueChange={(v) => updateSettings((prev) => ({ storage: { ...prev.storage, addWithoutAsking: v } }))}
              accessibilityLabel={quickShareCopy.setting.title}
            />
          }
        />
        <ClipboardSetting />
      </Card>
      <SectionHeader title="دانلود لینک" />
      <PartsSection />
      <RetrySection />
      <SectionHeader title="وقتی دانلودها تمام می‌شوند" />
      <Card>
        <ListRow
          title="بستن پس از پایان"
          subtitle="پس از پایان آخرین دانلود از برنامه خارج شو."
          accessory={<Toggle value={p.autoExitOnComplete} onValueChange={(v) => set({ autoExitOnComplete: v })} accessibilityLabel="بستن پس از پایان" />}
        />
        <ListRow
          title="ادامه پس از راه‌اندازی دوباره"
          subtitle="دانلودها را پس از راه‌اندازی دوبارهٔ گوشی یا به‌روزرسانی برنامه ادامه بده."
          accessory={<Toggle value={p.resumeAfterRestart} onValueChange={(v) => set({ resumeAfterRestart: v })} accessibilityLabel="ادامه پس از راه‌اندازی دوباره" />}
        />
      </Card>
    </SettingsPage>
  );
}
