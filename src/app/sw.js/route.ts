/**
 * Service worker, generated at build time so its contents (and cache name) change with every build.
 * Strategy:
 *  - install: precache every page + the JS/CSS/fonts those pages reference + voice clips + icons
 *  - pages: network first (fresh when online), cached copy when offline
 *  - /_next/static: cache first (immutable, hashed files)
 *  - everything else same-origin: stale-while-revalidate
 */
import { WORLDS } from "@/data/worlds";
import { GAMES } from "@/data/games";
import voice from "@/data/voice-manifest.json";

export const dynamic = "force-static";

const BUILD = `${Date.now().toString(36)}`;

const routes = [
  "/",
  "/adventure",
  "/games",
  "/rewards",
  "/parent",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/icons/icon.svg",
  ...WORLDS.map((w) => `/world/${w.id}`),
  ...WORLDS.flatMap((w) => w.activities.map((a) => `/play/${w.id}/${a.id}`)),
  ...GAMES.map((g) => `/games/${g.id}`),
  ...Object.entries(voice as Record<string, string[]>).flatMap(([lang, ids]) => ids.map((id) => `/sounds/voice/${lang}/${id}.mp3`)),
];

const source = `
const CACHE = "lma-${BUILD}";
const PRECACHE = ${JSON.stringify(routes)};
const ASSET_RE = /\/_next\/static\/[^"'\s\\)]+/g;

async function precache() {
  const cache = await caches.open(CACHE);
  const assets = new Set();
  const queue = [...PRECACHE];
  async function worker() {
    while (queue.length) {
      const url = queue.shift();
      try {
        const res = await fetch(url, { cache: "no-cache", credentials: "same-origin" });
        if (!res.ok) continue;
        const type = res.headers.get("content-type") || "";
        if (type.includes("text/html") || type.includes("text/css") || url.endsWith(".js")) {
          const text = await res.clone().text();
          for (const m of text.match(ASSET_RE) || []) {
            if (!assets.has(m)) { assets.add(m); queue.push(m); }
          }
        }
        await cache.put(url, res);
      } catch (e) { /* keep going – a missing file must not break install */ }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("lma-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function timeout(ms) { return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)); }

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // React Server Component payloads: network only. If offline, fail so the router does a full page load (served from cache).
  if (req.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) {
    event.respondWith(fetch(req).catch(() => Response.error()));
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await Promise.race([fetch(req), timeout(4000)]);
        if (res && res.ok) cache.put(url.pathname, res.clone());
        return res;
      } catch {
        return (await cache.match(url.pathname)) || (await cache.match(url.pathname.replace(/\/$/, ""))) || (await cache.match("/")) || Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
      return res;
    })));
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: url.pathname.startsWith("/sounds/") });
    const network = fetch(req).then((res) => {
      if (res.ok && res.type === "basic") cache.put(req, res.clone());
      return res;
    }).catch(() => hit || Response.error());
    return hit || network;
  })());
});
`;

export function GET() {
  return new Response(source, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Service-Worker-Allowed": "/",
    },
  });
}
