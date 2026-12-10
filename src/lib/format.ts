export type Lang = "id" | "en";

const LOCALE: Record<Lang, string> = { id: "id-ID", en: "en-US" };
/** Short units for axis labels: thousand, million, billion, trillion. */
const COMPACT_UNITS: Record<Lang, [number, string][]> = {
  id: [
    [1e12, "T"],
    [1e9, "M"],
    [1e6, "jt"],
    [1e3, "rb"],
  ],
  en: [
    [1e12, "T"],
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "K"],
  ],
};

let lang: Lang = "id";

/** Set by the language provider before it renders, so every formatter below follows the chosen language. */
export function setFormatLang(next: Lang) {
  lang = next;
}

const cache = new Map<string, Intl.NumberFormat>();
function numberFormat(min: number, max: number) {
  const key = `${lang}:${min}:${max}`;
  let format = cache.get(key);
  if (!format) {
    format = new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: min, maximumFractionDigits: max });
    cache.set(key, format);
  }
  return format;
}

/** Tiny float residue (a liability of 0 that computes as 1e-9) shows as 0, never -0. */
function clean(value: number) {
  return Math.abs(value) < 5e-7 ? 0 : value;
}

/** Rp 1.234.567,89 (id) or Rp 1,234,567.89 (en), with a no-break space so "Rp" never ends a line alone. */
export function formatRupiah(value: number) {
  return `Rp\u00A0${numberFormat(2, 2).format(clean(value))}`;
}

/** Whole rupiah, for the plain-language view where cents are noise. */
export function formatRupiahRound(value: number) {
  return `Rp\u00A0${numberFormat(0, 0).format(clean(value))}`;
}

/**
 * Rp 22.610.000: an estimate rounded to four significant digits, so it doesn't pretend to be exact
 * to the rupiah. For the lay result screens; the precise value stays available in the engine.
 */
export function formatRupiahApprox(value: number) {
  const v = clean(value);
  if (v === 0) return formatRupiahRound(0);
  const step = 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(v))) - 3);
  return formatRupiahRound(Math.round(v / step) * step);
}

/** 1.234.568 (id) or 1,234,568 (en) */
export function formatInteger(value: number) {
  return numberFormat(0, 0).format(value);
}

/** Fixed decimals with the language's separators. */
export function formatNumber(value: number, digits: number) {
  return numberFormat(digits, digits).format(clean(value));
}

/** Short axis labels: Rp 1,2 jt / Rp 3,4 M (id), Rp 1.2M / Rp 3.4B (en) */
export function formatRupiahCompact(value: number) {
  const abs = Math.abs(value);
  for (const [size, unit] of COMPACT_UNITS[lang]) {
    if (abs >= size) {
      const scaled = value / size;
      const text = numberFormat(0, Math.abs(scaled) < 10 ? 1 : 0).format(scaled);
      return lang === "id" ? `Rp ${text} ${unit}` : `Rp ${text}${unit}`;
    }
  }
  return `Rp ${formatInteger(value)}`;
}

const WORD_UNITS: Record<Lang, [number, string][]> = {
  id: [
    [1e12, "triliun"],
    [1e9, "miliar"],
    [1e6, "juta"],
    [1e3, "ribu"],
  ],
  en: [
    [1e12, "trillion"],
    [1e9, "billion"],
    [1e6, "million"],
    [1e3, "thousand"],
  ],
};

/**
 * A typed amount in words, so a missing or extra zero shows: 6.500.000 -> "6,5 juta" (id) or
 * "6.5 million" (en). Up to two decimals; empty under a thousand, where there are no zeros to miscount.
 */
export function formatAmountWords(value: number) {
  for (const [size, unit] of WORD_UNITS[lang]) {
    if (value >= size) return `${numberFormat(0, 2).format(Math.floor((value / size) * 100) / 100)} ${unit}`;
  }
  return "";
}

/** Percentage from a fraction: 0.04 -> "4,0%" (id) or "4.0%" (en) */
export function formatPercent(fraction: number, digits = 1) {
  return `${formatNumber(fraction * 100, digits)}%`;
}

/**
 * A number for KaTeX with the language's separators. Commas are wrapped in
 * braces so TeX does not add the space it puts after a punctuation comma.
 */
export function tex(value: number, digits = 7) {
  return formatNumber(value, digits).replaceAll(",", "{,}");
}

/** A rate for KaTeX without padding zeros: 0.04 -> "0{,}04" (id) or "0.04" (en) */
export function texRate(fraction: number) {
  return numberFormat(0, 6).format(fraction).replaceAll(",", "{,}");
}
