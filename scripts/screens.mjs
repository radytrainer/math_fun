// Quick screenshot tour (used during development). Usage: node scripts/screens.mjs <outDir> [baseUrl]
import { chromium } from "playwright-core";
const out = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3123";
const pages = (process.env.PAGES ?? "/,/adventure,/world/garden,/play/garden/count-add,/games,/rewards").split(",");
const vp = { width: Number(process.env.W ?? 390), height: Number(process.env.H ?? 844) };
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: true, isMobile: vp.width < 800 });
if (process.env.LANG_KM) await ctx.addInitScript(() => localStorage.setItem("lma-settings-v1", JSON.stringify({ state: { lang: "km" }, version: 1 })));
if (process.env.UNLOCK) await ctx.addInitScript(() => { const k = "lma-settings-v1"; const s = JSON.parse(localStorage.getItem(k) || '{"state":{},"version":1}'); s.state.unlockAll = true; localStorage.setItem(k, JSON.stringify(s)); });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
for (const p of pages) {
  await page.goto(base + p, { waitUntil: "networkidle" });
  await page.waitForTimeout(Number(process.env.WAIT ?? 1500));
  const name = p.replace(/\//g, "_") || "_";
  await page.screenshot({ path: `${out}/${process.env.PREFIX ?? ""}${name}.png` });
}
console.log("errors:", errors.length ? errors : "none");
await browser.close();
