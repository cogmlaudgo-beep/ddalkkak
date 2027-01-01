/* 한 판의 파일을 통째로 받아 두고, 그다음부터는 받아 둔 것만 써요. 새 판은 뒤에서 받아 두었다가 다음에 열 때 바꿔요. */
const V = "95f57d3cbd77", FILES = ["./", "0.bin", "1.bin", "10.bin", "11.bin", "12.bin", "13.bin", "14.bin", "15.bin", "16.bin", "17.bin", "18.bin", "2.bin", "3.bin", "4.bin", "5.bin", "6.bin", "7.bin", "8.bin", "9.bin", "f0.woff2", "f1.woff2", "f2.woff2", "icon180.png", "icon512.png", "manifest.json", "meta.json", "shell.js"], PRE = "ddalkkak-";
self.addEventListener("install", e => e.waitUntil(caches.open(PRE + V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== PRE + V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("message", e => { if (e.data === "go") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  /* 그림은 한 번 본 것을 따로 두고 판이 바뀌어도 다시 받지 않아요 */
  if (/\/g\/[0-9a-f]{20}\.bin$/.test(new URL(e.request.url).pathname)) { e.respondWith(caches.open("ddimg").then(async c => { const h = await c.match(e.request); if (h) return h; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()).catch(() => {}); return r; })); return; }
  e.respondWith(caches.open(PRE + V).then(c => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
/* 알림: 신호에는 내용이 없고, 앱이 이 기기에 적어 둔 오늘 상태(ddpush)를 보고 여기서 글을 만들어요. 신호가 오면 꼭 하나는 띄워야 해요(안 띄우면 아이폰이 알림을 꺼요) */
function hoya(s, now) {
  const d = Math.floor((now - now.getTimezoneOffset() * 60000) / 864e5), nt = now.getHours() >= 17, nm = (s && s.nm) || "호랑이", c = nm.charCodeAt(nm.length - 1), ga = nm + (c >= 44032 && c <= 55203 && (c - 44032) % 28 ? "이" : "가");
  if (!s) return [`${ga} 기다려요`, "딸깍 한 번이면 돼요. 다섯 문제예요."];
  const L = s.d === d ? s.L || [] : [], left = L.filter(x => !x[1]).map(x => x[0]), gap = s.last ? d - s.last : 0;
  if (L.length && !left.length) return ["오늘 등불을 모두 켰어요", nt ? "수고했어요. 이제 푹 쉬어요." : "벌써 다 했네요. 남은 하루는 편하게 보내요."];
  if (L.length > left.length) return [`오늘 등불이 ${left.length}개 남았어요`, nt ? `힘이 남으면 '${left[0]}'까지 해 봐요. 여기서 쉬어도 괜찮아요.` : `다음 차례: ${left[0]}`];
  if (gap >= 3) return [`${ga} 보고 싶어 해요`, "오늘은 딸깍 한 번만 해도 돼요. 다시 이어 가면 돼요."];
  if (s.due > 0) return [`${ga} 기다려요`, s.due > 30 ? "돌아온 복습부터 딸깍 한 번 해 볼까요?" : `돌아온 복습이 ${s.due}개예요. 딸깍 한 번부터 시작해요.`];
  return [`${ga} 기다려요`, nt ? "자기 전에 딸깍 한 번만 해요. 다섯 문제예요." : "오늘 첫 등불을 켜 볼까요? 딸깍 한 번이면 돼요."];
}
self.addEventListener("push", e => e.waitUntil((async () => { let s = null, t; try { s = await (await (await caches.open("ddpush")).match("state")).json(); } catch (x) {} try { t = hoya(s, new Date()); } catch (x) { t = hoya(null, new Date()); } return self.registration.showNotification(t[0], { body: t[1], tag: "hoya", icon: "icon180.png", lang: "ko" }); })()));
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(w => w[0] ? w[0].focus() : self.clients.openWindow("./"))); });
