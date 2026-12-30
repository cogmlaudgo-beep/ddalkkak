/* 한 판의 파일을 통째로 받아 두고, 그다음부터는 받아 둔 것만 써요. 새 판은 뒤에서 받아 두었다가 다음에 열 때 바꿔요. */
const V = "b37d98ea930b", FILES = ["./", "0.bin", "1.bin", "10.bin", "11.bin", "12.bin", "13.bin", "14.bin", "15.bin", "16.bin", "17.bin", "18.bin", "2.bin", "3.bin", "4.bin", "5.bin", "6.bin", "7.bin", "8.bin", "9.bin", "f0.woff2", "f1.woff2", "f2.woff2", "icon180.png", "icon512.png", "manifest.json", "meta.json", "shell.js"], PRE = "ddalkkak-";
self.addEventListener("install", e => e.waitUntil(caches.open(PRE + V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== PRE + V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("message", e => { if (e.data === "go") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  /* 그림은 한 번 본 것을 따로 두고 판이 바뀌어도 다시 받지 않아요 */
  if (/\/g\/[0-9a-f]{20}\.bin$/.test(new URL(e.request.url).pathname)) { e.respondWith(caches.open("ddimg").then(async c => { const h = await c.match(e.request); if (h) return h; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()).catch(() => {}); return r; })); return; }
  e.respondWith(caches.open(PRE + V).then(c => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
