import en from "@/locales/en.json";
import km from "@/locales/km.json";
import type { Lang } from "@/types";

const DICTS: Record<Lang, unknown> = { en, km };

function lookup(dict: unknown, key: string): string | undefined {
  const v = key.split(".").reduce<unknown>((o, p) => (o && typeof o === "object" ? (o as Record<string, unknown>)[p] : undefined), dict);
  return typeof v === "string" ? v : undefined;
}

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

export function formatNumber(n: number, lang: Lang, khmerDigits: boolean): string {
  const s = String(n);
  return lang === "km" && khmerDigits ? s.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]) : s;
}

export type Vars = Record<string, string | number>;

export function translate(lang: Lang, key: string, vars?: Vars, khmerDigits = true): string {
  const raw = lookup(DICTS[lang], key) ?? lookup(DICTS.en, key) ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, name: string) => {
    const v = vars[name];
    if (v === undefined) return `{${name}}`;
    return typeof v === "number" ? formatNumber(v, lang, khmerDigits) : v;
  });
}

export function hasKey(lang: Lang, key: string): boolean {
  return lookup(DICTS[lang], key) !== undefined;
}
