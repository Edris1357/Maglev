#!/usr/bin/env node
// Search > Sort and filter sheet: sections, captions, toggle, footer, and that picking a sort keeps the sheet open.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
function check(name, cond) {
  if (cond) console.log(`  ok   ${name}`);
  else { failed++; console.error(`  FAIL ${name}`); }
}

const comp = read('components/search/SortFilterSheet.tsx');
const search = read('app/(tabs)/search.tsx');

for (const [t, c] of [
  ['بهترین همخوانی', 'نخست نام‌های دارای همهٔ واژه‌هایتان، سپس بیشترین اشتراک.'],
  ['بیشترین اشتراک', 'نخست بیشترین اشتراک‌گذار. معمولاً سریع‌ترین است.'],
  ['تازه‌ترین', 'نخست تازه‌ترین افزوده‌شده.'],
  ['بزرگ‌ترین', 'نخست بزرگ‌ترین فایل‌ها.'],
  ['نام', 'الف تا ی.'],
]) {
  check(`sort title "${t}"`, comp.includes(`'${t}'`));
  check(`sort caption "${c}"`, comp.includes(c));
}
for (const s of ['مرتب‌سازی بر پایهٔ', 'منبع', 'اندازه']) check(`section label "${s}"`, comp.includes(`title="${s}"`) || comp.includes(`'${s}'`));
check('source caption', comp.includes('نمایش نتیجه‌های یک منبع.'));
check('size caption', comp.includes('فایل‌های با اندازهٔ نامعلوم همیشه نشان داده می‌شوند.'));
check('size section uses the range slider', /<RangeSlider\b/.test(comp) && comp.includes('sizeLabel('));
check('size chips are gone', !comp.includes('بیش از ۱۰۰ مگابایت') && !comp.includes('Over 100 MB') && !comp.includes('MIN_SIZES'));
check('dirty covers the size filter and a changed no-one-sharing switch', /hasSizeFilter\(sizeFilter\)/.test(comp) && /!hideNoShare/.test(comp) && !/\|\| hideNoShare;/.test(comp));
check('toggle title', comp.includes('پنهان‌کردن تورنت‌هایی که کسی اشتراک نمی‌گذارد'));
check('toggle subtitle', comp.includes('به‌ندرت تمام می‌شوند.'));
check('Toggle used', /<Toggle\b/.test(comp));
check('footer count line', comp.includes('نمایش ') && comp.includes(' نتیجه') && comp.includes("toLocaleString('fa-IR')"));
check('Done button', comp.includes('label="تمام"'));
check('Reset button', comp.includes('label="بازنشانی"') && comp.includes('ghost'));
check('Reset only when not default', /showReset|isDirty|dirty/.test(comp));
check('search.tsx resets the size filter to none', /setSizeFilter\(\{\}\)/.test(search));
check('radiogroup roles', (comp.match(/accessibilityRole="radiogroup"/g) || []).length >= 2);
const sortBlock = (comp.match(/SORT_ORDER\.map[\s\S]*?\n\s+\)\)\}/) || [''])[0];
check('sort block found', sortBlock.length > 20);
check('selecting a sort does not close', !/onClose/.test(sortBlock));
check('sheet passes returnFocusRef', comp.includes('returnFocusRef'));
check('content scrolls', comp.includes('ScrollView'));
check('no hex colours', !/#[0-9a-fA-F]{6}\b/.test(comp));

check('search.tsx renders SortFilterSheet', /<SortFilterSheet\b/.test(search));
check('search.tsx no old inline hide chip', !search.includes('Hide no one sharing') && !search.includes('پنهان‌کردن بی‌اشتراک'));
check('search.tsx no inline «مرتب‌سازی و پالایه» Sheet', !/<Sheet[^>]*title="(Sort and filter|مرتب‌سازی و پالایه)"/.test(search));
// The sheet's hide toggle and Settings > Search sources > Hide dead torrents are one saved setting.
check('sheet hide toggle reads the saved hideDead pref', /const hideNoShare = prefs\.hideDead;/.test(search));
check('sheet hide toggle writes the saved hideDead pref', /updatePrefs\(\{ hideDead \}\)/.test(search));
check('no separate session-only hide state', !/\[hideNoShare, setHideNoShare\] = useState/.test(search));

if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
console.log('\nall sort-filter checks passed');
