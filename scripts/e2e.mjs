// End-to-end QA for Little Math Adventure (production build).
//
//   npm run build && npm run test:e2e
//
// Uses an installed Microsoft Edge (or Chrome with BROWSER_CHANNEL=chrome) via playwright-core.
// It starts `next start` itself, then:
//  1. checks every page for console errors and horizontal overflow (phone / tablet / desktop)
//  2. auto-plays EVERY activity in every world and EVERY mini-game to the reward screen
//  3. drags an object with real touch events
//  4. checks saved progress, the parent gate + dashboard, Khmer text + font, voice clips
//  5. checks offline mode after the service worker has cached the app
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT ?? 3199);
const BASE = `http://localhost:${PORT}`;
const OUT = path.join(root, "test-results");
mkdirSync(OUT, { recursive: true });
const ONLY = process.env.ONLY; // e.g. ONLY=games

// every activity of every world, read from the world data so new activities are always covered
const WORLDS = (() => {
  const src = readFileSync(path.join(root, "src", "data", "worlds.ts"), "utf8");
  const out = {};
  for (const m of src.matchAll(/const (\w+): ActivityDef\[\] = \[([\s\S]*?)\n\];/g)) {
    out[m[1]] = [...m[2].matchAll(/id: "([^"]+)"/g)].map((x) => x[1]).filter((id) => !process.env.FILTER || new RegExp(process.env.FILTER).test(id));
  }
  return out;
})();
const GAMES = ["count-animals", "fruit-basket", "number-match", "missing-number", "find-difference", "drag-drop", "feed-rabbit", "candy-sharing", "toy-factory", "treasure-hunt"];

const results = [];
const pass = (name, detail = "") => {
  results.push({ name, ok: true, detail });
  console.log(`  ✔ ${name}${detail ? ` – ${detail}` : ""}`);
};
const fail = (name, detail = "") => {
  results.push({ name, ok: false, detail });
  console.log(`  ✘ ${name}${detail ? ` – ${detail}` : ""}`);
};

// ---------- server ----------
async function startServer() {
  const nextBin = require.resolve("next/dist/bin/next");
  const proc = spawn(process.execPath, [nextBin, "start", "-p", String(PORT)], { cwd: root, stdio: "ignore" });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE);
      if (r.ok) return proc;
    } catch {
      /* not yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  proc.kill();
  throw new Error("server did not start – did you run `npm run build`?");
}

// ---------- helpers ----------
const settingsInit = (patch) => {
  const k = "lma-settings-v1";
  const s = JSON.parse(localStorage.getItem(k) || '{"state":{},"version":1}');
  Object.assign(s.state, patch);
  localStorage.setItem(k, JSON.stringify(s));
};

async function visible(page, selector) {
  const loc = page.locator(selector);
  const n = await loc.count();
  const out = [];
  for (let i = 0; i < n; i++) {
    const el = loc.nth(i);
    if ((await el.isVisible().catch(() => false)) && (await el.isEnabled().catch(() => false))) out.push(el);
  }
  return out;
}

/** Plays whatever game is on screen until the reward screen appears. Wrong answers are fine – the game lets children retry. */
async function autoplay(page, label) {
  const tried = new Map();
  const start = Date.now();
  for (let step = 0; step < 400; step++) {
    if (await page.locator('[data-testid="reward-screen"]').isVisible().catch(() => false)) return { ok: true, steps: step, ms: Date.now() - start };
    const click = async (el) => {
      await el.click({ timeout: 2000 }).catch(() => undefined);
      await page.waitForTimeout(180);
    };
    let acted = false;

    // the newer game styles say what the answer is on [data-kind][data-target]
    const kindEl = page.locator("[data-kind]").first();
    if (await kindEl.count()) {
      const kind = await kindEl.getAttribute("data-kind");
      const target = await kindEl.getAttribute("data-target");
      if (kind === "memory") {
        const open = page.locator('[data-testid^="mem-card-"][data-matched="false"]');
        if ((await open.count()) >= 2) {
          // first a mismatched pair (cards turn back), then the real pair
          const pa = await open.nth(0).getAttribute("data-pair");
          const other = page.locator(`[data-testid^="mem-card-"][data-matched="false"]:not([data-pair="${pa}"])`);
          if (step % 3 === 0 && (await other.count())) {
            await click(open.nth(0));
            await click(other.first());
            await page.waitForTimeout(1300);
          }
          const both = page.locator(`[data-testid^="mem-card-"][data-pair="${pa}"]`);
          await click(both.nth(0));
          await click(both.nth(1));
          await page.waitForTimeout(400);
        } else await page.waitForTimeout(400);
        acted = true;
      } else if (kind === "dot-to-dot") {
        if (step % 5 === 1) await click(page.locator('[data-testid^="dot-"]').last()); // a wrong tap now and then
        await click(page.locator(`[data-testid="dot-${target}"]`));
        acted = true;
      } else if (kind === "make-it") {
        const count = Number(await page.locator("[data-count]").first().getAttribute("data-count"));
        if (count < Number(target)) await click(page.locator('[data-testid="build-add"]'));
        else await click(page.locator('[data-testid="check"]'));
        acted = true;
      } else if (kind === "picture-pick") {
        await click(page.locator(`[data-testid="pick-${target}"]`));
        acted = true;
      } else if (kind === "rain" || kind === "peekaboo") {
        // moving targets: click through the DOM instead of waiting for them to stand still
        const btn = page.locator(`[data-testid="answer-${target}"]`).first();
        if (await btn.count()) await btn.evaluate((e) => e.click()).catch(() => undefined);
        await page.waitForTimeout(350);
        acted = true;
      } else if (["hop-next", "count-back", "skip-tens", "number-train", "tens-ones", "bigger"].includes(kind)) {
        // Hundred Pond: answer buttons (a wrong tap now and then)
        // the right answer glows (keeps moving) after two wrong taps, so click through the DOM
        const wrong = page.locator(`[data-testid^="answer-"]:not([data-testid="answer-${target}"])`).first();
        if (step % 6 === 1 && (await wrong.count())) await wrong.evaluate((e) => e.click()).catch(() => undefined);
        const btn = page.locator(`[data-testid="answer-${target}"]`).first();
        if (await btn.count()) await btn.evaluate((e) => e.click()).catch(() => undefined);
        await page.waitForTimeout(400);
        acted = true;
      } else if (kind === "keypad") {
        // older children: type the answer digit by digit
        for (const d of String(target)) await page.locator(`[data-testid="key-${d}"]`).evaluate((el) => el.click()).catch(() => undefined);
        await page.locator('[data-testid="key-ok"]').evaluate((el) => el.click()).catch(() => undefined);
        await page.waitForTimeout(400);
        acted = true;
      } else if (kind === "true-false") {
        await page.locator(`[data-testid="tf-${target}"]`).evaluate((el) => el.click()).catch(() => undefined);
        await page.waitForTimeout(400);
        acted = true;
      } else if (kind === "compare") {
        await page.locator(`[data-testid="cmp-${target}"]`).evaluate((el) => el.click()).catch(() => undefined);
        await page.waitForTimeout(400);
        acted = true;
      } else if (kind === "speed") {
        await page.locator(`[data-testid="answer-${target}"]`).first().evaluate((el) => el.click()).catch(() => undefined);
        await page.waitForTimeout(400);
        acted = true;
      } else if (kind === "pop-order") {
        const btn = page.locator(`[data-testid="bubble-${target}"]`).first();
        if (await btn.count()) await btn.evaluate((e) => e.click()).catch(() => undefined);
        await page.waitForTimeout(250);
        acted = true;
      } else if (kind === "hundred-board") {
        if (step % 6 === 1) await page.locator('[data-testid="cell-1"]').evaluate((e) => e.click()).catch(() => undefined);
        await page.locator(`[data-testid="cell-${target}"]`).evaluate((e) => e.click()).catch(() => undefined);
        await page.waitForTimeout(300);
        acted = true;
      } else if (kind === "feed" || kind === "quick-look") {
        const btn = page.locator(`[data-testid="answer-${target}"]`).first();
        if ((await btn.count()) && (await btn.isVisible())) await click(btn);
        else await page.waitForTimeout(400);
        acted = true;
      }
    }

    const fair = await visible(page, '[data-testid="fair"]');
    if (!acted && fair.length) {
      await click(fair[0]);
      acted = true;
    }
    if (!acted) {
      const groups = await visible(page, '[data-testid^="match-group-"]');
      for (const g of groups) {
        const id = await g.getAttribute("data-testid");
        const v = id.replace("match-group-", "");
        const num = page.locator(`[data-testid="match-number-${v}"]`);
        const key = `match-${v}-${step >> 4}`;
        if (tried.has(key)) continue;
        tried.set(key, 1);
        await click(g);
        await click(num);
        acted = true;
        break;
      }
    }
    if (!acted) {
      const cand = [
        ...(await visible(page, '[data-testid^="group-"]')),
        ...(await visible(page, '[data-testid^="balloon-"]')),
      ];
      for (const c of cand) {
        const id = await c.getAttribute("data-testid");
        const key = `${id}@${await page.locator('[data-testid="equation"], h1, main').first().innerText().catch(() => "")}`.slice(0, 200);
        if (tried.has(key)) continue;
        tried.set(key, 1);
        await click(c);
        acted = true;
        break;
      }
      // every tile already tried for this text: a later round repeated the question – start over
      if (!acted && cand.length) {
        const keys = [];
        for (const c of cand) {
          const id = await c.getAttribute("data-testid");
          keys.push(`${id}@${await page.locator('[data-testid="equation"], h1, main').first().innerText().catch(() => "")}`.slice(0, 200));
        }
        keys.forEach((k) => tried.delete(k));
      }
    }
    if (!acted) {
      const jar = await visible(page, '[data-testid="candy-jar"]');
      if (jar.length) {
        await click(jar[0]);
        acted = true;
      }
    }
    if (!acted) {
      const machine = await visible(page, '[data-testid="machine"]');
      if (machine.length) {
        await click(machine[0]);
        const send = await visible(page, '[data-testid="send-box"]');
        if (send.length) await click(send[0]);
        await page.waitForTimeout(400);
        acted = true;
      }
    }
    if (!acted) {
      const check = await visible(page, '[data-testid="check"]');
      const anyCheck = await page.locator('[data-testid="check"]').count();
      if (anyCheck) {
        const items = await visible(page, '[data-testid="drag-item"]');
        if (items.length) await click(items[0]);
        await page.waitForTimeout(250);
        const check2 = await visible(page, '[data-testid="check"]');
        if (check2.length) await click(check2[0]);
        await page.waitForTimeout(300);
        acted = true;
      }
      void check;
    }
    if (!acted) {
      const take = await visible(page, '[data-testid="take-item"]');
      if (take.length) {
        await click(take[0]);
        await page.waitForTimeout(300);
        acted = true;
      }
    }
    if (!acted) {
      const items = await visible(page, '[data-testid="drag-item"]');
      if (items.length) {
        await click(items[0]);
        acted = true;
      }
    }
    if (!acted) {
      const answers = await visible(page, '[data-testid^="answer-"]');
      if (answers.length) {
        const values = [];
        for (const a of answers) values.push(await a.getAttribute("data-testid"));
        const key = values.join(",");
        const done = tried.get(key) ?? [];
        const next = answers.find((_, i) => !done.includes(values[i]));
        if (next) {
          const v = values[answers.indexOf(next)];
          tried.set(key, [...done, v]);
          await click(next);
          await page.waitForTimeout(500);
        } else {
          tried.delete(key); // new round with the same choices
          await page.waitForTimeout(400);
        }
        acted = true;
      }
    }
    if (!acted) await page.waitForTimeout(400); // animations / auto steps (e.g. stars going to sleep)
  }
  await page.screenshot({ path: path.join(OUT, `stuck-${label.replace(/\W+/g, "_")}.png`) });
  return { ok: false, steps: 400, ms: Date.now() - start };
}

// ---------- main ----------
const server = await startServer();
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "msedge" });
const consoleErrors = [];
const watch = (page, where) => {
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`${where()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => consoleErrors.push(`${where()}: ${e.message}`));
};

try {
  // 1. Pages × viewports
  if (!ONLY || ONLY === "pages") {
    console.log("\n1. Pages and layouts");
    const viewports = { phone: { width: 375, height: 667, isMobile: true, hasTouch: true }, tablet: { width: 820, height: 1180, isMobile: true, hasTouch: true }, desktop: { width: 1440, height: 900, isMobile: false, hasTouch: false } };
    const pages = ["/", "/adventure", "/world/meadow", "/world/party", "/play/garden/count-add", "/play/factory/fill-groups".replace("fill-groups", "build-groups"), "/play/party/share-candies", "/games", "/games/treasure-hunt", "/games/toy-factory", "/rewards", "/parent"];
    for (const [name, vp] of Object.entries(viewports)) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
      await ctx.addInitScript(settingsInit, { unlockAll: true, voice: false, music: false });
      const page = await ctx.newPage();
      let where = "";
      watch(page, () => where);
      let overflow = [];
      for (const p of pages) {
        where = `${name} ${p}`;
        const res = await page.goto(BASE + p, { waitUntil: "networkidle" });
        if (!res || !res.ok()) fail(`${name} ${p} loads`, `HTTP ${res?.status()}`);
        await page.waitForTimeout(700);
        const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (o > 2) overflow.push(`${p} (+${o}px)`);
        if (["/", "/adventure", "/play/garden/count-add", "/games"].includes(p)) await page.screenshot({ path: path.join(OUT, `${name}${p.replace(/\//g, "_")}.png`) });
      }
      overflow.length ? fail(`${name}: no horizontal overflow`, overflow.join(", ")) : pass(`${name}: ${pages.length} pages render, no horizontal overflow`);
      await ctx.close();
    }
  }

  // 2. Play everything
  const ctx = await browser.newContext({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(settingsInit, { unlockAll: true, voice: false, music: false });
  const page = await ctx.newPage();
  let where = "";
  watch(page, () => where);
  await page.goto(BASE + "/", { waitUntil: "networkidle" });

  if (!ONLY || ONLY === "activities") {
    console.log("\n2. Every activity in every world");
    for (const [world, acts] of Object.entries(WORLDS)) {
      for (const a of acts) {
        where = `/play/${world}/${a}`;
        await page.goto(BASE + where, { waitUntil: "networkidle" });
        const r = await autoplay(page, `${world}-${a}`);
        r.ok ? pass(`${world}/${a}`, `${(r.ms / 1000).toFixed(1)}s, ${r.steps} actions`) : fail(`${world}/${a}`, "did not reach the reward screen");
      }
    }
  }
  if (!ONLY || ONLY === "games") {
    console.log("\n3. Every mini-game");
    for (const g of GAMES) {
      where = `/games/${g}`;
      await page.goto(BASE + where, { waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      const r = await autoplay(page, `game-${g}`);
      r.ok ? pass(`games/${g}`, `${(r.ms / 1000).toFixed(1)}s, ${r.steps} actions`) : fail(`games/${g}`, "did not reach the reward screen");
    }
  }

  // 3. Real touch drag (pointer events from a touchscreen)
  console.log("\n4. Touch drag and drop");
  {
    where = "touch drag";
    await page.goto(BASE + "/play/garden/drag-combine", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const cdp = await ctx.newCDPSession(page);
    const item = page.locator('[data-testid="drag-item"]').first();
    const basket = page.locator('[data-dropzone="basket"]');
    const a = await item.boundingBox();
    const b = await basket.boundingBox();
    const before = await page.locator('[data-testid="drag-item"]').count();
    const pt = (x, y) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
    const sx = a.x + a.width / 2, sy = a.y + a.height / 2, ex = b.x + b.width / 2, ey = b.y + b.height / 2;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(sx, sy) });
    for (let i = 1; i <= 12; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(sx + ((ex - sx) * i) / 12, sy + ((ey - sy) * i) / 12) });
      await page.waitForTimeout(30);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(800);
    const after = await page.locator('[data-testid="drag-item"]').count();
    after === before - 1 ? pass("touch drag: fruit dragged into the basket") : fail("touch drag", `items before ${before}, after ${after}`);
    // and with a mouse
    const item2 = page.locator('[data-testid="drag-item"]').first();
    const c = await item2.boundingBox();
    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
    await page.mouse.down();
    await page.mouse.move(ex, ey, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(800);
    const after2 = await page.locator('[data-testid="drag-item"]').count();
    after2 === after - 1 ? pass("mouse drag: fruit dragged into the basket") : fail("mouse drag", `items before ${after}, after ${after2}`);
  }

  // 4. Persistence, rewards, parent mode
  console.log("\n5. Progress, rewards and parent mode");
  {
    where = "/adventure";
    await page.goto(BASE + "/adventure", { waitUntil: "networkidle" });
    const stars = Number((await page.locator('[data-testid="star-counter"]').innerText()).trim());
    stars > 0 ? pass("stars saved after reload", `${stars} stars`) : fail("stars saved after reload", String(stars));
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("lma-progress-v1")).state);
    stored.stickers.length > 0 && stored.badges.length > 0 ? pass("stickers and badges earned", `${stored.stickers.length} stickers, ${stored.badges.length} badges, ${stored.chests} chests`) : fail("rewards earned", JSON.stringify({ s: stored.stickers, b: stored.badges }));

    where = "/rewards";
    await page.goto(BASE + "/rewards", { waitUntil: "networkidle" });
    if (stored.chests > 0) {
      await page.locator('[data-testid="open-chest"]').click({ force: true }); // it wiggles forever
      await page.waitForTimeout(1500);
      const toys = await page.evaluate(() => JSON.parse(localStorage.getItem("lma-progress-v1")).state.toys.length);
      toys > 0 ? pass("treasure chest opens and gives a toy") : fail("treasure chest", "no toy");
    }

    where = "/parent";
    await page.goto(BASE + "/parent", { waitUntil: "networkidle" });
    const q = await page.locator("#gate-title").locator("xpath=../..").innerText();
    const m = q.match(/(\d+)\s*×\s*(\d+)/);
    // wrong answer first
    await page.locator('[data-testid="gate-key-1"]').click();
    await page.locator('[data-testid="gate-key-ok"]').click();
    const stillGate = await page.locator("#gate-title").isVisible();
    stillGate ? pass("parent gate rejects a wrong answer") : fail("parent gate rejects a wrong answer");
    for (const d of String(Number(m[1]) * Number(m[2]))) await page.locator(`[data-testid="gate-key-${d}"]`).click();
    await page.locator('[data-testid="gate-key-ok"]').click();
    await page.waitForTimeout(500);
    (await page.locator('[data-testid="overview-stats"]').isVisible()) ? pass("parent gate opens the dashboard") : fail("parent gate opens the dashboard");
    for (const tab of ["math", "history", "settings", "controls", "tips", "overview"]) {
      await page.locator(`[data-testid="tab-${tab}"]`).click();
      await page.waitForTimeout(200);
    }
    await page.locator('[data-testid="tab-history"]').click();
    const rows = await page.locator('[data-testid="history"] tbody tr').count();
    rows >= 30 ? pass("activity history recorded", `${rows} rows`) : fail("activity history", `${rows} rows`);
    await page.locator('[data-testid="tab-controls"]').click();
    await page.locator('[data-testid="module-division"]').click();
    await page.goto(BASE + "/adventure", { waitUntil: "networkidle" });
    (await page.locator('[data-testid="world-party"]').count()) === 0 ? pass("parent can turn a module off") : fail("module toggle");
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("lma-settings-v1"));
      s.state.modules.division = true;
      localStorage.setItem("lma-settings-v1", JSON.stringify(s));
    });
  }

  // 5. Khmer
  console.log("\n6. Khmer language");
  {
    where = "khmer";
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator('[data-testid="lang-km"]').click();
    await page.waitForTimeout(800);
    const text = await page.locator("body").innerText();
    /[ក-៿]/.test(text) ? pass("Khmer text shown") : fail("Khmer text shown");
    const font = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => /khmer/i.test(f.family) && f.status === "loaded").map((f) => f.family);
    });
    font.length ? pass("Noto Sans Khmer font loaded", font[0]) : fail("Noto Sans Khmer font loaded");
    const lang = await page.evaluate(() => document.documentElement.lang);
    lang === "km" ? pass('html lang="km"') : fail("html lang", lang);
    await page.screenshot({ path: path.join(OUT, "khmer-welcome.png") });
    await page.goto(BASE + "/play/garden/count-add", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, "khmer-game.png") });
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator('[data-testid="lang-en"]').click();
  }

  // 6. Voice clips
  console.log("\n7. Audio assets");
  {
    const clips = ["howMany", "n3", "praise1", "game-treasureHunt", "world-garden"];
    const ok = [];
    for (const c of clips) {
      const r = await fetch(`${BASE}/sounds/voice/en/${c}.mp3`);
      if (r.ok && (r.headers.get("content-type") ?? "").includes("audio")) ok.push(c);
    }
    ok.length === clips.length ? pass("recorded English voice clips are served", ok.join(", ")) : fail("voice clips", ok.join(", "));
    const canPlay = await page.evaluate(() => new Audio().canPlayType("audio/mpeg"));
    canPlay ? pass("browser can play MP3 voice clips", canPlay) : fail("browser can play MP3");
  }

  // 7. Offline
  console.log("\n8. Offline mode (service worker)");
  {
    const octx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await octx.addInitScript(settingsInit, { unlockAll: true, voice: false });
    const op = await octx.newPage();
    where = "offline";
    watch(op, () => where);
    await op.goto(BASE + "/", { waitUntil: "networkidle" });
    await op.evaluate(() => navigator.serviceWorker.ready);
    let cached = 0;
    for (let i = 0; i < 60; i++) {
      cached = await op.evaluate(async () => {
        const keys = await caches.keys();
        let n = 0;
        for (const k of keys) n += (await (await caches.open(k)).keys()).length;
        return n;
      });
      const controlled = await op.evaluate(() => !!navigator.serviceWorker.controller);
      if (cached > 150 && controlled) break;
      await op.waitForTimeout(1000);
      if (i === 5) await op.reload({ waitUntil: "networkidle" });
    }
    cached > 150 ? pass("service worker cached the app", `${cached} files`) : fail("service worker cache", `${cached} files`);
    await octx.setOffline(true);
    const offlinePages = [
      ["/adventure", '[data-testid="world-meadow"]'],
      ["/play/forest/monkey-eats", '[data-testid="take-item"]'],
      ["/games/treasure-hunt", '[data-testid^="answer-"]'],
      ["/world/party", '[data-testid="activity-share-candies"]'],
      ["/rewards", '[data-testid="stickers"]'],
    ];
    let okCount = 0;
    for (const [p, sel] of offlinePages) {
      where = `offline ${p}`;
      await op.goto(BASE + p, { waitUntil: "load" }).catch(() => undefined);
      const shown = await op.locator(sel).first().waitFor({ timeout: 6000 }).then(() => true).catch(() => false);
      if (shown) okCount++;
      else fail(`offline: ${p}`);
    }
    if (okCount === offlinePages.length) pass("pages work offline", offlinePages.map((x) => x[0]).join(", "));
    // client-side navigation offline
    where = "offline nav";
    await op.goto(BASE + "/adventure", { waitUntil: "load" });
    await op.locator('[data-testid="world-garden"]').click();
    const navOk = await op.locator('[data-testid="activity-count-add"]').waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
    navOk ? pass("tapping through the map works offline") : fail("offline navigation");
    await op.goto(BASE + "/play/garden/count-add", { waitUntil: "load" });
    const r = await autoplay(op, "offline-play");
    r.ok ? pass("a full activity can be played offline") : fail("offline play");
    await octx.close();
  }
} finally {
  await browser.close();
  server.kill();
}

const benign = consoleErrors.filter((e) => !/net::ERR_INTERNET_DISCONNECTED|Failed to fetch|ERR_FAILED|offline/i.test(e));
console.log("\n9. Console errors");
benign.length ? fail("no console errors", `${benign.length}: ${benign.slice(0, 5).join(" | ")}`) : pass("no console errors", consoleErrors.length ? `${consoleErrors.length} expected offline network messages ignored` : "");

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed. Screenshots in test-results/`);
process.exit(failed.length ? 1 : 0);
