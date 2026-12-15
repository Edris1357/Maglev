#!/usr/bin/env node
// «خط‌های نام نتیجه» moved from Settings > Appearance to Settings > Search sources (under «نتایج»).
// Checks the old row is gone, the new section sits after «رفتار جست‌وجو», and the options and pref binding are the same.
// Reads source text only.

process.removeAllListeners('warning');

const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
}

const iface = read('app/settings/interface.tsx');
const sp = read('app/settings/search-providers.tsx');

// ---- removed from Appearance
check('interface.tsx no longer contains resultNameLines', !iface.includes('resultNameLines'));
check('interface.tsx no longer contains «خط‌های نام نتیجه»', !/result name lines|خط‌های نام نتیجه/i.test(iface));
check('interface.tsx no longer defines NAME_LINES', !iface.includes('NAME_LINES'));
check('interface.tsx no longer imports useSearchPrefs', !/useSearchPrefs/.test(iface));

// ---- added to Search sources
check('search-providers.tsx has SectionHeader title="نتایج"', sp.includes('<SectionHeader title="نتایج" />'));
check('search-providers.tsx has the «خط‌های نام نتیجه» label', sp.includes('label="خط‌های نام نتیجه"'));
check('search-providers.tsx binds resultNameLines', sp.includes('resultNameLines'));
check('search-providers.tsx sets resultNameLines through update', sp.includes('update({ resultNameLines })'));
check('search-providers.tsx has the caption', sp.includes('نام بلند نتیجه در جست‌وجو چند خط می‌تواند بگیرد.'));
check('search-providers.tsx keeps the page title', sp.includes('title="منابع جستجو"'));

// ---- same options as before
check('options: 1 line', /value: 1, label: '۱'/.test(sp));
check('options: 2 lines', /value: 2, label: '۲'/.test(sp));
check('options: 3 lines', /value: 3, label: '۳'/.test(sp));
check('options: full name is 0', /value: 0, label: 'نام کامل'/.test(sp));

// ---- placement: Results comes right after How search behaves, and before Show sources for
const howAt = sp.indexOf('<SectionHeader title="رفتار جست‌وجو" />');
const resultsAt = sp.indexOf('<SectionHeader title="نتایج" />');
const nextAt = sp.indexOf('<SectionHeader title="نمایش منابع برای" />');
check('«نتایج» follows «رفتار جست‌وجو»', howAt !== -1 && resultsAt > howAt);
check('«نتایج» comes before «نمایش منابع برای»', resultsAt !== -1 && nextAt > resultsAt);

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nAll name lines move checks passed.');
