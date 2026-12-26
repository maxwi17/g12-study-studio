// Think Education (သင့်ပညာရေး) — Offline Study Service Worker
const CACHE_NAME = "think-ed-g12-v4";
const CORE_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./brand/think-education-logo.png",
  "./brand/think-education-symbol.png",
  "./brand/icon-192.png",
  "./brand/icon-512.png",
  "./brand/think-theme.css",
  "./brand/think-theme.js",
];

const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Offline — Think Education (သင့်ပညာရေး)</title>
<style>
  body { margin: 0; font-family: Inter, "Noto Sans Myanmar", system-ui, sans-serif; background: #F1F8F3; color: #16251F; display: grid; place-items: center; min-height: 100vh; padding: 20px; }
  .card { max-width: 460px; background: #FFFFFF; border: 1px solid #D6E6DC; border-radius: 18px; padding: 28px; text-align: center; box-shadow: 0 8px 24px rgba(22,37,31,0.08); }
  .pill { display: inline-block; background: #C9F445; color: #16251F; font-weight: 700; font-size: 12px; padding: 4px 12px; border-radius: 999px; margin-bottom: 12px; }
  h1 { color: #064E3B; font-size: 20px; margin: 0 0 10px; }
  p { color: #3E544B; font-size: 14.5px; line-height: 1.65; margin: 0 0 14px; }
  button { background: #064E3B; color: #FFFFFF; border: 0; border-radius: 10px; padding: 10px 18px; font: inherit; font-weight: 600; cursor: pointer; }
</style>
</head>
<body>
  <div class="card">
    <div class="pill">Offline Mode · အင်တာနက်မရှိပါ</div>
    <h1>This lesson is not saved offline yet</h1>
    <p>Open the <strong>Offline App</strong> menu while connected to Wi-Fi to save this subject for offline study, or go back to view your already-saved lessons.</p>
    <p>ဤသင်ခန်းစာကို အင်တာနက်မရှိချိန် ဖတ်ရန် မသိမ်းရသေးပါ။ အင်တာနက်ရှိချိန်တွင် Offline App ခလုတ်မှတစ်ဆင့် ဘာသာရပ်အလိုက် ကြိုတင်သိမ်းဆည်းထားနိုင်ပါသည်။</p>
    <button onclick="history.back()">Go Back · နောက်သို့</button>
  </div>
</body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFont =
    url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com";

  if (!isSameOrigin && !isGoogleFont) return;

  // Google Fonts: Cache-first for instant offline font rendering
  if (isGoogleFont) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => cached || Response.error());
      })
    );
    return;
  }

  // Same-origin app shell, JS/CSS bundles, images, and Grade 12 HTML lessons:
  // Network-first when online (so students always get latest fixes), instant cache fallback when offline.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;

        // If requesting root navigation while offline, serve cached index.html
        if (req.mode === "navigate") {
          const isSubpage = /\/(PHYSICS|CHEMISTRY|MATHEMATICS|BIOLOGY|ENGLISH|MYANMAR)\//i.test(
            url.pathname
          );
          if (!isSubpage) {
            const shell = await caches.match("./index.html");
            if (shell) return shell;
          }
          return new Response(OFFLINE_FALLBACK_HTML, {
            status: 200,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }
        return Response.error();
      })
  );
});
