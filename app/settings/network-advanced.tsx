import React, { useRef, useState } from 'react';
import { Stack } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import type { EncryptionMode } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { Banner, Button, ListRow, RadioCard, SectionHeader, Sheet, Toggle } from '../../components/ui';
import type { PixelIconName } from '../../components/PixelIcon';
import { Caption, Card, InputSheet, SettingsPage, parseIntIn } from '../../components/settings/SettingsParts';
import { NetworkRestartBanner, useNetworkStatus } from '../../components/settings/NetworkRestartBanner';
import { networkAdvancedCopy as copy, notices } from '../../constants/copy';
import { blocklistSubtitle } from '../../utils/networkStatus';

type Field = 'port' | 'proxyHost' | 'proxyPort' | 'proxyUser' | 'proxyPass';

// The three encryption choices in the order the sheet shows them, each with its own line.
const ENCRYPTION_CHOICES: { value: EncryptionMode; title: string; detail: string; icon: PixelIconName }[] = [
  { value: 'PREFERRED', title: copy.encryptionPrefer, detail: copy.encryptionPreferDetail, icon: 'shield' },
  { value: 'REQUIRED', title: copy.encryptionRequire, detail: copy.encryptionRequireDetail, icon: 'lock' },
  { value: 'DISABLED', title: copy.encryptionOff, detail: copy.encryptionOffDetail, icon: 'power-off' },
];

/** Torrent internals: port, peer finding, proxy and the IP block list. The everyday network rules stay on Network. */
export default function NetworkAdvancedSettings() {
  const { settings, updateSettings } = useSettings();
  const { restartPending, blocklist, busy, restart } = useNetworkStatus();
  const n = settings.network;
  const [field, setField] = useState<Field | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [encryptionOpen, setEncryptionOpen] = useState(false);
  const encryptionRowRef = useRef(null);

  const set = (patch: Partial<typeof n>) => updateSettings((prev) => ({ network: { ...prev.network, ...patch } }));
  const setProxy = (patch: Partial<typeof n.proxy>) =>
    updateSettings((prev) => ({ network: { ...prev.network, proxy: { ...prev.network.proxy, ...patch } } }));
  const sw = (label: string, value: boolean, onValueChange: (v: boolean) => void) => (
    <Toggle value={value} onValueChange={onValueChange} accessibilityLabel={label} />
  );

  const pickBlocklist = async () => {
    setFileError(null);
    try {
      const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
      if (res.canceled || !res.assets?.[0]) return;
      const path = res.assets[0].uri.replace(/^file:\/\//, '');
      set({ ipFilterPath: path, ipFilterEnabled: true });
    } catch {
      setFileError(notices.inline.readFileFailed);
    }
  };

  const proxyHostValue = n.proxy.host || '—';
  const blocklistName = n.ipFilterPath ? decodeURIComponent(n.ipFilterPath.split('/').pop() ?? '') : '';
  const blocklistLine = blocklistSubtitle(blocklistName, n.ipFilterEnabled && n.ipFilterPath ? blocklist : null);
  const encryption = ENCRYPTION_CHOICES.find((o) => o.value === n.encryption) ?? ENCRYPTION_CHOICES[0];

  return (
    <SettingsPage title={copy.pageTitle}>
      <Stack.Screen options={{ headerShown: false }} />
      <NetworkRestartBanner restartPending={restartPending} busy={busy} onRestart={() => void restart()} />

      <SectionHeader title="اتصال" />
      <Card>
        <ListRow title="درگاه ورودی" value={String(n.listeningPort)} onPress={() => setField('port')} />
        <ListRow title="UPnP" subtitle="درگاه را روی مسیریاب خود باز کنید." accessory={sw('UPnP', n.upnpEnabled, (v) => set({ upnpEnabled: v }))} />
        <ListRow title="DHT" subtitle="همتایان را بدون ردیاب پیدا کن." accessory={sw('DHT', n.dhtEnabled, (v) => set({ dhtEnabled: v }))} />
        <ListRow title="کشف همتای محلی" subtitle="همتایان را روی Wi-Fi شما پیدا کن." accessory={sw('کشف همتای محلی', n.lsdEnabled, (v) => set({ lsdEnabled: v }))} />
      </Card>

      <SectionHeader title="پروکسی" />
      <Card>
        <ListRow title="پروکسی SOCKS5" accessory={sw('پروکسی SOCKS5', n.proxy.enabled, (v) => setProxy({ enabled: v, type: 'SOCKS5' }))} />
        {n.proxy.enabled ? (
          <>
            <ListRow title="میزبان" value={proxyHostValue} onPress={() => setField('proxyHost')} />
            <ListRow title="درگاه" value={String(n.proxy.port)} onPress={() => setField('proxyPort')} />
            <ListRow title="نام کاربری" value={n.proxy.username || 'هیچ‌کدام'} onPress={() => setField('proxyUser')} />
            <ListRow title="گذرواژه" value={n.proxy.password ? '••••••' : 'هیچ‌کدام'} onPress={() => setField('proxyPass')} />
          </>
        ) : null}
      </Card>
      <Caption>فقط ترافیک همتا و وب</Caption>

      <SectionHeader title="رمزگذاری" />
      <Card>
        <ListRow title={copy.encryptionTitle} subtitle={encryption.title} pressableRef={encryptionRowRef} onPress={() => setEncryptionOpen(true)} />
      </Card>
      <Caption>{copy.encryptionCaption}</Caption>

      <SectionHeader title="فهرست مسدودی IP" />
      <Card>
        <ListRow
          title="مسدود کردن نشانی‌های بد"
          subtitle={blocklistLine.text}
          subtitleTone={blocklistLine.danger ? 'danger' : undefined}
          accessory={sw('مسدود کردن نشانی‌های بد', n.ipFilterEnabled && !!n.ipFilterPath, (v) => set({ ipFilterEnabled: v && !!n.ipFilterPath }))}
        />
      </Card>
      {fileError ? <Banner tone="danger" title={fileError} actionLabel="تلاش دوباره" onAction={pickBlocklist} /> : null}
      <Button label={n.ipFilterPath ? 'انتخاب فایل دیگر' : 'انتخاب فایل فهرست مسدودی'} variant="secondary" onPress={pickBlocklist} />

      <Sheet visible={encryptionOpen} onClose={() => setEncryptionOpen(false)} title={copy.encryptionTitle} returnFocusRef={encryptionRowRef} testID="encryption-sheet">
        {ENCRYPTION_CHOICES.map((o) => (
          <RadioCard
            key={o.value}
            title={o.title}
            description={o.detail}
            icon={o.icon}
            selected={encryption.value === o.value}
            accessibilityLabel={`${o.title}. ${o.detail}`}
            onPress={() => {
              if (encryption.value !== o.value) set({ encryption: o.value });
              setEncryptionOpen(false);
            }}
            testID={`encryption-${o.value}`}
          />
        ))}
        <Caption>{copy.encryptionNote}</Caption>
      </Sheet>
      <InputSheet
        visible={field === 'port'}
        title="درگاه ورودی"
        subtitle="درگاهی از ۱۰۲۴ تا ۶۵۵۳۵ وارد کنید."
        initial={String(n.listeningPort)}
        numeric
        validate={(r) => (parseIntIn(r, 1024, 65535) === null ? 'یک عدد صحیح از ۱۰۲۴ تا ۶۵۵۳۵ وارد کنید.' : null)}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          const v = parseIntIn(r, 1024, 65535);
          if (v !== null) set({ listeningPort: v });
          setField(null);
        }}
      />
      <InputSheet
        visible={field === 'proxyHost'}
        title="میزبان پروکسی"
        initial={n.proxy.host}
        placeholder="127.0.0.1"
        validate={(r) => (/^[A-Za-z0-9.\-]+$/.test(r) ? null : 'نام میزبان یا نشانی IP وارد کنید.')}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          setProxy({ host: r });
          setField(null);
        }}
      />
      <InputSheet
        visible={field === 'proxyPort'}
        title="درگاه پروکسی"
        subtitle="درگاهی از ۱ تا ۶۵۵۳۵ وارد کنید."
        initial={String(n.proxy.port)}
        numeric
        validate={(r) => (parseIntIn(r, 1, 65535) === null ? 'یک عدد صحیح از ۱ تا ۶۵۵۳۵ وارد کنید.' : null)}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          const v = parseIntIn(r, 1, 65535);
          if (v !== null) setProxy({ port: v });
          setField(null);
        }}
      />
      <InputSheet
        visible={field === 'proxyUser'}
        title="نام کاربری پروکسی"
        subtitle="برای هیچ‌کدام خالی بگذارید."
        initial={n.proxy.username ?? ''}
        validate={() => null}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          setProxy({ username: r || undefined });
          setField(null);
        }}
      />
      <InputSheet
        visible={field === 'proxyPass'}
        title="گذرواژهٔ پروکسی"
        subtitle="برای هیچ‌کدام خالی بگذارید."
        initial={n.proxy.password ?? ''}
        secure
        validate={() => null}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          setProxy({ password: r || undefined });
          setField(null);
        }}
      />
    </SettingsPage>
  );
}
