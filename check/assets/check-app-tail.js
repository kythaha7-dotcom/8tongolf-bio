/* 8tongolf.com/check/ 외부 스크립트 (본문 2/2 — 결과 임팩트 연출 + 인트로 바로 시작 · 2026-12-27 · check/index.html 인라인 <script> 블록 2개를 문서 순서 그대로 외부화)
   v3(2026-12-27): 결과 하단 인사이트(요약 | 내 체크 | 교정 순서 탭 · MY SWING TYPE 레이더) 제거 — 인사이트 IIFE 삭제 */

/* ══ 결과 축하·번개·임팩트 연출 1~19 (사이트 전용 · 2026-12-27 로컬 시안) ══
   1) 화이트→골드 플래시 2) 볼 궤적 골드 번개 3) 6/6 크림슨 왁스 씰 4) 혼합형 충돌 스파크 5) 카운트업 슬롯
   6) 골드 포일 컨페티 7) 진동 2단 콤보 8) WebAudio 티샷(기본 무음) 9) 빛 스윕 10) 다시 재생 + 자동 페이드
   11) 1~2px 마이크로 셰이크 12) 레이저 테두리 1바퀴 13) 쇼크웨이브 2겹 14) 타이틀 복호화 15) 과녁 록온
   16) 잔상 슬로모션 17) 카드 3D 플립 18) 금가루 부유(6개) 19) 타입별 번개 톤 분리
   제외: 20) 15초 녹화/루프 · 연습장/혼자연습 기능 전부 */
(function () {
  "use strict";
  var RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var LOW = false;
  try {
    LOW = !!((navigator.deviceMemory && navigator.deviceMemory <= 2) ||
             (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
             (navigator.connection && navigator.connection.saveData));
  } catch (e) {}
  var LITE = RM || LOW;
  var SOUND_KEY = "uxm_sound";
  var soundOn = false;
  try { soundOn = localStorage.getItem(SOUND_KEY) === "1"; } catch (e) {}
  var host = document.getElementById("uxmImpact");
  var timers = [];
  var lastKind = null;
  var lastMeta = null;
  var seqStart = 0;

  function clearTimers() { for (var i = 0; i < timers.length; i++) { clearTimeout(timers[i]); clearInterval(timers[i]); } timers = []; }
  function T(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function vib(ms) { try { if (navigator && typeof navigator.vibrate === "function") navigator.vibrate(ms); } catch (e) {} }
  window.__uxmVib = vib;

  /* 8) WebAudio 티샷 임팩트 — 0.4초 · 외부 mp3 0B */
  var ac = null;
  function playTeeShot() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ac) ac = new AC();
      if (ac.state === "suspended" && ac.resume) { try { ac.resume(); } catch (e) {} }
      var t0 = ac.currentTime + 0.01;
      var dur = 0.08, sr = ac.sampleRate, n = Math.floor(sr * dur);
      var buf = ac.createBuffer(1, n, sr), data = buf.getChannelData(0);
      for (var i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
      var src = ac.createBufferSource(); src.buffer = buf;
      var bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(2400, t0); bp.Q.setValueAtTime(0.9, t0);
      var ng = ac.createGain(); ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.45, t0 + 0.006);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp); bp.connect(ng); ng.connect(ac.destination); src.start(t0); src.stop(t0 + dur + 0.02);
      var o = ac.createOscillator(), og = ac.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(180, t0); o.frequency.exponentialRampToValueAtTime(70, t0 + 0.2);
      og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(0.30, t0 + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
      o.connect(og); og.connect(ac.destination); o.start(t0); o.stop(t0 + 0.32);
      var enc = [1244, 1661];
      for (var k = 0; k < 2; k++) {
        var o2 = ac.createOscillator(), g2 = ac.createGain();
        o2.type = "triangle"; o2.frequency.setValueAtTime(enc[k], t0 + 0.02);
        g2.gain.setValueAtTime(0.0001, t0 + 0.02);
        g2.gain.exponentialRampToValueAtTime(k ? 0.045 : 0.07, t0 + 0.03);
        g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38 + k * 0.02);
        o2.connect(g2); g2.connect(ac.destination); o2.start(t0 + 0.02); o2.stop(t0 + 0.42);
      }
      window.__uxmSoundPlayed = Date.now();
    } catch (e) {}
  }

  /* r21.2c — 스탬프 동기 Web Audio 합성 (로딩 0ms · 0KB)
     0.00s ~ 0.62s '샤샤라락' 스핀: 하이-미드 밴드패스 노이즈 스위프 + 메탈 틱 5연타
     ~0.62s 착지 '뚱/쾅!': 110→42Hz 서브 덤프 + 짧은 우드/왁스 타격 어택 + 은은한 샴페인/메탈 울림(0.3s) */
  function playStampSound() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { window.__uxmStampSound = { at: Date.now(), skipped: "no-audio" }; return; }
      window.__uxmStampSound = { at: Date.now(), spin: [0, 880], impact: 880, soundOn: true };
      if (!ac) ac = new AC();
      if (ac.state === "suspended" && ac.resume) { try { ac.resume(); } catch (e) {} }
      var t0 = ac.currentTime + 0.01, sr = ac.sampleRate;
      /* ① 스핀 0 ~ 0.62s — 필터 노이즈 스위프 */
      var dur = 0.88, n = Math.floor(sr * dur), buf = ac.createBuffer(1, n, sr), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) { var p = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(p, 1.5) * Math.pow(1 - p, 0.35); }
      var src = ac.createBufferSource(); src.buffer = buf;
      var bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.setValueAtTime(1.7, t0);
      bp.frequency.setValueAtTime(760, t0); bp.frequency.exponentialRampToValueAtTime(3600, t0 + 0.86);
      var ng = ac.createGain(); ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.15, t0 + 0.46);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.88);
      src.connect(bp); bp.connect(ng); ng.connect(ac.destination); src.start(t0); src.stop(t0 + 0.90);
      /* ①b 메탈 틱 5연타 (샤샤라락) */
      var ticks = [0.07, 0.24, 0.42, 0.58, 0.74];
      for (var k2 = 0; k2 < ticks.length; k2++) {
        var ot = ac.createOscillator(), gt = ac.createGain();
        ot.type = "triangle"; ot.frequency.setValueAtTime(2050 + k2 * 150, t0 + ticks[k2]);
        gt.gain.setValueAtTime(0.0001, t0 + ticks[k2]);
        gt.gain.exponentialRampToValueAtTime(0.045 + k2 * 0.008, t0 + ticks[k2] + 0.008);
        gt.gain.exponentialRampToValueAtTime(0.0001, t0 + ticks[k2] + 0.095);
        ot.connect(gt); gt.connect(ac.destination); ot.start(t0 + ticks[k2]); ot.stop(t0 + ticks[k2] + 0.12);
      }
      /* ② 착지 0.62s — 서브 덤프 110→42Hz */
      var ti = t0 + 0.88;
      var so = ac.createOscillator(), sg = ac.createGain();
      so.type = "sine"; so.frequency.setValueAtTime(110, ti); so.frequency.exponentialRampToValueAtTime(42, ti + 0.16);
      sg.gain.setValueAtTime(0.0001, ti); sg.gain.exponentialRampToValueAtTime(0.46, ti + 0.008);
      sg.gain.exponentialRampToValueAtTime(0.0001, ti + 0.26);
      so.connect(sg); sg.connect(ac.destination); so.start(ti); so.stop(ti + 0.30);
      /* ②b 우드/왁스 타격 어택 (짧은 로우패스 노이즈) */
      var an = Math.floor(sr * 0.06), ab = ac.createBuffer(1, an, sr), ad = ab.getChannelData(0);
      for (var j = 0; j < an; j++) ad[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / an, 3.4);
      var as = ac.createBufferSource(); as.buffer = ab;
      var al = ac.createBiquadFilter(); al.type = "lowpass"; al.frequency.setValueAtTime(1900, ti);
      var ag = ac.createGain(); ag.gain.setValueAtTime(0.30, ti); ag.gain.exponentialRampToValueAtTime(0.0001, ti + 0.07);
      as.connect(al); al.connect(ag); ag.connect(ac.destination); as.start(ti); as.stop(ti + 0.08);
      /* ②c 은은한 샴페인/메탈 울림 (0.3s 페이드아웃) */
      var enc = [1480, 2220, 2960];
      for (var k = 0; k < enc.length; k++) {
        var o2 = ac.createOscillator(), g2 = ac.createGain();
        o2.type = "sine"; o2.frequency.setValueAtTime(enc[k], ti);
        g2.gain.setValueAtTime(0.0001, ti); g2.gain.exponentialRampToValueAtTime(0.034 / (k + 1), ti + 0.01);
        g2.gain.exponentialRampToValueAtTime(0.0001, ti + 0.32);
        o2.connect(g2); g2.connect(ac.destination); o2.start(ti); o2.stop(ti + 0.34);
      }
      window.__uxmStampSound = { at: Date.now(), spin: [0, 880], impact: 880, soundOn: true };
    } catch (e) {}
  }
  function warmAudio() { try { if (!soundOn) return; var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; if (!ac) ac = new AC(); if (ac.state === "suspended" && ac.resume) ac.resume(); } catch (e) {} }
  try { document.addEventListener("pointerdown", warmAudio, { passive: true }); document.addEventListener("click", warmAudio, { passive: true }); } catch (e) {}
  window.__uxmStampSoundInfo = function () { return { soundOn: soundOn, played: window.__uxmStampSound || null }; };

  function readKind() {
    var els = document.querySelectorAll("#resStamps .score-strip .sc");
    if (!els || els.length < 6) return "mixed";
    var o = 0;
    for (var i = 0; i < 6; i++) if (els[i].classList.contains("one")) o++;
    return o === 6 ? "pure-one" : (o === 0 ? "pure-two" : "mixed");
  }
  function readCounts() {
    var els = document.querySelectorAll("#resStamps .score-strip .sc");
    var o = 0, t = 0;
    if (els) for (var i = 0; i < 6 && i < els.length; i++) { if (els[i].classList.contains("one")) o++; else if (els[i].classList.contains("two")) t++; }
    return { o: o, t: t };
  }

  /* 14) 타이틀 복호화(스크램블) 등장 */
  var scrambler = null;
  function scrambleTitle(ms) {
    var el = document.getElementById("resTitle");
    if (!el || RM) return;
    var prev = el.innerHTML;
    var chars = "■▮▯#★◆01%〓";
    var t0 = 0;
    try { t0 = performance.now(); } catch (e) { t0 = Date.now(); }
    var iv = setInterval(function () {
      var now = 0; try { now = performance.now(); } catch (e) { now = Date.now(); }
      var p = (now - t0) / ms;
      if (p >= 1 || !document.getElementById("screen-result") || document.getElementById("screen-result").hidden) {
        clearInterval(iv); el.innerHTML = prev; scrambler = null; return;
      }
      var s = "", len = 5 + Math.floor(Math.random() * 3);
      for (var i = 0; i < len; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
      el.textContent = s;
    }, 46);
    scrambler = function () { clearInterval(iv); el.innerHTML = prev; scrambler = null; };
    timers.push(iv);
  }

  /* ── 2026-12-27 프로님 지시: 화면을 덮는 100% 카드 · 번개 · 과녁 · 별도 원형 6/6 도장 완전 삭제.
     왁스 씰 원래 자리(결과 히어로 씰 열)에서만 '꽝!' 도장 찍힘 모션 + 얇은 골드 링 파동. ── */
  function playSealStamp(kind) {
    var col = document.getElementById("resHeroSeal");
    var hero = document.getElementById("resHero");
    if (!col || col.hidden) return false;
    var img = col.querySelector(".seal-img");
    if (!img) return false;
    var ring = col.querySelector(".uxm-seal-ring");
    if (!ring) { ring = document.createElement("span"); ring.className = "uxm-seal-ring"; ring.setAttribute("aria-hidden", "true"); col.appendChild(ring); }
    /* r21.2c — 방사형 글로우(.uxm-seal-glow) 삭제 · 얇고 선명한 충격파 링 1개만 (0.62s 착지 순간 확산) */
    try {
      var cr = col.getBoundingClientRect(), ir = img.getBoundingClientRect();
      if (cr.width && ir.width) {
        var cx = (ir.left + ir.width / 2 - cr.left) + "px", cy = (ir.top + ir.height / 2 - cr.top) + "px";
        ring.style.left = cx; ring.style.top = cy;
        var sz = Math.round(ir.width * 1.02);
        ring.style.width = sz + "px"; ring.style.height = sz + "px"; ring.style.margin = (-sz / 2) + "px 0 0 " + (-sz / 2) + "px";
      }
    } catch (e) {}
    col.classList.remove("uxm-seal-stamp");
    if (hero) hero.classList.remove("uxm-seal-hit");
    void col.offsetWidth;
    col.classList.add("uxm-seal-stamp");                 /* r21.2c — 3D 스핀 낙하 → 쾅! 착지 (0.95s · 착지 0.62s) */
    if (hero && !RM) hero.classList.add("uxm-seal-hit"); /* 미세 착지 흔들림 2~3px */
    T(function () { col.classList.remove("uxm-seal-stamp"); }, 1500); /* r21.4 — 1.0s 스핀 종료 후 will-change 해제 */
    T(function () { if (hero) hero.classList.remove("uxm-seal-hit"); }, 1300);
    return true;
  }
  window.__uxmSealStamp = playSealStamp;

  function stopImpact() {
    clearTimers();
    if (host) { host.innerHTML = ""; host.className = "uxm-impact"; }
    var hero = document.getElementById("resHero");
    if (hero) hero.classList.remove("uxm-shake", "uxm-seal-hit");
    var col = document.getElementById("resHeroSeal");
    if (col) col.classList.remove("uxm-seal-stamp");
  }

  function runImpact(kind, meta) {
    if (!host) return;
    /* r17 — prefers-reduced-motion 에서도 핵심 연출(씰 도장·번개·축하)은 재생. 진동·플래시 변주만 생략 */
    kind = kind || lastKind || readKind();
    lastKind = kind;
    stopImpact();
    seqStart = Date.now();
    window.__uxmImpactSeq = { kind: kind, t0: seqStart, peakAt: 880, endAt: 1700, reduced: RM }; /* r21.4 — 착지 0.88s */
    /* 오버레이 없음 — 순수형 왁스 씰 자리 도장 찍힘 모션만 (혼합형은 티어 등장 + 번개) */
    var stamped = false;
    if (kind === "pure-one" || kind === "pure-two") stamped = playSealStamp(kind);
    if (stamped) {
      if (!RM) { vib(12); T(function () { vib(24); }, 880); }
      if (soundOn) playStampSound(); /* r21.2c — 0.00s 스핀 시작 · 0.62s 착지 임팩트에 정확히 동기 */ else { try { window.__uxmStampSound = { at: Date.now(), skipped: "sound-off" }; } catch (e0) {} }
    } else {
      if (soundOn) T(playTeeShot, 90);
    }
    window.__uxmImpactSeq.stamped = stamped;
    T(function () { window.__uxmImpactSeq = null; }, 1700);
  }
  window.__uxmRunImpact = runImpact;
  window.__uxmStopImpact = stopImpact;

  /* 컨트롤: 결과 상단 eyebrow 줄에 [↻ 다시 재생] [🔇 소리] — 줄 높이 증가 0 */
  function ensureCtl() {
    var eyebrow = document.querySelector("#screen-result .res-eyebrow");
    if (!eyebrow || document.getElementById("uxmReplayBtn")) return;
    var box = document.createElement("div");
    box.className = "uxm-ctl";
    box.innerHTML = '<button type="button" id="uxmReplayBtn" class="uxm-mini-btn" aria-label="결과 연출 다시 보기">↻ 다시 재생</button>'
      + '<button type="button" id="uxmSoundBtn" class="uxm-mini-btn" aria-pressed="' + (soundOn ? "true" : "false") + '" aria-label="결과 연출 소리 켜기·끄기">' + (soundOn ? "🔊 소리 켜짐" : "🔇 소리 꺼짐") + '</button>';
    eyebrow.appendChild(box);
    var rb = document.getElementById("uxmReplayBtn");
    var sb = document.getElementById("uxmSoundBtn");
    rb.addEventListener("click", function () {
      /* r17 — 다시 재생 = 결과 연출 전체 재발동(도장 6개 · 번개/축하 · 흔들림 · 씰 · 소리) */
      warmAudio(); /* r21.2c — 유저 제스처 안에서 AudioContext resume (소리 켜짐일 때) */
      var k = lastKind || readKind();
      var m = (lastMeta && typeof lastMeta === "object") ? lastMeta : null;
      var tier = (m && m.tier) || (k === "mixed" ? "danger" : "top");
      try { window.__8tReplayCount = (window.__8tReplayCount || 0) + 1; } catch (e0) {}
      try {
        if (typeof window.__fxResult === "function") { window.__fxResult(k, { tier: tier, sound: true, replay: true }); return; }
      } catch (e1) {}
      runImpact(k, { manual: true });
    });
    sb.addEventListener("click", function () {
      soundOn = !soundOn;
      try { localStorage.setItem(SOUND_KEY, soundOn ? "1" : "0"); } catch (e) {}
      sb.setAttribute("aria-pressed", soundOn ? "true" : "false");
      sb.textContent = soundOn ? "🔊 소리 켜짐" : "🔇 소리 꺼짐";
      if (soundOn) playTeeShot();
    });
  }

  /* 결과 연출 훅 — 기존 result-fx 의 window.__fxResult 를 감싼다 */
  try {
    var origFx = window.__fxResult;
    if (typeof origFx === "function") {
      window.__fxResult = function (kind, meta) {
        try { lastKind = kind || readKind(); lastMeta = meta || null; } catch (e0) {}
        try { origFx(kind, meta); } catch (e) {}
        try { runImpact(lastKind, meta || {}); } catch (e) {}
      };
    }
  } catch (e) {}

  /* 결과 화면이 보일 때마다 컨트롤 확보 (복원·?r= 진입 포함 · 자동 연출은 새 결과에서만) */
  var resEl = document.getElementById("screen-result");
  if (resEl && window.MutationObserver) {
    try {
      new MutationObserver(function () {
        if (!resEl.hidden) { ensureCtl(); if (!lastKind) lastKind = readKind(); }
      }).observe(resEl, { attributes: true, attributeFilter: ["hidden"] });
    } catch (e) {}
  }
  ensureCtl();
})();


/* ══ 인트로 첫 질문 바로 시작 UX — 히어로 비교 사진(또는 모드 안내)을 누르면 즉시 시작 ══
   2026-12-27 v3 (프로님 IMG_7006 "이거 빼자"): 결과 하단 인사이트
   (요약 | 내 체크 | 교정 순서 탭 · MY SWING TYPE 육각형 레이더 차트 카드)는 전부 제거.
   이 블록은 인사이트와 무관한 인트로 동작이라 독립 IIFE 로 유지한다. */
(function () {
  "use strict";
  var sb = document.getElementById("startBtn");
  var fig = document.querySelector("#screen-intro .hero-fig");
  var mg = document.getElementById("modeGuide");
  if (!sb) return;
  if (fig) {
    fig.classList.add("uxm-quick");
    fig.setAttribute("role", "button");
    fig.setAttribute("tabindex", "0");
    fig.setAttribute("aria-label", "8초 진단 바로 시작 · 첫 질문으로 이동");
    fig.addEventListener("click", function () { sb.click(); });
    fig.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); sb.click(); } });
  }
  if (mg) {
    mg.classList.add("uxm-quick");
    mg.addEventListener("click", function () { sb.click(); });
  }
})();
