import React from 'react';
import { toFaDigits } from '../../constants/format';
import { Card, ChipGroup } from './SettingsParts';
import {
  DownloadParts,
  PART_CHOICES,
  STREAM_CHUNK_CHOICES,
  StreamChunks,
  useLinkDownloadPrefs,
} from '../../utils/prefs/linkDownloads';

const OPTIONS: { value: DownloadParts; label: string }[] = PART_CHOICES.map((n) => ({ value: n, label: toFaDigits(n) }));
const CHUNK_OPTIONS: { value: StreamChunks; label: string }[] = STREAM_CHUNK_CHOICES.map((n) => ({ value: n, label: toFaDigits(n) }));

/** Parts per download: links, video sites, the browser and playlists, and the video stream chunks that go with it. Rendered on Settings > Downloads. */
export function PartsSection() {
  const [prefs, update] = useLinkDownloadPrefs();
  return (
    <Card>
      <ChipGroup
        label="بخش‌های هر دانلود"
        caption="بخش‌های بیشتر می‌تواند سریع‌تر باشد. بعضی سرورها تعداد زیاد هم‌زمان را رد می‌کنند و برنامه آن‌وقت از یکی استفاده می‌کند."
        options={OPTIONS}
        value={prefs.downloadParts}
        onChange={(v) => update({ downloadParts: v })}
        minChipWidth={44}
      />
      <ChipGroup
        label="تکه‌های پخش ویدیو هم‌زمان"
        caption="بیشتر می‌تواند روی اتصال سریع، سریع‌تر باشد. حافظهٔ بیشتری هم مصرف می‌کند."
        options={CHUNK_OPTIONS}
        value={prefs.streamChunks}
        onChange={(v) => update({ streamChunks: v })}
        minChipWidth={44}
      />
    </Card>
  );
}
