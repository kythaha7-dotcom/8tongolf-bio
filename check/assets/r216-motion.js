/* ══════════════════════════════════════════════════════════════════════════
   8tongolf.com/check/ · r21.6 (2026-12-30) — 초경량 UI 모션 5종 (KO·EN 공용 · 바닐라 JS · 외부 라이브러리 0KB)
   ① 구이 플러스 저장·공유 메뉴 (#r216FanWrap) — 배경 물방울 레이어에만 SVG feGaussianBlur · 버튼 텍스트/아이콘은 별도 선명 레이어
   ② 탭 슬라이딩 — 인트로 진단 방식 3탭(#modeToggle: 정답 숨김·사진만 보고·설명 보며) 선택 링
   ③ 클립패스 리빌 — 인트로→STEP 01 · 결과 첫 공개(.r-top) · 모달 열기(0.32s)
   ④ 성공 체크 — 복사/저장/공유 토스트 등장 시 SVG stroke-dashoffset 체크 드로잉
   ※ prefers-reduced-motion: reduce → 모든 모션 생략(JS·CSS 이중 가드)
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var RM = false;
  try { RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}

  /* ── ① 구이 플러스 저장·공유 메뉴 ─────────────────────────────────────── */
  (function gooey() {
    var wrap = document.getElementById("r216FanWrap");
    var btn = document.getElementById("r216GooeyBtn");
    var fan = document.getElementById("r216Fan");
    if (!wrap || !btn || !fan) return;
    var blobs = fan.querySelectorAll(".r216-goo i");
    var isOpen = false, animT = 0;

    function ensureFilter() {
      if (document.getElementById("r216Goo")) return;
      try {
        var ns = "http://www.w3.org/2000/svg";
        var svg = document.createElementNS(ns, "svg");
        svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
        svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
        svg.style.position = "absolute"; svg.style.left = "0"; svg.style.top = "0"; svg.style.overflow = "hidden";
        var defs = document.createElementNS(ns, "defs");
        var flt = document.createElementNS(ns, "filter");
        flt.setAttribute("id", "r216Goo");
        flt.setAttribute("x", "-25%"); flt.setAttribute("y", "-45%");
        flt.setAttribute("width", "150%"); flt.setAttribute("height", "190%");
        flt.setAttribute("color-interpolation-filters", "sRGB");
        var b = document.createElementNS(ns, "feGaussianBlur");
        b.setAttribute("in", "SourceGraphic"); b.setAttribute("stdDeviation", "9"); b.setAttribute("result", "b");
        var m = document.createElementNS(ns, "feColorMatrix");
        m.setAttribute("in", "b"); m.setAttribute("mode", "matrix");
        m.setAttribute("values", "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"); m.setAttribute("result", "g");
        var bl = document.createElementNS(ns, "feBlend");
        bl.setAttribute("in", "SourceGraphic"); bl.setAttribute("in2", "g");
        flt.appendChild(b); flt.appendChild(m); flt.appendChild(bl);
        defs.appendChild(flt); svg.appendChild(defs);
        document.body.appendChild(svg);
      } catch (e) {}
    }

    /* 물방울 시작점 = 트리거 버튼 중심 (팬 패널 위) — 연속 transform 이라 60fps */
    function layoutStart() {
      try {
        var fr = fan.getBoundingClientRect(), tr = btn.getBoundingClientRect();
        var sx = (tr.left + tr.width / 2) - fr.left;
        var sy = (tr.top + tr.height / 2) - fr.top;
        for (var i = 0; i < blobs.length; i++) {
          var el = blobs[i];
          var bx = el.offsetLeft + el.offsetWidth / 2;
          var by = el.offsetTop + el.offsetHeight / 2;
          el.style.setProperty("--sx", (sx - bx).toFixed(1) + "px");
          el.style.setProperty("--sy", (sy - by).toFixed(1) + "px");
        }
      } catch (e) {}
    }

    function setOpen(v) {
      isOpen = !!v;
      if (isOpen) ensureFilter();
      if (isOpen) { try { if (typeof window.__8tEv === "function") window.__8tEv("save_menu_open", { page: document.documentElement.getAttribute("lang") === "en" ? "en" : "check" }); } catch (e) {} }
      wrap.setAttribute("data-open", isOpen ? "1" : "0");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (!RM) {
        if (isOpen) layoutStart();
        wrap.classList.add("is-anim");
        if (animT) clearTimeout(animT);
        animT = setTimeout(function () { wrap.classList.remove("is-anim"); }, isOpen ? 640 : 360);
      }
      if (isOpen) {
        setTimeout(function () {
          try {
            var r = fan.getBoundingClientRect();
            var safe = window.innerHeight - 64; /* 하단 시트 peek 50px + 여유 — 하단 배너와 겹침 0 */
            if (r.bottom > safe) {
              var dy = Math.min(r.bottom - safe + 8, 240);
              try { window.scrollBy({ top: dy, behavior: RM ? "auto" : "smooth" }); } catch (e2) { window.scrollBy(0, dy); }
            }
          } catch (e) {}
        }, 480);
      }
    }
    /* 부채꼴 릴리스 2종 바로가기 → 기존 릴리스 버튼(#relTwistBtn·#relThroughBtn) 클릭과 같은 모달 */
    var relT = document.getElementById("r216RelTwistBtn"), relH = document.getElementById("r216RelThroughBtn");
    if (relT) relT.addEventListener("click", function () { var b = document.getElementById("relTwistBtn"); if (b) b.click(); });
    if (relH) relH.addEventListener("click", function () { var b = document.getElementById("relThroughBtn"); if (b) b.click(); });
    btn.addEventListener("click", function () { setOpen(!isOpen); });
    fan.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest(".r216-fan-b") : null;
      if (t) setTimeout(function () { setOpen(false); }, 160);
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && isOpen) setOpen(false); });
    window.addEventListener("resize", function () { if (isOpen && !RM) layoutStart(); });
  })();

  /* ── ② 탭 슬라이딩 — 진단 방식 3탭 선택 링 ──────────────────────────── */
  (function segRing() {
    var tg = document.getElementById("modeToggle");
    if (!tg) return;
    var ring = document.createElement("i");
    ring.className = "r216-seg-ring";
    ring.setAttribute("aria-hidden", "true");
    tg.insertBefore(ring, tg.firstChild);
    tg.classList.add("r216-seg");
    var placed = false;
    function place() {
      var act = tg.querySelector('.mode-opt[aria-checked="true"]');
      if (!act || !act.offsetWidth) return;
      if (!placed) ring.style.transition = "none";
      ring.style.width = act.offsetWidth + "px";
      ring.style.height = act.offsetHeight + "px";
      ring.style.transform = "translate(" + act.offsetLeft + "px," + act.offsetTop + "px) scale(1.02)";
      if (!placed) { placed = true; void ring.offsetWidth; ring.style.transition = ""; }
    }
    place();
    try { new MutationObserver(function () { place(); }).observe(tg, { attributes: true, subtree: true, attributeFilter: ["aria-checked"] }); } catch (e) {}
    window.addEventListener("resize", place);
    var si = document.getElementById("screen-intro");
    if (si && window.MutationObserver) {
      try { new MutationObserver(function () { if (!si.hidden) place(); }).observe(si, { attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
    }
    setTimeout(place, 250); setTimeout(place, 700);
  })();

  /* ── ③ 클립패스 리빌 — 화면 전환(인트로→STEP 01 · 결과 첫 공개) + 모달 열기 ── */
  (function clipReveal() {
    if (RM) return;
    var screens = ["screen-intro", "screen-step", "screen-result"];
    var cur = null;
    function vis() {
      for (var i = 0; i < screens.length; i++) { var e = document.getElementById(screens[i]); if (e && !e.hidden) return screens[i]; }
      return null;
    }
    function play(el, cls, ms) {
      if (!el) return;
      el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
      setTimeout(function () { el.classList.remove(cls); }, ms);
    }
    function onChange() {
      var v = vis();
      if (v === cur) return;
      var prev = cur; cur = v;
      if (!prev) return;
      if (prev === "screen-intro" && v === "screen-step") play(document.getElementById("screen-step"), "r216-reveal-step", 360);
      else if (prev === "screen-step" && v === "screen-result") play(document.querySelector("#screen-result .r-top"), "r216-reveal-result", 440);
    }
    cur = vis();
    screens.forEach(function (id) {
      var e = document.getElementById(id);
      if (e && window.MutationObserver) {
        try { new MutationObserver(onChange).observe(e, { attributes: true, attributeFilter: ["hidden"] }); } catch (err) {}
      }
    });
    var MODALS = [["resultPhotoModal", ".rp-modal-in"], ["cardModal", ".card-modal-in"], ["relModal", ".card-modal-in"],
      ["angleModal", ".g-modal-in"], ["qrModal", ".g-modal-in"], ["pwaModal", ".g-modal-in"], ["stageModal", ".g-modal-in"], ["lightboxModal", ".lb-in"]];
    MODALS.forEach(function (pair) {
      var root = document.getElementById(pair[0]);
      if (!root || !window.MutationObserver) return;
      try {
        new MutationObserver(function () {
          if (root.hidden) return;
          var inner = root.querySelector(pair[1]);
          if (!inner) return;
          inner.classList.remove("r216-clip-pop"); void inner.offsetWidth; inner.classList.add("r216-clip-pop");
          setTimeout(function () { inner.classList.remove("r216-clip-pop"); }, 400);
        }).observe(root, { attributes: true, attributeFilter: ["hidden"] });
      } catch (e) {}
    });
  })();

  /* ── ④ 성공 체크 — 복사·저장·공유 토스트에 stroke-dashoffset 체크 드로잉 ── */
  (function toastCheck() {
    var t = document.getElementById("toast");
    if (!t || !window.MutationObserver) return;
    var OK = /(복사|저장 완료|저장했|저장됨|저장되었|켰습니다|만들었습니다|copied|saved|complete)/i;
    var BAD = /(막혔|되지 않|못했|못합니다|없습니다|실패|않았|Could not|Couldn't|Failed|blocked|not saved)/i;
    var busy = false;
    function decorate() {
      if (busy) return;
      if (!t.classList.contains("show")) return;
      var msg = (t.textContent || "").trim();
      if (!msg) return;
      if (t.querySelector(".r216-tcheck")) return;
      if (BAD.test(msg) || !OK.test(msg)) return;
      busy = true;
      try {
        var keep = document.createElement("span"); keep.className = "r216-tmsg"; keep.textContent = msg;
        var ic = document.createElement("span"); ic.className = "r216-tcheck"; ic.setAttribute("aria-hidden", "true");
        ic.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path class="r216-ck-path" d="M4.6 12.8 9.6 17.6 19.4 6.8"/></svg>';
        t.textContent = "";
        t.appendChild(ic); t.appendChild(keep);
      } catch (e) {}
      busy = false;
    }
    try { new MutationObserver(decorate).observe(t, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] }); } catch (e) {}
    decorate();
  })();
})();
