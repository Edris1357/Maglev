// Playback advice from a parsed release name and the device codec probe
// for the "On your phone:" line on a result card. Pure TypeScript, never throws.
// Rule: an unknown probe never gives "smooth".
import type { ParsedRelease } from './releaseName';
import type { PlaybackSupport, CodecSupport } from '../../modules/maglev-engine/src/MaglevEngine.types';

export type PlaybackVerdict = 'smooth' | 'may_stutter' | 'needs_other_player' | 'unknown';

export interface PlaybackAdvice {
  verdict: PlaybackVerdict;
  /** The "On your phone:" value. null when unknown: the UI hides the line. */
  label: 'روان پخش می‌شود' | 'ممکن است گیر کند' | 'به پخش‌کنندهٔ دیگری نیاز دارد' | null;
  /** One plain sentence. */
  reason: string;
}

const LABELS: Record<PlaybackVerdict, PlaybackAdvice['label']> = {
  smooth: 'روان پخش می‌شود',
  may_stutter: 'ممکن است گیر کند',
  needs_other_player: 'به پخش‌کنندهٔ دیگری نیاز دارد',
  unknown: null,
};

function advice(verdict: PlaybackVerdict, reason: string): PlaybackAdvice {
  return { verdict, label: LABELS[verdict], reason };
}

function fromLevel(level: CodecSupport | undefined, what: string): PlaybackAdvice {
  switch (level) {
    case 'hardware': return advice('smooth', `گوشی شما ${what} را سخت‌افزاری رمزگشایی می‌کند.`);
    case 'software': return advice('may_stutter', `گوشی شما ${what} را نرم‌افزاری رمزگشایی می‌کند که ممکن است گیر کند و باتری را خالی کند.`);
    case 'none': return advice('needs_other_player', `گوشی شما نمی‌تواند ${what} را رمزگشایی کند. VLC یا Just Player را امتحان کنید.`);
    default: return advice('unknown', `هنوز معلوم نیست گوشی شما ${what} پخش می‌کند یا نه.`);
  }
}

export function playbackVerdict(parsed: ParsedRelease, support: PlaybackSupport | null | undefined): PlaybackAdvice {
  if (!support) return advice('unknown', "پشتیبانی ویدیویی گوشی شما هنوز معلوم نیست.");

  const tenBit = parsed.bitDepth === 10;
  const hdr = parsed.hdr ?? [];
  const wantsHdr = hdr.includes('hdr10') || hdr.includes('hdr10plus') || hdr.includes('hlg') || hdr.includes('dv');
  const deep = tenBit || wantsHdr;
  let base: PlaybackAdvice;

  switch (parsed.codec) {
    case 'avc':
      base = fromLevel(support.avc, 'H.264');
      // 10-bit H.264 (Hi10P) has almost no hardware decoders.
      if (tenBit && base.verdict !== 'needs_other_player') {
        base = advice('may_stutter', 'H.264 ده‌بیتی در بیشتر گوشی‌ها نرم‌افزاری رمزگشایی می‌شود و ممکن است گیر کند.');
      }
      break;
    case 'hevc':
      base = fromLevel(deep ? support.hevc10 : support.hevc, deep ? '10-bit HEVC' : 'HEVC');
      break;
    case 'av1':
      base = fromLevel(deep ? support.av1_10 : support.av1, deep ? '10-bit AV1' : 'AV1');
      break;
    case 'vp9':
      base = fromLevel(support.vp9, 'VP9');
      break;
    default:
      return advice('unknown', "نام نمی‌گوید ویدیو چطور کدگذاری شده است.");
  }

  if (base.verdict === 'unknown' || base.verdict === 'needs_other_player') return base;

  // Dolby Vision without a plain HDR10 layer needs a Dolby Vision decoder.
  if (hdr.includes('dv')) {
    if (parsed.dvFallback === false) {
      if (support.dolbyVision === 'none') return advice('needs_other_player', "این Dolby Vision است و گوشی شما نمی‌تواند آن را رمزگشایی کند. VLC یا Just Player را امتحان کنید.");
      if (support.dolbyVision === 'unknown') return advice('unknown', "هنوز معلوم نیست گوشی شما Dolby Vision پخش می‌کند یا نه.");
      if (support.dolbyVision === 'software') return advice('may_stutter', 'گوشی شما Dolby Vision را نرم‌افزاری رمزگشایی می‌کند و ممکن است گیر کند.');
    } else if (support.dolbyVision === 'none' && base.verdict === 'smooth') {
      return advice('smooth', 'به‌صورت HDR10 پخش می‌شود. گوشی شما Dolby Vision ندارد، پس رنگ‌ها ممکن است کمی نادرست دیده شوند.');
    }
  }

  if (base.verdict === 'smooth' && (hdr.includes('hdr10') || hdr.includes('hdr10plus')) && support.hdr10 === false) {
    return advice('smooth', `${base.reason} صفحهٔ شما HDR ندارد، پس رنگ‌ها ممکن است کم‌رنگ دیده شوند.`);
  }
  return base;
}
