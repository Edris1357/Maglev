import React from 'react';
import { Stack } from 'expo-router';
import { BatteryCutoffThreshold } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { ListRow, Toggle } from '../../components/ui';
import { Card, ChipGroup, SettingsPage } from '../../components/settings/SettingsParts';

const CUTOFFS: { value: BatteryCutoffThreshold; label: string }[] = [
  { value: 0, label: 'خاموش' },
  { value: 15, label: '15%' },
  { value: 20, label: '20%' },
  { value: 30, label: '30%' },
];

export default function PowerSettings() {
  const { settings, updateSettings } = useSettings();
  const p = settings.power;
  const set = (patch: Partial<typeof p>) => updateSettings((prev) => ({ power: { ...prev.power, ...patch } }));
  return (
    <SettingsPage title="برق و باتری">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <ListRow
          title="فقط هنگام شارژ"
          subtitle="فقط وقتی به برق وصل است دانلود کن."
          accessory={<Toggle value={p.downloadOnlyWhileCharging} onValueChange={(v) => set({ downloadOnlyWhileCharging: v })} accessibilityLabel="فقط هنگام شارژ" />}
        />
      </Card>
      <Card>
        <ChipGroup
          label="توقف زیر"
          caption="وقتی باتری زیر این سطح بیاید دانلودها متوقف می‌شوند."
          options={CUTOFFS}
          value={p.batteryCutoffThreshold}
          onChange={(v) => set({ batteryCutoffThreshold: v })}
        />
      </Card>
    </SettingsPage>
  );
}
