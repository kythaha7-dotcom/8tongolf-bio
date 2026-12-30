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
    var sparks = '';
    for (var i = 1; i <= 8; i++) sparks += '<i style="--i:' + i + '"></i>';
    return '<span class="seal-halo" aria-hidden="true"></span>'
      + '<span class="seal-sparks" aria-hidden="true">' + sparks + '</span>'
      + '<img class="seal-img" src="' + (window.__8tg21Asset || 'assets/') + 'seal_pure_' + side + '.png" alt="' + alt + '" width="512" height="512" loading="eager" decoding="async">'
      + '<span class="seal-ribbon"><span class="sr-t">' + txt + '</span></span>';
  };

  /* ── 1b) 혼합형 '빈 인증 슬롯' 화면 마크업 (순수 씰과 1:1 동일 좌표·크기) ── */
  window.__8tg21SealPendingHtml = function (text) {
    var alt = '순수 6/6 인증 대기 슬롯';
    var asset = window.__8tg21Asset || 'assets/';
    return '<span class="seal-halo is-pending" aria-hidden="true"></span>'
      + '<img class="seal-ghost" src="' + asset + 'seal_pure_two.png" alt="' + alt + '" width="512" height="512" loading="eager" decoding="async">'
      + '<span class="seal-ribbon is-pending"><span class="sr-t">' + text + '</span></span>';
  };

  /* ── 2) 카드 PNG(CARD 01) 씰 드로잉 ──
     o = {img, x, y, size, kind:'pure-one'|'pure-two', text, font, serif}  */
  window.__8tg21SealArt = function (c, o) {
    var x = o.x, y = o.y, s = o.size, cx = x + s / 2, cy = y + s / 2;
    var k = s / 196;                       /* 196px 기준 배율 */
    var isOne = o.kind === 'pure-one';

    /* ① 샴페인 골드 글로우 (뒤) */
    c.save();
    var gl = c.createRadialGradient(cx, cy, s * 0.14, cx, cy, s * 0.80);
    gl.addColorStop(0, 'rgba(246,220,136,.50)');
    gl.addColorStop(0.42, 'rgba(212,167,44,.20)');
    gl.addColorStop(0.72, 'rgba(212,167,44,.06)');
    gl.addColorStop(1, 'rgba(212,167,44,0)');
    c.fillStyle = gl;
    c.beginPath(); c.arc(cx, cy, s * 0.80, 0, Math.PI * 2); c.fill();
    c.restore();

    /* ①b 얇은 골드 링 1겹 (절제) */
    c.save();
    c.strokeStyle = 'rgba(212,167,44,.34)';
    c.lineWidth = Math.max(1, s * 0.007);
    c.beginPath(); c.arc(cx, cy, s * 0.575, 0, Math.PI * 2); c.stroke();
    c.restore();

    /* ② 미니멀 골드 스파클 8개 (고정 좌표 · 유치한 원색 폭죽 0) */
    var SP = [[-.50, -.42, 4.4], [-.13, -.57, 2.5], [.43, -.46, 3.3], [.57, -.05, 2.1],
              [.46, .41, 3.9], [.11, .57, 2.5], [-.45, .44, 3.1], [-.57, .04, 1.9]];
    for (var i = 0; i < SP.length; i++) {
      var px = cx + SP[i][0] * s, py = cy + SP[i][1] * s, r = SP[i][2] * k;
      c.save();
      var sg = c.createRadialGradient(px, py, 0, px, py, r * 3.4);
      sg.addColorStop(0, 'rgba(246,220,136,.95)');
      sg.addColorStop(0.34, 'rgba(212,167,44,.40)');
      sg.addColorStop(1, 'rgba(212,167,44,0)');
      c.fillStyle = sg;
      c.beginPath(); c.arc(px, py, r * 3.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = i % 2 ? 'rgba(254,253,225,.96)' : 'rgba(246,220,136,.98)';
      c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    /* ③ 씰 본체 */
    c.drawImage(o.img, x, y, s, s);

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
    /* 은은한 빈 자리 안개 */
    c.save();
    var gl = c.createRadialGradient(cx, cy, s * 0.16, cx, cy, s * 0.78);
    gl.addColorStop(0, 'rgba(20,23,26,.06)');
    gl.addColorStop(0.55, 'rgba(20,23,26,.03)');
    gl.addColorStop(1, 'rgba(20,23,26,0)');
    c.fillStyle = gl;
    c.beginPath(); c.arc(cx, cy, s * 0.78, 0, Math.PI * 2); c.fill();
    c.restore();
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
