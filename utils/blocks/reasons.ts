/**
 * The one place that says why a transfer is held. Every `pausedBy` value, every
 * active-block tag and "queued" map to a card line, a banner title and body, the setting that fixes it,
 * and whether "Resume anyway" is allowed. Cards, detail screens and the Transfers banner read from here.
 * Pure: no React, no react-native.
 */
import type { ActiveBlock, ActiveBlockTag } from 'maglev-engine';
import { faDigits, faPercent } from '../faDigits.ts';

export interface ReasonSetting {
  label: string;
  route: string;
}

export interface Reason {
  key: string;
  /** The card line. */
  short: string;
  /** Banner and detail heading. */
  title: string;
  /** Banner and detail sentence. */
  body: string;
  /** The setting that changes this rule, or null when nothing in Settings does. */
  setting: ReasonSetting | null;
  /** Whether "Resume anyway" is allowed. False means the setting (or waiting) is the way out. */
  override: boolean;
}

/** What the table needs beyond the key: the active blocks (for numbers and the Wi-Fi cause) and the queue size. */
export interface BlockContext {
  blocks?: readonly ActiveBlock[];
  queueLimit?: number;
  /** The current time, for a schedule's "Resumes at". Defaults to now; tests pass their own. */
  nowMs?: number;
}

/** Everything a card or banner can be held for, in the order a banner shows them. */
export const BANNER_ORDER: readonly ActiveBlockTag[] = [
  'storage_full',
  'offline',
  'network_unvalidated',
  'vpn_required',
  'wifi_only',
  'charging_only',
  'battery',
  'schedule',
  'seed_metered',
];

const NETWORK: ReasonSetting = { label: 'شبکه', route: '/settings/network' };
const POWER: ReasonSetting = { label: 'باتری و برق', route: '/settings/power' };

function clock(epochMs: number): string {
  const d = new Date(epochMs);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function fixed(key: string, short: string, title: string, body: string, setting: ReasonSetting | null, override: boolean): Reason {
  return { key, short, title, body, setting, override };
}

/** The reason for a `pausedBy` value, an active-block tag or "queued". Null for anything else (a null `pausedBy`, an unknown tag). */
export function reasonFor(key: string | null | undefined, ctx: BlockContext = {}): Reason | null {
  if (!key) return null;
  const block = ctx.blocks?.find((b) => b.tag === key);
  switch (key) {
    case 'wifi_only': {
      if (block?.cause === 'ssid') {
        return fixed(key, 'منتظر Wi-Fi مجاز است', 'منتظر Wi-Fi مجاز است', "این Wi-Fi در شبکه‌های مجاز شما نیست.", { label: 'شبکه‌های Wi-Fi مجاز', route: '/settings/network' }, false);
      }
      // Metered is not always mobile data (hotspot, metered Wi-Fi). The short form stays short.
      return fixed(key, 'منتظر Wi-Fi است', 'منتظر Wi-Fi است', '«فقط Wi-Fi» روشن است و این اتصال محدود (متری) است.', { label: 'فقط Wi-Fi', route: '/settings/network' }, true);
    }
    case 'battery': {
      const th = block?.thresholdPct;
      const lv = block?.levelPct;
      const title = th != null ? `باتری زیر ${faPercent(th)}` : 'باتری کم است';
      const body =
        th != null
          ? `وقتی باتری زیر ${faPercent(th)} است و شارژ نمی‌شود، انتقال‌ها متوقف می‌شوند.${lv != null ? ` الان ${faPercent(lv)} است.` : ''}`
          : 'وقتی باتری کم است و شارژ نمی‌شود، انتقال‌ها متوقف می‌شوند.';
      return fixed(key, title, title, body, { label: 'سقف توقف باتری', route: '/settings/power' }, true);
    }
    case 'charging_only':
      return fixed(key, 'منتظر شارژر است', 'منتظر شارژر است', '«فقط هنگام شارژ» روشن است.', { label: 'فقط هنگام شارژ', route: '/settings/power' }, true);
    case 'network_unvalidated':
      // Also fires when the router has no internet; a sign-in page is only a possibility.
      return fixed(key, 'منتظر اینترنت است', 'منتظر اینترنت است', "این شبکه به اینترنت نمی‌رسد. اگر صفحهٔ ورود دارد، آن را باز کنید.", null, false);
    case 'vpn_required':
      return fixed(key, 'منتظر VPN است', 'منتظر VPN است', '«فقط VPN» روشن است و هیچ VPNای وصل نیست.', { label: 'فقط VPN', route: '/settings/network' }, false);
    case 'offline':
      return fixed(key, 'اتصال اینترنت نیست', 'اتصال اینترنت نیست', "وقتی دوباره آنلاین شدید انتقال‌ها ادامه پیدا می‌کنند.", null, false);
    case 'schedule': {
      // A time that has already passed is stale: say the generic line instead of a past clock time.
      const at = block?.resumesAtMs != null && block.resumesAtMs > (ctx.nowMs ?? Date.now()) ? block.resumesAtMs : null;
      const body = at != null ? `در ساعت ${faDigits(clock(at))} ادامه پیدا می‌کند.` : 'زمان‌بندی شما الان انتقال را اجازه نمی‌دهد.';
      return fixed(key, 'با زمان‌بندی شما متوقف شد', 'با زمان‌بندی شما متوقف شد', body, { label: 'زمان‌بندی', route: '/settings/scheduling' }, true);
    }
    case 'storage_full':
      return fixed(key, 'حافظه پر است', 'حافظه تقریباً پر است', 'برنامه کمی فضا در گوشی‌تان خالی نگه می‌دارد. برای ادامه فضا خالی کنید.', { label: 'حافظه', route: '/settings/storage' }, false);
    case 'seed_metered':
      return fixed(key, 'اشتراک‌گذاری منتظر Wi-Fi است', 'اشتراک‌گذاری منتظر Wi-Fi است', 'اشتراک‌گذاری با دادهٔ همراه خاموش است.', { label: 'اشتراک‌گذاری با دادهٔ همراه', route: '/settings/network' }, false);
    case 'fgs_timeout':
      return fixed(key, 'در پس‌زمینه متوقف شد', 'در پس‌زمینه متوقف شد', 'اندروید برنامه را پس از کار طولانی در پس‌زمینه متوقف کرد. «ادامه» را بزنید.', null, false);
    case 'queued': {
      const n = ctx.queueLimit;
      const has = n != null && n > 0;
      return fixed(
        key,
        has ? `در صف · ${faDigits(n)} دانلود هم‌زمان` : 'در صف',
        'در صف',
        has ? `${faDigits(n)} دانلود هم‌زمان اجرا می‌شوند. این یکی وقتی یکی تمام شد شروع می‌شود.` : 'فقط چند دانلود هم‌زمان اجرا می‌شوند. این یکی وقتی یکی تمام شد شروع می‌شود.',
        { label: 'دانلودهای فعال', route: '/settings/speed' },
        false,
      );
    }
    // Not held by a rule: the user's own pause, the seeding limit, and the health tags.
    case 'user':
      return fixed(key, 'متوقف شد', 'متوقف شد', 'شما این را متوقف کردید.', null, false);
    case 'seed_limit':
      return fixed(key, 'تمام شد', 'تمام شد', 'به سقف اشتراک‌گذاری شما رسید.', null, false);
    case 'files_missing':
      return fixed(key, 'به انتخاب شما نیاز دارد', 'به انتخاب شما نیاز دارد', 'بعضی فایل‌ها بیرون از برنامه حذف شدند.', null, false);
    case 'files_foreign':
      return fixed(key, 'به انتخاب شما نیاز دارد', 'به انتخاب شما نیاز دارد', "فایل‌های نصب قبلی برنامه در این پوشه‌اند و اندروید نمی‌گذارد این نصب آن‌ها را تغییر دهد.", null, false);
    case 'files_mismatch':
      return fixed(key, 'به انتخاب شما نیاز دارد', 'به انتخاب شما نیاز دارد', "بعضی فایل‌هایی که از قبل اینجا بودند با این دانلود یکی نیستند.", null, false);
    case 'files_changed':
      return fixed(key, 'فایل‌ها عوض شدند', 'فایل‌ها عوض شدند', 'فایل‌های گوشی‌تان از آخرین بررسی برنامه عوض شده‌اند.', null, false);
    case 'storage_unavailable':
      return fixed(key, 'کارت حافظه برداشته شد', 'حافظه در دسترس نیست', "پوشه در دسترس نیست. کارت حافظه داخل گوشی است؟", { label: 'حافظه', route: '/settings/storage' }, false);
    case 'no_peers':
      return fixed(key, 'کسی به اشتراک نمی‌گذارد', 'کسی به اشتراک نمی‌گذارد', 'مدتی است کسی این را به اشتراک نگذاشته است.', { label: 'توقف انتظار برای همتاها', route: '/settings/speed' }, false);
    default:
      return null;
  }
}

/** A block's own reason (numbers and cause come from the block itself). */
export function reasonForBlock(block: ActiveBlock, queueLimit?: number, nowMs?: number): Reason {
  return reasonFor(block.tag, { blocks: [block], queueLimit, nowMs }) as Reason;
}

function rank(tag: string): number {
  const i = (BANNER_ORDER as readonly string[]).indexOf(tag);
  return i < 0 ? BANNER_ORDER.length : i;
}

/** Blocks sorted by banner order. */
function sortBlocks(blocks: readonly ActiveBlock[]): ActiveBlock[] {
  return [...blocks].sort((a, b) => rank(a.tag) - rank(b.tag));
}

/**
 * The blocks the Transfers banner shows. Rules hold unfinished transfers; `seed_metered` holds only a
 * finished torrent that could be seeding.
 */
export function visibleBlocks(blocks: readonly ActiveBlock[], ctx: { hasUnfinished: boolean; hasSeedEligible: boolean }): ActiveBlock[] {
  return sortBlocks(blocks).filter((b) => (b.tag === 'seed_metered' ? ctx.hasSeedEligible : ctx.hasUnfinished));
}

/**
 * The number on "+N more": entries after the first. A seed-only hold (`seed_metered`) holds no download,
 * so it is left out of the count while a download-holding entry is shown. It still appears in the sheet.
 */
export function moreCount(keys: readonly string[]): number {
  if (keys.length <= 1) return 0;
  const rest = keys.slice(1);
  const holdsDownload = keys.some((k) => k !== 'seed_metered');
  return holdsDownload ? rest.filter((k) => k !== 'seed_metered').length : rest.length;
}

/**
 * Whether a Wi-Fi-only hold may be overridden with "Download now on mobile data". Not while another rule
 * that holds downloads (charger, battery, schedule, storage, VPN...) is also on: the override would not start it.
 */
export function wifiOverrideAllowed(blocks: readonly ActiveBlock[] | undefined): boolean {
  return !(blocks ?? []).some((b) => b.tag !== 'wifi_only' && b.tag !== 'seed_metered');
}

export interface HeldItem {
  finished: boolean;
  paused: boolean;
  queued: boolean;
  downloading: boolean;
  pausedBy?: string | null;
}

const NOT_A_RULE = new Set(['user', 'seed_limit', 'files_missing', 'files_foreign', 'files_mismatch', 'files_changed', 'storage_unavailable', 'no_peers']);

/**
 * Every reason that holds this item, for the "Why it's paused" block. Lists each active block that
 * applies (not only the tag the item carries), then the queue. A user pause is not explained by blocks.
 */
export function reasonsForItem(item: HeldItem, blocks: readonly ActiveBlock[], queueLimit?: number, nowMs?: number): Reason[] {
  if (item.finished) return [];
  const ctx: BlockContext = { blocks, queueLimit, nowMs };
  const out: Reason[] = [];
  const add = (key: string) => {
    if (out.some((r) => r.key === key)) return;
    const r = reasonFor(key, ctx);
    if (r) out.push(r);
  };
  const own = item.pausedBy ?? null;
  const ruleHeld = item.paused && !!own && !NOT_A_RULE.has(own);
  const offlineRunning = item.downloading && blocks.some((b) => b.tag === 'offline');
  if (ruleHeld || offlineRunning) {
    for (const b of sortBlocks(blocks)) if (b.tag !== 'seed_metered') add(b.tag);
    if (ruleHeld && own !== 'seed_metered') add(own as string);
    out.sort((a, b) => rank(a.key) - rank(b.key));
  }
  if (item.queued) add('queued');
  return out;
}
