import React, { useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useSettings } from '../../context/SettingsContext';
import { IconButton, ListRow, Toggle } from '../../components/ui';
import { Caption, Card, InputSheet, SettingsPage } from '../../components/settings/SettingsParts';
import { NetworkRestartBanner, useNetworkStatus } from '../../components/settings/NetworkRestartBanner';
import { networkAdvancedCopy as advanced } from '../../constants/copy';

type Field = 'ssid';

export default function NetworkSettings() {
  const { settings, updateSettings } = useSettings();
  const router = useRouter();
  const { restartPending, busy, restart } = useNetworkStatus();
  const n = settings.network;
  const [field, setField] = useState<Field | null>(null);

  const set = (patch: Partial<typeof n>) => updateSettings((prev) => ({ network: { ...prev.network, ...patch } }));
  const sw = (label: string, value: boolean, onValueChange: (v: boolean) => void) => (
    <Toggle value={value} onValueChange={onValueChange} accessibilityLabel={label} />
  );

  return (
    <SettingsPage title="شبکه">
      <Stack.Screen options={{ headerShown: false }} />
      <NetworkRestartBanner restartPending={restartPending} busy={busy} onRestart={() => void restart()} />

      <Card>
        <ListRow
          title="فقط Wi-Fi"
          subtitle="دانلودها روی دادهٔ همراه متوقف شوند."
          accessory={sw('فقط Wi-Fi', n.wifiOnly, (v) => set({ wifiOnly: v }))}
        />
        <ListRow
          title="اشتراک‌گذاری روی دادهٔ همراه"
          subtitle="خاموش: تورنت‌های تمام‌شده تا وقتی روی Wi-Fi نیستید بارگذاری را متوقف می‌کنند."
          accessory={sw('اشتراک‌گذاری روی دادهٔ همراه', n.seedOnMobileData, (v) => set({ seedOnMobileData: v }))}
        />
        <ListRow
          title="دانلود فقط از راه VPN"
          subtitle="وقتی هیچ VPNای متصل نیست متوقف می‌شود."
          accessory={sw('دانلود فقط از راه VPN', n.vpnOnly, (v) => set({ vpnOnly: v }))}
        />
        <ListRow
          title="فقط روی این شبکه‌ها"
          subtitle="دانلودها را به نام‌های Wi-Fiای که فهرست می‌کنید محدود کن."
          accessory={sw('فقط روی این شبکه‌ها', n.ssidWhitelistEnabled, (v) => set({ ssidWhitelistEnabled: v }))}
        />
        {n.ssidWhitelistEnabled ? (
          <>
            {n.allowedSsids.map((name) => (
              <ListRow
                key={name}
                title={name}
                accessory={
                  <IconButton
                    icon="close"
                    size={16}
                    accessibilityLabel={`حذف ${name}`}
                    onPress={() => set({ allowedSsids: n.allowedSsids.filter((x) => x !== name) })}
                  />
                }
              />
            ))}
            <ListRow icon="plus" title="افزودن نام شبکه" onPress={() => setField('ssid')} />
          </>
        ) : null}
      </Card>
      {n.ssidWhitelistEnabled ? <Caption tone="warning">برای کار کردن به اجازهٔ مکان نیاز دارد</Caption> : null}

      <Card>
        <ListRow
          title={advanced.rowTitle}
          subtitle={advanced.rowSubtitle}
          onPress={() => router.push('/settings/network-advanced' as never)}
        />
      </Card>
      <InputSheet
        visible={field === 'ssid'}
        title="افزودن نام شبکه"
        subtitle="نام Wi-Fi را دقیقاً همان‌طور که دیده می‌شود بنویسید."
        initial=""
        validate={(r) =>
          !r ? 'یک نام شبکه وارد کنید.' : n.allowedSsids.includes(r) ? 'آن شبکه از پیش در فهرست هست.' : null
        }
        submitLabel="افزودن"
        onClose={() => setField(null)}
        onSubmit={(r) => {
          set({ allowedSsids: [...n.allowedSsids, r] });
          setField(null);
        }}
      />
    </SettingsPage>
  );
}
