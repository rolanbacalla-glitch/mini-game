const CACHE_VERSION = "v1";
const PAGE_CACHE = `coffee-break-pages-${CACHE_VERSION}`;
const STATIC_CACHE = `coffee-break-static-${CACHE_VERSION}`;
const ASSET_CACHE = `coffee-break-assets-${CACHE_VERSION}`;
const ACTIVE_CACHES = new Set([PAGE_CACHE, STATIC_CACHE, ASSET_CACHE]);

const PRECACHE_PAGES = [
  "/",
  "/chess",
  "/draughts",
  "/connect-4",
  "/loom-and-latch",
  "/chroma-calm",
  "/cause-and-effect",
  "/offline",
];

const PRECACHE_ASSETS = [
  "/manifest.webmanifest",
  "/icon.svg",
  "/pwa-192x192.png",
  "/pwa-512x512.png",
  "/pwa-maskable-512x512.png",
  "/apple-touch-icon.png",
  "/favicon.ico",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const [pageCache, assetCache] = await Promise.all([
        caches.open(PAGE_CACHE),
        caches.open(ASSET_CACHE),
      ]);

      await Promise.allSettled([
        ...PRECACHE_PAGES.map(async (url) => {
          const response = await fetch(url, { cache: "reload" });
          if (response.ok) {
            await pageCache.put(url, response);
          }
        }),
        ...PRECACHE_ASSETS.map(async (url) => {
          const response = await fetch(url, { cache: "reload" });
          if (response.ok) {
            await assetCache.put(url, response);
          }
        }),
      ]);

      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("coffee-break-") && !ACTIVE_CACHES.has(key))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    /\.(?:js|css|woff2?|ttf|otf|png|jpe?g|webp|svg|ico)$/i.test(pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.headers.has("range")) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/webpack-hmr")) return;
  if (url.pathname === "/sw.js") return;

  // 1. Hashed Next.js static bundles: Cache-First
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) {
          cache.put(request, response.clone());
        }
        return response;
      })()
    );
    return;
  }

  // 2. App icons & static media: Stale-While-Revalidate
  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE);
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response.ok) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        const fresh = await networkPromise;
        return fresh || Response.error();
      })()
    );
    return;
  }

  // 3. Manifest: Network-First with Cache Fallback
  if (url.pathname === "/manifest.webmanifest") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE);
        try {
          const response = await fetch(request);
          if (response.ok) {
            cache.put(url.pathname, response.clone());
          }
          return response;
        } catch {
          const cached = await cache.match(url.pathname);
          return cached || Response.error();
        }
      })()
    );
    return;
  }

  // 4. Next.js App Router RSC payload fetches: Network-First, never substitute HTML
  const isRscRequest =
    request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
  if (isRscRequest) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGE_CACHE);
        try {
          const response = await fetch(request);
          const contentType = response.headers.get("content-type") || "";
          if (response.ok && !contentType.includes("text/html")) {
            cache.put(request.url, response.clone());
          }
          return response;
        } catch {
          const cached = await cache.match(request.url);
          if (cached) return cached;
          return Response.error();
        }
      })()
    );
    return;
  }

  // 5. HTML page navigations: Network-First with clean route & offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGE_CACHE);
        try {
          const response = await fetch(request);
          const contentType = response.headers.get("content-type") || "";
          if (response.ok && contentType.includes("text/html")) {
            cache.put(url.pathname, response.clone());
          }
          return response;
        } catch {
          return (
            (await cache.match(url.pathname)) ||
            (await cache.match("/")) ||
            (await cache.match("/offline")) ||
            Response.error()
          );
        }
      })()
    );
  }
});
