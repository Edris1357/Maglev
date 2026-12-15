#!/usr/bin/env node
// Settings tab grouping (0.14): four titled groups, About alone, Speed and sharing, Notifications page.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const check = (name, ok) => {
  if (ok) console.log(`ok   ${name}`);
  else {
    failed++;
    console.log(`FAIL ${name}`);
  }
};

const index = read('app/(tabs)/settings.tsx');
const at = (s) => index.indexOf(s);

// Group titles, in order (0.25: برنامه, عمومی, پیداکردن چیزها, دانلودها, شبکه و توان).
const titles = ['برنامه', 'عمومی', 'پیداکردن چیزها', 'دانلودها', 'شبکه و توان'];
const tpos = titles.map((t) => at(`<SectionHeader title="${t}"`));
check('all five group titles exist', tpos.every((p) => p > 0));
check('groups run برنامه, عمومی, پیداکردن چیزها, دانلودها, شبکه و توان', tpos.every((p, i) => i === 0 || p > tpos[i - 1]));

const endPos = at('</ScrollView>');
const jsx = Object.fromEntries(titles.map((t, i) => [t, index.slice(tpos[i], i + 1 < titles.length ? tpos[i + 1] : endPos)]));
const listOf = (name) => {
  const m = index.match(new RegExp(`const ${name}\\b[^=]*=([\\s\\S]*?);\\n`));
  return m ? m[1] : '';
};
const expected = {
  'عمومی': ['generalRows', ['ظاهر', 'دستیار', 'مرورگر', 'اعلان‌ها', 'پشتیبان‌گیری و بازیابی']],
  'پیداکردن چیزها': ['findRows', ['منابع جستجو', 'دانلود خودکار', 'زیرنویس‌ها']],
  'دانلودها': [null, ['افزودن و پایان', 'سرعت و اشتراک‌گذاری', 'حافظه', 'زمان‌بندی']],
  'شبکه و توان': ['networkRows', ['شبکه', 'برق و باتری']],
  'برنامه': ['appRows', ['درباره', 'به‌روزرسانی‌ها']],
};
for (const [g, [list, rows]] of Object.entries(expected)) {
  if (list) check(`${g} renders ${list}`, jsx[g].includes(`${list}.map`));
  for (const r of rows) {
    const where = list ? listOf(list) : listOf('downloadsRow') + listOf('speedRow') + listOf('scheduleRow');
    const ok = r === 'حافظه' ? /<StorageRow/.test(jsx[g]) : where.includes(`title: '${r}'`);
    check(`${r} is in ${g}`, ok);
  }
}
check('دانلودها renders افزودن و پایان, سرعت و اشتراک‌گذاری, Storage, زمان‌بندی, Watches in order', (() => {
  const d = jsx['دانلودها'];
  const p = ['{...downloadsRow}', '{...speedRow}', '<StorageRow', '{...scheduleRow}', '{...watchRow}'].map((x) => d.indexOf(x));
  return p.every((x, i) => x >= 0 && (i === 0 || x > p[i - 1]));
})());
check('برنامه group is درباره, به‌روزرسانی‌ها, then Stats, with no sections of their own', /appRows[^=]*=\s*\[\s*\{[^}]*title: 'درباره'[\s\S]*?title: 'به‌روزرسانی‌ها'/.test(index) && /<SettingsRow key=\{r\.route\} \{\.\.\.r\} \/>\s*\)\)\}\s*<StatsRow \/>/.test(index) && !/SectionHeader title="درباره"/.test(index));
check('NeedsAttention banners sit above the groups', at('<NeedsAttention />') > 0 && at('<NeedsAttention />') < tpos[0]);
check('Interface row is titled ظاهر, route kept', /title: 'ظاهر'[^}]*route: 'interface'/.test(index) && !/title: '(Interface|رابط)'/.test(index));
check('merged row shows limits and queue', /`\$\{limits\} · \$\{queue\}`/.test(index) && /route: 'speed'/.test(index));
check('اعلان‌ها row uses the bell icon', /icon: 'bell', title: 'اعلان‌ها'/.test(index));
check('old Bandwidth and Torrents & queue rows are gone', !/title: '(Bandwidth|پهنای باند)'/.test(index) && !/Torrents & queue|تورنت‌ها و صف/.test(index));

// Appearance page.
const iface = read('app/settings/interface.tsx');
check('interface.tsx page title is ظاهر', /SettingsPage title="ظاهر"/.test(iface));
check('interface.tsx no longer holds the notification rows', !/هشدار دانلودهای تمام‌شده/.test(iface) && !/پیشرفت زنده در نوار وضعیت/.test(iface));

// Notifications page.
const notif = read('app/settings/notifications.tsx');
check('notifications.tsx has both moved rows', /هشدار دانلودهای تمام‌شده/.test(notif) && /پیشرفت زنده در نوار وضعیت/.test(notif));
check('notifications.tsx uses SettingsPage and Card', /<SettingsPage title="اعلان‌ها"/.test(notif) && /Card/.test(notif));
check('notifications.tsx keeps the API 36 gate', /Platform\.Version/.test(notif));

// Speed and sharing.
const speed = read('app/settings/speed.tsx');
check('speed.tsx renders SpeedSection under a سرعت header', /<SectionHeader title="سرعت"/.test(speed) && /<SpeedSection/.test(speed));
check('speed.tsx renders QueueSection under a صف header', /<SectionHeader title="صف"/.test(speed) && /<QueueSection/.test(speed));
check('speed section holds the limits', /محدودیت دانلود/.test(read('components/settings/SpeedSection.tsx')) && /اتصال‌های هر تورنت/.test(read('components/settings/SpeedSection.tsx')));
check('queue section holds the queue', /دانلودهای فعال/.test(read('components/settings/QueueSection.tsx')) && /اشتراک حداکثر تا/.test(read('components/settings/QueueSection.tsx')));
for (const f of ['bandwidth', 'queue']) {
  check(`${f}.tsx redirect page is gone (0.25)`, !fs.existsSync(path.join(root, `app/settings/${f}.tsx`)));
}

// Routes registered.
const layout = read('app/_layout.tsx');
for (const r of ['speed', 'notifications', 'interface', 'downloads']) check(`layout registers settings/${r}`, layout.includes(`name="settings/${r}"`));

// Assistant knows the new sections.
check('assistant open_screen lists speed and notifications', /'speed'/.test(read('utils/assistant/tools.ts')) && /notifications: '\/settings\/notifications'/.test(read('utils/assistant/chatView.ts')) && /speed: '\/settings\/speed'/.test(read('utils/assistant/chatView.ts')));

// No leftover copy.
const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const stale = ['app', 'components', 'constants', 'utils'].flatMap(walk).filter((f) => /\.(tsx?|js)$/.test(f) && /When to download/.test(fs.readFileSync(path.join(root, f), 'utf8')));
check('no "When to download" string', stale.length === 0);

console.log(failed ? `\nsettings groups: ${failed} failed` : '\nsettings groups: all passed');
process.exit(failed ? 1 : 0);
