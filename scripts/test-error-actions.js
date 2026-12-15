#!/usr/bin/env node
// Error banner mapping must match the table rows exactly.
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

function same(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

async function main() {
  const { actionsFor, debridActionsFor } = await import('../components/detail/errorActions.ts');
  const none = {};

  const rows = [
    ['DISK_FULL', none, { message: 'حافظه پر است.', primary: 'freeSpace', secondary: 'move' }],
    ['PERMISSION', none, { message: 'دانلودر ادریس نمی‌تواند در این پوشه بنویسد.', primary: 'pickFolder' }],
    ['FILES_MISSING', none, { message: 'برخی فایل‌ها گمشده‌اند.', primary: 'filesMissing' }],
    ['storage_unavailable', { pausedBy: 'storage_unavailable' }, { message: 'کارت SD آنجا نیست.', primary: 'none', secondary: 'move' }],
    ['storage_full', { pausedBy: 'storage_full' }, { message: 'حافظه پر است.', primary: 'freeSpace', secondary: 'move' }],
    ['NETWORK', none, { message: 'در حال حاضر به کسی نمی‌رسد.', primary: 'retry' }],
    ['TRACKER', none, { message: 'در حال حاضر به کسی نمی‌رسد.', primary: 'retry' }],
    ['INTERNAL', none, { message: 'مشکلی پیش آمد.', primary: 'retry', secondary: 'recheck' }],
    ['SOMETHING_NEW', none, { message: 'مشکلی پیش آمد.', primary: 'retry', secondary: 'recheck' }],
  ];

  for (const [code, ctx, expected] of rows) {
    const got = actionsFor(code, ctx);
    check(`${code} maps to its table row`, same(got, expected), JSON.stringify(got));
  }

  check('unknown code uses INTERNAL row', same(actionsFor('???', none), actionsFor('INTERNAL', none)));

  // Debrid: every code in the design's error table has a message and a way out, and an unknown code reads as DEBRID_UNKNOWN.
  const debrid = [
    ['DEBRID_SIGN_IN', { message: 'TorBox شما را خارج کرد', primary: 'signIn', secondary: 'maglev' }],
    ['DEBRID_CONFIRM', { message: 'TorBox می‌خواهد این ورود را تأیید کند', primary: 'retry', secondary: 'maglev' }],
    ['DEBRID_ACCOUNT_CLOSED', { message: 'TorBox این حساب را بسته است', primary: 'disconnect', secondary: 'maglev' }],
    ['DEBRID_PLAN', { message: 'طرح TorBox شما این را اجازه نمی‌دهد', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_PLAN_NO_APPS', { message: 'طرح TorBox شما از برنامه‌ها استفاده نمی‌شود', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_TOO_LARGE', { message: 'برای طرح TorBox شما خیلی بزرگ است', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_LIMIT', { message: 'حساب TorBox شما پر است', primary: 'retry', secondary: 'maglev' }],
    ['DEBRID_QUOTA', { message: 'سهمیهٔ دانلود امروز TorBox را استفاده کرده‌اید', primary: 'retry', secondary: 'maglev' }],
    ['DEBRID_UNAVAILABLE', { message: 'TorBox جواب نمی‌دهد', primary: 'maglev' }],
    ['DEBRID_FAILED', { message: 'TorBox نتوانست این تورنت را بگیرد', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_REFUSED', { message: 'TorBox این تورنت را رد کرد', primary: 'maglev', secondary: 'remove' }],
    ['DEBRID_NETWORK_REFUSED', { message: 'TorBox این شبکه را اجازه نمی‌دهد', primary: 'retry', secondary: 'maglev' }],
    ['DEBRID_GONE', { message: 'این تورنت دیگر در TorBox نیست', primary: 'resend', secondary: 'maglev' }],
    ['DEBRID_OTHER_ACCOUNT', { message: 'این با حساب دیگری از TorBox فرستاده شده بود', primary: 'resend', secondary: 'remove' }],
    ['DEBRID_UNKNOWN', { message: 'TorBox مشکلی داشت', primary: 'retry', secondary: 'maglev' }],
  ];
  for (const [code, expected] of debrid) {
    const got = debridActionsFor(code, 'torbox');
    check(`${code} maps to its debrid row`, same(got, expected), JSON.stringify(got));
  }
  check('unknown debrid code reads as DEBRID_UNKNOWN', same(debridActionsFor('DEBRID_NEW_THING', 'torbox'), debridActionsFor('DEBRID_UNKNOWN', 'torbox')));
  check('every debrid code offers Download with Maglev or a way out', debrid.every(([c]) => debridActionsFor(c, 'alldebrid').primary));

  if (failed) {
    console.error(`\n${failed} failed`);
    process.exit(1);
  }
  console.log('\nerror-actions tests passed');
}
main();
