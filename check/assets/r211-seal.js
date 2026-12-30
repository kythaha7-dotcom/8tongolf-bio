/* ══════════════════════════════════════════════════════════════════
   r21.1 (2026-12-30) — 프로님 IMG_7226 '순수 6/6 인증' 왁스 씰 업그레이드 (KO · EN 공용)
   ① 크기 +30% (화면 84→108 · 카드 PNG 150→196) ② 샴페인 골드 글로우 + 스파클 8개 +
      프리미엄 리본 배지 '순수 6/6 인증' ③ 사진 존에 수직 중앙 정렬 · 겹침/잘림 0
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 1) 화면(DOM) 씰 마크업 ── */
  window.__8tg21SealHtml = function (side, label) {
    var txt = label || (side === 'one' ? '순수 6/6 인증' : '순수 6/6 인증');
    var alt = (side === 'one' ? '순수 원플레인 6/6 공식 인증 씰' : '순수 투플레인 6/6 공식 인증 씰');
    /* r21.2c — 글로우(.seal-halo)·스파클(.seal-sparks) 삭제: 씰 본체 + 리본만 */
    return '<img class="seal-img" src="' + (window.__8tg21Asset || 'assets/') + 'seal_pure_' + side + '.png?v=20261230r2145" alt="' + alt + '" width="512" height="512" loading="eager" decoding="async">'
      + '<span class="seal-ribbon"><span class="sr-t">' + txt + '</span></span>';
  };

  /* ── 1b) 혼합형 '빈 인증 슬롯' 화면 마크업 (순수 씰과 1:1 동일 좌표·크기) ── */
  window.__8tg21SealPendingHtml = function (text) {
    var alt = '순수 6/6 인증 대기 슬롯';
    var asset = window.__8tg21Asset || 'assets/';
    return '<img class="seal-ghost" src="' + asset + 'seal_pure_two.png?v=20261230r2145" alt="' + alt + '" width="512" height="512" loading="eager" decoding="async">'
      + '<span class="seal-ribbon is-pending"><span class="sr-t">' + text + '</span></span>';
  };

  /* ── 2) 카드 PNG(CARD 01) 씰 드로잉 ──
     o = {img, x, y, size, kind:'pure-one'|'pure-two', text, font, serif}  */
  window.__8tg21SealArt = function (c, o) {
    var x = o.x, y = o.y, s = o.size, cx = x + s / 2, cy = y + s / 2;
    var k = s / 196;                       /* 196px 기준 배율 */
    var isOne = o.kind === 'pure-one';

    /* r21.2c — 방사형 글로우·스파클·링 100% 삭제 (번짐 0) · 씰 본체 + 타이트한 접촉 그림자 1개만
       r21.5 — 투플레인(밝은 골드/크림)은 #FAF8F4 배경에서 외곽 미세 그림자를 아주 조금 더해 원플(스카이)과 같은 또렷함 (크기·위치 무변경) */
    c.save();
    if (o.kind === 'pure-two') {
      c.shadowColor = 'rgba(20,23,26,.25)';
      c.shadowBlur = Math.max(2, 6 * k) + 1;
      c.shadowOffsetY = Math.max(1.5, 3 * k) + 0.5;
    } else {
      c.shadowColor = 'rgba(20,23,26,.22)';
      c.shadowBlur = Math.max(2, 6 * k);
      c.shadowOffsetY = Math.max(1.5, 3 * k);
    }
    c.drawImage(o.img, x, y, s, s);
    c.restore();

    /* ④ 프리미엄 리본 배지 (씰 바로 아래 · 양 갈래 꼬리) */
    var txt = o.text || '순수 6/6 인증';
    var fs = Math.round(22 * k), rh = Math.round(34 * k), padX = Math.round(17 * k);
    var font = (o.font || ('900 ' + fs + 'px sans-serif')).replace(/__FS__/, fs);
    c.save();
    c.font = font;
    var tw = c.measureText(txt).width;
    var rw = Math.round(tw + padX * 2), rx = Math.round(cx - rw / 2), ry = Math.round(y + s + 6 * k);
    var mainL = isOne ? '#1E5F72' : '#C1931C';
    var mainR = isOne ? '#2C7C90' : '#E6BA45';
    var edge = isOne ? '#0F3E4C' : '#8E6C14';
    var ink = isOne ? '#F8E094' : '#221D10';
    /* 꼬리 */
    var tw2 = Math.round(22 * k), th2 = Math.round(rh * 0.72);
    c.fillStyle = edge;
    c.beginPath();
    c.moveTo(rx + 8 * k, ry + rh * 0.30);
    c.lineTo(rx - tw2, ry + rh * 0.30 + th2);
    c.lineTo(rx + 8 * k, ry + rh * 0.92);
    c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(rx + rw - 8 * k, ry + rh * 0.30);
    c.lineTo(rx + rw + tw2, ry + rh * 0.30 + th2);
    c.lineTo(rx + rw - 8 * k, ry + rh * 0.92);
    c.closePath(); c.fill();
    /* 리본 몸통 */
    var bg = c.createLinearGradient(0, ry, 0, ry + rh);
    bg.addColorStop(0, mainR); bg.addColorStop(0.55, mainL); bg.addColorStop(1, edge);
    c.fillStyle = bg;
    var pr = rh / 2;
    c.beginPath();
    c.moveTo(rx + pr, ry); c.lineTo(rx + rw - pr, ry);
    c.arc(rx + rw - pr, ry + pr, pr, -Math.PI / 2, Math.PI / 2);
    c.lineTo(rx + pr, ry + rh);
    c.arc(rx + pr, ry + pr, pr, Math.PI / 2, -Math.PI / 2);
    c.closePath(); c.fill();
    c.strokeStyle = ink; c.lineWidth = Math.max(1, 1.4 * k); c.stroke();
    c.fillStyle = ink;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(txt, cx, ry + rh / 2 + 0.5 * k);
    c.restore();

    return { kind: o.kind, x: x, y: y, w: s, h: s, ribbon: { x: rx, y: ry, w: rw, h: rh, cx: cx, text: txt } };
  };

  /* ── 2b) 혼합형 '빈 인증 슬롯' 카드 드로잉 (순수 씰과 동일 좌표) ── */
  window.__8tg21SealGhostArt = function (c, o) {
    var x = o.x, y = o.y, s = o.size, cx = x + s / 2, cy = y + s / 2, k = s / 196;
    /* r21.2c — 빈 자리 안개(방사형 번짐) 삭제 */
    /* 실루엣 (같은 왁스 씰 모양 · opacity .26) */
    c.save();
    c.globalAlpha = 0.26;
    c.drawImage(o.img, x, y, s, s);
    c.restore();
    /* 점선 링 1겹 */
    c.save();
    c.strokeStyle = 'rgba(143,18,22,.34)';
    c.lineWidth = Math.max(1, 1.6 * k);
    if (c.setLineDash) c.setLineDash([6 * k, 5 * k]);
    c.beginPath(); c.arc(cx, cy, s * 0.545, 0, Math.PI * 2); c.stroke();
    if (c.setLineDash) c.setLineDash([]);
    c.restore();
    /* 점선 리본 (문구) */
    var txt = o.text || '인증 대기';
    var fs = Math.round(22 * k), rh = Math.round(34 * k), padX = Math.round(17 * k);
    var font = (o.font || ('900 ' + fs + 'px sans-serif')).replace(/__FS__/, fs);
    c.save();
    c.font = font;
    var tw = c.measureText(txt).width;
    /* 리본이 씰 폭(×1.18)을 넘으면 글자를 줄여 좌우(사진·타이틀) 침범 0 */
    while (fs > Math.round(11 * k) && tw + padX * 2 > s * 1.18) {
      fs -= 1; padX = Math.max(Math.round(9 * k), padX - 1);
      c.font = '900 ' + fs + 'px ' + (o.font ? o.font.replace(/^900 \d+px /, '') : 'sans-serif');
      tw = c.measureText(txt).width;
    }
    var rw = Math.round(tw + padX * 2), rx = Math.round(cx - rw / 2), ry = Math.round(y + s + 6 * k);
    var pr = rh / 2;
    c.beginPath();
    c.moveTo(rx + pr, ry); c.lineTo(rx + rw - pr, ry);
    c.arc(rx + rw - pr, ry + pr, pr, -Math.PI / 2, Math.PI / 2);
    c.lineTo(rx + pr, ry + rh);
    c.arc(rx + pr, ry + pr, pr, Math.PI / 2, -Math.PI / 2);
    c.closePath();
    c.fillStyle = 'rgba(250,248,244,.92)'; c.fill();
    c.strokeStyle = 'rgba(143,18,22,.55)'; c.lineWidth = Math.max(1, 1.6 * k);
    if (c.setLineDash) c.setLineDash([5 * k, 4 * k]);
    c.stroke();
    if (c.setLineDash) c.setLineDash([]);
    c.fillStyle = '#8F1216';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, cx, ry + rh / 2 + 0.5 * k);
    c.restore();
    return { kind: o.kind, pending: true, x: x, y: y, w: s, h: s, ribbon: { x: rx, y: ry, w: rw, h: rh, cx: cx, text: txt } };
  };
})();
