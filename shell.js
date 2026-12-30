/* 잠긴 게임을 여는 껍데기: 비밀번호로 열쇠를 만들어 이 기기에만 두고, 파일을 풀어 실행해요. 비밀번호나 기록은 밖으로 보내지 않아요. */
(() => {
  const $ = id => document.getElementById(id), LK = "hgw-pwa-key", say = m => { const p = document.querySelector("#lk .m"); if (p) p.textContent = m; };
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const home = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  let key = null, meta = null;
  const grab = async f => { const r = await fetch(f); if (!r.ok) throw new Error("파일 " + f); return r; };
  /* 파일마다 앞 12바이트는 iv, 나머지는 AES-GCM으로 잠근 gzip */
  async function open(name) {
    const u = new Uint8Array(await (await grab(meta.f[name])).arrayBuffer());
    const z = await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12), additionalData: new TextEncoder().encode(name) }, key, u.subarray(12));
    return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  }
  /* 개인 열쇠(pk)는 비밀번호로 잠겨 있고 판이 바뀌어도 그대로예요. 판마다 새로 만든 파일 열쇠는 이 개인 열쇠로 얻어요 */
  async function use(pk) {
    const C = { name: "ECDH", namedCurve: "P-256" }, me = await crypto.subtle.importKey("pkcs8", pk, C, false, ["deriveBits"]), ep = await crypto.subtle.importKey("raw", un(meta.eph), C, false, []);
    const h = await crypto.subtle.importKey("raw", await crypto.subtle.deriveBits({ name: "ECDH", public: ep }, me, 256), "HKDF", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: un(meta.eph), info: new TextEncoder().encode("ddalkkak") }, h, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  }
  /* 한글 자판으로 친 글자는 같은 자리의 영어로, 전각 글자는 보통 글자로 바꾸고 영어와 숫자만 남겨요 */
  const KC = "r R rt s sw sg e E f fr fa fq ft fx fv fg a q Q qt t T d w W c z x v g k o i O j p u P h hk ho hl y n nj np nl b m ml l".split(" "), KI = "r R s e E f a q Q t T d w W c z x v g".split(" "), KF = ["", ..."r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g".split(" ")];
  const keys = t => [...String(t).normalize("NFKC").normalize("NFC")].map(c => { const n = c.charCodeAt(0), s = n - 0xAC00; if (n >= 0x3131 && n <= 0x3163) return KC[n - 0x3131]; if (n >= 0x1100 && n <= 0x1112) return KI[n - 0x1100]; if (n >= 0x1161 && n <= 0x1175) return KC[30 + n - 0x1161]; return s >= 0 && s < 11172 ? KI[s / 588 | 0] + KC[30 + ((s % 588) / 28 | 0)] + KF[s % 28] : c; }).join("").toLowerCase().replace(/[^a-z0-9]/g, "");
  async function derive(pw) {
    const m = await crypto.subtle.importKey("raw", new TextEncoder().encode(keys(pw)), "PBKDF2", false, ["deriveBits"]);
    const k = await crypto.subtle.importKey("raw", await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: un(meta.salt), iterations: meta.n }, m, 256), "AES-GCM", false, ["decrypt"]);
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: un(meta.iv) }, k, un(meta.box));
  }
  function runJs(t) { const s = document.createElement("script"); s.textContent = t; document.body.appendChild(s); }
  /* 그림: 볼 때 하나씩 받아 풀어요. 열쇠(HGIK)와 이름표(HGINS)는 잠긴 gi_*.js 안에 있어요 */
  let ik = null;
  window.HGIMG = async i => {
    const u = new Uint8Array(await (await grab(`g/${HGINS[i]}.bin`)).arrayBuffer()); ik = ik || await crypto.subtle.importKey("raw", un(HGIK), "AES-GCM", false, ["decrypt"]);
    return URL.createObjectURL(new Blob([await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12) }, ik, u.subarray(12))], { type: "image/webp" }));
  };
  async function start() {
    const p = JSON.parse(await open("page"));
    window.HGVER = meta.at; window.HGLOAD = async src => runJs(await open(src));
    $("lkcss").remove(); const c = document.createElement("style"); c.textContent = p.css; document.head.appendChild(c);
    document.body.innerHTML = p.body; runJs(p.js);
  }
  /* 새 판이 받아져 있으면 게임을 열기 전에 바꿔요 */
  async function worker() {
    if (!("serviceWorker" in navigator)) return null;
    const had = !!navigator.serviceWorker.controller, reg = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
    if (had && reg.waiting) { await new Promise(ok => { navigator.serviceWorker.addEventListener("controllerchange", ok, { once: true }); reg.waiting.postMessage("go"); setTimeout(ok, 3000); }); location.reload(); await new Promise(() => {}); }
    /* 앱을 끄지 않고 돌아왔을 때도 새 판을 찾고, 받아 둔 것이 있으면 첫 화면에서만 바꿔요(문제를 푸는 중에는 그대로) */
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      if (reg.waiting && !window.PART_LOADED && document.querySelector(".lobby") && !document.getElementById("mvin")) { location.reload(); return; }
      reg.update().catch(() => {});
    });
    return reg;
  }
  const saved = () => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(ok => setTimeout(() => ok(false), 90000))]);
  function ask(msg) {
    $("lk").innerHTML = `<p>비밀번호를 한 번만 넣으면 이 기기에서는 다시 묻지 않아요.</p><form><input id="pw" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="비밀번호" placeholder="비밀번호"><button type="button" class="sub" aria-pressed="false">글자 보기</button><button>열기</button></form><p class="m" role="status"></p>`;
    say(msg || "");
    const eye = document.querySelector("#lk .sub"); eye.addEventListener("click", () => { const on = $("pw").type === "password"; $("pw").type = on ? "text" : "password"; eye.textContent = on ? "글자 숨기기" : "글자 보기"; eye.setAttribute("aria-pressed", on); });
    document.querySelector("#lk form").addEventListener("submit", async e => {
      e.preventDefault(); const v = $("pw").value; if (!v.trim()) return; const bt = document.querySelector("#lk form button:not(.sub)"); bt.disabled = true; say("확인하는 중이에요…");
      let raw;
      try { raw = await derive(v); }
      catch (x) { bt.disabled = false; const n = keys(v).length; say(n === 16 ? "비밀번호가 맞지 않아요. '글자 보기'를 눌러 한 글자씩 견줘 보세요." : `비밀번호가 맞지 않아요. 줄표를 빼고 16글자인데 지금은 ${n}글자예요.`); return; }
      try { key = await use(raw); } catch (x) { key = null; bt.disabled = false; say("비밀번호는 맞는데 열지 못했어요. 이 화면을 찍어 보내 주세요. (" + (x && x.name) + ")"); return; }
      try { localStorage.setItem(LK, JSON.stringify({ s: meta.salt, k: b64(raw) })); } catch (x) {}
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (x) {}
      say("인터넷 없이도 열리게 내려받는 중이에요…");
      const ok = "serviceWorker" in navigator && await saved();
      $("lk").innerHTML = `<p>${ok ? "모두 내려받았어요. 이제 인터넷 없이도 열려요." : "내려받기가 끝나지 않았어요. 인터넷이 되는 곳에서 한 번 더 열어 주세요."}</p><button>시작하기</button><p class="m" role="status"></p>`;
      document.querySelector("#lk button").addEventListener("click", go);
    });
  }
  async function go() { say("여는 중이에요…"); try { await start(); } catch (e) { say("파일을 열지 못했어요. 인터넷에 연결한 뒤 다시 열어 주세요."); } }
  function guide() {
    $("lk").innerHTML = `<p>아이폰 홈 화면에 추가하면 앱처럼 쓸 수 있어요.</p><ol><li>사파리의 <b>공유</b> 단추를 눌러요.</li><li><b>홈 화면에 추가</b>를 골라요.</li><li>홈 화면에 생긴 아이콘으로 열어 비밀번호를 넣어요.</li></ol><button class="sub">추가하지 않고 여기서 열기</button><p class="m" role="status"></p>`;
    document.querySelector("#lk button").addEventListener("click", () => enter());
  }
  async function enter() {
    let s = null; try { s = JSON.parse(localStorage.getItem(LK) || "null"); } catch (e) {}
    if (s && s.s === meta.salt) { key = await use(un(s.k)); await go(); return; }
    ask(s ? "비밀번호가 바뀌었어요. 새 비밀번호를 넣어 주세요. 기록은 그대로 있어요." : "");
  }
  (async () => {
    if (!window.crypto || !crypto.subtle || typeof DecompressionStream === "undefined") { say("이 기기에서는 열 수 없어요. 아이폰을 iOS 16.4 이상으로 업데이트해 주세요."); return; }
    try { await worker(); } catch (e) {}
    try { meta = await (await grab("meta.json")).json(); } catch (e) { say("인터넷에 연결한 뒤 다시 열어 주세요."); return; }
    let has = false; try { has = !!localStorage.getItem(LK); } catch (e) {}
    if (ios && !home && !has) guide(); else await enter();
  })();
})();
