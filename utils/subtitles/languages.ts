/**
 * Subtitle languages: ISO 639-1 codes plus the regional tags pt-BR, zh-CN,
 * zh-TW and es-419. Pure. `normalizeLanguage` turns what providers return ("eng", "English", "pob",
 * "Portuguese (Brazil)", "pt_BR") into one of these codes.
 */

export interface LanguageInfo {
  code: string;
  /** Persian name, for search and for messages. The English name stays an alias. */
  name: string;
  /** The language's own name, shown next to the English one in the picker. */
  native: string;
  /** English and other names, for search only (never shown). */
  aliases?: readonly string[];
}

// [code, English name, native name, ...aliases (ISO 639-2/B, 639-2/T, 639-3 and other names, any case)]
const ROWS: [string, string, string, ...string[]][] = [
  ['en', 'انگلیسی', 'English', 'english', 'eng'],
  ['es', 'اسپانیایی', 'Español', 'spanish', 'spa', 'castilian', 'spanish (spain)', 'español (españa)', 'es-es'],
  ['es-419', 'اسپانیایی (آمریکای لاتین)', 'Español (Latinoamérica)', 'spanish (latin america)', 'spl', 'spanish (latin america)', 'spanish (latinoamérica)', 'spanish (latam)', 'latin american spanish', 'spanish (mexico)', 'spanish (argentina)', 'spanish (colombia)', 'spanish (chile)', 'es-la', 'es-latam', 'esla'],
  ['pt', 'پرتغالی', 'Português', 'portuguese', 'por', 'portuguese (portugal)', 'portuguese (pt)', 'pt-pt', 'portugues'],
  ['pt-BR', 'پرتغالی (برزیل)', 'Português (Brasil)', 'portuguese (brazil)', 'pob', 'ptb', 'ptbr', 'brazilian', 'brazilian portuguese', 'portuguese (br)', 'portuguese-br', 'portuguese (brazilian)', 'portugues (brasil)'],
  ['fr', 'فرانسوی', 'Français', 'french', 'fre', 'fra', 'francais', 'français'],
  ['de', 'آلمانی', 'Deutsch', 'german', 'ger', 'deu'],
  ['it', 'ایتالیایی', 'Italiano', 'italian', 'ita'],
  ['nl', 'هلندی', 'Nederlands', 'dutch', 'dut', 'nld', 'flemish'],
  ['ru', 'روسی', 'Русский', 'russian', 'rus'],
  ['uk', 'اوکراینی', 'Українська', 'ukrainian', 'ukr'],
  ['pl', 'لهستانی', 'Polski', 'polish', 'pol'],
  ['cs', 'چکی', 'Čeština', 'czech', 'cze', 'ces'],
  ['sk', 'اسلواکی', 'Slovenčina', 'slovak', 'slo', 'slk'],
  ['sl', 'اسلونیایی', 'Slovenščina', 'slovenian', 'slv', 'slovene'],
  ['hr', 'کرواتی', 'Hrvatski', 'croatian', 'hrv'],
  ['sr', 'صربی', 'Српски', 'serbian', 'srp'],
  ['bs', 'بوسنیایی', 'Bosanski', 'bosnian', 'bos'],
  ['bg', 'بلغاری', 'Български', 'bulgarian', 'bul'],
  ['mk', 'مقدونی', 'Македонски', 'macedonian', 'mac', 'mkd'],
  ['ro', 'رومانیایی', 'Română', 'romanian', 'rum', 'ron', 'moldavian'],
  ['hu', 'مجاری', 'Magyar', 'hungarian', 'hun'],
  ['el', 'یونانی', 'Ελληνικά', 'greek', 'gre', 'ell'],
  ['tr', 'ترکی', 'Türkçe', 'turkish', 'tur'],
  ['ar', 'عربی', 'العربية', 'arabic', 'ara'],
  ['fa', 'فارسی', 'فارسی', 'persian', 'per', 'fas', 'farsi'],
  ['he', 'عبری', 'עברית', 'hebrew', 'heb'],
  ['hi', 'هندی', 'हिन्दी', 'hindi', 'hin'],
  ['bn', 'بنگالی', 'বাংলা', 'bengali', 'ben', 'bangla'],
  ['ta', 'تامیلی', 'தமிழ்', 'tamil', 'tam'],
  ['te', 'تلوگو', 'తెలుగు', 'telugu', 'tel'],
  ['ml', 'مالایالام', 'മലയാളം', 'malayalam', 'mal'],
  ['kn', 'کانادا', 'ಕನ್ನಡ', 'kannada', 'kan'],
  ['mr', 'مراتی', 'मराठी', 'marathi', 'mar'],
  ['gu', 'گجراتی', 'ગુજરાતી', 'gujarati', 'guj'],
  ['pa', 'پنجابی', 'ਪੰਜਾਬੀ', 'punjabi', 'pan', 'panjabi'],
  ['ur', 'اردو', 'اردو', 'urdu', 'urd'],
  ['ne', 'نپالی', 'नेपाली', 'nepali', 'nep'],
  ['si', 'سینهالی', 'සිංහල', 'sinhala', 'sin', 'sinhalese'],
  ['ja', 'ژاپنی', '日本語', 'japanese', 'jpn'],
  ['ko', 'کره‌ای', '한국어', 'korean', 'kor'],
  ['zh', 'چینی', '中文', 'chinese', 'chi', 'zho', 'chinese (any)', 'mandarin', 'cantonese', 'yue', 'cmn'],
  ['zh-CN', 'چینی (ساده‌شده)', '简体中文', 'chinese (simplified)', 'chs', 'zh-hans', 'zh-hans-cn', 'zh-sg', 'zh-cn', 'chinese (simplified)', 'simplified chinese', 'chinese simplified', 'chinese (china)', 'chinese (prc)', 'chinese (mainland)'],
  ['zh-TW', 'چینی (سنتی)', '繁體中文', 'chinese (traditional)', 'cht', 'zh-hant', 'zh-hant-tw', 'zh-hk', 'zh-mo', 'zh-tw', 'chinese (traditional)', 'traditional chinese', 'chinese traditional', 'chinese (taiwan)', 'chinese (hong kong)', 'chinese bg code'],
  ['th', 'تایلندی', 'ไทย', 'thai', 'tha'],
  ['vi', 'ویتنامی', 'Tiếng Việt', 'vietnamese', 'vie'],
  ['id', 'اندونزیایی', 'Bahasa Indonesia', 'indonesian', 'ind', 'in'],
  ['ms', 'مالایی', 'Bahasa Melayu', 'malay', 'may', 'msa'],
  ['fil', 'فیلیپینی', 'Filipino', 'filipino', 'tl', 'tgl', 'fil', 'tagalog'],
  ['sv', 'سوئدی', 'Svenska', 'swedish', 'swe'],
  ['no', 'نروژی', 'Norsk', 'norwegian', 'nor', 'nb', 'nob', 'nn', 'nno', 'norwegian bokmal', 'norwegian nynorsk', 'bokmål'],
  ['da', 'دانمارکی', 'Dansk', 'danish', 'dan'],
  ['fi', 'فنلاندی', 'Suomi', 'finnish', 'fin'],
  ['is', 'ایسلندی', 'Íslenska', 'icelandic', 'ice', 'isl'],
  ['et', 'استونیایی', 'Eesti', 'estonian', 'est'],
  ['lv', 'لتونیایی', 'Latviešu', 'latvian', 'lav'],
  ['lt', 'لیتوانیایی', 'Lietuvių', 'lithuanian', 'lit'],
  ['sq', 'آلبانیایی', 'Shqip', 'albanian', 'alb', 'sqi'],
  ['hy', 'ارمنی', 'Հայերեն', 'armenian', 'arm', 'hye'],
  ['ka', 'گرجی', 'ქართული', 'georgian', 'geo', 'kat'],
  ['az', 'آذربایجانی', 'Azərbaycanca', 'azerbaijani', 'aze'],
  ['kk', 'قزاقی', 'Қазақша', 'kazakh', 'kaz'],
  ['uz', 'ازبکی', 'Oʻzbekcha', 'uzbek', 'uzb'],
  ['ca', 'کاتالان', 'Català', 'catalan', 'cat', 'valencian'],
  ['eu', 'باسکی', 'Euskara', 'basque', 'baq', 'eus'],
  ['gl', 'گالیسی', 'Galego', 'galician', 'glg'],
  ['ga', 'ایرلندی', 'Gaeilge', 'irish', 'gle'],
  ['cy', 'ولزی', 'Cymraeg', 'welsh', 'wel', 'cym'],
  ['af', 'آفریکانس', 'Afrikaans', 'afrikaans', 'afr'],
  ['sw', 'سواحیلی', 'Kiswahili', 'swahili', 'swa'],
  ['am', 'امهره‌ای', 'አማርኛ', 'amharic', 'amh'],
  ['mn', 'مغولی', 'Монгол', 'mongolian', 'mon'],
  ['km', 'خمری', 'ខ្មែរ', 'khmer', 'khm'],
  ['my', 'برمه‌ای', 'မြန်မာ', 'burmese', 'bur', 'mya'],
  ['lo', 'لائوسی', 'ລາວ', 'lao', 'lao'],
  ['la', 'لاتین', 'Latina', 'latin', 'lat'],
  ['eo', 'اسپرانتو', 'Esperanto', 'esperanto', 'epo'],
  ['mt', 'مالتی', 'Malti', 'maltese', 'mlt'],
  ['be', 'بلاروسی', 'Беларуская', 'belarusian', 'bel'],
];

export const LANGUAGES: readonly LanguageInfo[] = ROWS.map(([code, name, native, ...aliases]) => ({ code, name, native, aliases }));

const clean = (s: string) => s.trim().toLowerCase().replace(/_/g, '-').replace(/\s+/g, ' ');

const ALIASES = new Map<string, string>();
for (const [code, name, native, ...aliases] of ROWS) {
  for (const key of [code, name, native, ...aliases]) {
    const k = clean(key);
    // The first row to claim a key keeps it, so a short code never moves to a regional row.
    if (!ALIASES.has(k)) ALIASES.set(k, code);
  }
}
const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function isLanguageCode(code: string): boolean {
  return BY_CODE.has(code);
}

export function languageInfo(code: string): LanguageInfo | undefined {
  return BY_CODE.get(code);
}

/** Persian name for messages; the code itself when unknown. */
export function languageName(code: string): string {
  return BY_CODE.get(code)?.name ?? code;
}

const ES_LATIN_REGIONS = new Set(['419', 'mx', 'ar', 'co', 'cl', 'pe', 've', 'uy', 'ec', 'bo', 'py', 'cr', 'pa', 'gt', 'hn', 'ni', 'sv', 'do', 'cu', 'pr', 'la', 'latam']);

/**
 * One of the codes in LANGUAGES, or null when the input isn't a language we know. Accepts ISO 639-1/-2/-3 codes,
 * English and native names, and BCP-47 style tags ("pt_BR", "zh-Hans-CN", "en-US" gives "en").
 */
export function normalizeLanguage(input: string | null | undefined): string | null {
  if (typeof input !== 'string') return null;
  const k = clean(input);
  if (!k) return null;
  const direct = ALIASES.get(k);
  if (direct) return direct;
  // "Name (Region)" that we have no row for: use the name alone.
  const paren = /^([^()]+?)\s*\(.*\)$/.exec(k);
  if (paren) {
    const base = ALIASES.get(paren[1].trim());
    if (base) return base;
  }
  const parts = k.split('-');
  if (parts.length > 1) {
    const base = ALIASES.get(parts[0]);
    if (!base) return null;
    if (base === 'es') return parts.slice(1).some((p) => ES_LATIN_REGIONS.has(p)) ? 'es-419' : 'es';
    if (base === 'zh') {
      const rest = parts.slice(1);
      if (rest.includes('hant') || rest.some((p) => p === 'tw' || p === 'hk' || p === 'mo')) return 'zh-TW';
      if (rest.includes('hans') || rest.some((p) => p === 'cn' || p === 'sg')) return 'zh-CN';
      return 'zh';
    }
    if (base === 'pt') return parts.slice(1).includes('br') ? 'pt-BR' : 'pt';
    return base;
  }
  return null;
}

/** The part before the region: "pt-BR" gives "pt". */
export function baseLanguage(code: string): string {
  return code.split('-')[0];
}

/** The phone's locale tag ("en-US"), or null where Intl isn't there. */
export function phoneLocale(): string | null {
  try {
    const tag = Intl.DateTimeFormat().resolvedOptions().locale;
    return typeof tag === 'string' && tag ? tag : null;
  } catch {
    return null;
  }
}

/** Default languages: the phone's language, then English if that isn't English. */
export function defaultLanguages(locale: string | null | undefined = phoneLocale()): string[] {
  const own = normalizeLanguage(locale ?? '');
  if (!own) return ['en'];
  return baseLanguage(own) === 'en' ? ['en'] : [own, 'en'];
}

/**
 * How well a candidate's language fits the user's ordered choice: the index of an exact match, the index plus 0.5
 * for a same-base-language match (pt for pt-BR and back), Infinity otherwise.
 */
export function languageRank(candidate: string, wanted: readonly string[]): number {
  const exact = wanted.indexOf(candidate);
  if (exact >= 0) return exact;
  const base = baseLanguage(candidate);
  const loose = wanted.findIndex((w) => baseLanguage(w) === base);
  return loose >= 0 ? loose + 0.5 : Infinity;
}

// Bare three-letter tails that are also everyday words or common file-name parts, so they say nothing on their own.
const AMBIGUOUS_TAILS = new Set(['may', 'per', 'ice', 'geo', 'bur', 'lat', 'cat', 'bel', 'est', 'fin', 'ind', 'mar', 'sin', 'pan', 'ben', 'kan', 'tel', 'mal', 'mon', 'dan', 'nor', 'lit', 'lao', 'arm', 'gle', 'wel']);

/**
 * The language a release name says it is in, read only from a tag at its very end: "[eng]", "(Hindi)", "_eng",
 * ".eng" or ".en", after any subtitle extension and a "(machine translated)" note. Null when the end of the name
 * says nothing clear. A word in the middle of a title ("The Italian Job") is never read.
 */
export function taggedLanguage(releaseName: string): string | null {
  const name = releaseName
    .trim()
    .replace(/\s*\(machine translated\)$/i, '')
    .replace(/\.(srt|ass|ssa|vtt|sub|zip)$/i, '');
  const bracket = /[[(]([A-Za-z][A-Za-z -]{1,24})[\])]$/.exec(name);
  if (bracket) return normalizeLanguage(bracket[1]);
  const three = /[._]([A-Za-z]{3})$/.exec(name);
  if (three && !AMBIGUOUS_TAILS.has(three[1].toLowerCase())) return normalizeLanguage(three[1]);
  const two = /\.([a-z]{2})$/.exec(name);
  if (two && two[1] !== 'in' && isLanguageCode(two[1])) return two[1];
  return null;
}

/** True when a release name's own tag names another language than the one the source listed it under. */
export function namedForOtherLanguage(releaseName: string, language: string): boolean {
  const tag = taggedLanguage(releaseName);
  return tag !== null && baseLanguage(tag) !== baseLanguage(language);
}
