import type { Lang } from "@/types";

const EN_SMALL = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const KM_ONES = ["សូន្យ", "មួយ", "ពីរ", "បី", "បួន", "ប្រាំ", "ប្រាំមួយ", "ប្រាំពីរ", "ប្រាំបី", "ប្រាំបួន"];
const KM_TENS = ["", "ដប់", "ម្ភៃ", "សាមសិប", "សែសិប", "ហាសិប", "ហុកសិប", "ចិតសិប", "ប៉ែតសិប", "កៅសិប"];

function en(n: number): string {
  if (n < 20) return EN_SMALL[n];
  if (n < 100) return EN_TENS[Math.floor(n / 10)] + (n % 10 ? `-${EN_SMALL[n % 10]}` : "");
  if (n < 1000) return `${EN_SMALL[Math.floor(n / 100)]} hundred` + (n % 100 ? ` ${en(n % 100)}` : "");
  if (n < 1_000_000) return `${en(Math.floor(n / 1000))} thousand` + (n % 1000 ? ` ${en(n % 1000)}` : "");
  return String(n);
}

function km(n: number): string {
  if (n < 10) return KM_ONES[n];
  if (n < 100) return KM_TENS[Math.floor(n / 10)] + (n % 10 ? KM_ONES[n % 10] : "");
  if (n < 1000) return `${KM_ONES[Math.floor(n / 100)]}រយ` + (n % 100 ? km(n % 100) : "");
  if (n < 10_000) return `${KM_ONES[Math.floor(n / 1000)]}ពាន់` + (n % 1000 ? km(n % 1000) : "");
  if (n < 100_000) return `${km(Math.floor(n / 10_000))}ម៉ឺន` + (n % 10_000 ? km(n % 10_000) : "");
  return String(n);
}

/** Any whole number as spoken words ("three hundred forty-five" / "បីរយសែសិបប្រាំ"). */
export function numberWords(n: number, lang: Lang): string {
  const v = Math.max(0, Math.round(n));
  return lang === "km" ? km(v) : en(v);
}
