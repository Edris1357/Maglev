#!/usr/bin/env node
// Settings regroup (0.25): General / Finding things / Downloads / Network and power / App, a Downloads page,
// Speed and sharing, Power with battery rows only, redirect pages gone, search index in step with the pages.
// Needs Node 22.18+ (imports the TypeScript index directly via type stripping).
process.removeAllListeners('warning');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
let failed = 0;
const check = (name, ok, extra) => {
  if (ok) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
};

async function main() {
  console.log('Settings regroup');
  const list = read('app/(tabs)/settings.tsx');
  const at = (s) => list.indexOf(s);

  // Main list: groups, order, rows.
  const groups = ['برنامه', 'عمومی', 'پیداکردن چیزها', 'دانلودها', 'شبکه و توان'];
  const gpos = groups.map((g) => at(`<SectionHeader title="${g}"`));
  check('all five group titles exist', gpos.every((p) => p > 0));
  check('groups run برنامه, عمومی, پیداکردن چیزها, دانلودها, شبکه و توان', gpos.every((p, i) => i === 0 || p > gpos[i - 1]));
  check('no leftover "Connection" group', !/SectionHeader title="(Connection|اتصال)"/.test(list));
  const end = at('</ScrollView>');
  const jsx = groups.map((g, i) => list.slice(gpos[i], i + 1 < groups.length ? gpos[i + 1] : end));
  const listOf = (name) => {
    const m = list.match(new RegExp(`const ${name}\\b[^=]*=([\\s\\S]*?);\\n`));
    return m ? m[1] : '';
  };
  const titlesIn = (src) => [...src.matchAll(/title: ([^,]+),/g)].map((m) => m[1].replace(/['"]/g, ''));
  const orderOf = (g, listName, expected) => {
    const rows = titlesIn(listOf(listName));
    check(`${g} renders ${listName}`, jsx[groups.indexOf(g)].includes(`${listName}.map`));
    check(`${g} rows are ${expected.join(', ')}`, JSON.stringify(rows) === JSON.stringify(expected), rows.join(', '));
  };
  orderOf('عمومی', 'generalRows', ['ظاهر', 'دستیار', 'مرورگر', 'اعلان‌ها', 'پشتیبان‌گیری و بازیابی']);
  orderOf('پیداکردن چیزها', 'findRows', ['منابع جستجو', 'دانلود خودکار', 'زیرنویس‌ها']);
  orderOf('شبکه و توان', 'networkRows', ['شبکه', 'برق و باتری']);
  orderOf('برنامه', 'appRows', ['درباره', 'به‌روزرسانی‌ها']);
  {
    const d = jsx[groups.indexOf('دانلودها')];
    const p = ['{...downloadsRow}', '{...speedRow}', '<StorageRow', '{...scheduleRow}', '{...watchRow}'].map((x) => d.indexOf(x));
    check('دانلودها renders افزودن و پایان, سرعت و اشتراک‌گذاری, Storage, زمان‌بندی, Watches in order', p.every((x, i) => x >= 0 && (i === 0 || x > p[i - 1])));
  }
  check('افزودن و پایان row opens settings/downloads', /title: 'افزودن و پایان'[^}]*route: 'downloads'/.test(listOf('downloadsRow')));
  const icons = [...list.matchAll(/icon: '([a-z-]+)', title: 'افزودن و پایان'/g)].map((m) => m[1]);
  const gen = read('components/icons.generated.ts');
  check('Downloads row icon exists in the icon set', icons.length === 1 && gen.includes(`"${icons[0]}":`), icons.join());
  check('Speed row is titled سرعت و اشتراک‌گذاری', /title: 'سرعت و اشتراک‌گذاری'.*route: 'speed'/.test(listOf('speedRow')));
  check('Watches row sits with Downloads, not Finding things', !listOf('findRows').includes('watchCopy'));

  // Downloads page.
  check('app/settings/downloads.tsx exists', exists('app/settings/downloads.tsx'));
  const dl = exists('app/settings/downloads.tsx') ? read('app/settings/downloads.tsx') : '';
  const dpos = ['افزودن دانلود', 'دانلود لینک', 'وقتی دانلودها تمام می‌شوند'].map((t) => dl.indexOf(`<SectionHeader title="${t}"`));
  check('downloads.tsx has the three sections in order', dpos.every((p, i) => p > 0 && (i === 0 || p > dpos[i - 1])));
  check('downloads.tsx title is افزودن و پایان', /<SettingsPage title="افزودن و پایان"/.test(dl));
  check('downloads.tsx has Add without asking and clipboard row', /quickShareCopy\.setting\.title/.test(dl) && /<ClipboardSetting/.test(dl));
  check('downloads.tsx renders Parts then Retry', dl.indexOf('<PartsSection') > 0 && dl.indexOf('<RetrySection') > dl.indexOf('<PartsSection'));
  check('downloads.tsx has بستن پس از پایان and ادامه پس از راه‌اندازی دوباره', /بستن پس از پایان/.test(dl) && /ادامه پس از راه‌اندازی دوباره/.test(dl) && /autoExitOnComplete/.test(dl) && /resumeAfterRestart/.test(dl));
  check('دانلود لینک sits between افزودن دانلود and وقتی دانلودها تمام می‌شوند', dl.indexOf('<PartsSection') > dpos[1] && dl.indexOf('<RetrySection') < dpos[2]);
  check('layout registers settings/downloads', read('app/_layout.tsx').includes('name="settings/downloads"'));

  // Moved rows are gone from their old pages.
  const storage = read('app/settings/storage.tsx');
  check('storage.tsx no longer holds the adding rows', !/ClipboardSetting/.test(storage) && !/quickShareCopy/.test(storage) && !/افزودن دانلود/.test(storage));
  const speed = read('app/settings/speed.tsx');
  check('speed.tsx title is سرعت و اشتراک‌گذاری', /<SettingsPage title="سرعت و اشتراک‌گذاری"/.test(speed) && !/Speed & queue|سرعت و صف/.test(speed));
  check('speed.tsx keeps Speed and Queue only', /<SpeedSection/.test(speed) && /<QueueSection/.test(speed) && !/PartsSection|RetrySection/.test(speed));
  const power = read('app/settings/power.tsx');
  check('power.tsx has فقط هنگام شارژ and توقف زیر', /فقط هنگام شارژ/.test(power) && /توقف زیر/.test(power));
  check('power.tsx no longer holds the lifecycle rows', !/بستن پس از پایان|ادامه پس از راه‌اندازی دوباره|autoExitOnComplete|resumeAfterRestart/.test(power));

  // Redirect pages gone.
  const layout = read('app/_layout.tsx');
  for (const f of ['bandwidth', 'queue']) {
    check(`settings/${f}.tsx is deleted`, !exists(`app/settings/${f}.tsx`));
    check(`layout no longer registers settings/${f}`, !layout.includes(`name="settings/${f}"`));
  }

  // Assistant knows the page.
  check('assistant can open the Downloads page', /downloads/.test(read('utils/assistant/tools.ts')) && /downloads: '\/settings\/downloads'/.test(read('utils/assistant/chatView.ts')) && /downloads: 'افزودن و پایان'/.test(read('utils/assistant/toolRunner.ts')));
  check('assistant names سرعت و اشتراک‌گذاری (Speed and sharing)', /speed: 'سرعت و اشتراک‌گذاری'/.test(read('utils/assistant/toolRunner.ts')));

  // Search index.
  const { SETTINGS_INDEX } = await import(path.join(root, 'utils/settingsIndex.ts'));
  const byId = new Map(SETTINGS_INDEX.map((e) => [e.id, e]));
  check('every index entry points at an existing page', SETTINGS_INDEX.every((e) => e.route || exists(`app/settings/${e.page}.tsx`)), SETTINGS_INDEX.filter((e) => !e.route && !exists(`app/settings/${e.page}.tsx`)).map((e) => e.id).join());
  const needSection = SETTINGS_INDEX.filter((e) => ['speed', 'downloads'].includes(e.page) && !(e.section && e.section.length));
  check('every speed and downloads entry has a section', needSection.length === 0, needSection.map((e) => e.id).join());
  const pageSrc = (p) => [`app/settings/${p}.tsx`, 'components/settings/SpeedSection.tsx', 'components/settings/QueueSection.tsx', 'components/settings/PartsSection.tsx', 'components/settings/RetrySection.tsx'].filter(exists).map(read).join('\n') + (p === 'speed' ? read('constants/copy.ts') : ''); // Speed and sharing's Boost mode header comes from the copy file
  const orphan = SETTINGS_INDEX.filter((e) => ['speed', 'downloads', 'storage', 'network', 'feeds', 'scheduling', 'search-providers'].includes(e.page) && e.section && !pageSrc(e.page).includes(e.section));
  check('every section on pages with literal headers appears in that page', orphan.length === 0, orphan.map((e) => `${e.id}:${e.section}`).join());
  const moved = {
    'downloads-add-without-asking': 'افزودن دانلود',
    'downloads-offer-links': 'افزودن دانلود',
    'downloads-parts': 'دانلود لینک',
    'downloads-retry': 'دانلود لینک',
    'downloads-keep-trying': 'دانلود لینک',
    'downloads-close-when-done': 'وقتی دانلودها تمام می‌شوند',
    'downloads-resume-restart': 'وقتی دانلودها تمام می‌شوند',
  };
  for (const [id, section] of Object.entries(moved)) {
    const e = byId.get(id);
    check(`${id} points to downloads / ${section}`, !!e && e.page === 'downloads' && e.pageTitle === 'افزودن و پایان' && e.section === section);
  }
  check('storage-hide-gallery is not under افزودن دانلود', byId.get('storage-hide-gallery')?.section !== 'افزودن دانلود');
  check('no entry still says Speed & queue', !SETTINGS_INDEX.some((e) => e.pageTitle === 'Speed & queue' || e.pageTitle === 'سرعت و صف'));
  check('speed entries say سرعت و اشتراک‌گذاری', SETTINGS_INDEX.filter((e) => e.page === 'speed').every((e) => e.pageTitle === 'سرعت و اشتراک‌گذاری'));

  // Fixtures and flows.
  for (const f of ['.maestro/settings-roundtrip.yaml', '.maestro/settings-screens.yaml']) {
    check(`${f} says سرعت و اشتراک‌گذاری`, !/Speed & queue|Speed and sharing/.test(read(f)) && /سرعت و اشتراک‌گذاری/.test(read(f)));
  }

  console.log(failed ? `\nsettings regroup: ${failed} failed` : '\nsettings regroup: all passed');
  process.exit(failed ? 1 : 0);
}
main();
