#!/usr/bin/env node
// Transfers card status lines, link-download speed in the header total, clipboard links and
// mixed selection. Pure helpers only, no React.
// Needs Node 22.18+ (runs the TypeScript source directly via type stripping).

process.removeAllListeners('warning');
const fs = require('node:fs');
const path = require('node:path');

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
}

const MB = 1024 * 1024;
const GB = 1024 * MB;

const torrent = (o = {}) => ({
  id: 'a', name: 'x', state: 'DOWNLOADING', finished: false, downloadSpeedBytes: 3.2 * MB, uploadSpeedBytes: 0,
  progressPercent: 34, downloadedBytes: 412 * MB, uploadedBytes: 0, totalSizeBytes: 1.2 * GB, etaSeconds: 90,
  includedBytes: 0, pausedBy: null, error: null, ...o,
});
const dl = (o = {}) => ({
  id: 'dl_1', urlDisplay: 'https://x.test/a.bin', name: 'a.bin', state: 'downloading', pausedBy: null, size: 1.2 * GB,
  downloaded: 412 * MB, downBps: 3.2 * MB, eta: 90, segmentsActive: 1, resumable: true, folder: '/d', addedAt: 1, error: null, ...o,
});

async function main() {
  const model = await import('../components/transfers/model.ts');
  const copy = await import('../utils/downloadCopy.ts');
  const { isAddableLink } = await import('../utils/addableLink.ts');
  const { selectionKey, parseSelectionKey, splitSelection } = await import('../utils/bulkSummary.ts');

  // Taking over another app's files reads as a check, and the card's button is Cancel; a plain check has no button.
  const takeAct = model.torrentCardAction({ state: 'CHECKING', pausedBy: null, takingOver: true });
  check('taking over another app\'s files: the card offers Cancel', takeAct?.kind === 'cancelCheck' && takeAct.label === 'لغو' && takeAct.icon === 'close', JSON.stringify(takeAct));
  check('a plain check has no card button', model.torrentCardAction({ state: 'CHECKING', pausedBy: null }) === null);

  console.log('torrent status');
  // Rule: left = one phrase then the percent last, never an amount; right = one value
  // (speed if data flows, else the amount, else the size, else a dash).
  const left = (x) => (x.pct ? `${x.lead} · ${x.pct}` : x.lead);
  let s = model.torrentStatus(torrent(), '۱ دقیقه');
  check('downloading with time left: phrase, percent, speed', left(s) === '۱ دقیقه مانده · ۳۴٪' && s.value === '۳٫۲۰ مگابایت/ثانیه' && s.slot === 'speed' && s.tone === 'download', JSON.stringify(s));
  check('the amount is not on the left but stays in the screen-reader text', !/ از /.test(left(s)) && /۴۱۲ مگابایت از ۱٫۲ گیگابایت/.test(s.text), s.text);
  check('status has no second line', !('sub' in s));
  s = model.torrentStatus(torrent({ includedBytes: 600 * MB }), '۱ دقیقه');
  check('includedBytes is the total when set', left(s) === '۱ دقیقه مانده · ۶۹٪' && /۴۱۲ مگابایت از ۶۰۰ مگابایت/.test(s.text), s.text);
  s = model.torrentStatus(torrent({ downloadedBytes: 0, progressPercent: 0, downloadSpeedBytes: 0, etaSeconds: -1 }), '—');
  check('nothing downloaded yet, not flowing: Connecting to peers, no percent, size on the right', left(s) === 'در حال اتصال به همتاها' && s.value === '۱٫۲ گیگابایت' && s.slot === 'size', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadSpeedBytes: 0, etaSeconds: -1 }), '—');
  check('no data flowing: Downloading, percent, amount on the right', left(s) === 'در حال دانلود · ۳۴٪' && s.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت' && s.slot === 'amount', JSON.stringify(s));
  s = model.torrentStatus(torrent({ etaSeconds: -1 }), '—');
  check('data flowing, no time left: speed on the right', left(s) === 'در حال دانلود · ۳۴٪' && s.value === '۳٫۲۰ مگابایت/ثانیه', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadedBytes: 1.2 * GB - 1, progressPercent: 99.99 }), '1s');
  check('almost done never rounds up to 100%', s.pct === '۹۹٪', JSON.stringify(s));
  s = model.torrentStatus(torrent({ state: 'PAUSED', pausedBy: 'user', downloadSpeedBytes: 0 }), '—');
  check('paused: phrase and percent, amount on the right', left(s) === 'متوقف شد · ۳۴٪' && s.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت' && s.tone === 'muted', JSON.stringify(s));
  s = model.torrentStatus(torrent({ state: 'PAUSED', pausedBy: 'wifi_only' }), '—');
  check('held by a rule: reason, percent, amount', /Wi-Fi/.test(s.lead) && s.pct === '۳۴٪' && s.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت', JSON.stringify(s));
  s = model.torrentStatus(torrent({ state: 'COMPLETED', finished: true, downloadedBytes: 1.2 * GB }), '—');
  check('done shows total, no percent', s.lead === 'تمام شد' && s.value === '۱٫۲ گیگابایت' && !s.pct);
  s = model.torrentStatus(torrent({ state: 'SEEDING', finished: true }), '—');
  check('seeding is unchanged', s.lead === 'تمام · در حال اشتراک‌گذاری' && !s.pct && s.slot === 'upload');
  s = model.torrentStatus(torrent({ state: 'PAUSED', pausedBy: 'user', downloadedBytes: 0 }), '—');
  check('paused with nothing downloaded: no percent, size on the right', left(s) === 'متوقف شد' && s.value === '۱٫۲ گیگابایت' && s.slot === 'size', JSON.stringify(s));
  s = model.torrentStatus(torrent({ state: 'ERROR', error: { code: 'DISK_FULL', message: 'engine text that must not show' } }), '—');
  check('error: words from the code, percent, amount, danger', left(s) === 'حافظه پر است · ۳۴٪' && s.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت' && s.tone === 'danger', JSON.stringify(s));
  s = model.torrentStatus(torrent({ state: 'CHECKING', progressPercent: 40 }), '—');
  check('checking: no ellipsis, percent, amount read so far', left(s) === 'در حال بررسی · ۴۰٪' && s.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت', JSON.stringify(s));
  // Files that were already there: "5 ready · 7 to go" for the first minute of downloading, then the usual lead.
  const readyRow = { state: 'DOWNLOADING', downloadSpeedBytes: 8_000_000, etaSeconds: 120, progressPercent: 23, readyFiles: { ready: 5, of: 12 }, activeSecs: 20 };
  s = model.torrentStatus(torrent(readyRow), '۲ دقیقه');
  check('5 ready · 7 to go leads the first minute', left(s).startsWith('۵ آماده · ۷ مانده'), JSON.stringify(s));
  s = model.torrentStatus(torrent({ ...readyRow, activeSecs: 61 }), '۲ دقیقه');
  check('after a minute the usual lead is back', left(s).startsWith('۲ دقیقه مانده'), JSON.stringify(s));
  check('no ready phrase when none were ready or all are', model.readyLead({ readyFiles: { ready: 0, of: 12 }, activeSecs: 1 }) === null && model.readyLead({ readyFiles: { ready: 12, of: 12 }, activeSecs: 1 }) === null && model.readyLead({ readyFiles: null }) === null);
  s = model.torrentStatus(torrent({ state: 'MOVING', moveProgress: 0.4 }), '—');
  check('moving files: no ellipsis, percent, size', left(s) === 'در حال جابه‌جایی فایل‌ها · ۴۰٪' && s.value === '۱٫۲ گیگابایت', JSON.stringify(s));
  s = model.torrentStatus(torrent({ state: 'INITIALIZING', totalSizeBytes: 0, downloadedBytes: 0 }), '—');
  check('getting info: dash on the right, no ellipsis', left(s) === 'در حال گرفتن اطلاعات' && s.value === '—', JSON.stringify(s));
  s = model.torrentStatus(torrent({ state: 'QUEUED', downloadSpeedBytes: 0 }), '—');
  check('queued: phrase, percent, amount', left(s).startsWith('در صف') && s.pct === '۳۴٪' && s.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت', JSON.stringify(s));
  check('no status phrase ends with an ellipsis', ['CHECKING', 'MOVING', 'INITIALIZING', 'QUEUED', 'ERROR'].every((st) => !/…$/.test(model.torrentStatus(torrent({ state: st, error: null }), '—').lead)));
  check('status line component keeps the percent as its own non-shrinking text', /pct: \{ flexShrink: 0 \}/.test(fs.readFileSync(path.join(__dirname, '../components/transfers/StatusLine.tsx'), 'utf8')));
  check('link and torrent cards share the one status line', /<StatusLine/.test(fs.readFileSync(path.join(__dirname, '../components/transfers/DownloadCard.tsx'), 'utf8')) && /<StatusLine/.test(fs.readFileSync(path.join(__dirname, '../components/TransferCard.tsx'), 'utf8')));
  check('progress percent uses included bytes', Math.round(model.torrentProgressPercent(torrent({ includedBytes: 824 * MB }))) === 50);
  check('progress percent falls back to the engine value', model.torrentProgressPercent(torrent({ totalSizeBytes: 0, downloadedBytes: 0, progressPercent: 12 })) === 12);

  console.log('link download status');
  let d = copy.downloadStatus(dl(), '۱ دقیقه');
  check('link with time left: phrase, percent, speed', left(d) === '۱ دقیقه مانده · ۳۴٪' && d.value === '۳٫۲۰ مگابایت/ثانیه' && d.tone === 'download', JSON.stringify(d));
  check('link amount stays in the screen-reader text only', !/ از /.test(left(d)) && /۴۱۲ مگابایت از ۱٫۲ گیگابایت/.test(d.text), d.text);
  check('link has no second line', !('sub' in d));
  d = copy.downloadStatus(dl({ size: null }), '—');
  check('unknown size: Downloading, no percent, speed', left(d) === 'در حال دانلود' && d.value === '۳٫۲۰ مگابایت/ثانیه', JSON.stringify(d));
  d = copy.downloadStatus(dl({ size: null, downBps: 0 }), '—');
  check('unknown size, no speed: bytes downloaded on the right', d.value === '۴۱۲ مگابایت' && d.slot === 'amount', JSON.stringify(d));
  d = copy.downloadStatus(dl({ stream: { kind: 'hls', segmentsDone: 3, segmentsTotal: 10 }, downBps: 0, eta: -1 }), '—');
  check('stream size is an estimate', d.value === '۴۱۲ مگابایت از ~۱٫۲ گیگابایت' && left(d) === 'در حال دانلود · ۳۴٪', JSON.stringify(d));
  d = copy.downloadStatus(dl({ state: 'paused', pausedBy: 'user', downBps: 0 }));
  check('paused link: phrase, percent, amount', left(d) === 'متوقف شد · ۳۴٪' && d.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت', JSON.stringify(d));
  d = copy.downloadStatus(dl({ state: 'paused', pausedBy: 'user', size: null, downBps: 0 }));
  check('paused unknown size shows the downloaded bytes on the right', left(d) === 'متوقف شد' && d.value === '۴۱۲ مگابایت', JSON.stringify(d));
  d = copy.downloadStatus(dl({ state: 'finished' }));
  check('finished link has no percent', !d.pct && d.slot === 'size');
  d = copy.downloadStatus(dl({ state: 'resolving' }));
  check('resolving: Getting info and a dash', left(d) === 'در حال گرفتن اطلاعات' && d.value === '—', JSON.stringify(d));
  d = copy.downloadStatus(dl({ state: 'verifying' }));
  check('verifying has no ellipsis', d.lead === 'در حال تمام شدن');


  console.log('status line edge cases');
  const hold = await import('../components/transfers/speedHold.ts');
  let st = { lastFlowAt: null };
  let r = hold.holdSpeed(st, 0, 1000);
  check('hold: never flowed means no hold', r.hold === false);
  r = hold.holdSpeed(st, 2000, 1000); st = r.state;
  check('hold: data flowing holds', r.hold === true && r.msLeft === 0);
  r = hold.holdSpeed(st, 0, 3000); st = r.state;
  check('hold: 2 s at zero still shows speed', r.hold === true && r.msLeft === 3000, JSON.stringify(r));
  r = hold.holdSpeed(st, 0, 5999); st = r.state;
  check('hold: just under 5 s still holds', r.hold === true, JSON.stringify(r));
  r = hold.holdSpeed(st, 0, 6000); st = r.state;
  check('hold: after 5 s of zero it lets go', r.hold === false && r.msLeft === 0, JSON.stringify(r));
  r = hold.holdSpeed(st, 500, 6100);
  check('hold: speed comes back at once', r.hold === true);
  r = hold.holdSpeed({ lastFlowAt: 1000 }, NaN, 2000);
  check('hold: unknown speed counts as zero', r.hold === true && hold.holdSpeed({ lastFlowAt: 1000 }, NaN, 6500).hold === false);
  check('large font from 1.3', !hold.useCompactAmount(1.29) && hold.useCompactAmount(1.3) && hold.useCompactAmount(2) && !hold.useCompactAmount(NaN));
  const paused = torrent({ state: 'PAUSED', pausedBy: 'user', downloadSpeedBytes: 0, downloadedBytes: 1.23 * GB, totalSizeBytes: 12.4 * GB });
  s = model.torrentStatus(paused, '—');
  check('normal font: full amount', s.value === '۱٫۲ گیگابایت از ۱۲٫۴ گیگابایت', s.value);
  s = model.torrentStatus(paused, '—', {}, { shortAmount: true });
  check('large font: amount shortens, left unchanged, full amount in the screen-reader text', /^۱٫۲ گیگابایت$/.test(s.value) && s.pct === '۱۰٪' && / از ۱۲٫۴ گیگابایت/.test(s.text), JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadSpeedBytes: 0, etaSeconds: -1 }), '—', {}, { speedHold: true });
  check('speed hold: right keeps the speed slot with a dash at zero', s.slot === 'speed' && s.value === '—' && s.lead === 'در حال دانلود', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadSpeedBytes: 0, etaSeconds: -1 }), '—', {}, {});
  check('without the hold, zero speed shows the amount', s.slot === 'amount');
  s = model.torrentStatus(torrent({ totalSizeBytes: 0, includedBytes: 0, downloadedBytes: 40 * MB, progressPercent: 0, downloadSpeedBytes: 0, etaSeconds: -1 }), '—');
  check('torrent with unknown total: Downloading, no percent, downloaded amount', s.lead === 'در حال دانلود' && !s.pct && s.value === '۴۰٫۰ مگابایت', JSON.stringify(s));
  d = copy.downloadStatus(dl({ size: null, downloaded: 40 * MB, downBps: 0, eta: -1 }));
  check('link with unknown total: Downloading, no percent, downloaded amount', d.lead === 'در حال دانلود' && !d.pct && d.value === '۴۰٫۰ مگابایت', JSON.stringify(d));
  d = copy.downloadStatus(dl({ state: 'paused', pausedBy: 'user', size: null, downloaded: 40 * MB, downBps: 0 }));
  check('paused with unknown total: reason and downloaded amount', d.lead === 'متوقف شد' && !d.pct && d.value === '۴۰٫۰ مگابایت', JSON.stringify(d));
  d = copy.downloadStatus(dl({ downloaded: 1.2 * GB, downBps: 0, eta: -1 }));
  check('link never says 100% before it is done', d.pct === '۹۹٪', JSON.stringify(d));
  d = copy.downloadStatus(dl({ downloaded: 700 * MB }), '۱ دقیقه', {}, { shortAmount: true });
  check('link: large font shortens the amount, full text kept', /^۷۰۰ مگابایت$/.test(copy.downloadStatus(dl({ downloaded: 700 * MB, downBps: 0, eta: -1 }), '—', {}, { shortAmount: true }).value) && /۷۰۰ مگابایت از ۱٫۲ گیگابایت/.test(d.text), d.text);
  d = copy.downloadStatus(dl({ downloaded: 700 * MB, downBps: 0, eta: -1 }), '—', {}, { speedHold: true });
  check('link: speed hold keeps the speed slot', d.slot === 'speed' && d.value === '—', JSON.stringify(d));
  s = model.torrentStatus(torrent({ downloadedBytes: 1.2 * GB, downloadSpeedBytes: 0, etaSeconds: -1 }), '—');
  check('torrent never says 100% before it is done', s.pct === '۹۹٪', JSON.stringify(s));
  s = model.torrentStatus(torrent({ state: 'PAUSED', pausedBy: 'user', downloadSpeedBytes: 0, includedBytes: 600 * MB, totalSizeBytes: 2 * GB, downloadedBytes: 300 * MB }), '—');
  check('skipped files: the amount and the percent use the included bytes', s.pct === '۵۰٪' && s.value === '۳۰۰ مگابایت از ۶۰۰ مگابایت', JSON.stringify(s));

  // Every file skipped (all removed): a plain muted line, no percent or size, and the button opens the page.
  const none = { state: 'PAUSED', pausedBy: null, allSkipped: true, downloadSpeedBytes: 0, includedBytes: 0, totalSizeBytes: 0, downloadedBytes: 0, progressPercent: 0, etaSeconds: -1 };
  s = model.torrentStatus(torrent(none), '—');
  check('all files skipped reads as a muted line with no percent', s.text === 'همهٔ فایل‌ها رد شدند' && s.tone === 'muted' && !s.pct, JSON.stringify(s));
  check('all files skipped: no NaN or Infinity percent', model.torrentProgressPercent(torrent(none)) === 0);
  check('all files skipped: the button is Choose files, never Resume', model.torrentCardAction(torrent(none)).kind === 'choose');

  // Narrow card: the amount shortens when the phrase would get under MIN_PHRASE_DP (80 dp).
  const lay = (o) => ({ windowWidth: 411, fontScale: 1, hasRail: true, hasPlay: false, hasAction: true, ...o });
  check('line width: window minus margins, border, padding, rail and button', hold.statusLineWidth(lay({})) === 411 - 32 - 2 - 16 - 36 - 52);
  check('line width: Play beside the action button takes 44 more', hold.statusLineWidth(lay({ hasPlay: true })) === hold.statusLineWidth(lay({})) - 44);
  check('line width: no rail gives 36 back', hold.statusLineWidth(lay({ hasRail: false })) === hold.statusLineWidth(lay({})) + 36);
  check('wide card keeps the full amount', hold.shouldShortenAmount(lay({ windowWidth: 600 }), 16) === false);
  check('narrow card shortens the amount', hold.shouldShortenAmount(lay({ windowWidth: 360 }), 16) === true);
  check('Play on a medium card tips it to short', hold.shouldShortenAmount(lay({ windowWidth: 412 }), 16) === false && hold.shouldShortenAmount(lay({ windowWidth: 412, hasPlay: true }), 16) === true);
  check('a short amount fits where a long one does not', hold.shouldShortenAmount(lay({ windowWidth: 420 }), 22) === true && hold.shouldShortenAmount(lay({ windowWidth: 420 }), 6) === false);
  check('large font always shortens, even on a wide card', hold.shouldShortenAmount(lay({ windowWidth: 900, fontScale: 1.3 }), 16) === true);
  const narrow = (n) => (chars) => hold.shouldShortenAmount(lay({ windowWidth: n }), chars);
  s = model.torrentStatus(paused, '—', {}, { shortAmount: narrow(360) });
  check('narrow card: torrent shows downloaded bytes only, full amount in the screen-reader text', /^۱٫۲ گیگابایت$/.test(s.value) && / از ۱۲٫۴ گیگابایت/.test(s.text), JSON.stringify(s));
  s = model.torrentStatus(paused, '—', {}, { shortAmount: narrow(900) });
  check('wide card: torrent keeps the full amount', / از ۱۲٫۴ گیگابایت$/.test(s.value), s.value);
  d = copy.downloadStatus(dl({ state: 'paused', pausedBy: 'user', downBps: 0 }), undefined, {}, { shortAmount: narrow(360) });
  check('narrow card: link shows downloaded bytes only', d.value === '۴۱۲ مگابایت' && /۴۱۲ مگابایت از ۱٫۲ گیگابایت/.test(d.text), JSON.stringify(d));

  // Say what a download is doing, and why it isn't moving.
  console.log('flow clock and stuck states (43)');
  const fc = await import('../components/transfers/flowClock.ts');
  check('QUIET_MS is the same 5 s as the speed hold', fc.QUIET_MS === 5000 && fc.QUIET_MS === hold.SPEED_HOLD_MS);
  let rec = fc.advanceFlow(undefined, { downloading: true, speedBytes: 0 }, 1000);
  check('flow clock: first quiet tick starts the run', rec.quietSince === 1000 && rec.lastFlowAt === null, JSON.stringify(rec));
  rec = fc.advanceFlow(rec, { downloading: true, speedBytes: 0 }, 3000);
  check('flow clock: the run keeps its first tick', rec.quietSince === 1000 && fc.quietMs(rec, 3000) === 2000);
  check('flow clock: quiet threshold is 5 s (4.9 s is not, 5 s is)', fc.quietMs(rec, 1000 + 4900) < fc.QUIET_MS && fc.quietMs(rec, 1000 + 5000) >= fc.QUIET_MS);
  rec = fc.advanceFlow(rec, { downloading: true, speedBytes: 500 }, 4000);
  check('flow clock: data ends the run and stamps lastFlowAt', rec.quietSince === null && rec.lastFlowAt === 4000 && fc.quietMs(rec, 9000) === 0);
  rec = fc.advanceFlow(rec, { downloading: true, speedBytes: 0 }, 5000);
  check('flow clock: a new run starts at its own first tick, lastFlowAt stays', rec.quietSince === 5000 && rec.lastFlowAt === 4000);
  check('flow clock: hold lasts 5 s after the last data', fc.flowHold(rec, 8999) === true && fc.flowHold(rec, 9000) === false);
  check('flow clock: last data ago, null when never seen', fc.lastDataAgoMs(rec, 12000) === 8000 && fc.lastDataAgoMs(undefined, 1) === null && fc.lastDataAgoMs(fc.EMPTY_FLOW, 1) === null);
  const paused2 = fc.advanceFlow(rec, { downloading: false, speedBytes: 0 }, 6000);
  check('flow clock: a state other than downloading clears quietSince', paused2.quietSince === null && paused2.lastFlowAt === 4000);
  const afterGap = fc.advanceFlow({ lastFlowAt: null, quietSince: 1000, seenAt: 2000 }, { downloading: true, speedBytes: 0 }, 2000 + fc.STALE_MS + 1);
  check('flow clock: a long gap without ticks restarts the run instead of inventing a wait', afterGap.quietSince === 2000 + fc.STALE_MS + 1);
  fc.resetFlow();
  fc.feedFlow('x', { downloading: true, speedBytes: 0 }, 100);
  check('flow clock store: one record per id, shared by whoever reads it', fc.peekFlow('x').quietSince === 100 && fc.peekFlow('y') === undefined);
  fc.forgetFlow('x');
  check('flow clock store: forget', fc.peekFlow('x') === undefined);
  check('flow clock is pure: no Date.now in it', !/Date\.now|new Date/.test(fs.readFileSync(path.join(__dirname, '../components/transfers/flowClock.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));

  console.log('torrent card');
  const quiet = (ms, o = {}) => model.torrentStatus(torrent({ downloadSpeedBytes: 0, etaSeconds: -1, ...o }), '—', {}, { quietMs: ms });
  s = model.torrentStatus(torrent({ downloadedBytes: 0, progressPercent: 0, downloadSpeedBytes: 0, etaSeconds: -1, peersTotal: 0 }), '—');
  check('connecting with 0 peers: no "found"', s.lead === 'در حال اتصال به همتاها' && s.value === '۱٫۲ گیگابایت' && s.slot === 'size', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadedBytes: 0, progressPercent: 0, downloadSpeedBytes: 0, etaSeconds: -1, peersTotal: 24 }), '—');
  check('connecting with 24 found, none connected: "Connecting to peers · 0 of 24 reachable", size on the right', s.lead === 'در حال اتصال به همتاها · ۰ از ۲۴ قابل دسترس' && !s.pct && s.value === '۱٫۲ گیگابایت', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadedBytes: 0, progressPercent: 0, downloadSpeedBytes: 0, etaSeconds: -1, peersTotal: 3563, peersConnected: 0 }), '—');
  check('large counts get a thousands separator', s.lead === 'در حال اتصال به همتاها · ۰ از ۳۵۶۳ قابل دسترس', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadedBytes: 0, progressPercent: 0, downloadSpeedBytes: 0, etaSeconds: -1, peersTotal: 3563, peersConnected: 5 }), '—');
  check('connected but no data yet: says so', s.lead === 'به ۵ همتا متصل، در انتظار داده' && s.tone === 'muted' && s.value === '۱٫۲ گیگابایت', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadedBytes: 0, progressPercent: 0, downloadSpeedBytes: 0, etaSeconds: -1, peersTotal: 9, peersConnected: 1 }), '—');
  check('one connected peer is singular', s.lead === 'به ۱ همتا متصل، در انتظار داده', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadedBytes: 0, progressPercent: 0, downloadSpeedBytes: 0, totalSizeBytes: 0, peersTotal: 3 }), '—');
  check('connecting with unknown size shows a dash', s.lead === 'در حال اتصال به همتاها · ۰ از ۳ قابل دسترس' && s.value === '—', JSON.stringify(s));
  s = quiet(4900);
  check('quiet 4.9 s with data downloaded: still Downloading', left(s) === 'در حال دانلود · ۳۴٪' && s.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت' && s.tone === 'download', JSON.stringify(s));
  s = quiet(5000);
  check('quiet 5 s: Waiting for peers, percent, muted, amount on the right', left(s) === 'در انتظار همتاها · ۳۴٪' && s.tone === 'muted' && s.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت' && s.slot === 'amount', JSON.stringify(s));
  s = quiet(60000);
  check('waiting keeps the percent and never says Downloading', s.lead === 'در انتظار همتاها' && s.pct === '۳۴٪');
  s = quiet(9000, { totalSizeBytes: 0, includedBytes: 0, progressPercent: 0 });
  check('waiting with unknown total: no percent, downloaded amount', s.lead === 'در انتظار همتاها' && !s.pct && s.value === '۴۱۲ مگابایت', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadSpeedBytes: 0, etaSeconds: -1 }), '—', {}, { quietMs: 9000, speedHold: true });
  check('inside the 5 s hold counts as flowing, not waiting', s.slot === 'speed' && s.lead === 'در حال دانلود', JSON.stringify(s));
  s = model.torrentStatus(torrent({ etaSeconds: -1 }), '—');
  check('flowing: amount then speed on the right, speed in the download colour', s.amount === '۴۱۲ مگابایت از ۱٫۲ گیگابایت' && s.value === '۳٫۲۰ مگابایت/ثانیه' && s.slot === 'speed' && s.tone === 'download', JSON.stringify(s));
  check('flowing: the screen-reader text reads the whole line, amount included', s.text === 'در حال دانلود · ۳۴٪ · ۴۱۲ مگابایت از ۱٫۲ گیگابایت · ۳٫۲۰ مگابایت/ثانیه', s.text);
  s = model.torrentStatus(torrent({ etaSeconds: -1 }), '—', {}, { shortAmount: true });
  check('flowing, short: downloaded bytes and speed, full amount still read aloud', s.amount === '۴۱۲ مگابایت' && s.value === '۳٫۲۰ مگابایت/ثانیه' && /۴۱۲ مگابایت از ۱٫۲ گیگابایت/.test(s.text), JSON.stringify(s));
  s = model.torrentStatus(torrent({ etaSeconds: -1 }), '—', {}, { shortAmount: narrow(360) });
  check('flowing on a narrow card: shortens', s.amount === '۴۱۲ مگابایت', JSON.stringify(s));
  s = model.torrentStatus(torrent({ etaSeconds: -1 }), '—', {}, { shortAmount: narrow(900) });
  check('flowing on a wide card: full amount', s.amount === '۴۱۲ مگابایت از ۱٫۲ گیگابایت', JSON.stringify(s));
  let seen = 0;
  model.torrentStatus(torrent({ etaSeconds: -1 }), '—', {}, { shortAmount: (n) => { seen = n; return false; } });
  check('the narrow test sees the whole right text (amount, separator, speed)', seen === '۴۱۲ مگابایت از ۱٫۲ گیگابایت · ۳٫۲۰ مگابایت/ثانیه'.length, String(seen));
  // The compact amount while data flows.
  const tight = (n) => (chars) => chars > n; // fits only when the right side is n characters or fewer
  s = model.torrentStatus(torrent({ etaSeconds: -1, downloadedBytes: 134 * MB, totalSizeBytes: 587 * MB }), '—', {}, { shortAmount: tight(40) });
  check('same unit: "134/587 MB" then the speed, long form read aloud', s.amount === '۱۳۴/۵۸۷ مگابایت' && s.value === '۳٫۲۰ مگابایت/ثانیه' && /۱۳۴ مگابایت از ۵۸۷ مگابایت/.test(s.text), JSON.stringify(s));
  s = model.torrentStatus(torrent({ etaSeconds: -1, downloadedBytes: 820 * MB, totalSizeBytes: 2.1 * GB }), '—', {}, { shortAmount: tight(46) });
  check('different units: "820 MB/2.1 GB"', s.amount === '۸۲۰ مگابایت/۲٫۱ گیگابایت', JSON.stringify(s));
  s = model.torrentStatus(torrent({ etaSeconds: -1, downloadedBytes: 3 * GB, totalSizeBytes: 12.4 * GB }), '—', {}, { shortAmount: tight(40) });
  check('done drops a trailing ".0"', s.amount === '۳/۱۲٫۴ گیگابایت', JSON.stringify(s));
  s = model.torrentStatus(torrent({ etaSeconds: -1, downloadedBytes: 134 * MB, totalSizeBytes: 587 * MB }), '—', {}, { shortAmount: tight(5) });
  check('the check runs again with the compact length: still too long, amount alone', s.amount === '۱۳۴ مگابایت', JSON.stringify(s));
  const lens = [];
  model.torrentStatus(torrent({ etaSeconds: -1, downloadedBytes: 134 * MB, totalSizeBytes: 587 * MB }), '—', {}, { shortAmount: (n) => { lens.push(n); return true; } });
  check('the second check sees "134/587 MB · 3.20 MB/s"', lens.at(-1) === '۱۳۴/۵۸۷ مگابایت · ۳٫۲۰ مگابایت/ثانیه'.length, JSON.stringify(lens));
  s = model.torrentStatus(torrent({ etaSeconds: -1, totalSizeBytes: 0, includedBytes: 0 }), '—', {}, { shortAmount: true });
  check('unknown size: the amount alone, no compact form', s.amount === '۴۱۲ مگابایت', JSON.stringify(s));
  d = copy.downloadStatus(dl({ downBps: 8.4 * MB, downloaded: 460 * MB, eta: -1 }), '—', {}, { shortAmount: tight(46) });
  check('links use the same rule', d.amount === '۴۶۰ مگابایت/۱٫۲ گیگابایت' && /۴۶۰ مگابایت از ۱٫۲ گیگابایت/.test(d.text), JSON.stringify(d));
  d = copy.downloadStatus(dl({ downBps: 8.4 * MB, downloaded: 460 * MB, eta: -1 }), '—', {}, { shortAmount: tight(5) });
  check('links fall back to the amount alone when compact does not fit', d.amount === '۴۶۰ مگابایت', JSON.stringify(d));
  s = model.torrentStatus(torrent({ downloadSpeedBytes: 0, etaSeconds: -1 }), '—', {}, { shortAmount: tight(5), quietMs: 0, speedHold: false });
  check('not flowing: the amount-only form is unchanged', /^۴۱۲ مگابایت$/.test(s.value), JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadedBytes: 0, progressPercent: 0, etaSeconds: -1 }), '—');
  check('flowing with nothing downloaded yet: speed only, no amount', s.amount === undefined && s.value === '۳٫۲۰ مگابایت/ثانیه' && s.text === 'در حال دانلود · ۰٪ · ۳٫۲۰ مگابایت/ثانیه', JSON.stringify(s));
  s = model.torrentStatus(torrent({ downloadSpeedBytes: 0, etaSeconds: -1, downloadedBytes: 0, peersTotal: 5 }), '—', { blocks: [{ tag: 'offline' }] });
  check('offline keeps priority over Connecting', s.lead === 'اتصال اینترنت نیست', JSON.stringify(s));
  for (const st of ['PAUSED', 'QUEUED', 'CHECKING', 'MOVING', 'SEEDING', 'COMPLETED', 'ERROR', 'INITIALIZING']) {
    const x = model.torrentStatus(torrent({ state: st, downloadSpeedBytes: 0, downloadedBytes: 0, error: { code: 'X', message: 'm' } }), '—', {}, { quietMs: 99999 });
    check(`${st} is not touched by the stuck states`, !/اتصال به همتاها|در انتظار همتاها/.test(x.lead), x.lead);
  }
  s = model.torrentStatus({ ...torrent({ downloadSpeedBytes: 0, downloadedBytes: 0 }), lastKnown: true }, '—');
  check('saved numbers (lastKnown) never claim Connecting', !/اتصال به همتاها/.test(s.lead), s.lead);

  console.log('link card');
  const lq = (ms, o = {}) => copy.downloadStatus(dl({ downBps: 0, eta: -1, ...o }), '—', {}, { quietMs: ms });
  d = copy.downloadStatus(dl({ downBps: 8.4 * MB, downloaded: 460 * MB, eta: -1 }), '—');
  check('link flowing: amount then speed', d.amount === '۴۶۰ مگابایت از ۱٫۲ گیگابایت' && d.value === '۸٫۴۰ مگابایت/ثانیه' && d.slot === 'speed' && d.tone === 'download', JSON.stringify(d));
  check('link flowing: whole line read aloud', d.text === 'در حال دانلود · ۳۷٪ · ۴۶۰ مگابایت از ۱٫۲ گیگابایت · ۸٫۴۰ مگابایت/ثانیه', d.text);
  d = copy.downloadStatus(dl({ downBps: 8.4 * MB, downloaded: 460 * MB, eta: -1 }), '—', {}, { shortAmount: true });
  check('link flowing, short: 460 MB and speed', d.amount === '۴۶۰ مگابایت' && d.value === '۸٫۴۰ مگابایت/ثانیه', JSON.stringify(d));
  d = copy.downloadStatus(dl({ downBps: 8.4 * MB, downloaded: 460 * MB, size: null, eta: -1 }), '—');
  check('link flowing, unknown size: 460 MB and speed', d.amount === '۴۶۰ مگابایت' && d.value === '۸٫۴۰ مگابایت/ثانیه' && !d.pct, JSON.stringify(d));
  d = lq(0, { downloaded: 0 });
  check('link, nothing downloaded, not flowing: Connecting to the server, size on the right', d.lead === 'در حال اتصال به سرور' && d.value === '۱٫۲ گیگابایت' && d.slot === 'size' && !d.pct, JSON.stringify(d));
  d = lq(0, { downloaded: 0, size: null });
  check('link connecting with unknown size: a dash', d.lead === 'در حال اتصال به سرور' && d.value === '—', JSON.stringify(d));
  d = lq(4900);
  check('link quiet 4.9 s: still Downloading', left(d) === 'در حال دانلود · ۳۴٪' && d.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت', JSON.stringify(d));
  d = lq(5000);
  check('link quiet 5 s: Waiting for the server, percent, amount', left(d) === 'منتظر سرور است · ۳۴٪' && d.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت' && d.tone === 'muted', JSON.stringify(d));
  d = lq(0, { stalled: true });
  check('link stalled by the engine flag alone: Waiting for the server', left(d) === 'منتظر سرور است · ۳۴٪' && d.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت', JSON.stringify(d));
  // Offline while still downloading (Wi-Fi off said "Waiting for the server"). Same line as a torrent.
  const off = { blocks: [{ tag: 'offline' }] };
  d = copy.downloadStatus(dl({ downBps: 0, eta: -1 }), '—', off, { quietMs: 9000 });
  check('link waiting while offline: No internet connection', left(d) === 'اتصال اینترنت نیست · ۳۴٪' && d.tone === 'muted' && d.value === '۴۱۲ مگابایت از ۱٫۲ گیگابایت', JSON.stringify(d));
  d = copy.downloadStatus(dl({ downBps: 0, eta: -1, stalled: true }), '—', off, { quietMs: 0 });
  check('link stalled while offline: No internet connection', left(d) === 'اتصال اینترنت نیست · ۳۴٪', JSON.stringify(d));
  d = copy.downloadStatus(dl({ downBps: 0, eta: -1, downloaded: 0 }), '—', off, { quietMs: 0 });
  check('link connecting while offline: No internet connection', d.lead === 'اتصال اینترنت نیست', JSON.stringify(d));
  d = copy.downloadStatus(dl({ downBps: 8.4 * MB, downloaded: 460 * MB, eta: -1 }), '—', off);
  check('link with data arriving keeps its speed even with the offline tag', d.slot === 'speed' && d.lead === 'در حال دانلود', JSON.stringify(d));
  check('page caption while offline says when it continues', copy.downloadCaption(dl({ stalled: true }), off) === 'اتصال اینترنت نیست. وقتی دوباره آنلاین شدید انتقال‌ها ادامه پیدا می‌کنند.', String(copy.downloadCaption(dl({ stalled: true }), off)));
  d = copy.downloadStatus(dl({ downBps: 0, eta: -1 }), '—', {}, { quietMs: 9000, speedHold: true });
  check('link inside the hold counts as flowing', d.slot === 'speed' && d.lead === 'در حال دانلود', JSON.stringify(d));
  d = copy.downloadStatus(dl({ state: 'paused', pausedBy: 'user', downBps: 0 }), '—', {}, { quietMs: 99999 });
  check('a paused link is untouched', left(d) === 'متوقف شد · ۳۴٪');

  console.log('why block');
  const sit = (o, opts, ctx) => model.torrentSituation({ state: 'DOWNLOADING', downloadSpeedBytes: 0, downloadedBytes: 0, ...o }, opts, ctx);
  check('why: nothing downloaded, no data: connecting', sit({}) === 'connecting');
  check('why: some downloaded, quiet < 5 s: no block', sit({ downloadedBytes: 5 }, { quietMs: 4900 }) === 'quiet');
  check('why: some downloaded, quiet 5 s: waiting', sit({ downloadedBytes: 5 }, { quietMs: 5000 }) === 'waiting');
  check('why: data flowing hides it', sit({ downloadSpeedBytes: 10 }) === 'flowing' && sit({ downloadedBytes: 5 }, { speedHold: true, quietMs: 9000 }) === 'flowing');
  check('why: no block for other states, saved numbers or offline', sit({ state: 'PAUSED' }) === null && sit({ lastKnown: true }) === null && sit({}, {}, { blocks: [{ tag: 'offline' }] }) === null);
  check('link why: same situations, the engine flag counts alone', copy.linkSituation({ state: 'downloading', downBps: 0, downloaded: 0 }) === 'connecting' && copy.linkSituation({ state: 'downloading', downBps: 0, downloaded: 9 }, { quietMs: 5000 }) === 'waiting' && copy.linkSituation({ state: 'downloading', downBps: 0, downloaded: 9, stalled: true }) === 'waiting' && copy.linkSituation({ state: 'downloading', downBps: 1, downloaded: 9 }) === 'flowing' && copy.linkSituation({ state: 'paused', downBps: 0, downloaded: 0 }) === null);
  const base = { peersTotal: 24, peersConnected: 2, trackers: [{ status: 'working' }, { status: 'error' }, { status: 'working' }], peers: [{ downBps: 0 }], quietMs: 75000, lastDataAgoMs: 125000, peerTimeoutMins: 10 };
  let w = copy.torrentWhy({ ...base, situation: 'connecting' });
  check('why connecting with peers connected: says they are connected and no data came yet', w.title === 'چرا هنوز شروع نشده است' && w.sentence === 'به ۲ همتا وصل است و منتظر است یکی داده بفرستد. همتاها اغلب تازه‌وارد را کمی منتظر نگه می‌دارند.', w.sentence);
  w = copy.torrentWhy({ ...base, situation: 'connecting', peersConnected: 0, quietMs: 30000 });
  check('why connecting, none reached in the first minute: the usual sentence', w.sentence === 'برنامه می‌داند چه کسانی این را دارند و در حال اتصال به آن‌هاست. تورنت‌های محبوب معمولاً ظرف یک دقیقه شروع می‌شوند.', w.sentence);
  w = copy.torrentWhy({ ...base, situation: 'connecting', peersConnected: 0, peersTotal: 3563, quietMs: 60000 });
  check('why connecting, none reached after a minute: says none answered', w.sentence === 'برنامه ۳٬۵۶۳ همتا پیدا کرد ولی هنوز هیچ‌کدام جواب نداده‌اند. خیلی‌ها پشت شبکه‌های خانگی یا همراه‌اند که اتصال قبول نمی‌کنند. برنامه بقیه را همچنان امتحان می‌کند.', w.sentence);
  w = copy.torrentWhy({ ...base, situation: 'connecting' });
  check('why connecting: stats', w.stats.map((x) => `${x.label}=${x.value}`).join('|') === 'همتاهای پیدا‌شده=۲۴|متصل=۲|ردیاب‌های پاسخ‌داده=۲ از ۳|مدت تلاش=1:15', JSON.stringify(w.stats));
  check('why connecting: has the Ask trackers button', w.askTrackers === true);
  w = copy.torrentWhy({ ...base, situation: 'connecting', peersTotal: 0, trackers: [], quietMs: 4000 });
  check('why connecting with 0 peers: the other sentence', w.sentence === 'هنوز کسی که این را به اشتراک بگذارد پیدا نشده است. برنامه همچنان از ردیاب‌ها و همتاهای دیگر می‌پرسد.', w.sentence);
  check('why connecting: Trackers replied is hidden with no trackers', !w.stats.some((x) => x.label === 'ردیاب‌های پاسخ‌داده') && w.stats.at(-1).value === '0:04', JSON.stringify(w.stats));
  w = copy.torrentWhy({ ...base, situation: 'waiting' });
  check('why waiting: title, sentence and the Stop waiting limit', w.title === 'چرا متوقف شد' && w.sentence === '۱ دقیقه است که داده‌ای نیامده. همتاهایی که داشت فرستادن را متوقف کردند. برنامه همچنان جست‌وجو می‌کند. پس از ۱۰ دقیقه بدون هیچ اشتراک‌گذارنده‌ای، انتظار را متوقف می‌کند.', w.sentence);
  check('why waiting: stats, none sending, last data ago', w.stats.map((x) => `${x.label}=${x.value}`).join('|') === 'همتاهای پیدا‌شده=۲۴|متصل=۲، هیچ‌کدام نمی‌فرستند|آخرین داده=۲ دقیقه پیش', JSON.stringify(w.stats));
  w = copy.torrentWhy({ ...base, situation: 'waiting', peerTimeoutMins: 0, peers: [{ downBps: 0 }, { downBps: 100 }], lastDataAgoMs: null, quietMs: 12000 });
  check('why waiting: setting Never drops the sentence; a sending peer drops "none sending"; unseen last data is a dash', w.sentence === '۱۲ ثانیه است که داده‌ای نیامده. همتاهایی که داشت فرستادن را متوقف کردند. برنامه همچنان جست‌وجو می‌کند.' && w.stats[1].value === '۲' && w.stats[2].value === '—', JSON.stringify(w));
  // The block while the torrent has no file list.
  let rw = copy.torrentResolvingWhy({ peersTotal: 0, trackers: [], resolvingSecs: 75 });
  check('title, no peers: sentence plus "No one sharing it has been found yet."', rw.title === 'چرا هنوز شروع نشده است' && rw.sentence === 'برنامه فهرست فایل‌های این تورنت را از کسی که آن را دارد لازم دارد. هنوز کسی که آن را به اشتراک بگذارد پیدا نشده است.', rw.sentence);
  check('stats with no trackers: Addresses found and Trying for (m:ss) only', rw.stats.map((x) => `${x.label}=${x.value}`).join('|') === 'نشانی‌های پیدا‌شده=۰|مدت تلاش=1:15', JSON.stringify(rw.stats));
  rw = copy.torrentResolvingWhy({ peersTotal: 7, trackers: [{ status: 'working' }, { status: 'error' }], resolvingSecs: 9 });
  check('with addresses: "Trying 7 addresses the network returned."', rw.sentence === 'برنامه فهرست فایل‌های این تورنت را از کسی که آن را دارد لازم دارد. در حال امتحان ۷ نشانی‌ای که شبکه برگرداند.', rw.sentence);
  check('Trackers replied shows "{working} of {total}"', rw.stats.map((x) => `${x.label}=${x.value}`).join('|') === 'نشانی‌های پیدا‌شده=۷|ردیاب‌های پاسخ‌داده=۱ از ۲|مدت تلاش=0:09', JSON.stringify(rw.stats));
  check('no Ask trackers button: the engine refuses reannounce until the torrent is downloading or seeding', rw.askTrackers === false && rw.kind === 'resolving');
  check('stop-waiting limit words come from the setting', copy.peerLimitText(10) === '۱۰ دقیقه' && copy.peerLimitText(60) === '۱ ساعت' && copy.peerLimitText(360) === '۶ ساعت' && copy.peerLimitText(0) === null);
  let lw = copy.linkWhy({ situation: 'connecting', host: 'x.test', resumable: true, quietMs: 7000, lastDataAgoMs: null });
  check('link why connecting: sentence and stats, no button', lw.sentence === 'منتظر است x.test فایل را بفرستد.' && lw.stats.map((x) => `${x.label}=${x.value}`).join('|') === 'سرور=x.test|مدت تلاش=0:07' && lw.askTrackers === false && lw.title === 'چرا هنوز شروع نشده است', JSON.stringify(lw));
  lw = copy.linkWhy({ situation: 'waiting', host: 'x.test', resumable: true, quietMs: 7000, lastDataAgoMs: 9000 });
  check('link why waiting: sentence, Last data, no hint when it can resume', lw.sentence === 'x.test فرستادن را متوقف کرد. برنامه خودش دوباره تلاش می‌کند.' && lw.stats[1].value === '۹ ثانیه پیش' && !lw.note && lw.title === 'چرا متوقف شد', JSON.stringify(lw));
  lw = copy.linkWhy({ situation: 'waiting', host: 'x.test', resumable: false, quietMs: 7000, lastDataAgoMs: null });
  check('link why waiting, cannot resume: the existing hint as a second line', lw.note === copy.CANT_RESUME_HINT && lw.stats[1].value === '—');
  check('span words', copy.formatSpan(59000) === '۵۹ ثانیه' && copy.formatSpan(3600000) === '۱ ساعت' && copy.formatSpan(3900000) === '۱ ساعت و ۵ دقیقه' && copy.formatClock(65000) === '1:05');
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const whySrc = read('components/detail/WhyStuck.tsx');
  const torrentPage = read('app/torrent/[id].tsx');
  const linkPage = read('app/download/[id].tsx');
  check('WhyStuck: reannounce icon, secondary button, disabled while the cool-down runs, themed, no hex', /icon="reannounce"/.test(whySrc) && /variant="secondary"/.test(whySrc) && /disabled=\{waiting/.test(whySrc) && /useTheme\(\)/.test(whySrc) && !/#[0-9a-fA-F]{3,8}\b/.test(whySrc));
  check('torrent page: the block sits right under the progress card, outside the Compact/Detailed switch, and reuses handleReannounce', /<\/ProgressCard>\s*\{\/\*[^*]*\*\/\}\s*\{whyModel \? <WhyStuck[^>]*onAskTrackers=\{\(\) => void handleReannounce\(\)\}[^>]*retryInSecs=\{retryInSecs\}/.test(torrentPage) && (torrentPage.match(/maglevEngine\.reannounce/g) ?? []).length === 1);
  check("torrent page: the block also shows for INITIALIZING with resolvingSecs, from torrentResolvingWhy", /snap\?\.state === 'INITIALIZING' && snap\.resolvingSecs != null\s*\?\s*torrentResolvingWhy\(/.test(torrentPage));
  check('the card keeps its resolving line', /resolvingLine\(t\.peersTotal, t\.resolvingSecs\)/.test(read('components/transfers/model.ts')));
  check('compact helper lives in constants/format', /export function formatCompactAmount/.test(read('constants/format.ts')));
  check('link page: the block has no button and the hint is not repeated', /<WhyStuck model=\{whyModel\} \/>/.test(linkPage) && /!whyModel\?\.note/.test(linkPage));
  check('cards and pages feed the one flow clock', /feedFlow/.test(read('components/transfers/useStatusOpts.ts')) && /useFlowClock/.test(torrentPage) && /useFlowClock/.test(linkPage) && /}, t\.state === "DOWNLOADING" && !t\.lastKnown\)/.test(read('components/TransferCard.tsx')));
  check('status line draws the amount in the muted telemetry colour before the speed', /colors\.textMuted/.test(read('components/transfers/StatusLine.tsx')) && /status\.amount/.test(read('components/transfers/StatusLine.tsx')));

  console.log('header speed');
  const memo = new Map();
  const total = copy.smoothDownloadsSpeed([dl(), dl({ id: 'dl_2', downBps: 1 * MB }), dl({ id: 'dl_3', state: 'paused', downBps: 9 * MB })], memo, 1000);
  check('active link downloads add to the total, paused ones do not', total === 4.2 * MB, String(total));
  check('smoothing forgets rows that left', (copy.smoothDownloadsSpeed([], memo, 2000), memo.size === 0));
  check('no downloads is zero', copy.smoothDownloadsSpeed([], new Map(), 0) === 0);

  console.log('addable links');
  for (const ok of ['https://example.com/video.mp4', 'http://x.test/a', 'magnet:?xt=urn:btih:abc', 'https://x.test/a.torrent?x=1', 'https://example.com']) check(`accepts ${ok}`, isAddableLink(ok));
  for (const bad of ['', 'hello world', 'ftp://x.test/a', 'https://x test', 'file:///a', 'https://']) check(`refuses ${JSON.stringify(bad)}`, !isAddableLink(bad));

  console.log('selection');
  check('torrent and link ids never collide', selectionKey('t', 'abc') !== selectionKey('d', 'abc'));
  check('keys round trip', JSON.stringify(parseSelectionKey(selectionKey('d', 'dl_1'))) === JSON.stringify({ kind: 'd', id: 'dl_1' }));
  const split = splitSelection(new Set([selectionKey('t', 'a'), selectionKey('d', 'dl_1'), selectionKey('d', 'dl_2')]));
  check('split by kind', split.torrents.join() === 'a' && split.downloads.join() === 'dl_1,dl_2');

  if (failed) {
    console.error(`\n${failed} failed`);
    process.exit(1);
  }
  console.log('\ntransfers ui tests passed');
}
main();
