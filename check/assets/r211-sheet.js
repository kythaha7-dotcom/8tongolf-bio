/* ══════════════════════════════════════════════════════════════════
   r21.1 (2026-12-30) — 하단 리퀴드 글래스 바텀시트 3상태 동작 (/check/ · /check/en/ 공용)
   닫힘 peek 50px · 탭/위로 드래그 = 반 열림 → 전체 열림 · 아래로 드래그/✕/스크림/Esc = 닫힘
   추적: 시트가 닫힘 → 열림으로 바뀔 때 sheet_open(state) 1회
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var sheet = document.getElementById('r211Sheet');
  if (!sheet) return;
  var scrim = document.getElementById('r211Scrim');
  var grab = document.getElementById('r211Grab');
  var head = document.getElementById('r211Head');
  var bento = document.getElementById('r211Bento');
  var closeBtn = document.getElementById('r211Close');
  var PEEK = parseInt(sheet.getAttribute('data-peek') || '50', 10);
  var FULL_GAP = 24, OPEN_TOP = 22;
  var state = 'closed', ty = 0, snaps = { closed: 0, half: 0, full: 0 }, opened = false, closeTimer = 0;

  function vh() { return Math.min(window.innerHeight || 0, document.documentElement.clientHeight || 0) || window.innerHeight || 844; }
  function computeSnaps() {
    var H = vh();
    /* r21.4 — 닫힘 좌표 = 시트 자신의 높이 - peek (CSS translate calc(100% - var(--r211-peek)) 와 100% 일치) */
    var sheetH = sheet.offsetHeight || H;
    var closed = sheetH - PEEK;
    var full = FULL_GAP;
    var headH = head ? head.offsetHeight : 34;
    var bentoH = bento ? bento.offsetHeight : 376;
    var halfVisible = OPEN_TOP + headH + 8 + bentoH + 14;
    var half = H - halfVisible;
    if (half > closed - 36) half = closed - 36;
    if (half < full + 90) half = full + 90;
    snaps = { closed: closed, half: Math.round(half), full: full };
  }
  function applyTy(v) { ty = v; sheet.style.transform = 'translate3d(0,' + v.toFixed(1) + 'px,0)'; }
  function paintScrim() {
    var o = 0;
    if (ty < snaps.closed - 1) {
      var f = (snaps.closed - ty) / (snaps.closed - snaps.full);
      o = Math.min(0.6, 0.10 + 0.50 * f);
    }
    if (scrim) {
      scrim.style.opacity = o.toFixed(3);
      scrim.style.pointerEvents = o > 0.02 ? 'auto' : 'none';
    }
  }
  function emitOpen(st) {
    try {
      if (typeof window.__8tEv === 'function') {
        window.__8tEv('sheet_open', { page: (window.__8tGa && window.__8tGa.page) || 'check', state: st });
      }
    } catch (e) {}
  }
  function setState(next, animate) {
    if (next !== 'half' && next !== 'full') next = 'closed';
    var prev = state;
    state = next;
    computeSnaps();
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = 0; }
    if (next === 'closed') {
      sheet.classList.remove('open');
      if (prev !== 'closed' && animate) {
        /* 닫힘 애니메이션: 잠깐 px로 내려보낸 뒤, 정지 후에는 CSS calc(100% - peek) 로 고정 (스크롤 중 재계산 0) */
        sheet.dataset.state = 'closing';
        applyTy(snaps.closed);
        closeTimer = setTimeout(function () {
          closeTimer = 0;
          if (state === 'closed') { sheet.dataset.state = 'closed'; sheet.style.transform = ''; ty = snaps.closed; }
        }, 390);
      } else {
        sheet.dataset.state = 'closed';
        sheet.style.transform = '';
        ty = snaps.closed;
      }
    } else {
      sheet.dataset.state = next;
      sheet.classList.add('open');
      if (!animate) sheet.classList.add('dragging');
      applyTy(snaps[next]);
      if (!animate) { void sheet.offsetHeight; sheet.classList.remove('dragging'); }
    }
    paintScrim();
    document.body.classList.toggle('r211-sheet-open', next !== 'closed');
    if (prev === 'closed' && next !== 'closed' && !opened) { opened = true; emitOpen(next); }
    if (next === 'closed') opened = false;
  }

  var drag = null;
  function onDown(e) {
    if (e.target.closest && e.target.closest('a,button')) return;
    drag = { id: e.pointerId, startY: e.clientY, startTy: ty, moved: false, lastY: e.clientY, lastT: performance.now(), v: 0 };
    sheet.classList.add('dragging');
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    if (e.cancelable) e.preventDefault();
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dy = e.clientY - drag.startY;
    if (Math.abs(dy) > 5) drag.moved = true;
    var now = performance.now(), dt = Math.max(1, now - drag.lastT);
    drag.v = (e.clientY - drag.lastY) / dt;
    drag.lastY = e.clientY; drag.lastT = now;
    computeSnaps();
    var v = Math.max(snaps.full, Math.min(snaps.closed, drag.startTy + dy));
    if (v < snaps.closed - 10) sheet.classList.add('open');
    applyTy(v);
    paintScrim();
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    sheet.classList.remove('dragging');
    computeSnaps();
    if (!d.moved) {
      setState(state === 'closed' ? 'half' : state === 'half' ? 'full' : 'closed', true);
      return;
    }
    var target;
    if (Math.abs(d.v) > 0.45) {
      if (d.v < 0) target = (ty <= (snaps.full + snaps.half) / 2) ? 'full' : 'half';
      else target = (ty >= (snaps.half + snaps.closed) / 2) ? 'closed' : 'half';
    } else {
      var cands = ['closed', 'half', 'full'];
      target = cands[0];
      for (var i = 1; i < cands.length; i++) {
        if (Math.abs(ty - snaps[cands[i]]) < Math.abs(ty - snaps[target])) target = cands[i];
      }
    }
    setState(target, true);
  }
  [grab, head].forEach(function (el) {
    if (!el) return;
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
  });
  if (grab) {
    grab.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setState(state === 'closed' ? 'half' : state === 'half' ? 'full' : 'closed', true);
      }
    });
  }
  if (scrim) scrim.addEventListener('click', function () { setState('closed', true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setState('closed', true); });
  function resync() {
    /* r21.4 — 닫힘(peek) 상태에서는 절대 재계산·재배치하지 않는다.
       닫힘 위치는 CSS transform: translate3d(0, calc(100% - var(--r211-peek)), 0) 로 자체 고정 →
       인스타 인앱 스크롤·주소창/툴바 변동 시 하단 배너 bottom 변동 0px. */
    if (state === 'closed' || sheet.dataset.state === 'closing') return;
    computeSnaps();
    applyTy(snaps[state] !== undefined ? snaps[state] : ty);
    paintScrim();
  }
  /* r21.1 → r21.4: 뷰포트 스크롤 리스너 제거(스크롤 중 떨림의 원인) · resize/orientationchange만(열림 상태에서만 동작) */
  window.addEventListener('resize', resync);
  window.addEventListener('orientationchange', resync);
  window.addEventListener('load', function () { resync(); });
  setTimeout(resync, 220);
  setTimeout(resync, 900);
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setState('closed', true);
    else if (e.key === 'ArrowUp') { e.preventDefault(); setState(state === 'closed' ? 'half' : 'full', true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setState(state === 'full' ? 'half' : 'closed', true); }
  });
  var shareBtn = document.getElementById('r211ShareGuide');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var url = 'https://8tongolf.com/';
      if (navigator.share) { navigator.share({ title: '8TONGOLF', url: url }).catch(function () {}); }
      else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () {
          shareBtn.textContent = '✓';
          setTimeout(function () { shareBtn.textContent = shareBtn.getAttribute('data-l') || '공유'; }, 1200);
        }).catch(function () {});
      }
    });
  }
  computeSnaps();
  setState('closed', false);
  ty = snaps.closed;
  window.__r211Sheet = {
    setState: function (s) { setState(s, false); },
    getState: function () { return state; },
    snaps: function () { return snaps; }
  };
})();
