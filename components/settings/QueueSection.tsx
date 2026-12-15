import React, { useState } from 'react';
import type { PeerTimeoutMins, SeedingDurationLimit, SeedingRatioLimit } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { Card, ChipGroup, InputSheet, parseIntIn } from './SettingsParts';

const COUNTS = [1, 2, 3, 5, 10];
const RATIOS: { value: SeedingRatioLimit; label: string }[] = [
  { value: 0, label: 'نامحدود' },
  { value: 1.0, label: '×1' },
  { value: 1.5, label: '×1.5' },
  { value: 2.0, label: '×2' },
  { value: 3.0, label: '×3' },
];
const DURATIONS: { value: SeedingDurationLimit; label: string }[] = [
  { value: 0, label: 'نامحدود' },
  { value: 3600, label: '۱ ساعت' },
  { value: 21600, label: '۶ ساعت' },
  { value: 86400, label: '۲۴ ساعت' },
];

const PEER_TIMEOUTS: { value: PeerTimeoutMins; label: string }[] = [
  { value: 10, label: '۱۰ دقیقه' },
  { value: 30, label: '۳۰ دقیقه' },
  { value: 60, label: '۱ ساعت' },
  { value: 360, label: '۶ ساعت' },
  { value: 0, label: 'هرگز' },
];

type Field = 'maxActiveDownloads' | 'maxActiveUploads';

/** Active downloads, sharing at once and seeding limits. Rendered on Settings > Speed and sharing. */
export function QueueSection() {
  const { settings, updateSettings } = useSettings();
  const b = settings.bandwidth;
  const [custom, setCustom] = useState<Field | null>(null);

  const set = (field: Field, n: number) =>
    updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, [field]: n } }));
  const options = (v: number) => [
    ...COUNTS.map((n) => ({ value: n, label: String(n) })),
    { value: -1, label: COUNTS.includes(v) ? 'دلخواه' : `دلخواه: ${v}` },
  ];
  const pickCount = (field: Field) => (n: number) => (n === -1 ? setCustom(field) : set(field, n));

  return (
    <>
      <Card>
        <ChipGroup
          label="دانلودهای فعال"
          caption="تورنت‌های اضافی در صف صبر می‌کنند."
          options={options(b.maxActiveDownloads)}
          value={COUNTS.includes(b.maxActiveDownloads) ? b.maxActiveDownloads : -1}
          onChange={pickCount('maxActiveDownloads')}
        />
        <ChipGroup
          label="اشتراک‌گذاری هم‌زمان"
          options={options(b.maxActiveUploads)}
          value={COUNTS.includes(b.maxActiveUploads) ? b.maxActiveUploads : -1}
          onChange={pickCount('maxActiveUploads')}
        />
        <ChipGroup
          label="رها کردن تورنت گیرکرده پس از"
          caption="دانلودی که هیچ‌کس را پیدا نکند متوقف می‌شود و جایش را آزاد می‌کند. «به تلاش ادامه بده» آن را برمی‌گرداند."
          options={PEER_TIMEOUTS}
          value={b.peerTimeoutMins}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, peerTimeoutMins: v } }))}
        />
      </Card>
      <Card>
        <ChipGroup
          label="اشتراک تا وقتی N برابر حجم بارگذاری کرده‌ام"
          caption="پس از بارگذاری این تعداد برابر حجم، اشتراک را متوقف کن. ۱٫۰ یعنی یک نسخهٔ کامل."
          options={RATIOS}
          value={b.seedingRatioLimit}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, seedingRatioLimit: v } }))}
        />
        <ChipGroup
          label="اشتراک حداکثر تا"
          caption="پس از این مدت اشتراک را متوقف کن."
          options={DURATIONS}
          value={b.seedingDurationLimitSeconds}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, seedingDurationLimitSeconds: v } }))}
        />
      </Card>
      <InputSheet
        visible={custom !== null}
        title={custom === 'maxActiveUploads' ? 'اشتراک‌گذاری هم‌زمان' : 'دانلودهای فعال'}
        subtitle="عددی از ۱ تا ۵۰ وارد کنید."
        initial={custom ? String(b[custom]) : ''}
        numeric
        validate={(raw) => (parseIntIn(raw, 1, 50) === null ? 'یک عدد صحیح از ۱ تا ۵۰ وارد کنید.' : null)}
        onClose={() => setCustom(null)}
        onSubmit={(raw) => {
          const n = parseIntIn(raw, 1, 50);
          if (custom && n !== null) set(custom, n);
          setCustom(null);
        }}
      />
    </>
  );
}
