#!/usr/bin/env node
// Byte and speed formatters must be total: never "undefined" or "NaN".
// Needs Node 22.18+ (runs the TypeScript source directly via type stripping).

process.removeAllListeners('warning');

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok   ${name}`);
  else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
}

async function main() {
  const { formatBytes, formatSpeed } = await import('../constants/format.ts');
  const odd = [0, -1, 0.0039, 0.5, 0.999, 1, 1023, 1024, 4.1 * 1024, 1e6, 5e12, 1e15, 1e30, NaN, Infinity, -Infinity, undefined, null, '12'];
  for (const v of odd) {
    for (const [name, fn] of [['formatBytes', formatBytes], ['formatSpeed', formatSpeed]]) {
      const out = fn(v);
      check(`${name}(${String(v)}) is clean`, typeof out === 'string' && !/undefined|NaN|Infinity/.test(out), out);
    }
  }
  check('sub-byte speed reads ۰ بایت/ثانیه', formatSpeed(0.0039) === '۰ بایت/ثانیه', formatSpeed(0.0039));
  check('1 byte', formatBytes(1) === '۱ بایت');
  check('huge values clamp to ترابایت', / ترابایت$/.test(formatBytes(1e30)) && !/[0-9]/.test(formatBytes(1e30)));
  // Whole numbers from 100 up: «۴۱۲ مگابایت», not «۴۱۲٫۰ مگابایت». Below 100 one decimal stays useful.
  check('۴۱۲ مگابایت has no decimal', formatBytes(412 * 1024 * 1024) === '۴۱۲ مگابایت');
  check('۱٫۲ گیگابایت keeps one decimal', formatBytes(1.2 * 1024 ** 3) === '۱٫۲ گیگابایت');
  check('۴۵٫۵ مگابایت keeps one decimal', formatBytes(45.5 * 1024 * 1024) === '۴۵٫۵ مگابایت');
  check('۹۹۹٫۹۶ مگابایت rolls up to ۱٫۰ گیگابایت, never ۱۰۲۴ مگابایت', formatBytes(1023.96 * 1024 * 1024) === '۱٫۰ گیگابایت');
  // Speeds: 3 significant digits in Persian digits, unit moves up at 1000, so the widest speed is
  // «۰٫۹۸ کیلوبایت/ثانیه» (19 glyphs) and the status line's speed slot is sized for that.
  const M = 1024 * 1024;
  const sp = [
    [0, '۰ بایت/ثانیه'], [512, '۵۱۲ بایت/ثانیه'], [999, '۹۹۹ بایت/ثانیه'], [1000, '۰٫۹۸ کیلوبایت/ثانیه'], [4.1 * 1024, '۴٫۱۰ کیلوبایت/ثانیه'],
    [62.5 * 1024, '۶۲٫۵ کیلوبایت/ثانیه'], [250 * 1024, '۲۵۰ کیلوبایت/ثانیه'], [999.4 * 1024, '۹۹۹ کیلوبایت/ثانیه'], [1000 * 1024, '۰٫۹۸ مگابایت/ثانیه'],
    [2 * M, '۲٫۰۰ مگابایت/ثانیه'], [3.2 * M, '۳٫۲۰ مگابایت/ثانیه'], [9.996 * M, '۱۰٫۰ مگابایت/ثانیه'], [62.5 * M, '۶۲٫۵ مگابایت/ثانیه'], [99.96 * M, '۱۰۰ مگابایت/ثانیه'],
    [125 * M, '۱۲۵ مگابایت/ثانیه'], [625 * M, '۶۲۵ مگابایت/ثانیه'], [999.6 * M, '۰٫۹۸ گیگابایت/ثانیه'], [1.25 * 1024 * M, '۱٫۲۵ گیگابایت/ثانیه'],
  ];
  for (const [bps, want] of sp) check(`speed ${bps} B/s reads ${want}`, formatSpeed(bps) === want, formatSpeed(bps));
  let widest = 0;
  for (let e = 0; e <= 40; e += 0.01) widest = Math.max(widest, formatSpeed(2 ** e).length);
  check('no speed is wider than 19 characters (۰٫۹۸ کیلوبایت/ثانیه)', widest === 19, String(widest));
  check('sizes keep their own format', formatBytes(3.2 * M) === '۳٫۲ مگابایت' && formatBytes(412 * M) === '۴۱۲ مگابایت');

  if (failed) {
    console.error(`\n${failed} failed`);
    process.exit(1);
  }
  console.log('\nformat tests passed');
}
main();
