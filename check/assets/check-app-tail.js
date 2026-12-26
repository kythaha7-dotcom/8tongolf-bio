/* 8tongolf.com/check/ 외부 스크립트 (본문 2/2 — 결과 임팩트 연출 + 인사이트 · 2026-12-27 · check/index.html 인라인 <script> 블록 2개를 문서 순서 그대로 외부화) */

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

  function boltSvg(id, c1, c2, d, delay) {
    return '<svg class="uxm-bolt" viewBox="0 0 360 240" aria-hidden="true" focusable="false">'
      + '<defs><linearGradient id="' + id + '" x1="0" y1="1" x2="1" y2="0">'
      + '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>'
      + '<path class="uxm-path-shadow" pathLength="100" stroke="' + c2 + '" d="' + d + '" style="animation-delay:' + delay + 's"></path>'
      + '<path class="uxm-path" pathLength="100" stroke="url(#' + id + ')" d="' + d + '" style="animation-delay:' + delay + 's"></path>'
      + '</svg>';
  }
  var D_ONE = "M 26 210 C 74 160 132 78 286 38 L 270 60 L 306 54 L 286 86 L 318 78";
  var D_TWO = "M 334 210 C 284 160 200 92 44 36 L 62 58 L 26 52 L 48 84 L 16 76";

  function sealSvg(label) {
    return '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">'
      + '<circle cx="60" cy="60" r="53" fill="#8F1216"/><circle cx="60" cy="60" r="53" fill="none" stroke="#D4A72C" stroke-width="2.6"/>'
      + '<circle cx="60" cy="60" r="43" fill="none" stroke="#D4A72C" stroke-width="1.2" stroke-dasharray="3 3"/>'
      + '<text x="60" y="56" text-anchor="middle" font-size="27" font-weight="900" fill="#FEFDE1" font-family="Georgia,serif">6/6</text>'
      + '<text x="60" y="72" text-anchor="middle" font-size="8.6" letter-spacing="1.4" fill="#D4A72C" font-weight="800">' + label + '</text>'
      + '<path d="M60 80 l2.8 5.6 6.2 0.9 -4.5 4.3 1.1 6.2 -5.6-3 -5.6 3 1.1-6.2 -4.5-4.3 6.2-0.9z" fill="#D4A72C"/>'
      + '</svg>';
  }
  function targetSvg() {
    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">'
      + '<circle cx="100" cy="100" r="92" fill="none" stroke="#D4A72C" stroke-width="1.6" stroke-dasharray="4 6" opacity=".8"/>'
      + '<circle cx="100" cy="100" r="64" fill="none" stroke="#D4A72C" stroke-width="2.2"/>'
      + '<circle cx="100" cy="100" r="34" fill="none" stroke="#8F1216" stroke-width="2.4"/>'
      + '<path d="M100 2 V36 M100 164 V198 M2 100 H36 M164 100 H198" stroke="#D4A72C" stroke-width="2.2" stroke-linecap="round"/>'
      + '<circle cx="100" cy="100" r="7" fill="#D4A72C"/></svg>';
  }
  function monogramSvg() {
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'
      + '<circle cx="32" cy="32" r="28" fill="none" stroke="#D4A72C" stroke-width="2"/>'
      + '<path d="M18 42 L32 14 L46 42 M23 34 H41" fill="none" stroke="#D4A72C" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function buildOverlay(kind) {
    var pure = kind === "pure-one" || kind === "pure-two";
    var cnt = readCounts();
    var pct = Math.round(Math.max(cnt.o, cnt.t) / 6 * 100);
    if (!cnt.o && !cnt.t) { pct = (kind === "mixed") ? 50 : 100; }
    var vtitle = kind === "pure-one" ? "순수 원플레인 6/6" : (kind === "pure-two" ? "순수 투플레인 6/6" : ("혼합형 · 원플 " + cnt.o + " · 투플 " + cnt.t));
    var html = '';
    html += '<div class="uxm-flash"></div>';
    html += '<svg class="uxm-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'
      + '<rect x="0.9" y="0.9" width="98.2" height="98.2" fill="none" stroke="rgba(212,167,44,.22)" stroke-width="1"/>'
      + '<rect class="uxm-laser-glow" pathLength="100" x="0.9" y="0.9" width="98.2" height="98.2"/>'
      + '<rect class="uxm-laser" pathLength="100" x="0.9" y="0.9" width="98.2" height="98.2"/></svg>';
    html += '<div class="uxm-ring"></div><div class="uxm-ring r2"></div>';

    /* 번개 — 19) 타입별 톤 분리 */
    if (kind === "pure-one") {
      html += '<div class="uxm-boltwrap">' + boltSvg("uxmG1", "#FFFFFF", "#D4A72C", D_ONE, 0.10) + '</div>';
      html += '<div class="uxm-ghost">' + boltSvg("uxmG1g", "#FFFFFF", "#D4A72C", D_ONE, 0) + '</div>';
    } else if (kind === "pure-two") {
      html += '<div class="uxm-boltwrap">' + boltSvg("uxmG2", "#8F1216", "#C8363C", D_TWO, 0.10) + '</div>';
      html += '<div class="uxm-ghost">' + boltSvg("uxmG2g", "#8F1216", "#C8363C", D_TWO, 0) + '</div>';
    } else {
      html += '<div class="uxm-boltwrap">' + boltSvg("uxmG3", "#FFFFFF", "#D4A72C", D_ONE, 0.10) + boltSvg("uxmG4", "#8F1216", "#C8363C", D_TWO, 0.14) + '</div>';
      html += '<div class="uxm-ghost">' + boltSvg("uxmG3g", "#FFFFFF", "#D4A72C", D_ONE, 0) + boltSvg("uxmG4g", "#8F1216", "#C8363C", D_TWO, 0) + '</div>';
    }

    /* 15) 6/6 순수형 동심원 과녁 록온 */
    if (pure) html += '<div class="uxm-target">' + targetSvg() + '</div>';

    /* 17) 카드 뒷면 3D 플립 (5번 카운트업은 프론트 면의 % 숫자) */
    html += '<div class="uxm-flip"><div class="uxm-flip-inner">'
      + '<div class="uxm-face back">' + monogramSvg() + '<span style="font-size:9px;font-weight:900;letter-spacing:.14em">8TONGOLF</span></div>'
      + '<div class="uxm-face front"><span class="uxm-flip-k">' + (pure ? "PURE SWING" : "MIXED SWING") + '</span>'
      + '<b class="uxm-flip-pct" id="uxmFlipPct">0%</b><span class="uxm-flip-t">' + vtitle + '</span>'
      + '<span style="font-size:9px;font-weight:800;opacity:.85;letter-spacing:.02em">' + (pure ? "일치율" : "다수 기준 비율") + '</span></div>'
      + '</div></div>';

    /* 3) 왁스 씰 + 미세 골드 스파크 / 4) 혼합형 충돌 스파크 */
    if (pure) {
      html += '<div class="uxm-seal">' + sealSvg(kind === "pure-one" ? "PURE ONE PLANE" : "PURE TWO PLANE") + '</div>';
      var sp = [[-46, -50], [50, -40], [-54, 26], [56, 30], [8, -66], [-20, 62]];
      html += '<div class="uxm-sparks">';
      for (var s = 0; s < sp.length; s++) html += '<i style="--sx:' + sp[s][0] + 'px;--sy:' + sp[s][1] + 'px;animation-delay:' + (0.55 + s * 0.025) + 's"></i>';
      html += '</div>';
    } else {
      var sp2 = [[0, 0], [-44, -36], [46, -30], [-40, 40], [48, 38], [0, -58], [0, 56]];
      html += '<div class="uxm-sparks">';
      for (var s2 = 0; s2 < sp2.length; s2++) html += '<i style="--sx:' + sp2[s2][0] + 'px;--sy:' + sp2[s2][1] + 'px;width:' + (s2 === 0 ? 12 : 6) + 'px;height:' + (s2 === 0 ? 12 : 6) + 'px;animation-delay:' + (0.5 + s2 * 0.03) + 's"></i>';
      html += '</div>';
    }

    /* 6) 골드 포일 미세 컨페티 (14조각) */
    html += '<div class="uxm-confetti" id="uxmConfetti"></div>';
    /* 9) 마무리 빛 스윕 */
    html += '<div class="uxm-shimmer"></div>';
    /* 18) 금가루 6개 */
    html += '<div class="uxm-dust">';
    var dust = [[12, 30, 16, 26, 2.2, 0], [28, 62, -22, 34, 2.6, 0.3], [46, 24, 18, 20, 2.0, 0.1], [62, 70, -16, 30, 2.4, 0.4], [78, 38, 20, 22, 2.3, 0.2], [90, 58, -12, 28, 2.5, 0.5]];
    for (var d = 0; d < dust.length; d++) {
      html += '<i style="left:' + dust[d][0] + '%;top:' + dust[d][1] + '%;--fx:' + dust[d][2] + 'px;--fy:' + dust[d][3] + 'px;--fd:' + dust[d][4] + 's;--fdel:' + dust[d][5] + 's;--tdel:' + (dust[d][5] * 0.7) + 's"></i>';
    }
    html += '</div>';
    host.innerHTML = html;

    /* 6) 컨페티 조각 채우기 */
    var cf = document.getElementById("uxmConfetti");
    if (cf) {
      var html2 = "";
      for (var c = 0; c < 14; c++) {
        var left = 6 + Math.random() * 88;
        var dx = (Math.random() * 160 - 80).toFixed(0);
        var rot = (Math.random() * 760 - 380).toFixed(0);
        var col = c % 3 === 0 ? "#D4A72C" : (c % 3 === 1 ? "#FEFDE1" : "#E3BD5B");
        var del = (0.55 + Math.random() * 0.35).toFixed(2);
        var w = 5 + Math.floor(Math.random() * 4);
        html2 += '<i style="left:' + left.toFixed(1) + '%;--dx:' + dx + 'px;--rot:' + rot + 'deg;--d:' + del + 's;background:' + col + ';width:' + w + 'px;height:' + (w + 5) + 'px"></i>';
      }
      cf.innerHTML = html2;
    }
    return pct;
  }

  function stopImpact() {
    clearTimers();
    if (scrambler) { try { scrambler(); } catch (e) {} }
    if (host) { host.innerHTML = ""; host.className = "uxm-impact"; }
    var hero = document.getElementById("resHero");
    if (hero) hero.classList.remove("uxm-shake");
  }

  function runImpact(kind, meta) {
    if (!host) return;
    if (RM) return;                      /* prefers-reduced-motion: 연출 자체를 실행하지 않음 */
    kind = kind || lastKind || readKind();
    lastKind = kind;
    stopImpact();
    seqStart = Date.now();
    window.__uxmImpactSeq = { kind: kind, t0: seqStart, peakAt: 620, endAt: 1750 };
    host.className = "uxm-impact" + (LITE ? " uxm-lite" : "");

    if (LITE) {
      /* 저사양 대체: 부드러운 베일 페이드만 (파티클·셰이크·컨페티 생략) */
      host.innerHTML = '<div class="uxm-veil"></div>';
      T(function () { if (host) host.innerHTML = ""; window.__uxmImpactSeq = null; }, 380);
      return;
    }

    var pct = buildOverlay(kind);

    /* 11) 마이크로 셰이크 (0.15s) */
    var hero = document.getElementById("resHero");
    if (hero) { hero.classList.remove("uxm-shake"); void hero.offsetWidth; hero.classList.add("uxm-shake"); }
    T(function () { if (hero) hero.classList.remove("uxm-shake"); }, 200);

    /* 7) 진동 2단 콤보 15ms → 35ms (iOS 미지원 시 조용히 무시) */
    vib(15); T(function () { vib(35); }, 120);

    /* 8) 소리 — 기본 무음. 켜져 있을 때만 */
    if (soundOn) T(playTeeShot, 70);

    /* 14) 타이틀 복호화 (0 → 0.45s) */
    T(function () { scrambleTitle(420); }, 30);

    /* 5) 카운트업 + 슬롯 감속 (0% → 결과%) 0.15~0.75s */
    (function () {
      var el = document.getElementById("uxmFlipPct");
      if (!el) return;
      var dur = 560, t0 = 0;
      try { t0 = performance.now(); } catch (e) { t0 = Date.now(); }
      var iv = setInterval(function () {
        var now = 0; try { now = performance.now(); } catch (e) { now = Date.now(); }
        var p = Math.min(1, (now - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = Math.round(pct * eased);
        if (p < 0.55) val = Math.max(0, val + Math.round((Math.random() - 0.5) * 18 * (1 - p)));
        if (p >= 1) val = pct;
        el.textContent = val + "%";
        if (p >= 1) clearInterval(iv);
      }, 40);
      timers.push(iv);
    })();

    /* 종료: 1.42s 페이드아웃 → 1.78s 정리 (전체 1.75s · 1.4~1.8초 안) */
    T(function () { if (host) host.classList.add("uxm-out"); }, 1420);
    T(function () {
      if (host) { host.innerHTML = ""; host.className = "uxm-impact"; }
      if (scrambler) { try { scrambler(); } catch (e) {} }
      window.__uxmImpactSeq = null;
    }, 1780);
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
      + '<button type="button" id="uxmSoundBtn" class="uxm-mini-btn" aria-pressed="' + (soundOn ? "true" : "false") + '" aria-label="결과 연출 소리 켜기·끄기">' + (soundOn ? "🔊 소리" : "🔇 소리") + '</button>';
    eyebrow.appendChild(box);
    var rb = document.getElementById("uxmReplayBtn");
    var sb = document.getElementById("uxmSoundBtn");
    if (LITE) { rb.style.opacity = ".5"; rb.setAttribute("aria-disabled", "true"); }
    rb.addEventListener("click", function () {
      if (RM) return;
      runImpact(lastKind || readKind(), { manual: true });
    });
    sb.addEventListener("click", function () {
      soundOn = !soundOn;
      try { localStorage.setItem(SOUND_KEY, soundOn ? "1" : "0"); } catch (e) {}
      sb.setAttribute("aria-pressed", soundOn ? "true" : "false");
      sb.textContent = soundOn ? "🔊 소리" : "🔇 소리";
      if (soundOn) playTeeShot();
    });
  }

  /* 결과 연출 훅 — 기존 result-fx 의 window.__fxResult 를 감싼다 */
  try {
    var origFx = window.__fxResult;
    if (typeof origFx === "function") {
      window.__fxResult = function (kind, meta) {
        try { origFx(kind, meta); } catch (e) {}
        try { lastKind = kind || readKind(); runImpact(lastKind, meta || {}); } catch (e) {}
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


/* ══ 결과 인사이트 (2026-12-27 로컬 시안) — 탭 3 · 레이더 · 비교 슬라이더 · 3D 틸트 · 전환 카피 · PDF/공유 고리 · 최예나 매니저 1초 폼 ══ */
(function () {
  "use strict";
  var RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var STEP_NAMES = ["어드레스", "테이크백", "백스윙 탑", "다운스윙", "임팩트·팔로스루", "피니시"];
  var KAKAO = "https://pf.kakao.com/_UYKkX/chat";
  var PDF = "assets/8tongolf-swing-guide-4p.pdf?v=20261227";
  var SITE_CHECK = "https://8tongolf.com/check/";

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function param(n) { try { var m = new RegExp("[?&]" + n + "=([^&#]*)").exec(window.location.search); return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; } }
  function copyText(t, okMsg) {
    function fb() {
      var ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "0"; ta.style.left = "-9999px"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      var ok = false; try { ta.focus(); ta.select(); ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) { toast(okMsg); } else { toast("복사가 되지 않았습니다. 길게 눌러 직접 복사하십시오."); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(okMsg); }, fb); else fb();
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  var insight = $("uxmInsight");
  var homeParent = insight ? insight.parentNode : null;
  var homeNext = insight ? insight.nextSibling : null;
  var model = null;
  var builtKey = "";
  var activeTab = "summary";
  var cmpStep = 2;   /* 0-based → 03 백스윙 탑 */
  var cmpX = 50;

  function readModel() {
    var code = param("r");
    if (!/^[12]{6}$/.test(code || "")) code = null;
    var cells = document.querySelectorAll("#resStamps .score-strip .sc");
    var arr = [];
    if (cells && cells.length >= 6) {
      for (var i = 0; i < 6; i++) {
        var b = cells[i];
        arr.push({
          one: b.classList.contains("one"),
          label: (b.querySelector(".sc-l") || {}).textContent || STEP_NAMES[i],
          n: (b.querySelector(".sc-n") || {}).textContent || ("0" + (i + 1))
        });
      }
    }
    if (!arr.length && code) {
      for (var j = 0; j < 6; j++) arr.push({ one: code.charAt(j) === "1", label: STEP_NAMES[j], n: "0" + (j + 1) });
    }
    if (!arr.length) return null;
    if (!code) code = arr.map(function (s) { return s.one ? "1" : "2"; }).join("");
    var o = 0, t = 0;
    arr.forEach(function (s) { s.one ? o++ : t++; });
    var kind = o === 6 ? "pure-one" : (o === 0 ? "pure-two" : "mixed");
    var titleEl = $("resTitle");
    var title = titleEl ? (titleEl.textContent || "").replace(/\s+/g, " ").trim() : (kind === "pure-one" ? "순수 원플레인 6/6" : (kind === "pure-two" ? "순수 투플레인 6/6" : "혼합형 (원플 " + o + " · 투플 " + t + ")"));
    return { code: code, arr: arr, o: o, t: t, kind: kind, title: title };
  }

  /* ── 레이더(스파이더) 차트 — 순수 SVG ── */
  function radarSvg(m) {
    var cx = 120, cy = 118, R = 76, Ri = Math.round(R * 0.6);
    var pts = [], gridOut = [], gridIn = [], axes = "", labels = "";
    for (var i = 0; i < 6; i++) {
      var ang = (-90 + i * 60) * Math.PI / 180;
      var c = Math.cos(ang), s = Math.sin(ang);
      gridOut.push((cx + R * c).toFixed(1) + "," + (cy + R * s).toFixed(1));
      gridIn.push((cx + Ri * c).toFixed(1) + "," + (cy + Ri * s).toFixed(1));
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R * c).toFixed(1) + '" y2="' + (cy + R * s).toFixed(1) + '" stroke="rgba(201,205,208,.28)" stroke-width="1"/>';
      var r = m.arr[i].one ? R : Ri;
      pts.push({ x: cx + r * c, y: cy + r * s, one: m.arr[i].one });
      var lx = cx + (R + 21) * c, ly = cy + (R + 21) * s + 3;
      labels += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#C9CDD0">' + esc(String(m.arr[i].n).replace(/^0/, "")) + '. ' + esc(String(m.arr[i].label).slice(0, 6)) + '</text>';
    }
    var poly = pts.map(function (p) { return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
    var dots = pts.map(function (p) {
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.6" fill="' + (p.one ? "#FAF8F4" : "#D4A72C") + '" stroke="#14171A" stroke-width="1.6"/>';
    }).join("");
    return '<svg viewBox="0 0 240 240" role="img" aria-label="6단계 스윙 타입 레이더 차트 · 원플레인 ' + m.o + ' · 투플레인 ' + m.t + '">'
      + '<polygon points="' + gridOut.join(" ") + '" fill="none" stroke="rgba(255,255,255,.26)" stroke-width="1"/>'
      + '<polygon points="' + gridIn.join(" ") + '" fill="none" stroke="rgba(212,167,44,.55)" stroke-width="1" stroke-dasharray="3 3"/>'
      + axes
      + '<polygon points="' + poly + '" fill="rgba(212,167,44,.22)" stroke="#D4A72C" stroke-width="2" stroke-linejoin="round"/>'
      + dots + labels
      + '<circle cx="' + cx + '" cy="' + cy + '" r="2.6" fill="#D4A72C"/>'
      + '</svg>';
  }

  function minorityIdx(m) {
    var majIsOne;
    if (m.kind === "pure-one") majIsOne = true;
    else if (m.kind === "pure-two") majIsOne = false;
    else majIsOne = m.o > m.t ? true : (m.t > m.o ? false : m.arr[2].one);
    return { majIsOne: majIsOne, list: m.arr.map(function (s, i) { return s.one === majIsOne ? -1 : i; }).filter(function (i) { return i >= 0; }) };
  }
  function shareLoopText(m) {
    return "너는 원플 나왔어? 투플 나왔어?\n8초 만에 내 스윙 타입 확인하는 자가진단 → " + SITE_CHECK + "?r=" + m.code;
  }
  function managerMessage(m) {
    var mi = minorityIdx(m);
    var lines = [
      "안녕하세요, 8초 자가진단 결과 한 줄 확인 부탁드립니다.",
      "결과: " + m.title + " · 결과 코드 8TG-" + m.code
    ];
    if (m.kind === "mixed" && mi.list.length) lines.push("섞인 단계: " + mi.list.map(function (i) { return m.arr[i].n + " " + m.arr[i].label; }).join(", "));
    lines.push("결과 링크: " + SITE_CHECK + "?r=" + m.code);
    return lines.join("\n");
  }
  function fixItems(m) {
    var out = [], mi = minorityIdx(m);
    var maj = mi.majIsOne ? "원플레인" : "투플레인", min = mi.majIsOne ? "투플레인" : "원플레인";
    if (m.kind === "mixed") {
      mi.list.forEach(function (i) {
        out.push({ first: true, html: '<b>' + esc(m.arr[i].n + " " + m.arr[i].label) + '</b> — 내 선택 ' + min + ' → <b>' + maj + '</b> 기준으로 교정<span class="tag">먼저</span>' });
      });
      for (var j = 0; j < 6; j++) if (m.arr[j].one === mi.majIsOne) out.push({ first: false, html: '<b>' + esc(m.arr[j].n + " " + m.arr[j].label) + '</b> — ' + maj + ' 유지 (현재 일치)' });
      return { lead: "섞인 " + mi.list.length + "단계부터. 가장 앞쪽 단계가 뒤 단계를 끌고 갑니다.", items: out };
    }
    for (var k = 0; k < 6; k++) {
      out.push({ first: false, html: '<b>' + esc(m.arr[k].n + " " + m.arr[k].label) + '</b> — ' + maj + ' 유지' + (k === 2 || k === 5 ? '<span class="tag">우선 점검</span>' : '') });
    }
    return { lead: "6단계 모두 " + maj + ". 01 → 06 순서로 점검하고, 03 백스윙 탑 높이 → 06 피니시 높이를 먼저 확인하십시오.", items: out };
  }

  function buildHtml(m) {
    var fx = fixItems(m);
    var h = '';
    h += '<div class="uxm-tabs" role="tablist" aria-label="결과 인사이트">'
      + '<button type="button" class="uxm-tab" role="tab" id="uxmTabSummary" data-tab="summary" aria-selected="true" aria-controls="uxmPanelSummary">요약</button>'
      + '<button type="button" class="uxm-tab" role="tab" id="uxmTabMycheck" data-tab="mycheck" aria-selected="false" aria-controls="uxmPanelMycheck" tabindex="-1">내 체크</button>'
      + '<button type="button" class="uxm-tab" role="tab" id="uxmTabFix" data-tab="fix" aria-selected="false" aria-controls="uxmPanelFix" tabindex="-1">교정 순서</button>'
      + '</div>';

    /* ── 요약 ── */
    h += '<div class="uxm-panel" id="uxmPanelSummary" role="tabpanel" aria-labelledby="uxmTabSummary">';
    h += '<div class="uxm-card uxm-tilt" id="uxmTiltCard"><div class="uxm-tilt-inner">'
      + '<div class="uxm-tilt-head"><span class="uxm-k">MY SWING TYPE</span></div>'
      + '<p class="uxm-ttl" id="uxmTypeTitle">' + esc(m.title) + '</p>'
      + '<div class="uxm-radar" id="uxmRadar">' + radarSvg(m) + '</div>'
      + '<div class="uxm-legend"><span class="uxm-lg one"><i></i>원플레인</span><span class="uxm-lg two"><i></i>투플레인</span><span class="uxm-lg-note">바깥 = 원플레인 · 안쪽 = 투플레인</span></div>'
      + '</div></div>';
    h += '<div class="uxm-card" id="uxmCtaCard"><div class="uxm-k">1줄 확인</div>'
      + '<span class="uxm-h">내 결과로 1줄 확인받기</span>'
      + '<p class="uxm-p">결과는 여기까지입니다. 헷갈리는 단계가 있으면 카카오톡 채널 1:1 채팅을 열고, 아래 ‘한 줄’을 그대로 붙여넣어 주십시오. 최예나 온라인 매니저가 접수하고, 프로님이 <b>가장 먼저 볼 곳 1곳</b>을 직접 짚어 드립니다.</p>'
      + '<div class="uxm-btns"><a class="uxm-btn ink" id="uxmCtaKakaoBtn" href="' + KAKAO + '" target="_blank" rel="noopener">내 결과로 1줄 확인받기 →</a>'
      + '<button type="button" class="uxm-btn" id="uxmGoForm">한 줄 미리 보기·복사</button></div>'
      + '<p class="uxm-note">레슨 중에는 답장이 늦을 수 있습니다 · 순서대로 직접 답장드립니다.</p></div>';
    h += '<div class="uxm-card" id="uxmShareLoopCard"><div class="uxm-k">무료 공유 고리</div>'
      + '<span class="uxm-h">4쪽 PDF 저장 · 친구에게 내 결과 보내기</span>'
      + '<p class="uxm-p">무료 4쪽 화보형 PDF는 혼자 연습할 때 그대로 쓰는 요약본입니다. 친구에게는 내 결과 링크(?r=)와 한 줄만 보내면 됩니다 — “너는 원플 나왔어? 투플 나왔어?”</p>'
      + '<div class="uxm-btns"><a class="uxm-btn ink" href="' + PDF + '" download="8TONGOLF_4쪽가이드.pdf">무료 4쪽 PDF 받기</a>'
      + '<button type="button" class="uxm-btn" id="uxmCopyShareLoop">친구에게 보낼 한 줄 복사</button></div>'
      + '<p class="uxm-note" id="uxmShareLoopNote">내 결과 링크: ' + esc(SITE_CHECK) + '?r=' + esc(m.code) + '</p></div>';
    h += '</div>';

    /* ── 내 체크 ── */
    h += '<div class="uxm-panel" id="uxmPanelMycheck" role="tabpanel" aria-labelledby="uxmTabMycheck" hidden>';
    h += '<div class="uxm-card"><div class="uxm-k">내 6단계 선택</div><ul class="uxm-sels">';
    for (var i = 0; i < 6; i++) {
      h += '<li><span class="sn">' + esc(m.arr[i].n) + '</span><span class="st">' + esc(m.arr[i].label) + '</span><span class="sv ' + (m.arr[i].one ? "one" : "two") + '"><i></i>' + (m.arr[i].one ? "원플레인" : "투플레인") + '</span></li>';
    }
    h += '</ul></div>';
    h += '<div class="uxm-card"><div class="uxm-k">원플레인 ↔ 투플레인 비교 슬라이더</div>'
      + '<div class="uxm-stepchips" role="group" aria-label="비교할 단계 선택" id="uxmCmpChips"></div>'
      + '<div class="uxm-cmp" id="uxmCmp" style="--x:50%">'
      + '<img id="uxmCmpA" src="assets/step3_side_op.jpg" alt="" width="260" height="420" decoding="async">'
      + '<img id="uxmCmpB" class="uxm-cmp-top" src="assets/step3_side_tp.jpg" alt="" width="260" height="420" decoding="async">'
      + '<span class="uxm-cmp-l one">원플레인</span><span class="uxm-cmp-l two">투플레인</span><span class="uxm-cmp-line" aria-hidden="true"></span></div>'
      + '<input type="range" class="uxm-range" id="uxmCmpRange" min="0" max="100" value="50" step="1" aria-label="원플레인과 투플레인 비교 위치">'
      + '<p class="uxm-note" id="uxmCmpNote">왼쪽 = 원플레인 · 오른쪽 = 투플레인 · 슬라이더를 좌우로 드래그해 겹쳐 보십시오.</p></div>';
    h += '</div>';

    /* ── 교정 순서 ── */
    h += '<div class="uxm-panel" id="uxmPanelFix" role="tabpanel" aria-labelledby="uxmTabFix" hidden>';
    h += '<div class="uxm-card"><div class="uxm-k">교정 순서</div><p class="uxm-p"><b>' + esc(fx.lead) + '</b></p><ol class="uxm-order">';
    fx.items.forEach(function (it) { h += '<li class="' + (it.first ? "first" : "") + '">' + it.html + '</li>'; });
    h += '</ol><p class="uxm-note">단계 선택을 바꾸면 결과와 이 순서가 함께 바뀝니다 · 기존 7일 교정·체크리스트는 ‘전체 도구 열기’에 있습니다.</p></div>';
    h += '<div class="uxm-card" id="uxmManagerCard"><div class="uxm-k">최예나 온라인 매니저 · 1초 접수</div>'
      + '<span class="uxm-h">이 한 줄만 복사해 카톡 채팅에 붙여넣으십시오</span>'
      + '<textarea class="uxm-msg" id="uxmMsg" rows="6" aria-label="매니저에게 보낼 한 줄 (로컬 시안)">' + esc(managerMessage(m)) + '</textarea>'
      + '<div class="uxm-btns"><button type="button" class="uxm-btn ink" id="uxmMsgCopy">한 줄 복사</button>'
      + '<a class="uxm-btn red" href="' + KAKAO + '" target="_blank" rel="noopener">카카오톡 채널 열기</a></div>'
      + '<p class="uxm-note">※ 로컬 UI 시안 — 실제 서버 전송(Cloudflare Workers)은 연결되지 않았습니다. ‘복사 → 카톡 채팅창에 붙여넣기’로 전달됩니다.</p></div>';
    h += '</div>';
    return h;
  }

  function setTab(name, focus) {
    activeTab = name;
    var tabs = insight.querySelectorAll(".uxm-tab");
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute("data-tab") === name;
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      tabs[i].tabIndex = on ? 0 : -1;
      if (on && focus) tabs[i].focus();
    }
    ["summary", "mycheck", "fix"].forEach(function (k) {
      var p = $("uxmPanel" + k.charAt(0).toUpperCase() + k.slice(1));
      if (p) p.hidden = k !== name;
    });
  }

  function renderCmpChips() {
    var host = $("uxmCmpChips"); if (!host) return;
    var h = "";
    for (var i = 0; i < 6; i++) h += '<button type="button" class="uxm-chip" data-cmp="' + i + '" aria-pressed="' + (i === cmpStep ? "true" : "false") + '">0' + (i + 1) + ' ' + esc(STEP_NAMES[i]) + '</button>';
    host.innerHTML = h;
  }
  function setCmpStep(i) {
    cmpStep = i;
    var n = i + 1;
    var a = $("uxmCmpA"), b = $("uxmCmpB"), note = $("uxmCmpNote");
    if (a) { a.src = "assets/step" + n + "_side_op.jpg"; a.alt = "원플레인 " + n + "단계 측면 사진"; }
    if (b) { b.src = "assets/step" + n + "_side_tp.jpg"; b.alt = "투플레인 " + n + "단계 측면 사진"; }
    if (note) note.textContent = "0" + n + " " + STEP_NAMES[i] + " · 왼쪽 = 원플레인 · 오른쪽 = 투플레인 · 슬라이더를 좌우로 드래그해 겹쳐 보십시오.";
    var chips = document.querySelectorAll("#uxmCmpChips .uxm-chip");
    for (var k = 0; k < chips.length; k++) chips[k].setAttribute("aria-pressed", k === i ? "true" : "false");
  }
  function setCmpX(x) {
    cmpX = Math.max(0, Math.min(100, x));
    var c = $("uxmCmp"); if (c) c.style.setProperty("--x", cmpX + "%");
    var r = $("uxmCmpRange"); if (r && String(r.value) !== String(Math.round(cmpX))) r.value = Math.round(cmpX);
  }

  function bindInsight(m) {
    insight.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest(".uxm-tab") : null;
      if (t) { setTab(t.getAttribute("data-tab"), false); return; }
      var chip = ev.target && ev.target.closest ? ev.target.closest("#uxmCmpChips .uxm-chip") : null;
      if (chip) { setCmpStep(parseInt(chip.getAttribute("data-cmp"), 10)); return; }
      var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
      if (!btn) return;
      var bid = btn.id;
      if (bid === "uxmGoForm") {
        setTab("fix", false);
        var ta = $("uxmMsg");
        if (ta) { try { ta.scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" }); ta.focus(); ta.select(); } catch (e) {} }
      }
      else if (bid === "uxmCopyShareLoop") { copyText(shareLoopText(m), "친구에게 보낼 한 줄을 복사했습니다."); }
      else if (bid === "uxmMsgCopy") { var ta2 = $("uxmMsg"); copyText(ta2 ? ta2.value : "", "한 줄 문구를 복사했습니다. 카톡 채팅창에 붙여넣으십시오."); }
    });
    insight.addEventListener("keydown", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest(".uxm-tab") : null;
      if (!t) return;
      var tabs = Array.prototype.slice.call(insight.querySelectorAll(".uxm-tab"));
      var ix = tabs.indexOf(t);
      if (ev.key === "ArrowRight") { ev.preventDefault(); setTab(tabs[(ix + 1) % tabs.length].getAttribute("data-tab"), true); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); setTab(tabs[(ix - 1 + tabs.length) % tabs.length].getAttribute("data-tab"), true); }
      else if (ev.key === "Home") { ev.preventDefault(); setTab(tabs[0].getAttribute("data-tab"), true); }
      else if (ev.key === "End") { ev.preventDefault(); setTab(tabs[tabs.length - 1].getAttribute("data-tab"), true); }
    });

    /* compare slider */
    var range = $("uxmCmpRange");
    if (range) range.addEventListener("input", function () { setCmpX(parseInt(range.value, 10)); });
    var stage = $("uxmCmp");
    if (stage) {
      var drag = false;
      function fromEv(ev) {
        var r = stage.getBoundingClientRect();
        setCmpX(((ev.clientX - r.left) / r.width) * 100);
      }
      stage.addEventListener("pointerdown", function (ev) { drag = true; try { stage.setPointerCapture(ev.pointerId); } catch (e) {} fromEv(ev); });
      stage.addEventListener("pointermove", function (ev) { if (drag) fromEv(ev); });
      stage.addEventListener("pointerup", function () { drag = false; });
      stage.addEventListener("pointercancel", function () { drag = false; });
    }
    renderCmpChips(); setCmpStep(cmpStep); setCmpX(cmpX);

    /* 3D tilt + sheen (마우스/터치) */
    var tilt = $("uxmTiltCard");
    if (tilt && !RM) {
      function tiltMove(ev) {
        var r = tilt.getBoundingClientRect();
        var px = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), py = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
        tilt.style.setProperty("--ry", ((px - 0.5) * 9).toFixed(2) + "deg");
        tilt.style.setProperty("--rx", ((0.5 - py) * 9).toFixed(2) + "deg");
        tilt.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        tilt.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      }
      function tiltEnd() {
        tilt.classList.remove("is-tilting");
        tilt.style.setProperty("--rx", "0deg"); tilt.style.setProperty("--ry", "0deg");
      }
      tilt.addEventListener("pointermove", function (ev) { tilt.classList.add("is-tilting"); tiltMove(ev); });
      tilt.addEventListener("pointerdown", function (ev) { tilt.classList.add("is-tilting"); tiltMove(ev); });
      tilt.addEventListener("pointerup", tiltEnd);
      tilt.addEventListener("pointercancel", tiltEnd);
      tilt.addEventListener("pointerleave", tiltEnd);
    }
  }

  function applyPlacement() {
    if (!insight) return;
    if (insight.hidden) return;
    var dk = window.matchMedia && window.matchMedia("(min-width:960px)").matches;
    if (dk) {
      var drawer = $("resMoreDrawer");
      if (drawer && insight.parentNode !== drawer) {
        var cb = drawer.querySelector("#moreCloseBtn");
        if (cb) drawer.insertBefore(insight, cb); else drawer.appendChild(insight);
      }
    } else if (homeParent && insight.parentNode !== homeParent) {
      homeParent.insertBefore(insight, homeNext);
    }
  }

  function renderInsight() {
    if (!insight) return;
    var m = readModel();
    if (!m) { insight.hidden = true; return; }
    var key = m.code + "|" + m.arr.map(function (s) { return s.one ? "1" : "2"; }).join("") + "|" + m.title;
    if (key !== builtKey) {
      model = m; builtKey = key;
      insight.innerHTML = buildHtml(m);
      setTab(activeTab, false);
      bindInsight(m);
    }
    insight.hidden = false;
    applyPlacement();
  }

  var resEl = $("screen-result");
  function maybeRender() {
    if (!resEl) return;
    if (!resEl.hidden) setTimeout(function () { try { renderInsight(); } catch (e) {} }, 30);
  }
  if (resEl && window.MutationObserver) {
    try { new MutationObserver(maybeRender).observe(resEl, { attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
  }
  try {
    var stamps = $("resStamps");
    if (stamps) new MutationObserver(function () { if (resEl && !resEl.hidden) renderInsight(); }).observe(stamps, { childList: true });
  } catch (e) {}
  if (resEl && !resEl.hidden) maybeRender();
  window.addEventListener("resize", function () { try { applyPlacement(); } catch (e) {} });

  /* 모바일 하단 엄지 CTA 바 */
  var ctaSave = $("uxmCtaSave");
  if (ctaSave) ctaSave.addEventListener("click", function () { var b = $("resMainSaveBtn"); if (b) b.click(); });

  /* 인트로 첫 질문 바로 시작 UX — 히어로 비교 사진(또는 모드 안내)을 누르면 즉시 시작 */
  (function () {
    var fig = document.querySelector("#screen-intro .hero-fig");
    var mg = $("modeGuide");
    var sb = $("startBtn");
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

  window.__uxmInsightModel = function () { return model; };
})();
