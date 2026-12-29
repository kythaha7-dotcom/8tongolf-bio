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
    var glow = col.querySelector(".uxm-seal-glow");
    if (!glow) { glow = document.createElement("span"); glow.className = "uxm-seal-glow"; glow.setAttribute("aria-hidden", "true"); col.appendChild(glow); }
    try {
      var cr = col.getBoundingClientRect(), ir = img.getBoundingClientRect();
      if (cr.width && ir.width) {
        var cx = (ir.left + ir.width / 2 - cr.left) + "px", cy = (ir.top + ir.height / 2 - cr.top) + "px";
        ring.style.left = cx; ring.style.top = cy; glow.style.left = cx; glow.style.top = cy;
        var sz = Math.round(ir.width * 1.08);
        ring.style.width = sz + "px"; ring.style.height = sz + "px"; ring.style.margin = (-sz / 2) + "px 0 0 " + (-sz / 2) + "px";
        var gz = Math.round(ir.width * 1.5);
        glow.style.width = gz + "px"; glow.style.height = gz + "px"; glow.style.margin = (-gz / 2) + "px 0 0 " + (-gz / 2) + "px";
      }
    } catch (e) {}
    col.classList.remove("uxm-seal-stamp");
    if (hero) hero.classList.remove("uxm-seal-hit");
    void col.offsetWidth;
    col.classList.add("uxm-seal-stamp");                 /* r17 — reduced-motion 에서도 도장 찍힘은 유지 */
    if (hero && !RM) hero.classList.add("uxm-seal-hit"); /* 미세 히트 흔들림은 모션 감소 설정에서 생략 */
    T(function () { col.classList.remove("uxm-seal-stamp"); }, 1500);
    T(function () { if (hero) hero.classList.remove("uxm-seal-hit"); }, 900);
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
    window.__uxmImpactSeq = { kind: kind, t0: seqStart, peakAt: 460, endAt: 1400, reduced: RM };
    /* 오버레이 없음 — 순수형 왁스 씰 자리 도장 찍힘 모션만 (혼합형은 티어 등장 + 번개) */
    var stamped = false;
    if (kind === "pure-one" || kind === "pure-two") stamped = playSealStamp(kind);
    if (stamped) {
      if (!RM) { vib(12); T(function () { vib(24); }, 380); }
      if (soundOn) T(playTeeShot, 380);
    } else {
      if (soundOn) T(playTeeShot, 90);
    }
    window.__uxmImpactSeq.stamped = stamped;
    T(function () { window.__uxmImpactSeq = null; }, 1400);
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
    fig.setAttribute("aria-label", "8초 진단 바로 시작 — 첫 질문으로 이동");
    fig.addEventListener("click", function () { sb.click(); });
    fig.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); sb.click(); } });
  }
  if (mg) {
    mg.classList.add("uxm-quick");
    mg.addEventListener("click", function () { sb.click(); });
  }
})();
