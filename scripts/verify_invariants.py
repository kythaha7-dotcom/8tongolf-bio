#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""8tongolf.com 불변 고정값(Invariants) 자동 검증 — r15 (2026-12-29)

앞으로 어떤 수정·배포를 하든 아래 고정값이 하나라도 깨지면 exit 1 로 즉시 실패한다.

  1. 상단 헤더 2중 선: 위 노랑 #D4A72C 2px + 아래 빨강 #8F1216 4px (총 6px)
     == 하단 푸터 위 2중 선(위 빨강 #8F1216 4px + 아래 노랑 #D4A72C 2px)의 거울 대칭 · 같은 두께 · 같은 헥스
     (/check/, /check/en/, 홈 / 공통)
  2. 혼합형 결과에서 STAMP 01~06 바로 아래 STEP BY STEP 순서
  3. 푸터 '8TONGOLF 허브' 0건 · '유튜브 멤버십'/'유튜브 멤버쉽'/'YouTube Membership' 0건(사이트 전체 소스 + 렌더 본문 전수) → '유튜브'(영문 'YouTube') 고정
  4. 헤더 우측 EN(/check/) · KO(/check/en/) 대칭 존재, 푸터 중복 EN/KO 0건
  5. open.kakao.com 링크에 target="_blank" 0건 (홈 · /check/ · /check/en/ 전수)
  6. 인스타 인앱 경고 박스(inappTip 등 노란 경고 팁) 0건
  7. 금지어('틀렸다', '잘못됐다') 0건

Usage:
  python3 scripts/verify_invariants.py            # 정적 검사만 (현재 파일 그대로)
  python3 scripts/verify_invariants.py --browser  # + Playwright 실제 렌더링 실측 (로컬 서버 자동 기동)
  python3 scripts/verify_invariants.py --root <dir> [--browser]
"""
import argparse
import functools
import os
import re
import sys
import threading
from pathlib import Path

FAILS = []
PASSES = []


def ok(name, detail=""):
    PASSES.append((name, detail))
    print(f"  PASS  {name}" + (f" — {detail}" if detail else ""))


def fail(name, detail=""):
    FAILS.append((name, detail))
    print(f"  FAIL  {name}" + (f" — {detail}" if detail else ""))


def check(cond, name, detail=""):
    if cond:
        ok(name, detail)
    else:
        fail(name, detail)
    return bool(cond)


# ────────────────────────────── static helpers ──────────────────────────────
GRAD_RE = re.compile(
    r"linear-gradient\(\s*to bottom\s*,\s*(#[0-9A-Fa-f]{6})\s+0(?:px)?\s+(\d+(?:\.\d+)?)px\s*,\s*"
    r"(#[0-9A-Fa-f]{6})\s+(\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px"
)


def parse_grad(rule_body):
    """rule body → [(color.upper(), thickness_px), ...] or None"""
    m = GRAD_RE.search(rule_body)
    if not m:
        return None
    c1, a1, c2, a2, b2 = m.group(1).upper(), float(m.group(2)), m.group(3).upper(), float(m.group(4)), float(m.group(5))
    return [(c1, round(a1, 2)), (c2, round(b2 - a2, 2)), ("TOTAL", round(b2, 2))]


def last_rule(css, selector_regex, need=None):
    """last `selector{...}` rule body (no nesting); need=None or substring the body must contain"""
    out = None
    for m in re.finditer(selector_regex + r"\s*\{([^{}]*)\}", css):
        if need is not None and need not in m.group(1):
            continue
        out = (m.group(0), m.group(1), m.start())
    return out


def _double_line_checks(css, label):
    """css 텍스트(외부 CSS 또는 홈 인라인 <style>) 한 벌에 대해 2중 선 불변값 검사"""
    fr = last_rule(css, r"(?:\.site-foot|\.foot(?![\w-]))", need="linear-gradient")
    fstops = parse_grad(fr[1]) if fr else None
    check(fstops is not None and fstops[:2] == [("#8F1216", 4.0), ("#D4A72C", 2.0)] and fstops[2][1] == 6.0,
          f"{label} 푸터 2중 선 = #8F1216 4px(위) + #D4A72C 2px(아래), 6px",
          str(fstops))

    tr = last_rule(css, r"\.mast::after")
    tstops = parse_grad(tr[1]) if tr else None
    check(tstops is not None and tstops[:2] == [("#D4A72C", 2.0), ("#8F1216", 4.0)] and tstops[2][1] == 6.0,
          f"{label} 헤더 2중 선 = #D4A72C 2px(위) + #8F1216 4px(아래), 6px",
          str(tstops))

    if fstops and tstops:
        same_thickness = sorted([fstops[0][1], fstops[1][1]]) == sorted([tstops[0][1], tstops[1][1]])
        same_colors = {fstops[0][0], fstops[1][0]} == {tstops[0][0], tstops[1][0]}
        mirrored = fstops[0][0] == tstops[1][0] and fstops[1][0] == tstops[0][0]
        check(same_thickness and same_colors and mirrored and fstops[2][1] == tstops[2][1],
              f"{label} 헤더/푸터 2중 선 두께·헥스 동일 + 거울 대칭",
              f"top={tstops} bottom={fstops}")

    mr = last_rule(css, r"\.mast(?![\w-])")
    check(mr is not None and "padding-bottom:6px" in mr[1].replace(" ", ""),
          f"{label} .mast padding-bottom:6px (선 전용 띠 확보)", (mr[1][:100] if mr else ""))
    check(mr is not None and "background-image:none" in mr[1].replace(" ", ""),
          f"{label} .mast 옛 그라디언트 제거(::after 한 곳에서만 그림)")
    check(tr is not None and "height:6px" in tr[1].replace(" ", ""),
          f"{label} .mast::after height:6px")
    if fr and tr:
        check(tr[2] > fr[2], f"{label} 헤더 선 규칙이 푸터 규칙 뒤(캐스케이드 최후)", f"{tr[2]} > {fr[2]}")


def check_footer_links(html, lang):
    foot = re.findall(r'<nav class="foot-links"[^>]*>(.*?)</nav>', html, re.S)
    if not foot:
        return None
    texts = []
    for nav in foot:
        texts.append([re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", a)).strip() for a in re.findall(r"<a\b[^>]*>.*?</a>", nav, re.S)])
    return texts


def static_checks(root: Path):
    print("== 정적 불변 고정값 검사 ==")
    site_css = root / "check/assets/check-app.css"
    check_page = root / "check/index.html"
    en_page = root / "check/en/index.html"
    home_page = root / "index.html"
    app_js = root / "check/assets/check-app.js"
    tail_js = root / "check/assets/check-app-tail.js"

    for p in (site_css, check_page, en_page, home_page, app_js):
        if not p.exists():
            fail(f"파일 존재: {p.relative_to(root)}")
            return
    check(True, "필수 파일 존재 (check-app.css · check-app.js · /check/ · /check/en/ · 홈)")

    # 1) double lines
    _double_line_checks(site_css.read_text(encoding="utf-8"), "CSS(/check/·/check/en/)")
    _double_line_checks(home_page.read_text(encoding="utf-8"), "홈 /")

    # 2) STAMP 01~06 → STEP BY STEP (mixed) : DOM 순서 + 렌더 코드
    for name, html in (("/check/", check_page.read_text(encoding="utf-8")), ("/check/en/", en_page.read_text(encoding="utf-8"))):
        i_st = html.find('id="resStamps"')
        i_kb = html.find('id="resKeyBlock"')
        i_wrap = html.find('id="resStepByStepWrap"')
        check(0 < i_st < i_kb < i_wrap, f"{name} 결과 DOM 순서 resStamps → resKeyBlock → resStepByStepWrap",
              f"{i_st} < {i_kb} < {i_wrap}")
    js_ko = app_js.read_text(encoding="utf-8")
    js_en = en_page.read_text(encoding="utf-8")
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        m = re.search(r'if \(d\.kind === "mixed"\) \{([^}]*?)kb\.innerHTML = sbsHtml \+ practiceSplitHtml\(d, (?:false|true)\);', js, re.S)
        # 주석이 사이에 있어도 잡히도록 별도로 문장 자체를 확인
        has_stmt = "kb.innerHTML = sbsHtml + practiceSplitHtml(d, false);" in js
        check(has_stmt, f"{name} 혼합형: STAMP 아래 #resKeyBlock 에 STEP BY STEP 먼저 배치")
        m2 = re.search(r'if \(d\.kind === "mixed"\) \{\s*sbsWrap\.innerHTML = "";', js)
        check(m2 is not None, f"{name} 혼합형: #resStepByStepWrap 비움(아래 중복 0)")
        check(js.count('id=\\"resStepByStep\\"') >= 1 or 'id="resStepByStep"' in js or 'id=\\"resStepByStep\\"' in js,
              f"{name} STEP BY STEP 섹션(id=resStepByStep) 생성 코드 존재")

    # 3) footer wording: 허브 0 · 멤버십 0 · 유튜브 / YouTube 고정
    ko = check_page.read_text(encoding="utf-8")
    en = en_page.read_text(encoding="utf-8")
    home = home_page.read_text(encoding="utf-8")
    check("8TONGOLF 허브" not in ko and "8TONGOLF 허브" not in en and "8TONGOLF 허브" not in home,
          "푸터 '8TONGOLF 허브' 0건 (ko/en/home)")
    check("8TONGOLF Hub" not in ko and "8TONGOLF Hub" not in en and "8TONGOLF Hub" not in home,
          "푸터 '8TONGOLF Hub' 0건 (ko/en/home)")
    # 3-1) '유튜브 멤버십/멤버쉽/YouTube Membership' 사이트 전체 소스 전수 0건 (푸터·본문·JS·인라인 포함)
    MEMBERSHIP_RE = re.compile(r"유튜브\s*멤버(십|쉽)|YouTube\s+Membership", re.I)
    site_text_rels = [
        "index.html", "404.html", "pdf.html", "privacy.html",
        "check/index.html", "check/en/index.html",
        "check/assets/check-app.js", "check/assets/check-app-tail.js", "check/assets/check-app.css",
    ]
    mem_hits = []
    scanned = 0
    for rel in site_text_rels:
        sp = root / rel
        if not sp.exists():
            continue
        scanned += 1
        ms = [m.group(0) for m in MEMBERSHIP_RE.finditer(sp.read_text(encoding="utf-8"))]
        if ms:
            mem_hits.append(f"{rel}:{len(ms)}")
    check(scanned == len(site_text_rels) and not mem_hits,
          f"사이트 전체 '유튜브 멤버십/멤버쉽/YouTube Membership' 0건 ({scanned}개 소스 전수)",
          ", ".join(mem_hits) if mem_hits else "0건")
    check("▶ 유튜브에서 6편 전체 보기" in js_ko and "▶ 유튜브에서 단계별 교정 영상 보기" in js_ko,
          "check-app.js 본문 버튼 = '▶ 유튜브에서 6편 전체 보기' · '▶ 유튜브에서 단계별 교정 영상 보기'")
    check("▶ See all 6 episodes on YouTube<" in en and "▶ Step-by-step correction videos on YouTube<" in en,
          "/check/en/ 본문 버튼 = 'See all 6 episodes on YouTube' · 'Step-by-step correction videos on YouTube'")
    check('yt: "https://www.youtube.com/@8TonGolf/join"' in js_ko and 'yt: "https://www.youtube.com/@8TonGolf/join"' in en
          and "utm_source=check_result&utm_medium=drill" in js_ko and "utm_source=check_en&utm_medium=drill" in en,
          "유튜브 링크 URL(@8TonGolf/join · utm) 유지")
    check("check-app.js?v=20261229r16" in ko,
          "/check/ check-app.js 캐시 버스터 = ?v=20261229r16")
    ko_links = check_footer_links(ko, "ko")
    en_links = check_footer_links(en, "en")
    check(ko_links is not None and len(ko_links) == 3 and all(t == ["유튜브", "인스타그램", "1:1 레슨 카카오톡 오픈채팅"] for t in ko_links),
          "/check/ 푸터 링크 = 유튜브 · 인스타그램 · 1:1 레슨 카카오톡 오픈채팅 (3개 푸터 모두)", str(ko_links[:1]))
    check(en_links is not None and len(en_links) == 3 and all(t == ["YouTube", "Instagram", "1:1 Lesson Inquiry"] for t in en_links),
          "/check/en/ 푸터 링크 = YouTube · Instagram · 1:1 Lesson Inquiry (3개 푸터 모두)", str(en_links[:1]))
    check(ko.count(">유튜브</a>") == 3, "/check/ 푸터 '유튜브' 3개 푸터 모두 고정", str(ko.count(">유튜브</a>")))
    check(en.count(">YouTube</a>") == 3, "/check/en/ 푸터 'YouTube' 3개 푸터 모두 고정", str(en.count(">YouTube</a>")))

    # 4) header EN/KO symmetric, footer lang link 0
    def ribbon_of(html):
        m = re.search(r'<div class="ribbon">(.*?)</div>', html, re.S)
        return m.group(1) if m else ""

    rk, re_ = ribbon_of(ko), ribbon_of(en)
    check('class="ribbon-lang"' in rk and '>EN</a>' in rk and 'href="/check/en/"' in rk,
          "/check/ 헤더 우측 EN 알약 → /check/en/")
    check('class="ribbon-lang"' in re_ and '>KO</a>' in re_ and 'href="/check/"' in re_,
          "/check/en/ 헤더 우측 KO 알약 → /check/")
    check("foot-lang" not in ko and "foot-lang" not in en, "푸터 중복 EN/KO(foot-lang) 0건")
    check(ko.count('class="ribbon-lang"') == 1 and en.count('class="ribbon-lang"') == 1,
          "헤더 EN/KO 알약 각 1개(중복 0)")
    # EN/KO pill must not sit in the footer nav
    for name, html in (("/check/", ko), ("/check/en/", en)):
        navs = re.findall(r'<nav class="foot-links"[^>]*>(.*?)</nav>', html, re.S)
        check(all("ribbon-lang" not in n and not re.search(r">\s*(EN|KO|KR)\s*</a>", n) for n in navs),
              f"{name} 푸터에 EN/KO/KR 언어 링크 0건")

    # 5) open.kakao.com target="_blank" 0건
    for name, p in (("홈", home_page), ("/check/", check_page), ("/check/en/", en_page),
                    ("check-app.js", app_js), ("check-app-tail.js", tail_js)):
        if not p.exists():
            continue
        t = p.read_text(encoding="utf-8")
        tags = re.findall(r"<a\b[^>]*open\.kakao\.com[^>]*>", t)
        bad = [x for x in tags if re.search(r'target\s*=\s*["\']?_blank', x, re.I)]
        check(len(bad) == 0, f"{name} open.kakao.com target=\"_blank\" 0건 (앵커 {len(tags)}개)", f"bad={len(bad)}")

    # 6) inappTip / 경고 박스 0건
    all_files = [check_page, en_page, app_js, tail_js, site_css, home_page]
    for p in all_files:
        t = p.read_text(encoding="utf-8")
        check("inappTip" not in t, f"{p.relative_to(root)} inappTip 0건")
        check("rpInappBox" not in t and "cardInappBox" not in t, f"{p.relative_to(root)} 인앱 경고 박스(rpInappBox/cardInappBox) 0건")
    ko_t, en_t, js_t = ko, en, app_js.read_text(encoding="utf-8")
    for w in ("인스타 앱에서는 자동 저장이 막혀", "인스타·틱톡 앱에서는 저장이 막힐", "Safari/Chrome으로 열기"):
        check(w not in ko_t and w not in js_t, f"인앱 경고 문구 0건: '{w}'")

    # 7) 금지어
    for p in all_files + [root / "pdf.html", root / "privacy.html"]:
        if not p.exists():
            continue
        t = p.read_text(encoding="utf-8")
        for w in ("틀렸다", "잘못됐다"):
            check(w not in t, f"{p.relative_to(root)} 금지어 '{w}' 0건")

    # 8) PDF 인앱 경로: pdf.html 같은 탭 + 3파일 묶음 제거
    check('id="rpPdfOpen" href="https://8tongolf.com/pdf.html"' in ko and
          'id="rpPdfOpen" href="https://8tongolf.com/pdf.html"' in en,
          "인앱 모달 ‘4쪽 PDF 바로 보기’ = https://8tongolf.com/pdf.html (ko/en, 같은 탭 · target 없음)")
    check("pngs.concat([pdfShareFile])" not in js_ko and "pngs.concat([pdfShareFile])" not in js_en,
          "인앱 공유 묶음에서 PDF 제거(3파일 share 0건)")
    check('location.href = "https://8tongolf.com/pdf.html"' in js_ko and
          'location.href = "https://8tongolf.com/pdf.html"' in js_en,
          "인앱 ‘4쪽 PDF’ 버튼 → pdf.html 같은 탭")


# ────────────────────────────── browser checks ──────────────────────────────
UA_IPHONE = ("Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 "
             "(KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1")
UA_IG = ("Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 "
         "(KHTML, like Gecko) Mobile/15E148 Instagram 392.0.0.34.88 (iPhone15,2; iOS 18_5; ko_KR; ko-KR; "
         "scale=3.00; 1179x2556; 557033705) NW/3")
INIT = """
try { Object.defineProperty(Navigator.prototype, 'webdriver', { get: function(){ return undefined; } }); } catch(e){}
try { Object.defineProperty(navigator, 'webdriver', { get: function(){ return undefined; } }); } catch(e){}
"""

MEASURE_JS = r"""() => {
  const cs = (el, pseudo) => el ? getComputedStyle(el, pseudo || null) : null;
  const rect = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}; };
  const mast = document.querySelector('.mast');
  const ribbon = document.querySelector('.mast .ribbon');
  const after = cs(mast, '::after');
  const afterRect = (() => { const s = cs(mast, '::after'); return s ? {h: parseFloat(s.height), bg: s.backgroundImage} : null; })();
  const foot = [...document.querySelectorAll('.site-foot, body > .foot, .foot')].find(e => e.getBoundingClientRect().height > 0);
  const kids = ribbon ? [...ribbon.children].filter(e => e.getBoundingClientRect().width > 0).map(e => ({cls: (e.className||'').toString(), id: e.id||'', text: (e.innerText||'').trim().slice(0,20), r: rect(e), cy: (rect(e).y + rect(e).h/2)})) : [];
  const rowTops = [...new Set(kids.map(k => Math.round(k.r.y)))];
  return {
    scrollH: document.documentElement.scrollHeight, vh: innerHeight, vw: innerWidth,
    mastBg: cs(mast).backgroundImage, mastRect: rect(mast), mastPadB: cs(mast).paddingBottom,
    ribbonRect: rect(ribbon), ribbonH: ribbon ? cs(ribbon).height : null, ribbonScrollW: ribbon ? ribbon.scrollWidth : null, ribbonClientW: ribbon ? ribbon.clientWidth : null,
    afterBg: after ? after.backgroundImage : null, afterH: after ? after.height : null, afterContent: after ? after.content : null,
    footBg: foot ? cs(foot).backgroundImage : null, footBgPos: foot ? cs(foot).backgroundPosition : null,
    footLinks: foot ? [...foot.querySelectorAll('.foot-links a')].map(a => ({t:(a.innerText||'').trim(), y: Math.round(a.getBoundingClientRect().y)})) : [],
    footLang: document.querySelectorAll('.foot-lang').length,
    ribbonLang: ribbon ? [...ribbon.querySelectorAll('.ribbon-lang')].map(a => ({t:(a.innerText||'').trim(), href:a.getAttribute('href'), target:a.getAttribute('target'), r:rect(a)})) : [],
    kakaoBlank: [...document.querySelectorAll('a[href*="open.kakao.com"]')].filter(a => (a.getAttribute('target')||'').toLowerCase()==='_blank').length,
    inappTip: document.querySelectorAll('#inappTip, .inapp-tip, #rpInappBox, #cardInappBox').length,
    badWords: ((document.body.innerText||'').match(/틀렸다|잘못됐다/g) || []).length,
    hub: (document.body.innerText.split('8TONGOLF 허브').length - 1) + (document.body.innerText.split('8TONGOLF Hub').length - 1),
    membership: ((document.body.innerText || '').match(/유튜브\s*멤버(십|쉽)|YouTube\s+Membership/gi) || []).length,
    membershipHtml: ((document.documentElement.innerHTML || '').match(/유튜브\s*멤버(십|쉽)|YouTube\s+Membership/gi) || []).length,
  };
}"""

RESULT_ORDER_JS = r"""() => {
  const q = s => document.querySelector(s);
  const r = e => { const b = e.getBoundingClientRect(); return {top: Math.round(b.top + scrollY), bottom: Math.round(b.bottom + scrollY), h: Math.round(b.height)}; };
  const st = q('#resStamps'), kb = q('#resKeyBlock'), sbs = q('#resStepByStep'), wrap = q('#resStepByStepWrap');
  return {
    kind: document.body.className || '',
    stampsH: st ? r(st).h : 0, stampsBottom: st ? r(st).bottom : null,
    kbTop: kb ? r(kb).top : null, kbBottom: kb ? r(kb).bottom : null, kbFirst: kb && kb.firstElementChild ? (kb.firstElementChild.id || kb.firstElementChild.className) : null,
    sbsInKb: !!(kb && sbs && kb.contains(sbs)), sbsTop: sbs ? r(sbs).top : null,
    sbsWrapHidden: wrap ? wrap.hidden : null, sbsWrapChildren: wrap ? wrap.children.length : 0,
    sbsHead: sbs ? sbs.querySelector('.sbs-h').innerText.trim() : null,
  };
}"""

FLOW_JS = None

SHARE_STUB_OK = """
(() => {
  window.__shareCalls = [];
  navigator.canShare = function (d) { return !!(d && d.files && d.files.length); };
  navigator.share = function (d) {
    const files = (d && d.files) || [];
    window.__shareCalls.push({ n: files.length, names: files.map(f => f.name), types: files.map(f => f.type) });
    return Promise.resolve();
  };
})();
"""
SHARE_STUB_REJECT = """
(() => {
  window.__shareCalls = [];
  navigator.canShare = function (d) { return !!(d && d.files && d.files.length); };
  navigator.share = function (d) {
    const files = (d && d.files) || [];
    window.__shareCalls.push({ n: files.length, names: files.map(f => f.name), types: files.map(f => f.type) });
    return Promise.reject(new DOMException('Share canceled', 'AbortError'));
  };
})();
"""


def browser_checks(root: Path, base=None):
    print("== 브라우저 실측 불변 고정값 검사 == " + (base if base else "로컬 서버"))
    _SYSROOT = "/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu"
    if os.path.isdir(_SYSROOT):
        os.environ["LD_LIBRARY_PATH"] = _SYSROOT + (":" + os.environ.get("LD_LIBRARY_PATH", ""))
    try:
        from playwright.sync_api import sync_playwright
    except Exception as e:  # pragma: no cover
        fail("playwright 불러오기", str(e))
        return

    srv = None
    if base:
        base = base.rstrip("/")
    else:
        from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
        PORT = 8137
        class _Quiet(SimpleHTTPRequestHandler):
            def log_message(self, *a, **k):  # noqa: D401 — silence access log
                pass

        handler = functools.partial(_Quiet, directory=str(root))
        srv = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{PORT}"

    def is_top_grad(s):
        if not s:
            return False
        # gold 2px on top, red 4px below
        return ("rgb(212, 167, 44)" in s and "rgb(143, 18, 22)" in s
                and re.search(r"rgb\(212, 167, 44\) 0px, rgb\(212, 167, 44\) 2px, rgb\(143, 18, 22\) 2px, rgb\(143, 18, 22\) 6px", s) is not None)

    def is_footer_grad(s):
        if not s:
            return False
        return re.search(r"rgb\(143, 18, 22\) 0px, rgb\(143, 18, 22\) 4px, rgb\(212, 167, 44\) 4px, rgb\(212, 167, 44\) 6px", s) is not None

    with sync_playwright() as p:
        br = p.chromium.launch(args=["--no-sandbox"])

        def ctx_new(ua, w, h, mobile, init=None):
            c = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if mobile else 1,
                               locale="ko-KR", user_agent=ua, is_mobile=mobile, has_touch=mobile)
            c.add_init_script(INIT)
            if init:
                c.add_init_script(init)
            return c

        for key, path in (("check", "/check/"), ("en", "/check/en/"), ("home", "/")):
            # ---- mobile 390x844 ----
            c = ctx_new(UA_IPHONE, 390, 844, True)
            pg = c.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            pg.goto(base + path, wait_until="load", timeout=60000)
            pg.wait_for_timeout(1200)
            m = pg.evaluate(MEASURE_JS)
            tag = f"[390] {path}"
            check(is_top_grad(m["afterBg"]), f"{tag} 헤더 ::after 2중 선 = 노랑 2px(위)+빨강 4px(아래)", str(m["afterBg"])[:120])
            check(m["afterH"] == "6px", f"{tag} 헤더 ::after 높이 6px", str(m["afterH"]))
            check(is_footer_grad(m["footBg"]), f"{tag} 푸터 2중 선 = 빨강 4px(위)+노랑 2px(아래)", str(m["footBg"])[:120])
            check(m["mastBg"] == "none", f"{tag} .mast 자체 그라디언트 없음(선은 ::after 한 곳)", str(m["mastBg"])[:80])
            # line sits below the black bar, not covered by ribbon
            check(m["ribbonRect"] and m["mastRect"] and m["ribbonRect"]["bottom"] <= m["mastRect"]["bottom"] - 6 + 0.6,
                  f"{tag} 2중 선이 리본(검은 바) 아래 6px 띠에 노출", f"ribbon.bottom={m['ribbonRect']['bottom']:.1f} mast.bottom={m['mastRect']['bottom']:.1f}")
            check(len(m["ribbonLang"]) == 1 and m["ribbonLang"][0]["t"] == ("EN" if key == "check" else "KO" if key == "en" else None) if key != "home" else len(m["ribbonLang"]) == 0,
                  f"{tag} 헤더 우측 언어 알약", str(m["ribbonLang"]))
            check(m["footLang"] == 0, f"{tag} 푸터 언어 링크 0건", str(m["footLang"]))
            if key in ("check", "en"):
                check(all(k["r"]["y"] == m["ribbonLang"][0]["r"]["y"] and k["r"]["bottom"] == m["ribbonLang"][0]["r"]["bottom"] for k in m["ribbonLang"]) and m["ribbonLang"][0]["r"]["right"] <= 390,
                      f"{tag} EN/KO 알약이 헤더 한 줄 안에 들어옴", str(m["ribbonLang"][0]["r"]))
                check(m["ribbonScrollW"] is not None and m["ribbonScrollW"] <= m["ribbonClientW"],
                      f"{tag} 헤더 가로 넘침 0", f"scrollW={m['ribbonScrollW']} clientW={m['ribbonClientW']}")
                check(len(m["footLinks"]) == 3 and len(set(l["y"] for l in m["footLinks"])) == 1,
                      f"{tag} 푸터 링크 3개 한 줄 정렬", str(m["footLinks"]))
            check(m["kakaoBlank"] == 0, f"{tag} open.kakao target=_blank 0건", str(m["kakaoBlank"]))
            check(m["inappTip"] == 0, f"{tag} inappTip/경고 박스 0건")
            check(m["badWords"] == 0, f"{tag} 금지어 0건", str(m["badWords"]))
            check(m["hub"] == 0 and m["membership"] == 0 and m["membershipHtml"] == 0,
                  f"{tag} 허브/유튜브 멤버십 문구 0건(렌더 본문+HTML 전수)",
                  f"hub={m['hub']} text={m['membership']} html={m['membershipHtml']}")
            check(len(errs) == 0, f"{tag} 콘솔/페이지 에러 0", str(errs[:2]))
            c.close()

            # ---- PC 1440x900 (0-scroll) ----
            c = ctx_new(None, 1440, 900, False)
            pg = c.new_page()
            pg.goto(base + path, wait_until="load", timeout=60000)
            pg.wait_for_timeout(1200)
            m = pg.evaluate(MEASURE_JS)
            tagp = f"[1440x900] {path}"
            check(m["scrollH"] == 900, f"{tagp} 0스크롤 scrollHeight === 900", str(m["scrollH"]))
            check(is_top_grad(m["afterBg"]) and is_footer_grad(m["footBg"]), f"{tagp} 헤더/푸터 2중 선 유지")
            if key in ("check", "en"):
                check(m["ribbonLang"] and m["ribbonLang"][0]["t"] == ("EN" if key == "check" else "KO"), f"{tagp} 언어 알약 유지")
                check(len(m["footLinks"]) == 3, f"{tagp} 푸터 링크 3개", str(len(m["footLinks"])))
            c.close()

        # ---- mixed result: STAMP 01~06 → STEP BY STEP (mobile 390, local /check/) + IN_APP save flow ----
        def flow(pg, pattern="111112", path="/check/"):
            pg.goto(base + path + "?notrack=1&reset=1", wait_until="load", timeout=60000)
            pg.wait_for_timeout(1200)
            pg.click("#startBtn", timeout=15000)
            pg.wait_for_timeout(500)
            for i in range(6):
                plane = "one" if pattern[i] == "1" else "two"
                sel = f'#stepCards .card[data-plane="{plane}"]'
                pg.wait_for_selector(sel, timeout=20000)
                pg.wait_for_timeout(200)
                pg.click(sel)
                pg.wait_for_timeout(350)
            pg.wait_for_function("() => document.getElementById('screen-result') && !document.getElementById('screen-result').hidden", timeout=20000)
            pg.wait_for_timeout(2500)

        c = ctx_new(UA_IPHONE, 390, 844, True)
        pg = c.new_page()
        flow(pg)
        o = pg.evaluate(RESULT_ORDER_JS)
        check(o["sbsInKb"] and o["stampsBottom"] is not None and o["sbsTop"] is not None and o["sbsTop"] >= o["stampsBottom"] - 1,
              "[mixed] STAMP 01~06 바로 아래 STEP BY STEP", str(o))
        check(o["sbsWrapHidden"] is True and o["sbsWrapChildren"] == 0, "[mixed] 아래쪽 STEP BY STEP 중복 0", str(o))
        rc = pg.evaluate(r"""() => { const t = document.body.innerText || '';
          const links = [...document.querySelectorAll('#recWrap a.rec-all, #drillYtBtn')].map(a => a.innerText.trim());
          return {bad: (t.match(/유튜브\s*멤버(십|쉽)|YouTube\s+Membership/gi) || []).length, links}; }""")
        check(rc["bad"] == 0 and len(rc["links"]) >= 2 and all("유튜브" in x for x in rc["links"]),
              "[mixed 결과] 결과 화면 본문 '유튜브 멤버십' 0건 + 추천/드릴 버튼 '유튜브'", str(rc))
        c.close()

        # EN mixed result: rendered buttons say 'on YouTube' (no 'YouTube Membership')
        c = ctx_new(UA_IPHONE, 390, 844, True)
        c.add_init_script("try{Object.defineProperty(Navigator.prototype,'language',{get:function(){return 'en-US';}});}catch(e){}")
        pg = c.new_page()
        flow(pg, path="/check/en/")
        rc_en = pg.evaluate(r"""() => { const t = document.body.innerText || '';
          const links = [...document.querySelectorAll('#recWrap a.rec-all, #drillYtBtn')].map(a => a.innerText.trim());
          return {bad: (t.match(/YouTube\s+Membership/gi) || []).length, links}; }""")
        check(rc_en["bad"] == 0 and len(rc_en["links"]) >= 2 and all("on YouTube" in x for x in rc_en["links"]),
              "[EN mixed 결과] 결과 화면 본문 'YouTube Membership' 0건 + 추천/드릴 버튼 'on YouTube'", str(rc_en))
        c.close()

        # IN_APP (Instagram UA) + share resolves → 2 files only (no PDF)
        c = ctx_new(UA_IG, 390, 844, True, SHARE_STUB_OK)
        pg = c.new_page()
        flow(pg)
        pg.click("#r9PdfBtn"); pg.wait_for_timeout(900)
        calls = pg.evaluate("() => window.__shareCalls")
        check(len(calls) == 1 and calls[0]["n"] == 2 and all("pdf" not in (t or "").lower() for t in calls[0]["types"]),
              "[IN_APP] 저장 1탭 → 사진 2장만 공유(PDF 제외)", str(calls))
        c.close()

        # IN_APP + share rejected (AbortError) → clean modal with pdf.html button
        c = ctx_new(UA_IG, 390, 844, True, SHARE_STUB_REJECT)
        pg = c.new_page()
        flow(pg)
        pg.click("#r9PdfBtn"); pg.wait_for_timeout(900)
        st = pg.evaluate("""() => { const m = document.getElementById('resultPhotoModal'); const a = document.getElementById('rpPdfOpen');
          return {modalOpen: !!(m && !m.hidden), pdfHidden: a ? a.hidden : null, href: a ? a.getAttribute('href') : null,
                  target: a ? a.getAttribute('target') : null, text: a ? a.innerText.trim() : null,
                  visible: !!(a && !a.hidden && a.getBoundingClientRect().height > 0), lp: (document.getElementById('rpLongPressNote')||{}).hidden,
                  saveHidden: (document.getElementById('rpSaveBtn')||{}).hidden, guideHidden: (document.getElementById('rpGuide')||{}).hidden,
                  clean: m ? m.classList.contains('r11-clean') : null, images: [...document.querySelectorAll('#resultPhotoModal img')].filter(i => !i.hidden && i.getBoundingClientRect().height > 0).length}; }""")
        check(st["modalOpen"] and st["visible"] and st["href"] == "https://8tongolf.com/pdf.html" and st["target"] is None,
              "[IN_APP·거절] 모달 확실히 뜨고 ‘4쪽 PDF 바로 보기’ → pdf.html 같은 탭", str(st))
        check(st["lp"] is False and st["saveHidden"] is True and st["guideHidden"] is True and st["clean"] is True and st["images"] == 2,
              "[IN_APP·거절] 깔끔한 모달(사진 2장 + 1줄 + PDF 버튼, 경고 박스 0)", str(st))
        c.close()

        # IN_APP without navigator.share → modal directly
        c = ctx_new(UA_IG, 390, 844, True)
        pg = c.new_page()
        flow(pg)
        pg.click("#r9PdfBtn"); pg.wait_for_timeout(700)
        st2 = pg.evaluate("""() => { const m = document.getElementById('resultPhotoModal'); const a = document.getElementById('rpPdfOpen');
          return {modalOpen: !!(m && !m.hidden), href: a ? a.getAttribute('href') : null, visible: !!(a && !a.hidden && a.getBoundingClientRect().height > 0)}; }""")
        check(st2["modalOpen"] and st2["visible"] and st2["href"] == "https://8tongolf.com/pdf.html",
              "[IN_APP·share 미지원] 모달 바로 뜨고 PDF 버튼 노출", str(st2))
        c.close()

        # Normal browser (iPhone Safari + share supported) → PDF + 2 photos downloads (unchanged)
        c = ctx_new(UA_IPHONE, 390, 844, True)
        c.set_default_timeout(15000)
        pg = c.new_page()
        dl = []
        pg.on("download", lambda d: dl.append(d.suggested_filename))
        flow(pg)
        pg.click("#r9PdfBtn"); pg.wait_for_timeout(2600)
        check(len(dl) == 3 and any(n.lower().endswith(".pdf") for n in dl), "[일반 브라우저] 1탭 = PDF + 사진 2장 다운로드 유지", str(dl))
        c.close()

        br.close()
    if srv is not None:
        srv.shutdown()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--browser", action="store_true", help="Playwright 렌더링 실측까지")
    ap.add_argument("--base", default=None, help="브라우저 실측 대상 URL (예: https://8tongolf.com). 생략 시 로컬 서버 자동 기동")
    ap.add_argument("--root", default=None, help="사이트 루트 (기본: 이 스크립트의 상위 폴더)")
    args = ap.parse_args()
    root = Path(args.root).resolve() if args.root else Path(__file__).resolve().parent.parent
    print(f"8tongolf invariants · root={root}")
    static_checks(root)
    if args.browser:
        browser_checks(root, args.base)
    print("\n== 결과 ==")
    print(f"PASS {len(PASSES)} · FAIL {len(FAILS)}")
    if FAILS:
        for n, d in FAILS:
            print(f"  ✗ {n} — {d}")
        sys.exit(1)
    print("ALL INVARIANTS OK")


if __name__ == "__main__":
    main()
