import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export default defineConfig({
  plugins: [
    solid(),
    {
      name: "offline-demo",
      apply: "build",
      writeBundle({ dir }) {
        const files = readdirSync(dir, { recursive: true, withFileTypes: true })
          .filter((entry) => entry.isFile() && entry.name !== "sw.js")
          .map((entry) =>
            join(entry.parentPath, entry.name)
              .slice(dir.length + 1)
              .replaceAll("\\", "/"),
          )
          .sort();
        const hash = createHash("sha256");
        for (const file of files) hash.update(readFileSync(join(dir, file)));
        const cacheName = "hamamatsu-" + hash.digest("hex").slice(0, 12);
        writeFileSync(
          join(dir, "sw.js"),
          `
const cacheName = ${JSON.stringify(cacheName)};
const assets = ${JSON.stringify(["/", ...files.map((file) => "/" + file)])};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('hamamatsu-') && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    if (event.request.mode === 'navigate') {
      try {
        const fresh = await fetch(event.request);
        if (fresh.ok) return fresh;
      } catch {
        // Keep the installed storefront available when the browser is offline.
      }
      return (await cache.match('/')) || Response.error();
    }
    const cached = await cache.match(event.request);
    return cached || fetch(event.request);
  }));
});
`,
        );
      },
    },
  ],
});
