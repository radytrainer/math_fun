import { describe, expect, it } from "vitest";
import en from "./en.json";
import km from "./km.json";

function keys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

describe("locales", () => {
  it("Khmer has every English key and vice versa", () => {
    const e = keys(en).sort();
    const k = keys(km).sort();
    expect(k.filter((x) => !e.includes(x))).toEqual([]);
    expect(e.filter((x) => !k.includes(x))).toEqual([]);
  });
  it("placeholders match", () => {
    const get = (o: unknown, path: string) => path.split(".").reduce<any>((a, p) => a?.[p], o);
    for (const key of keys(en)) {
      const a = String(get(en, key)).match(/\{\w+\}/g)?.sort() ?? [];
      const b = String(get(km, key)).match(/\{\w+\}/g)?.sort() ?? [];
      expect(b, key).toEqual(a);
    }
  });
});
