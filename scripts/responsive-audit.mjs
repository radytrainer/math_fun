// Responsive audit: screenshots + layout problems for every screen at phone/tablet sizes.
// Usage (run from the project folder so playwright-core resolves): node <this> <outDir> <baseUrl>
import { chromium } from "playwright-core";
import fs from "node:fs";

const out = process.argv[2];
const base = process.argv[3];
fs.mkdirSync(out, { recursive: true });

const VIEWPORTS = {
  phoneS: { width: 360, height: 640, mobile: true },
  phone: { width: 390, height: 844, mobile: true },
  phoneL: { width: 844, height: 390, mobile: true },
  tabP: { width: 768, height: 1024, mobile: true },
  tabL: { width: 1180, height: 820, mobile: true },
};
const only = process.env.VP ? process.env.VP.split(",") : Object.keys(VIEWPORTS);

const activities = {
  meadow: ["count-3", "count-10", "find-group"],
  garden: ["count-add", "drag-combine", "help-rabbit", "choose-answer", "missing-add", "garden-challenge"],
  forest: ["monkey-eats", "missing-sub", "forest-challenge"],
  factory: ["two-baskets", "flower-garden", "build-groups", "factory-challenge"],
  party: ["share-candies", "share-toys", "fair-share", "party-challenge"],
};
const games = ["count-animals", "fruit-basket", "number-match", "missing-number", "find-difference", "drag-drop", "feed-rabbit", "candy-sharing", "toy-factory", "treasure-hunt"];
const PAGES = process.env.PAGES ? process.env.PAGES.split(",") : [
  "/", "/adventure", "/world/meadow", "/world/factory", "/games", "/rewards",
  ...Object.entries(activities).flatMap(([w, list]) => list.map((a) => `/play/${w}/${a}`)),
  ...games.map((g) => `/games/${g}`),
  "/parent",
];

const report = [];
const browser = await chromium.launch({ channel: "msedge" });
for (const name of only) {
  const vp = VIEWPORTS[name];
  for (const lang of process.env.KM ? ["en", "km"] : ["en"]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, hasTouch: true, isMobile: vp.mobile });
    await ctx.addInitScript((lang) => {
      localStorage.setItem("lma-settings-v1", JSON.stringify({ state: { lang, unlockAll: true, muted: true }, version: 1 }));
    }, lang);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    for (const p of PAGES) {
      await page.goto(base + p, { waitUntil: "networkidle" });
      await page.waitForTimeout(1400);
      const issues = await page.evaluate(() => {
        const W = innerWidth, H = innerHeight, res = [];
        const de = document.documentElement;
        if (de.scrollWidth > W + 1) res.push(`h-scroll ${de.scrollWidth}>${W}`);
        if (de.scrollHeight > H + 1) res.push(`v-scroll ${de.scrollHeight}>${H}`);
        const vis = (el) => { const s = getComputedStyle(el); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
        // interactive elements cut off by the screen edge, or too small for little fingers
        for (const el of document.querySelectorAll("button, a, [role=button], [data-testid^='answer-'], [data-testid^='balloon-'], [data-testid^='group-']")) {
          if (!vis(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const label = (el.getAttribute("data-testid") || el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 30);
          if (r.left < -2 || r.right > W + 2) res.push(`offscreen-x "${label}" [${Math.round(r.left)}..${Math.round(r.right)}]`);
          if (r.top > H || r.bottom > H + 2) res.push(`below-fold "${label}" bottom=${Math.round(r.bottom)}`);
          if (Math.min(r.width, r.height) < 40) res.push(`small-tap "${label}" ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
        // clipped text
        for (const el of document.querySelectorAll("h1,h2,h3,p,span,button,a,div")) {
          if (!vis(el) || el.children.length > 0) continue;
          const s = getComputedStyle(el);
          if ((s.overflow.includes("hidden") || s.textOverflow === "ellipsis") && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 4))
            res.push(`clipped "${el.textContent.trim().slice(0, 30)}"`);
        }
        return [...new Set(res)];
      });
      const file = `${name}-${lang}${p.replace(/\//g, "_") || "_"}.png`;
      await page.screenshot({ path: `${out}/${file}` });
      report.push({ vp: name, lang, page: p, file, issues });
    }
    if (errors.length) report.push({ vp: name, lang, page: "*", issues: errors.map((e) => "JS " + e) });
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
for (const r of report) if (r.issues.length) console.log(`${r.vp}/${r.lang} ${r.page}\n   ${r.issues.join("\n   ")}`);
console.log(`checked ${report.length} screens`);
