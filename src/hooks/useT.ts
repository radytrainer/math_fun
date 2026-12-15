"use client";
import { useCallback } from "react";
import { useSettings } from "@/store/settings";
import { formatNumber, translate, type Vars } from "@/services/translation";

export function useT() {
  const lang = useSettings((s) => s.lang);
  const khmerDigits = useSettings((s) => s.khmerDigits);
  const t = useCallback((key: string, vars?: Vars) => translate(lang, key, vars, khmerDigits), [lang, khmerDigits]);
  const n = useCallback((num: number) => formatNumber(num, lang, khmerDigits), [lang, khmerDigits]);
  return { t, n, lang };
}
