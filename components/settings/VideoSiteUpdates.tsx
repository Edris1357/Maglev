import React, { useCallback, useEffect, useState } from 'react';
import { maglevEngine } from 'maglev-engine';
import { useMaglevEngine } from '../../context/EngineContext';
import { Button, ExperimentalTag, ListRow, SectionHeader, Toggle } from '../ui';
import { Caption, Card } from './SettingsParts';
import { listsCopy } from '../../constants/copy';
import { videoSitesCopy } from '../../constants/selfUpdateCopy';
import { useUpdatePrefs } from '../../utils/prefs/update';
import { getVideoSitesReport, type VideoSitesReport } from '../../utils/videoSitesStatus';
import { relativeTime } from '../../utils/feeds';

/** The library's version name already reads "yt-dlp 2026.11.23"; keep only the number so the copy says yt-dlp once. */
const bareVersion = (v: string | null | undefined): string | null => (v ? v.replace(/^yt-dlp\s+/i, '') : null);

/** Notice text for the video site reader's Check now button. A failure says which kind, from the updater's record. */
function readerNotice(status: string, rawVersion: string | null, report: VideoSitesReport | null): string {
  const version = bareVersion(rawVersion);
  const n = videoSitesCopy.notices;
  if (status === 'updated') return n.updated(version);
  if (status === 'current') return n.current(version);
  if (report?.result === 'rolledBack') return n.rolledBack;
  if (report?.result === 'blocked') return n.blocked;
  return n.failed;
}

/** The line under the reader row: why the last check didn't update, or that the built-in copy still runs. */
function readerResult(report: VideoSitesReport | null): string | null {
  if (!report) return null;
  const r = videoSitesCopy.results;
  if (report.result === 'rolledBack') return r.rolledBack;
  if (report.result === 'blocked') return r.blocked;
  if (report.result === 'failed') return r.failed(report.error);
  return report.builtIn ? videoSitesCopy.builtIn : null;
}

/** The updater's own report; where it isn't there (an older native build), the version and check time alone. */
async function readReport(): Promise<VideoSitesReport> {
  const full = await getVideoSitesReport();
  if (full) return full;
  const r = await maglevEngine.videoSitesStatus();
  return { version: r.version, lastCheckAt: r.lastCheckAt, result: null, error: null, builtIn: false };
}

const VIDEO_SITES_CAPTION = 'بخشی که لینک‌های ویدیو را از YouTube و X و Instagram و بیشتر می‌خواند. آزمایشی است: بعضی سایت‌ها ممکن است ناموفق باشند. تازه‌ترین انتشار yt-dlp را در پس‌زمینه از GitHub دانلود می‌کند.';

/** "Keeping video sites working": the reader behind video page links changes often, so the app keeps it current. */
export function VideoSiteUpdates() {
  const { showNotice } = useMaglevEngine();
  const [prefs, setPrefs] = useUpdatePrefs();
  const [status, setStatus] = useState<VideoSitesReport | null>(null);
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    let alive = true;
    void readReport().then((r) => {
      if (alive) setStatus(r);
    });
    return () => {
      alive = false;
    };
  }, []);
  const check = useCallback(async () => {
    setChecking(true);
    // Every native step of the update is bounded; this backstop only fires when the native side never answers,
    // and then the update is cancelled and the failure is shown instead of a spinner for ever.
    let timer: ReturnType<typeof setTimeout> | null = null;
    const backstop = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), 210_000);
    });
    const res = await Promise.race([maglevEngine.videoSitesUpdate(), backstop]);
    if (timer) clearTimeout(timer);
    if (!res) void maglevEngine.videoSitesCancelUpdate();
    const next = await readReport();
    setChecking(false);
    setStatus(next);
    showNotice({ message: readerNotice(res && res.ok ? res.status : 'failed', res && res.ok ? res.version : null, next) }, 3000);
  }, [showNotice]);
  const subtitle = status
    ? [videoSitesCopy.readerLine(bareVersion(status.version), status.lastCheckAt ? relativeTime(status.lastCheckAt) : null), readerResult(status)]
        .filter(Boolean)
        .join('\n')
    : ' ';
  return (
    <>
      <SectionHeader title="کارکرد سایت‌های ویدیو" trailing={<ExperimentalTag />} />
      <Caption>{VIDEO_SITES_CAPTION}</Caption>
      <Card>
        <ListRow
          title="سایت‌های ویدیو را کارآمد نگه دار"
          subtitle="خواننده را روزی یک بار، در پس‌زمینه، روی Wi-Fi به‌روز کن."
          accessory={
            <Toggle
              value={prefs.videoSitesAuto}
              onValueChange={(videoSitesAuto) => setPrefs({ videoSitesAuto })}
              accessibilityLabel="سایت‌های ویدیو را کارآمد نگه دار"
            />
          }
        />
        <ListRow
          title="به‌روزرسانی روی دادهٔ همراه"
          subtitle="وقتی روی Wi-Fi نیستید هم به‌روز کن."
          accessory={
            <Toggle
              value={prefs.videoSitesMobile}
              onValueChange={(videoSitesMobile) => setPrefs({ videoSitesMobile })}
              accessibilityLabel="به‌روزرسانی روی دادهٔ همراه"
            />
          }
        />
        <ListRow
          title="دستیار سایت ویدیو"
          subtitle={subtitle}
          accessory={
            <Button
              label={listsCopy.checkNow}
              variant="secondary"
              loading={checking}
              onPress={() => void check()}
              accessibilityLabel="همین حالا بررسی کن: دستیار سایت ویدیو"
            />
          }
        />
      </Card>
    </>
  );
}

