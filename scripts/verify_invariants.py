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
        anchors = [a for a in re.findall(r"<a\b[^>]*>.*?</a>", nav, re.S) if "foot-lang" not in a.split(">", 1)[0]]
        texts.append([re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", a)).strip() for a in anchors])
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
    # r21: 홈 / 2중 선 검사는 아래 r21 블록에서 별도 수행 (승인 시안: 빨강 4px 위 + 골드 2px 아래)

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
    check("check-app.js?v=20270102r2112" in ko and "check-app.js?v=20261231r218" not in ko and "check-app.js?v=20261230r2160" not in ko,
          "/check/ check-app.js 캐시 버스터 = ?v=20270102r2112 (r21.12 STEP05 카드 두 번째 bullet 제거)")
    check("check-app.css?v=20261231r2110" in ko and "check-app.css?v=20261231r218" in en
          and "check-app.css?v=20261230r2160" not in ko and "check-app.css?v=20261230r2160" not in en,
          "check-app.css 캐시 버스터 = KO ?v=20261231r2110 (r21.10 코인3D v2) · EN ?v=20261231r218 유지 (r21.10은 html[lang=ko] 한정 → EN 무변경)")
    check("r216-motion.js?v=20261231r218" in ko and "r216-motion.js?v=20261231r218" in en
          and (root / "check/assets/r216-motion.js").exists(),
          "r21.7 공용 모션 스크립트 r216-motion.js?v=20261231r218 — KO·EN 둘 다 로드")
    check("check-app-tail.js?v=20261230r2145" in ko,
          "/check/ check-app-tail.js 캐시 버스터 = ?v=20261230r2145 (r21.4 · r21.4b 미수정)")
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
    # r20.4.2 — EN/KO 언어 전환은 헤더에서 빼고 푸터(.foot-lang)로 이동 · 헤더 우측은 '다이렉트 1:1 레슨 문의' 하나만
    check("ribbon-lang" not in rk and "ribbon-lang" not in re_,
          "/check/·/check/en/ 헤더에 EN/KO 알약 0개(r20.4.2 푸터로 이동)")
    check("ribbon-lang" not in ribbon_of(home), "홈 헤더에 EN/KO 알약 0개(r20.4.2 푸터로 이동)")
    # r21.1 — 헤더 우측 '다이렉트 1:1 레슨 문의'(EN 'Direct 1:1 Lesson') 삭제 · 하단 바텀시트 peek '1:1 문의' 알약 하나로 단일화
    check("lessonTopBtn" not in rk and "rb-lesson" not in rk and "다이렉트 1:1 레슨" not in rk and "lq-dot" not in rk,
          "/check/ 헤더 우측 1:1 레슨 문의 버튼 0 (r21.1 중복 제거)")
    check("lessonTopBtn" not in re_ and "rb-lesson" not in re_ and "Direct 1:1 Lesson" not in re_ and "lq-dot" not in re_,
          "/check/en/ 헤더 우측 'Direct 1:1 Lesson' 버튼 0 (r21.1 중복 제거)")
    check('id="redoTopBtn"' in rk and 'id="redoTopBtn"' in re_,
          "/check/·/check/en/ 헤더 '다시하기'/'Restart' 버튼 유지 (진단 중 상단 중앙)")
    check(ko.count('class="ribbon-lang"') == 0 and en.count('class="ribbon-lang"') == 0,
          "헤더 ribbon-lang 0개 (ko/en)")
    check(ko.count('class="foot-lang"') == 3 and en.count('class="foot-lang"') == 3,
          "/check/·/check/en/ 푸터 3곳 모두 .foot-lang 언어 링크 1개씩",
          str((ko.count('class="foot-lang"'), en.count('class="foot-lang"'))))
    for name, html, exp_href, exp_txt in (("/check/", ko, "/check/en/", ">EN</a>"), ("/check/en/", en, "/check/", ">KO</a>")):
        navs = re.findall(r'<nav class="foot-links"[^>]*>(.*?)</nav>', html, re.S)
        okn = len(navs) == 3 and all(f'class="foot-lang"' in n and f'href="{exp_href}"' in n and exp_txt in n for n in navs)
        check(okn, f"{name} 푸터 3곳 모두 .foot-lang {exp_txt[1:3]} → {exp_href}")
    check('class="foot-lang"' in home and 'href="/check/en/"' in home.split('class="foot-lang"')[1][:160] and "foot-lang" in home,
          "홈 푸터에 EN 언어 링크(.foot-lang → /check/en/) 1개")
    check("foot-lang" not in ribbon_of(home) and "foot-lang" not in rk and "foot-lang" not in re_,
          "헤더에 foot-lang 0건")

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


    # 9) r17 — 홈 헤더 복구: • 1:1 레슨 문의(오픈채팅 · target=_blank 금지) + EN(/check/en/)
    tail_txt = tail_js.read_text(encoding="utf-8") if tail_js.exists() else ""
    hm = re.search(r'<header class="mast">(.*?)</header>', home, re.S)
    mast_html = hm.group(1) if hm else ""
    les_tag = re.search(r'<a[^>]*id="lessonTopBtn"[^>]*>', mast_html)
    check(les_tag is None and "rb-lesson" not in mast_html and "lq-dot" not in mast_html and "다이렉트 1:1 레슨" not in mast_html,
          "홈 헤더 '다이렉트 1:1 레슨 문의' 버튼 0 (r21.1 · 시트 peek '1:1 문의' 알약 하나로)", (les_tag.group(0)[:120] if les_tag else "없음"))
    check("logo_wordmark_white.png" in mast_html and "rb1" in mast_html and mast_html.count("rb-wm") == 1,
          "홈 헤더 = 화이트 8TONGOLF 워드마크 하나 (노란 점 0)")
    check(".ribbon .rb1::after{content:none" in home,
          "홈 .ribbon .rb1::after 노란 점(•) 삭제 = content:none · display:none")
    check("ribbon-lang" not in mast_html, "홈 헤더에 EN 알약 0건(r20.4.2 푸터로 이동)")
    check(".ribbon .rb-lesson{" in home and "background:linear-gradient(180deg,#21252B 0%,#14171B 100%)" in home
          and "border:1px solid rgba(212,167,44,.75)" in home and "color:var(--gold-ch)" in home
          and ".ribbon .rb-lesson .lq-dot{" in home and "background:var(--gold)" in home,
          "홈 r21 헤더 버튼 = B안 옵시디언 + 골드 림 (linear-gradient 21252B→14171B · 1px rgba(212,167,44,.75) · #F1D682 · 5px 골드 점 #D4A72C)")
    check("el.id === 'lessonTopBtn'" in home and "'header'" in home,
          "홈 GA lesson_kakao loc='header' 태깅 (헤더 버튼)")

    # 10) r17 — 저장 영역 분리 (결과 사진 미리보기 썸네일 2장 + 📸 결과 사진 저장 / 📄 4쪽 PDF 저장) · 통합 버튼 완전 제거
    for name, html, photo_lab, pdf_lab, combined in (
        ("/check/", ko, "결과 사진 저장", "4쪽 PDF 저장", "무료 4쪽 PDF"),
        ("/check/en/", en, "Save Result Photos", "Save 4-Page PDF", "Free 4-Page Guide"),
    ):
        mbtn = re.search(r'<button[^>]*id="r17SavePhotosBtn"[^>]*>.*?</button>', html, re.S)
        mpdf = re.search(r'<a[^>]*id="r17SavePdfBtn"[^>]*>.*?</a>', html, re.S)
        check('id="r17SaveArea"' in html and mbtn is not None and '<svg class="r17-ico"' in mbtn.group(0)
              and ('<span class="r17-k">' + photo_lab + '</span>') in mbtn.group(0) and "📸" not in mbtn.group(0),
              f"{name} 결과 사진 저장 버튼 = '{photo_lab}' + SVG 아이콘 (#r17SavePhotosBtn · 기본 이모지 📸 0)")
        check('id="r17SavePdfBtn"' in html and mpdf is not None and '<svg class="r17-ico"' in mpdf.group(0)
              and ('<span class="r17-k">' + pdf_lab + '</span>') in mpdf.group(0) and "📄" not in mpdf.group(0),
              f"{name} 4쪽 PDF 저장 버튼 = '{pdf_lab}' + SVG 아이콘 (#r17SavePdfBtn · 기본 이모지 📄 0)")
        check('id="r17Thumb1"' in html and 'id="r17Thumb2"' in html and 'id="r17Previews"' in html,
              f"{name} 저장 영역 결과 사진 미리보기 썸네일 2장 (#r17Thumb1 · #r17Thumb2)")
        check('id="r9PdfBtn"' not in html and combined not in html,
              f"{name} 기존 통합 버튼(#r9PdfBtn · '{combined}') 완전 제거")
        check('id="uxmCtaSave"' not in html and 'uxmThumbCta' not in html,
              f"{name} 하단 중복 고정 바(#uxmThumbCta · #uxmCtaSave) 0건 — r20 삭제")
    check("무료 4쪽 PDF" not in js_ko and "savePdfAndPhotos" not in js_ko and "deliverPdfAndPhotos" not in js_ko,
          "check-app.js 통합 저장 함수(savePdfAndPhotos/deliverPdfAndPhotos) 완전 제거")
    check("Free 4-Page Guide" not in en and "savePdfAndPhotos" not in en and "deliverPdfAndPhotos" not in en,
          "/check/en/ 인라인 JS 통합 저장 함수 완전 제거")
    check("r17SavePhotosBtn" in js_ko and "r17SavePdfBtn" in js_ko and "r17Thumb1" in js_ko and "r17Thumb2" in js_ko,
          "check-app.js r17 저장 버튼·썸네일 바인딩/동기화 존재")
    check("r17SavePhotosBtn" in en and "r17SavePdfBtn" in en and "r17Thumb1" in en and "r17Thumb2" in en,
          "/check/en/ 인라인 JS r17 저장 버튼·썸네일 바인딩/동기화 존재")
    # 10-1) iOS/모바일 안전 저장: 공유 시트(사진 PNG) 전용 · <a download> 는 데스크톱만 · 실패/취소/미지원은 깔끔한 미리보기 모달
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check("IN_APP || IS_MOBILE_SHARE" in js and "resultPhotoShareFail(url1, d, \"both\", url2)" in js
              and "openResultPhotoModal(url1, d, which, url2 || null, { clean: true });" in js,
              f"{name} 모바일·인앱 사진 저장 → 공유 시트 전용 + 실패·취소·미지원 시 r20 착지(갤럭시 모달+Blob/아이폰 깔끔 모달)")
        check("dataUrlToPngFile(url1, RESULT_PHOTO_NAME)" in js and "dataUrlToPngFile(url2, RESULT_PHOTO_NAME2)" in js and "shareFilesNow([f1, f2]" in js,
              f"{name} 공유 시트에 사진 PNG 2장만 전달 (summary + guide)")
        check('location.href = "https://8tongolf.com/pdf.html"' in js and "IN_APP || IS_MOBILE_SHARE" in js,
              f"{name} 4쪽 PDF 저장 → 모바일·인앱은 pdf.html 같은 탭 (데스크톱만 다운로드)")
    check("👆 사진을 꾹 눌러 사진함에 저장" in js_ko and "👆 Long-press a photo to save it to Photos" in en,
          "미리보기 모달 1줄 안내 = '👆 사진을 꾹 눌러 사진함에 저장' (ko/en)")
    css_txt = site_css.read_text(encoding="utf-8")
    check(".r17-btn.r17-photo" in css_txt and ".r17-btn.r17-pdf" in css_txt and ".r17-pv-img" in css_txt,
          "check-app.css r17 저장 영역 스타일(.r17-pv-img · .r17-btn.r17-photo/.r17-pdf) 존재")

    # 11) r17 — 결과 이펙트(혼합 번개 · 순수 축하 · 도장) 복원/유지 (ko/en 둘 다) + 다시 재생 + 사운드/진동
    def _js_nocomment(t):
        t = re.sub(r"/\*.*?\*/", "", t, flags=re.S)
        return re.sub(r"(?m)^\s*//.*$", "", t)

    def _fn_body(nc_t, header, endpat):
        i = nc_t.find(header)
        if i < 0:
            return ""
        j = nc_t.find(endpat, i + len(header))
        return nc_t[i:j + len(endpat)] if j > i else ""

    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        nc = _js_nocomment(js)
        check("function playMixed(" in nc and "function playPure(" in nc and "function playTopConfetti(" in nc and "function setCrest(" in nc,
              f"{name} 이펙트 함수 존재 (playMixed · playPure · playTopConfetti · setCrest)")
        cl = _fn_body(nc, "function climax(kind, tier, meta) {", "\n  }\n")
        check("playMixed();" in cl and "playPure(kind);" in cl and "playTopConfetti(kind);" in cl and "setCrest(kind);" in cl,
              f"{name} climax 안에서 이펙트 호출 복원 (혼합 playMixed / 순수 playPure·playTopConfetti·setCrest)")
        check("mixFxOverlay" in nc and "fx-bolt" in nc and "fx-mspark" in nc and "fx-flash" in nc,
              f"{name} 혼합 번개 DOM (#mixFxOverlay · .fx-bolt · .fx-mspark · .fx-flash)")
        check("celebCanvas" in nc and "packConfettiCanvas" in nc and "fx-pure" in nc,
              f"{name} 순수 축하 DOM (#celebCanvas · #packConfettiCanvas · fx-pure)")
        fxr = _fn_body(nc, "window.__fxResult = function (kind, meta) {", "\n  };\n")
        check(len(fxr) > 100 and "reduced()" not in fxr and "climax(kind, tier, meta)" in fxr,
              f"{name} __fxResult 에 reduced-motion 조기 return 없음 (핵심 연출 유지)", f"len={len(fxr)}")
    check("uxmReplayBtn" in tail_txt and "playSealStamp" in tail_txt and "AudioContext" in tail_txt and "navigator.vibrate" in tail_txt and "__uxmRunImpact" in tail_txt,
          "check-app-tail.js 다시 재생 · 씰 도장 · AudioContext · vibrate · 훅 존재")
    check("if (RM) return;" not in tail_txt,
          "check-app-tail.js reduced-motion 에서 연출 통째로 끄지 않음 (if (RM) return; 0건)")
    check('id="en-tail-r17-20261229"' in en and "uxmReplayBtn" in en and "playSealStamp" in en and "__uxmRunImpact" in en
          and "AudioContext" in en and "navigator.vibrate" in en,
          "/check/en/ 다시 재생 · 소리 토글 · 씰 도장 · AudioContext · vibrate (EN tail r17) 존재")
    check("window.__fxResult(k, { tier: tier, sound: true, replay: true })" in tail_txt and "window.__fxResult(k, { tier: tier, sound: true, replay: true })" in en,
          "다시 재생 버튼 = 결과 연출 전체(__fxResult) 재발동 (ko/en)")
    check("prefers-reduced-motion: reduce" in css_txt and "#screen-result .score-strip .sc.pack-stamp{animation:packStampPop" in css_txt
          and "#resHeroSeal.uxm-seal-stamp .seal-img{animation:uxmSealDrop" in css_txt and "#screen-result .fx-crest{animation:fxCrestIn" in css_txt,
          "check-app.css reduced-motion 에서도 도장(pack-stamp)·크레스트·씰 도장·fx-pure 유지(덮어쓰기 !important)")
    check("#mixFxOverlay{position:fixed;inset:0;z-index:118" in css_txt and "#celebCanvas" in css_txt and "#packConfettiCanvas" in css_txt,
          "이펙트 z-index: #mixFxOverlay 118(하단바 92 위) · #celebCanvas/#packConfettiCanvas 존재")


    # 12) r18 — 카드 선택→다음 단계: 흔들림·번쩍임 0 + 선택 카드 테두리 스윕 링 · STEP 칸 구분
    css_r18 = css_txt[css_txt.find("r18 (2026-12-29)"):] if "r18 (2026-12-29)" in css_txt else ""
    check(bool(css_r18) and css_txt.find("r18 (2026-12-29)") > css_txt.find("#screen-result.fx-shake"),
          "check-app.css r18 블록이 파일 끝(최종 덮어쓰기 위치)에 존재")
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check("card-sweep" in js,
              f"{name} cardHtml 에 스윕 링 요소(.card-sweep) 삽입")
        check('cards.classList.add("enter")' not in js,
              f"{name} renderStep 다음 카드 등장 애니메이션(.enter/cardIn) 제거")
        check("storyStart(function" not in js and "R19_STORY_MS" not in js and "function nextStepAfterPick()" in js
              and "nextStepAfterPick();" in js and 'btn.classList.add("chosen")' in js,
              f"{name} r21.4 선택 버튼(.tap) 1탭 = 선택 확정 + 즉시 다음 단계 (스토리 게이지 0 · nextStepAfterPick)")
        check("function pulseStep(dir) { /* no-op (r18) */ }" in js,
              f"{name} 단계 슬라이드·페이드(pulseStep) 무력화 — uxm-fwd/uxm-back 미부여")
        check('step.classList.add("dk-step-in")' not in js,
              f"{name} PC 단계 전환 페이드(dk-step-in) 제거")
    check("@keyframes r18RingSpin" in css_r18 and "@property --r18-ring-a" in css_r18,
          "check-app.css 스윕 링 회전 키프레임(@property --r18-ring-a · r18RingSpin)")
    check("#stepCards .card .card-sweep{" in css_r18 and "mask-composite:exclude" in css_r18 and "conic-gradient(from var(--r18-ring-a,0deg)" in css_r18,
          "check-app.css 스윕 링 = conic-gradient 마스크 테두리(안쪽 사진·텍스트 무변경)")
    check("#stepCards .card.one{--r18-ring:#89CADC;}" in css_r18 and "#stepCards .card.two{--r18-ring:#D4A72C;}" in css_r18,
          "check-app.css 스윕 링 색 = 원플레인 #89CADC · 투플레인 #D4A72C")
    check(".cards.has-choice .card:not(.chosen){opacity:.72 !important;}" in css_r18,
          "check-app.css 미선택 카드 opacity .72 (아직 안 눌린 느낌)")
    check("#stepCards .card.chosen::after{content:none !important;display:none !important;background:none !important;animation:none !important;}" in css_r18,
          "check-app.css 선택 카드 흰 번쩍 스윕(chosenSweep::after) 제거")
    check("#stepCards .card,\n#stepCards .card:active," in css_r18 and "animation:none !important;transition:none !important;transform:none !important;" in css_r18,
          "check-app.css 카드 바운스·눌림 축소·전환 모션 전면 차단(animation/transition/transform none)")
    check("r18RingSpin .38s" in css_r18 and "#screen-step .progress .pg{" in css_r18 and "#screen-step .progress .pg.now{" in css_r18
          and "#screen-step:not(.blind) .progress .pg.done.one{background:#89CADC" in css_r18
          and "#screen-step:not(.blind) .progress .pg.done.two{background:#D4A72C" in css_r18,
          "check-app.css STEP 01~06 칸: 미완료 빈칸/완료 채움(원플 #89CADC·투플 #D4A72C·블라인드 잉크)/현재 골드 테두리")
    # r17 결과 이펙트는 그대로 유지(이번 건은 질문 카드 선택→다음 단계 구간만)
    check("#screen-result.fx-shake{animation:fxShake" in css_txt and "#mixFxOverlay .fx-flash{" in css_txt,
          "r18 — 결과 화면 이펙트(혼합 번개·순수 축하) CSS 불변 유지")

    # 13) r19 — 스토리식 진행 바(4.5초 · 터치 일시정지) + 모바일 글씨 14px↑ + 핵심 단어 굵게 + pdf.html 상단 저장 버튼
    css_r19 = css_txt[css_txt.find("r19 (2026-12-29)"):] if "r19 (2026-12-29)" in css_txt else ""
    check(bool(css_r19) and css_txt.find("r19 (2026-12-29)") > css_txt.find("r18 (2026-12-29)"),
          "check-app.css r19 블록이 파일 끝(r18 뒤)에 존재")
    check(".r19-story-track{" in css_r19 and ".r19-story-fill{" in css_r19 and ".r19-story-pause{" in css_r19
          and '.r19-story[data-plane="two"] .r19-story-fill{background:#D4A72C;}' in css_r19
          and ".r19-story-fill{display:block;height:100%;width:0%;border-radius:5px;background:#89CADC;}" in css_r19,
          "check-app.css 스토리 진행 바(.r19-story-track/fill/pause · 원플 #89CADC · 투플 #D4A72C)")
    check("#stepCards .pt strong.r19-kw" in css_r19 and "font-weight:800" in css_r19,
          "check-app.css 핵심 단어 굵게(.r19-kw font-weight 800)")
    check("@media (max-width:959.98px){" in css_r19 and "#stepCards .pt{font-size:15px !important" in css_r19
          and "#screen-step .three{font-size:14px !important" in css_r19 and ".under-hint{font-size:14px !important" in css_r19
          and "#stepGuide{font-size:14px !important" in css_r19 and ".flow-hint .fh-txt{font-size:14px !important" in css_r19,
          "check-app.css r19 모바일 글씨 확대(불릿 15px · 3초 구분 14px · 하단 안내 14px · 흐름 힌트 14px)")
    check(".credit-line{font-size:14px !important" in css_r19 and ".mode-note{font-size:14px !important" in css_r19
          and ".fig-cap{font-size:14px !important" in css_r19 and ".start-sub{font-size:14px !important" in css_r19
          and ".mg-badge{font-size:14px !important" in css_r19,
          "check-app.css r19 인트로 글씨 확대(크레딧·모드 안내·캡션·시작 안내·배지 14px)")
    check("html,body{height:100%;margin:0;padding:0;overflow:hidden;background:#F1EDE4}" in home
          and ".phone{position:fixed;inset:0;max-width:480px;margin:0 auto;background:var(--paper);overflow:hidden;isolation:isolate}" in home
          and "@media (max-height:720px){" in home and "@media (max-width:389px){" in home and "@media (max-width:374px){" in home,
          "홈 r21 단일 무대 = 100dvh 고정 캔버스(0스크롤) · 480px 컬럼 · 인앱(≤720px 높이)/≤389/≤374 축소 보정")
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check("storyStart" not in js and "storyTogglePaused" not in js and "storyPausedNow" not in js and "storyCommitNow" not in js
              and "r19-story" not in js and "storySetPaused" not in js,
              f"{name} r21.4 스토리 게이지·자동 전환·일시정지 완전 삭제 (0건)")
        check('paramOf("story")' not in js and "R19_STORY_MS" not in js,
              f"{name} r21.4 스토리 타이머/QA story 파라미터 제거")
        check('closest(".zoom-btn")' in js and 'closest(".card-shot")' in js and 'closest(".tap")' in js
              and 'if (zc) openCompare(zc);' in js and 'if (sc) openCompare(sc);' in js,
              f"{name} r21.4 돋보기(.zoom-btn) · 사진(.card-shot) 탭 = 바로 4장 비교 모달(openCompare) · 선택 버튼(.tap) 분리")
        check("r19Mark(" in js and "R19_KWS" in js and '<strong class="r19-kw">' in js,
              f"{name} 카드 비교 포인트 핵심 단어 굵게 표시(r19Mark · .r19-kw)")
        check("function storyCancel" not in js and "function nextStepAfterPick()" in js
              and "function guideRowsHtml(s, plane)" in js and "guide-rows" in js and "VER_3L" in js,
              f"{name} r21.4 다음 단계 즉시 이동(nextStepAfterPick) · 설명 보며 2줄(r21.11 · guideRowsHtml · VER_3L)")
    for name, html in (("/check/", ko), ("/check/en/", en)):
        check('id="r19Story"' not in html and 'r19StoryFill' not in html and 'r19StoryPause' not in html,
              f"{name} 스토리 진행 바 별도 흰 박스(#r19Story) 0건 — 카드 사진 안쪽 오버레이로 이동(r20)")
    pdf_txt = (root / "pdf.html").read_text(encoding="utf-8") if (root / "pdf.html").exists() else ""
    check('id="r19PdfSaveBtn"' in pdf_txt and "📥" in pdf_txt and "PDF 파일 저장" in pdf_txt,
          "pdf.html 최상단 고정 📥 PDF 파일 저장 버튼(#r19PdfSaveBtn)")
    check('id="r19PdfBackBtn"' in pdf_txt and "돌아가기" in pdf_txt,
          "pdf.html ← 돌아가기 버튼(#r19PdfBackBtn)")
    check(".r19-pdfbar{position:sticky;top:0" in pdf_txt and "min-height:48px" in pdf_txt and "background:#89CADC" in pdf_txt,
          "pdf.html sticky 저장 바(.r19-pdfbar sticky top 0 · 버튼 min-height 48px · 스카이 #89CADC)")
    check("navigator.canShare({ files: [pdfFile] })" in pdf_txt and "navigator.share({ files: [pdfFile], title: TITLE })" in pdf_txt
          and 'new File([pdfBlob], FILE_NAME, { type: "application/pdf" })' in pdf_txt
          and 'FILE_NAME = "8TONGOLF_4p_Guide.pdf"' in pdf_txt,
          "pdf.html 저장 버튼 → 미리 받은 PDF File 로 navigator.share({files:[PDF]}) 즉시 호출")
    check("function prefetch()" in pdf_txt and "prefetch();" in pdf_txt and "function downloadFallback()" in pdf_txt
          and "a.download = FILE_NAME" in pdf_txt,
          "pdf.html 로드 직후 PDF 미리 fetch + <a download> 폴백")
    check("누르면 <b>'파일에 저장'</b> 창이 떠요" in pdf_txt and "공유(□↑) → 파일에 저장" in pdf_txt,
          "pdf.html 1줄 안내 문구('파일에 저장' · 공유(□↑) → 파일에 저장)")

    # 14) r20 — ① 스토리 진행 바 사진 안쪽 오버레이 통합 ② CARD 02 6장 띠 + 글씨 확대
    #              ③ 하단 중복 고정 바 삭제 ④ 결과 저장 영역 시각 정돈
    pos_r20 = css_txt.find("r20 (2026-12-30)")
    css_r20 = css_txt[pos_r20:] if pos_r20 >= 0 else ""
    check(pos_r20 > css_txt.rfind("r19 (2026-12-29)") and bool(css_r20),
          "check-app.css r20 블록이 파일 끝(r19 뒤)에 존재")
    check("#stepCards .card .card-shot,\n#stepCards.photo .card .card-shot{" in css_txt
          and "height:auto !important;\n  aspect-ratio:4 / 5 !important;" in css_txt
          and "object-fit:cover !important;" in css_txt and "object-position:center top !important;" in css_txt,
          "r21.4 카드 사진(.card-shot) = 4:5 고정 aspect-ratio(높이 변동 0px) · cover · center top")
    check("#stepCards .card .card-shot::before{display:none !important;}" in css_txt
          and "#stepCards .card .card-shot.has-alt img.shot-front{opacity:0 !important;}" in css_txt,
          "r21.4 카드 사진 블러 배경 제거 · 측면 사진 고정(자동 정면/측면 전환 0)")
    check("#stepCards .card.chosen .shot-tag{bottom:47px !important;}" in css_r20,
          "check-app.css r20 선택 카드 1번/2번 배지(.shot-tag)를 하단 띠 위로 — 겹침 0")
    check(".uxm-thumb-cta{display:none !important;}" in css_r20
          and "body.on-result:not(.viewing-friend) #screen-result{padding-bottom:0 !important;}" in css_r20,
          "check-app.css r20 하단 중복 고정 바 숨김 · 결과 화면 하단 여백 66px 제거")
    check(".r9-cta .r17-pv-img{border:1px solid rgba(212,167,44,.9);border-radius:12px" in css_r20
          and ".r9-cta .r17-pv-cap{" in css_r20 and "display:flex;align-items:baseline;justify-content:center;gap:5px" in css_r20
          and ".r9-cta .r17-btn.r17-photo{background:linear-gradient(180deg,#9E171C 0%,#8F1216 52%,#7A0E12 100%)" in css_r20
          and ".r9-cta .r17-btn.r17-pdf{background:linear-gradient(180deg,#242931 0%,#1C2026 100%);border:1px solid rgba(254,253,225,.22)" in css_r20
          and ".r9-cta .r9-btn.r9-chat{background:#0E1013;border:1px solid rgba(137,202,220,.55)" in css_r20,
          "check-app.css r20 저장 영역 정돈(썸네일 둥근 테두리·라벨 flex 정렬 · 버건디 주 버튼 · 차콜 #1C2026 실버 테두리 보조 버튼 · #0E1013+#89CADC 상담)")
    check(".r9-cta .r17-ico{" in css_r20 and ".r9-cta .r17-btn.r17-pdf .r17-ico{color:#89CADC;}" in css_r20,
          "check-app.css r20 저장 버튼 SVG 아이콘 스타일(.r17-ico · 보조 PDF 아이콘 스카이 #89CADC)")
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check('class="r19-story"' not in js and 'class="r19-story-track"' not in js and 'r19-story-pause' not in js,
              f"{name} r21.4 카드에서 스토리 게이지/일시정지 오버레이 DOM 삭제 (0건)")
        check("function resultStepPick(d, i)" in js and "resultStepPick(d, i)" in js and '"strip_" + pad2(si + 1)' in js and "var stripH = 84" in js,
              f"{name} CARD 02 r20 6단계 한 줄 띠(resultStepPick · strip_01~06 썸네일 · stripH 84)")
        check("var pFs2 = Math.round(24 * sf), pLH = Math.round(31 * sf);" in js or "var pFs2 = Math.round(25 * sf), pLH = Math.round(31 * sf);" in js,
              f"{name} CARD 02 r20 순수 6행 핵심 글씨 기본값 확대(24~25px)")
        check("var avFs2 = Math.round(19 * sf), avLH2 = Math.round(25 * sf);" in js or "var avFs2 = Math.round(22 * sf), avLH2 = Math.round(26 * sf);" in js,
              f"{name} CARD 02 r20 순수 6행 피해야 할 반대쪽 글씨 기본값 확대(19~22px)")
        check("window.__r20Strip" in js and "window.__r20Sizes" in js and "strip: window.__r20Strip || null" in js,
              f"{name} CARD 02 r20 결과 정보(__r20Strip · __r20Sizes 기록)")
    check("손 두덩이 등 뒤" in js_ko and js_ko.count("손 두덩이 등 뒤") == 3,
          "보류 지시 준수 — '손 두덩이 등 뒤' 문구는 프로님 확정 전까지 원문 유지(임의 변경 0)")
    # ── r20 ⑦ 비교 사진 프레임 통일 (인트로/홈) · ⑧ 카톡 OG 이미지 · 저장 플로우 Android 수리 ──
    check(".hero-fig{position:relative;border:2.5px solid transparent;border-radius:14px;background:linear-gradient(#FFFFFF,#FFFFFF) padding-box,linear-gradient(90deg,#89CADC 0 50%,#D4A72C 50% 100%) border-box" in css_r20
          and "#screen-intro .fig-tab.two{background:linear-gradient(180deg,#FFFEF4 0%,#FEFDE1 58%,#F7F1CA 100%) !important" in css_r20
          and "#screen-intro .fig-tab.one{background:linear-gradient(180deg,#A5D7E6 0%,#89CADC 58%,#7CC0D4 100%) !important" in css_r20
          and "#screen-intro .fig-tab .ft-key{" in css_r20 and "#screen-intro .fig-shot{position:relative;border:0 !important;border-top:1px solid rgba(20,23,26,.38) !important" in css_r20,
          "check-app.css r20 인트로 비교 사진 프레임 = 선택 창 규격(둥근 14px · 좌 #89CADC/우 #D4A72C 분할 테두리 2.5px · 상단 스카이/크림 그라데이션 · ft-key 배지 · 가운데선 0)")
    check(".check-card{display:block;margin-top:6px;" in home
          and ".fig-shot img{display:block;width:100%;height:auto;aspect-ratio:1377/1142;object-fit:cover;object-position:50% 0%}" in home
          and ".fig-tab .ft-key{" in home and ".fig-tab.one{" in home and ".fig-tab.two{" in home
          and ".fig-shot{position:relative;border-left:6px solid #89CADC;border-right:6px solid #FEFDE1;border-top:1px solid #14171A;border-bottom:1px solid #14171A;" in home,
          "홈 r21 비교 사진 = IMG_7176 정본 프레임 그대로(1377/1142 · 1번 One plane / 2번 Two plane · ft-key 배지 · 좌 #89CADC/우 #FEFDE1 6px) — 변형 0")
    check(ko.count('class="ft-key"') == 2 and ko.count('class="ft-name"') == 2
          and '<span class="fig-tab one"><span class="ft-key">1번</span><span class="mk3d one"><img class="mark" src="assets/mark_oneplane_144.png"' in ko
          and '<span class="fig-tab two"><span class="ft-key">2번</span><span class="mk3d two"><img class="mark" src="assets/mark_twoplane_144.png"' in ko,
          "/check/ r21.10 비교 사진 상단 바 = [1번][코인3D v2 36px · mark_oneplane_144.png] One plane · [2번][코인3D v2 36px · mark_twoplane_144.png] Two plane")
    check(en.count('class="ft-key"') == 2 and en.count('class="ft-name"') == 2
          and '<span class="fig-tab two"><span class="ft-key">No. 2</span><img class="mark"' in en,
          "/check/en/ 비교 사진 상단 바 = [No. 2][원형 마크] Two plane (r21.9 그대로 · r21.10은 /check/ KO 한정 → EN 무변경)")
    check(home.count('class="ft-key"') == 2 and home.count('class="ft-name"') == 2
          and '<span class="fig-tab two"><span class="ft-key">2번</span><img class="mark"' in home,
          "홈 비교 사진 상단 바 = [1번][원형 마크] One plane · [2번][원형 마크] Two plane (r21.9 그대로 · 홈 무변경)")
    # r21.10 (2026-12-31) — 프로님 승인 시안 코인3D v2 (36px · 브러시드 메탈 림 · 유리 돔 · 46px 슬림 에나멜 버튼 · /check/ 인트로 전용)
    _r2110 = css_txt.split("r21.10 (2026-12-31)")[-1] if "r21.10 (2026-12-31)" in css_txt else ""
    check((root / "check/assets/mark_oneplane_144.png").exists() and (root / "check/assets/mark_twoplane_144.png").exists(),
          "r21.10 코인 내부 스윙어 정본 144px PNG 2종 = check/assets/mark_oneplane_144.png · mark_twoplane_144.png")
    check("r21.10 (2026-12-31)" in css_txt
          and 'html[lang="ko"] #screen-intro .fig-tabs{height:46px !important;}' in _r2110
          and 'html[lang="ko"] #screen-intro .fig-tab .mk3d{' in _r2110
          and "width:36px !important; height:36px !important" in _r2110
          and "conic-gradient(from 0deg at 50% 50%" in _r2110
          and "data:image/png;base64" not in _r2110 and "__DATA_" not in _r2110,
          "r21.10 check-app.css 코인3D v2 = 36px 코인 · 46px 탭 · 22px 칩 · conic 브러시드 메탈 림 · 유리 돔 · data URI 0 (144px PNG 직접 로드)")
    _r2110_unscoped = [l.strip() for l in _r2110.splitlines() if re.match(r'^\s*(#screen-intro|\.fig-)', l)]
    check(len(_r2110) > 0 and not _r2110_unscoped,
          "r21.10 블록 셀렉터 전부 html[lang=\"ko\"] 한정 — /check/en/·홈 무영향", ", ".join(_r2110_unscoped[:2]))
    # r21.11 (2027-01-01) — 프로님 지시 "여기는 주의는 안 넣어도 돼": STEP 01~06 '설명 보며' 카드에서 빨간 [주의] 줄(태그+내용)만 제거 → 동작·체크 2줄
    for name, js, lab_cau in (("check-app.js", js_ko, 'T3("주의", "Caution")'), ("/check/en/ 인라인 JS", js_en, 'T3("Caution", "Caution")')):
        check("g-row g-cau" not in js and lab_cau not in js,
              f"{name} r21.11 STEP 카드 [주의] 줄(태그·내용) 렌더 제거 — g-cau 0건")
        check('class="g-row g-act"' in js and 'class="g-row g-chk"' in js and "guide-rows" in js
              and 'esc(T3("주의"' not in js,
              f"{name} r21.11 STEP 카드 = 동작·체크 2줄만 유지(g-act · g-chk · guide-rows)")
        check(js.count("cau:") == 14,
              f"{name} r21.11 VER_3L 주의 데이터·결과 카드(주의 행)는 그대로 보존 — cau 14건", str(js.count("cau:")))
    check(js_ko.count('lab: "주의"') == 1 and "bg: \"#9E0B0F\"" in js_ko,
          "check-app.js r21.11 결과 화면 CARD 02 주의 행 렌더러·#9E0B0F 유지(결과 화면 무변경)")
    check("#stepCards .card .g-cau .g-lab{background:#9E0B0F !important}" in css_txt,
          "r21.11 check-app.css 무변경 — .g-cau 규칙 잔존(마크업에서 미사용) · 새 색·디자인 0")
    # r21.12 (2027-01-02) — 프로님 지시 "스윙감각을 말하는 건데 갑자기 추천 구질은 뭐야": STEP05 A/B 카드 두 번째 bullet(구질·권장) 줄만 제거
    check("페이드 · 2가지 가능(권장)|큰 훅 방지" not in js_ko and "드로우 · 1가지뿐" not in js_ko
          and "\"페이드 · 2가지 가능(권장)|큰 훅 방지\"]" not in js_ko and "\"드로우 · 1가지뿐\"]" not in js_ko,
          "check-app.js r21.12 STEP05 A/B 카드 두 번째 bullet(페이드·드로우 구질/권장) 제거 — 0건")
    check("인투인 · 손목을 왼손등 쪽으로|접어가는 릴리스||Through Release · 왜곡 없는 릴리스\"]" in js_ko
          and "인아웃(1시) · 손목을 왼쪽으로|돌리는 릴리스||Twist Release · 열림→닫힘 필수\"]" in js_ko,
          "check-app.js r21.12 STEP05 첫 번째 bullet(손목 릴리스 방향)은 그대로 유지 · 단일 원소 배열")
    check("Fade · 2 options (recommended) · no big hook" not in js_en and "Draw · one release only" not in js_en
          and "In-to-in · folding release — Through Release · no manipulation\"]" in js_en
          and "In-to-out (1 o’clock) · rolling release — Twist Release · open→close mandatory\"]" in js_en,
          "/check/en/ r21.12 STEP05 동일 결함 두 번째 bullet 2건 제거 · 첫 번째 bullet 유지")
    # OG 2종(+EN) r21.9 정본 양식 ?v=20261231r219 (새 파일명으로 스크래퍼 캐시 우회)
    check("https://8tongolf.com/og-v219-ko.jpg?v=20261231r219" in home and "https://8tongolf.com/og-v219-ko.jpg?v=20261231r219" in home.split("twitter:image")[1][:120],
          "홈 og:image · twitter:image = og-v219-ko.jpg?v=20261231r219 (스크래퍼 재수집 강제)")
    check("https://8tongolf.com/og-v219-ko.jpg?v=20261231r219" in ko and "https://8tongolf.com/og-v219-en.jpg?v=20261231r219" in en,
          "/check/ og-v219-ko.jpg?v=20261231r219 · /check/en/ og-v219-en.jpg?v=20261231r219")
    check(ko.count("https://8tongolf.com/og-v219-ko.jpg?v=20261231r219") == 2 and en.count("https://8tongolf.com/og-v219-en.jpg?v=20261231r219") == 2,
          "/check/·/check/en/ og:image·twitter:image 각 2회 동일 URL")
    _pdf_head = open(str(root / "pdf.html"), encoding="utf-8").read()
    check(_pdf_head.count("https://8tongolf.com/og-v219-ko.jpg?v=20261231r219") == 2 and "?v=v8" not in _pdf_head,
          "pdf.html og:image · twitter:image = og-v219-ko.jpg?v=20261231r219")
    for ogp in ("og-v219-ko.jpg", "og-v219-en.jpg", "og-cover-v2.png", "check/assets/og-cover.jpg", "check/assets/og-cover-en.jpg"):
        op = root / ogp
        check(op.exists() and op.stat().st_size > 150000, f"OG 이미지 존재 {ogp} ({op.stat().st_size if op.exists() else 0} B)")
    def _jpg_size(path):
        b = path.read_bytes(); i = 2
        while i + 9 < len(b):
            if b[i] != 0xFF:
                i += 1; continue
            m = b[i + 1]
            if m in (0xC0, 0xC1, 0xC2):
                return (int.from_bytes(b[i + 7:i + 9], "big"), int.from_bytes(b[i + 5:i + 7], "big"))
            if m in (0xD8, 0xD9) or 0xD0 <= m <= 0xD7:
                i += 2; continue
            i += 2 + int.from_bytes(b[i + 2:i + 4], "big")
        return None
    check((root / "og-v219-ko.jpg").read_bytes()[:3] == b"\xff\xd8\xff" and (root / "og-v219-en.jpg").read_bytes()[:3] == b"\xff\xd8\xff"
          and _jpg_size(root / "og-v219-ko.jpg") == (1200, 630) and _jpg_size(root / "og-v219-en.jpg") == (1200, 630),
          "r21.9 OG KO·EN = 1200×630 JPEG · 새 파일명 og-v219-ko.jpg / og-v219-en.jpg")
    # 저장 플로우 Android 수리 (KO·EN)
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check("IS_MOBILE_SHARE && !IS_ANDROID_UA" not in js and "if (IS_MOBILE_SHARE && navigator.canShare && window.File) {" in js,
              f"{name} r20 공유 시트 Android 허용(!IS_ANDROID_UA 제거)")
        check("if (IS_MOBILE_SHARE && navigator.share && navigator.canShare) {" in js and "if (IS_IOS_UA && navigator.share && navigator.canShare)" not in js,
              f"{name} r20 결과 모달 저장 버튼 = IS_MOBILE_SHARE(갤럭시 공유 시트 허용)")
        check("function resultPhotoShareFail(url1, d, which, url2)" in js and "downloadResultPhotoPair(url1, url2, d); return;" in js
              and "openResultPhotoModal(url1, d, which, url2 || null, { clean: false });" in js,
              f"{name} r20 공유 실패 착지: 갤럭시=개별 저장 모달+Blob 다운로드 폴백+인앱 ⋮ 안내 / 아이폰=깔끔 모달")
        check("var sheetBlobUrl = \"\";" in js and "URL.createObjectURL(dataUrlToBlob(dataUrl))" in js and '$("cardOpen").href = sheetHref;' in js,
              f"{name} r20 카드 모달 다운로드·새 창 링크 = Blob objectURL (Android data: 차단 대응)")
        check("cop.hidden = false; cop.style.display = \"\";" in js and "다른 브라우저" in js or ("cop.hidden = false; cop.style.display = \"\";" in js and "another browser" in js),
              f"{name} r20 인앱 카드 모달 버튼 0개 금지(‘이미지 새 창에서 열기’ 유지) + ⋮ 다른 브라우저 안내")
    check('id="r19PdfOpenBtn"' in pdf_txt and 'https://8tongolf.com/check/assets/8tongolf-swing-guide-4p.pdf?v=20261230r2145' in pdf_txt
          and "var PDF_URL = \"https://8tongolf.com/check/assets/8tongolf-swing-guide-4p.pdf?v=20261230r2145\";" in pdf_txt,
          "pdf.html r20 PDF_URL 절대 HTTPS · ‘원본 PDF 바로 열기’(#r19PdfOpenBtn · target _blank) · r21.4 ?v=20261230r2145")
    check("우측 상단 ⋮ → 다른 브라우저(Chrome/삼성인터넷)로 열기 → PDF 저장" in pdf_txt and "공유(□↑) → 파일에 저장" in pdf_txt
          and "IS_ANDROID_PDF && IN_APP_PDF" in pdf_txt,
          "pdf.html r20 OS별 안내 분기(iOS 공유(□↑) → 파일에 저장 · Android ⋮ → 다른 브라우저 → PDF 저장 · Android 인앱 HTTPS 열기 폴백)")
    for name, html, chat_txt in (("/check/", ko, "1:1 레슨 상담 (오픈채팅)"), ("/check/en/", en, "1:1 Lesson Inquiry (KakaoTalk)")):
        i_chat = html.find('id="r9ChatBtn"')
        chat_seg = html[i_chat:i_chat + 700] if i_chat >= 0 else ""
        check(i_chat >= 0 and 'stroke="#89CADC"' in chat_seg and chat_txt in chat_seg and "#DFB454" not in chat_seg,
              f"{name} 1:1 상담 버튼 아이콘 스카이 #89CADC · 문구 유지('{chat_txt}')")
    # 15) r21.4 (2026-12-30 사용자 확정) — 스토리 게이지/일시정지 0 · 1탭 즉시 · 슬림 버튼 · 돋보기 원형 · 4장 비교 정식 양식 · 가이드 3줄 · 비율 막대 공식 색 · 하단 배너 고정
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check("#stepCards .card .tap{" in css_txt and "height:38px !important;" in css_txt and "background:#1C2026 !important;" in css_txt
              and "color:#FAF8F4 !important;" in css_txt and "border:1px solid rgba(20,23,26,.25) !important;" in css_txt
              and "box-shadow:inset 0 1px 0 rgba(212,167,44,.32) !important;" in css_txt and "order:3 !important;" in css_txt,
              "r21.4 선택 버튼 = 얌전한 슬림 38px · #1C2026 · #FAF8F4 · 골드 헤어라인 inset · 설명 아래 맨 아래(order 3)")
        check('class="zoom-btn" role="button" tabindex="0" aria-label="4장 크게 비교"' in js or 'class="zoom-btn" role="button" tabindex="0" aria-label="Zoom 4-photo compare"' in js,
              f"{name} r21.4 돋보기 = 텍스트 없는 원형 아이콘 버튼(aria-label 4장 크게 비교/Zoom 4-photo compare)")
        check("R214_ZOOM_SVG" in js and "zoom-ico" in js, f"{name} r21.4 돋보기 SVG 아이콘(15px)")
        check("rid-fill one" in js and "rid-fill two" in js and "onePctR" in js and "twoPctR" in js,
              f"{name} r21.4 비율 막대 = 원플/투플 두 세그먼트(#89CADC / #FEFDE1)")
        check("서로 다른 스윙 · 밝은 쪽이 내 타입" in js or "Two different swings · Bright side is yours" in js,
              f"{name} r21.4 비교 사진 캡션 = 서로 다른 스윙 · 밝은 쪽(EN Two different swings · Bright side is yours)")
    check("#stepCards .card .zoom-btn,\nhtml[lang=\"en\"] #stepCards .card .zoom-btn{" in css_txt
          and "width:28px !important;" in css_txt and "border:1.5px solid rgba(255,255,255,.78) !important;" in css_txt
          and "box-shadow:0 2px 8px rgba(0,0,0,.45) !important;" in css_txt and "@keyframes r214ZoomGlint" in css_txt
          and "3.6s ease-in-out infinite" in css_txt and "right:6px !important;" in css_txt and "bottom:6px !important;" in css_txt,
          "r21.4 돋보기 원형 28px · 하단 오른쪽(6px) · 윤곽 1.5px + 3.6s 반짝임(쉬머) · reduce 정적")
    check(".lightbox{background:rgba(10,12,15,.94) !important" in css_txt
          and "grid-template-columns:1fr 1fr !important" in css_txt
          and ".lightbox .lb2-f .lb2-shot{position:relative !important;display:block !important;width:100% !important;aspect-ratio:4 / 5 !important" in css_txt
          and "border:1.5px solid #66B2C7 !important" in css_txt and "border-color:#DDD8A8 !important" in css_txt
          and "object-fit:cover !important;object-position:center top !important" in css_txt,
          "r21.4 4장 비교 모달 = 2×2 4칸 동일 4:5 · cover · 정식 테두리 #66B2C7/#DDD8A8 · 어두운 오버레이 rgba(10,12,15,.94)")
    check('class="lb2-head"' in ko and 'class="lb2-mark"' in ko and 'id="lightboxGauge"' not in ko and 'id="lightboxGauge"' not in en
          and '<span class="lb2-view">· 옆면</span>' in ko and '<span class="lb2-view">· 정면</span>' in ko
          and '<span class="lb2-view">· Side</span>' in en and '<span class="lb2-view">· Front</span>' in en
          and 'id="lightboxImgA"' in ko and 'id="lightboxImgD"' in ko and 'id="lightboxImgA"' in en and 'id="lightboxImgD"' in en,
          "r21.4 4장 비교 모달 마크업 = 본문 정식 헤더(1번 마크 One plane · 2번 마크 Two plane · 옆면/정면) · 모달 게이지/일시정지 0")
    check("#stepCards .card .g-act .g-lab{background:#14171A !important}" in css_txt
          and "#stepCards .card .g-chk .g-lab{background:#1B6B33 !important}" in css_txt
          and "#stepCards .card .g-cau .g-lab{background:#9E0B0F !important}" in css_txt,
          "r21.4 설명 보며 라벨 배지 CSS = 동작(먹)·체크(초록 #1B6B33)·주의(빨강 #9E0B0F) (r21.11부터 주의 줄 미사용 · CSS 유지)")
    check("#resHero .rid-bar .rid-fill.one{background:#89CADC !important}" in css_txt
          and "#resHero .rid-bar .rid-fill.two{background:#FEFDE1 !important;box-shadow:inset 0 0 0 1px #C9B875 !important}" in css_txt
          and "#resHero .rid-bar{display:flex !important;background:#FAF8F4 !important" in css_txt,
          "r21.4 결과 비율 막대 = 원플 #89CADC · 투플 #FEFDE1 + #C9B875 테두리 (2세그먼트 flex)")
    check('.r211-sheet[data-state="closed"]' in css_txt and "translate3d(0,calc(100% - var(--r211-peek)),0)" in css_txt
          and "body.r211-sheet-open{overflow:hidden !important}" in css_txt,
          "r21.4 하단 바텀시트 CSS = 닫힘(peek) calc 고정 · 불투명 #FAF8F4 · 열림 중 본문 스크롤 잠금")

    _k0 = css_txt.find("@keyframes uxmSealDrop3D{")
    kf = css_txt[_k0:css_txt.find("\n}", _k0) + 2] if _k0 >= 0 else ""
    check("perspective(700px) rotateY(0deg)" in kf and "perspective(700px) rotateY(1080deg)" in kf
          and "filter" not in kf and "shadow" not in kf and "blur" not in kf and "width" not in kf and "height" not in kf
          and "animation:uxmSealDrop3D 1s linear both !important" in css_txt and ".88s both !important}" in css_txt
          and "CLIMAX_MS = 880" in js_ko,
          "r21.4 씰 스핀 = 순수 transform/opacity(coint spin → 0deg 착지 1.0s·0.88s) · 컨페티 착지 후 시작(CLIMAX_MS 880)")
    check("function playStampSound()" in tail_txt and "var ti = t0 + 0.88;" in tail_txt
          and "window.__uxmStampSound = { at: Date.now(), spin: [0, 880], impact: 880, soundOn: true };" in tail_txt
          and "if (soundOn) playStampSound();" in tail_txt and 'skipped: "sound-off"' in tail_txt,
          "r21.4 Web Audio 스탬프 사운드 = 0~0.88s 스핀 · 0.88s 착지 임팩트 동기 (소리 꺼짐 기본 존중)")
    check("같은 스윙" not in js_ko and "Same swing" not in js_en and "같은 스윙" not in ko and "Same swing" not in en
          and "서로 다른 스윙" in js_ko and "Two different swings" in js_en,
          "r21.4 비교 사진 캡션 = '같은 스윙'/'Same swing' 잔존 0건 · '서로 다른 스윙 · 밝은 쪽이 내 타입'")
    check((root / "_headers").exists() and not (root / "og-cover.png").exists(),
          "r21.4 미참조 구버전 og-cover.png 삭제 확인")
    check(ko.count("?v=20261230r2145") == 4 and ko.count("?v=20261230r2150") == 5 and ko.count("?v=20261230r2160") == 0 and ko.count("?v=20261231r218") == 1 and ko.count("?v=20270102r2112") == 1 and ko.count("?v=20261231r219") == 2 and ko.count("?v=20261231r2110") == 1
          and en.count("?v=20261230r2145") == 6 and en.count("?v=20261230r2150") == 7 and en.count("?v=20261230r2160") == 0 and en.count("?v=20261231r218") == 2 and en.count("?v=20261231r219") == 2 and en.count("?v=20261231r2110") == 0 and en.count("?v=20270102r2112") == 0
          and "20261230r2140" not in ko and "20261230r2140" not in en and "20261228r7" not in ko and "20261228r7" not in en,
          "r21.12 /check/ ?v= (2145 4 · 2150 5 · 219 2 · 218 1 = r216-motion.js · 2112 1 = check-app.js · 2110 1 = check-app.css) · /check/en/ (2145 6 · 2150 7 · 218 2 · 219 2 · 2110 0) · 구 버스터 0")
    # 15b) r21.4b (2026-12-30) — 4장 비교 모달 헤더 아이콘 확대 버그 수리 (IMG_7280)
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check("function r214bIsSwingSrc(src)" in js and "function r214bShotImgOf(fig)" in js
              and "var im = r214bShotImgOf(fig);" in js and 'fig.querySelector("img")' not in js,
              f"{name} r21.4b 단일 확대 = .lb2-shot 실제 스윙 사진만(r214bShotImgOf) · fig.querySelector('img') 아이콘 선택 0건")
        check("if (/^data:/i.test(s)) return false;" in js
              and "if (/(icon|mark|symbol|seal|logo|\\.svg)([?#]|$)/i.test(s)) return false;" in js
              and "step\\d+_(side|front)_(op|tp)\\.jpe?g" in js and "compare_swing_original\\.jpe?g" in js,
              f"{name} r21.4b 확대 src 가드 = step*.jpg·compare_swing_original.jpg만 허용 (icon·mark·symbol·seal·logo·svg·data: 차단)")
        check('tg.closest(".lb2-head, .lb2-mark, .fig-tab, .fig-tabs")' in js
              and js.count('tg.closest(".lb2-head, .lb2-mark, .fig-tab, .fig-tabs")') >= 2,
              f"{name} r21.4b 모달 클릭·키 확대 핸들러 = 헤더(.lb2-head)·아이콘(.lb2-mark·.fig-tab) closest return 100% 제외")
        check("if (!src || !r214bIsSwingSrc(src)) return;" in js and "if (!r214bIsSwingSrc(heroSrc)) return;" in js and "var heroSrc = " in js,
              f"{name} r21.4b 단일 확대 영역 img.src 대입 3곳 전부 가드 경유 (openLightbox · lbZoomInto · openCompareLightbox)")
    check(".lightbox .lb2-f .lb2-head .lb2-mark{pointer-events:none !important}" in css_txt
          and "#screen-intro .fig-tab,#screen-intro .fig-tab .mark{pointer-events:none !important}" in css_txt
          and ".lightbox .lb2-f .lb2-head{cursor:default !important}" in css_txt,
          "r21.4b 헤더 아이콘 .lb2-mark · .fig-tab pointer-events none (탭 타깃 제외) · 헤더커서 default")
    check(ko.count('class="lb2-head"') == 4 and en.count('class="lb2-head"') == 4
          and ko.count('class="lb2-mark"') == 4 and en.count('class="lb2-mark"') == 4
          and ko.count('class="lb2-shot"') == 4 and en.count('class="lb2-shot"') == 4,
          "r21.4b 4장 비교 모달 마크업 = 헤더(.lb2-head .lb2-mark) 4 + 사진(.lb2-shot) 4 (KO·EN) 그대로")
    # 16) r20.3 (2026-12-30) — 02 교정 방법 카드: [✕ 원플/투플] 크림슨 네모 배지 + 섞임·꼬임·충돌 배합 문구 + 상단 요약 1줄
    for name, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check("var VER_MIX_BADGE = " in js and "var VER_MIX_AVOID" in js and "var VER_MIX_RESULT" in js
              and "var VER_MIX_SUMMARY_A" in js and "var VER_MIX_SUMMARY_B" in js,
              f"{name} r20.3 배지·배합 문구 상수(VER_MIX_BADGE·AVOID·RESULT·SUMMARY)")
        check("function mixLineMetrics(" in js and "function drawMixLine(" in js
              and 'c2-mix-badge' in js and 'c2-mix-attr' in js and 'c2-mix-result' in js,
              f"{name} r20.3 카드 02 배지 줄 렌더러(mixLineMetrics · drawMixLine · c2-mix-* trace)")
        check('c.fillStyle = RED; rr(x, by, bw, badgeH, 4); c.fill();' in js
              and '"rgba(143,18,22,.10)"' in js and 'c.strokeStyle = "rgba(143,18,22,.38)"' in js,
              f"{name} r20.3 배지 = 크림슨 #8F1216 네모(radius 4) · 결과 = 크림슨 틴트 칩")
        check("c2-mix-summary" in js and "window.__r203Mix" in js and "mix: window.__r203Mix || null" in js,
              f"{name} r20.3 상단 요약 1줄 · 결과 정보(__r203Mix 기록)")
        check("drawMixLine(P_TEXT_X, avTop, mxP, pi, badSideP);" in js and "drawMixLine(rowX + padR, avY0, mxM, ix, curSide);" in js,
              f"{name} r20.3 순수 6행·혼합 행 모두 새 배지 줄로 교체")
    check(all(s in js_ko for s in ("정반대 셋업 섞임", "출발 타이밍 꼬임", "탑 위치·라인 충돌", "체중 이동·회전 꼬임", "정반대 릴리스 충돌", "마무리 궤도 섞임",
                                   "한 스윙에 원플·투플이 섞이면 ", "타이밍이 꼬이고 방향이 충돌합니다.",
                                   "척추각·왼골반·스탠스", "손 두덩이 먼저·작은 아크", "오른어깨 바깥·낮은 탑", "구심력·왼발 차기", "Through(접어 감기)", "낮고 안쪽 피니시",
                                   "우측 기울임·좁은 스탠스", "헤드 먼저·넓은 아크", "오른귀 안쪽·높은 탑", "원심력·우→좌 체중 이동", "Twist(돌려 감기)", "높은 왼어깨 피니시")),
          "check-app.js r20.3 KO 배합 문구 6단계(섞임·꼬임·충돌) + 투플레인 기준·원플 반전 동작 문구 + 상단 요약 1줄")
    check(all(s in js_en for s in ("Opposite setup mix", "Start timing tangle", "Top position clash", "Weight shift tangle", "Opposite release clash", "Finish arc mix",
                                   "Mixing One & Two plane ", "tangles timing and clashes direction.",
                                   "Spine·hip·stance", "Hands first·small arc", "Outside shoulder·low top", "Pull force·left push", "Through release", "Low inside finish",
                                   "Right tilt·narrow stance", "Clubhead first·wide arc", "Inside ear·high top", "Centrifugal·right→left shift", "Twist release", "High left-shoulder finish")),
          "/check/en/ r20.3 EN 배합 문구 6단계(mix·tangle·clash) + 원·투플 동작 문구 + 상단 요약 1줄")
    check('"피해야 할 반대쪽 · " + VER_DIFF' not in js_ko and '"섞지 말아야 할 핵심 · " + VER_DIFF' not in js_ko,
          "check-app.js r20.3 CARD 02 옛 '피해야 할 반대쪽 ·' / '섞지 말아야 할 핵심 ·' 주의 줄 제거(카드 02 렌더러)")
    check('"Never mix in · " + VER_DIFF' not in js_en,
          "/check/en/ r20.3 CARD 02 옛 'Never mix in ·' 주의 줄 제거(카드 02 렌더러)")
    check("while (bottom0 > LIMIT && k > 0.60) {" in js_en and js_en.count("while (bottom0 > LIMIT && k > 0.60) {") >= 1,
          "/check/en/ r20.3 CARD 02 자동 맞춤 하한 0.60(KO r2 와 동일 — 3:3 상단 요약·배지 줄로 LIMIT 침범 방지)")
    # ══════════════════════════════════════════════════════════════════
    # r21.0 (2026-12-30) — 홈 / = 단일 메인 무대 + 리퀴드 글래스 바텀시트 (승인 시안 compare_bottomsheet_3states-2.jpg)
    #   + 헤더 B안 옵시디언·골드 림 (홈·/check/·/check/en/) · #1 · #2 · #6 · #10 · #20
    # ══════════════════════════════════════════════════════════════════
    # ① 최근 결과 이어보기 (r20.4 컴팩트 한 줄 바 계승) — 빨간 CTA(.ccta) 바로 밑 · 30px 한 줄
    i_card = home.find('<a class="check-card" id="homePhotoCard"')
    i_cta = home.find('<a class="ccta home-cta" id="homeCheckCard"')
    i_res_a = home.find('<a class="resume-check"')
    i_resume = home.find('id="resumeCheck"')
    i_mode = home.find('id="homeModeRow"')
    i_hero_end = home.find("</section>", i_card) if i_card > 0 else -1
    check(i_card > 0 and i_mode > i_card and i_cta > i_mode and i_resume > i_cta and i_resume > 0 and i_resume < i_hero_end,
          "홈 r21.2 순서 = 정본 사진 → 3모드 선택 카드 → 빨간 시작 버튼(.ccta) → 최근 결과/이어하기 바")
    seg_res = home[i_res_a:home.find("</a>", i_resume)] if i_res_a >= 0 and i_resume > 0 else ""
    check("최근 결과 이어보기" in seg_res and 'class="rc-v" id="resumeCheckVal"' in seg_res
          and "rc-k" not in seg_res and "MY CHECK" not in seg_res,
          "홈 r21 컴팩트 바 = 한 줄 '최근 결과 이어보기 · <값> →'")
    check(".resume-check{display:flex;align-items:center;justify-content:center;gap:5px;height:30px;" in home
          and "--gold:#D4A72C" in home and "background:#1C2026" in home and "border:1px solid #0E1013" in home
          and "border-left:3px solid var(--gold)" in home and "color:#FEFDE1" in home,
          "홈 r21 컴팩트 바 스타일 = 높이 30px 한 줄 · 확정 팔레트 #1C2026/#0E1013/#D4A72C/#FEFDE1 · 새 색 0")
    check(".resume-check[hidden]{display:none !important}" in home,
          "홈 r21 저장된 결과 없는 첫 방문자 = 배너 숨김(display:none) 유지")
    # ② 단일 메인 무대 + 리퀴드 글래스 바텀시트 3상태
    for frag, label in (
        ('<div class="phone" id="phone">', 'phone 480px 캔버스'),
        ('<section class="sheet" id="sheet"', '리퀴드 글래스 바텀시트'),
        ('backdrop-filter:blur(16px) saturate(1.4)', 'backdrop-filter blur(16px) saturate(1.4)'),
        ('@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))', 'backdrop-filter 미지원 폴백'),
        ('#FAF8F4', '폴백 #FAF8F4'),
        ('class="bento-grid" id="bentoGrid"', '벤토 4칸'),
        ('class="bcard bcard-a"', '벤토 ① 1:1 원플레인 바디스윙 레슨'),
        ('class="bcard bcard-b"', '벤토 ② 6단계 8초 자가진단 · PDF'),
        ('class="bcard bcard-c"', '벤토 ③ 예약제 프라이빗 스튜디오'),
        ('class="bcard bcard-d"', '벤토 ④ 월 15명 한정'),
        ('class="sheet-links"', '시트 03 협업 · 04 유튜브 · 05 스마트스토어'),
        ('class="socials"', 'FOLLOW 5채널 SNS'),
        ('class="foot-lang" href="/check/en/"', '시트 맨 아래 EN 알약'),
        ('class="sf-legal" href="/privacy.html"', '개인정보 처리방침'),
        ('class="peek-pill"', '닫힘 유리 알약 1:1 문의'),
        ('class="peek-title"', '닫힘 핸들 레슨 안내 · 스튜디오 · 채널'),
        ('id="sheetClose"', '✕ 닫기'),
        ('id="scrim"', '스크림'),
        ('<a class="ccta home-cta" id="homeCheckCard" href="https://8tongolf.com/check/?start=1&mode=blind"', '#1 홈 CTA → /check/?start=1&mode=…'),
    ):
        check(frag in home, f"홈 r21 {label}")
    check("1:1 원플레인 바디스윙 레슨" in home and "월 15명 한정" in home and "예약제 프라이빗 스튜디오" in home,
          "홈 r21 벤토 카피 = 1:1 원플레인 바디스윙 레슨 · 예약제 프라이빗 스튜디오 · 월 15명 한정")
    check("섞여 있던 내 스윙, 둘로 나누면 바로 풀립니다." in home, "홈 r21.8 확정 부제 문구 유지 ('섞여 있던 내 스윙, 둘로 나누면 바로 풀립니다.')")
    check("demo-bar" not in home and "db-btn" not in home, "홈 r21 로컬 시안용 PC 상태 스위처(.demo-bar) 0건")
    # ③ 헤더 B안 옵시디언 + 골드 림 (홈 · /check/ · /check/en/ 공통)
    check("background:linear-gradient(180deg,#21252B 0%,#14171B 100%)" in home and "border:1px solid rgba(212,167,44,.75)" in home
          and "color:var(--gold-ch);font-size:12px;font-weight:800;letter-spacing:.035em;line-height:1" in home
          and "background:var(--gold)" in home and "--gold-ch:#F1D682" in home,
          "홈 r21 헤더 버튼 = B안 옵시디언 + 골드 림 (linear-gradient 21252B→14171B · 1px rgba(212,167,44,.75) · #F1D682 · 5px 골드 점 #D4A72C)")
    check(".mast .ribbon .rb-lesson{background:linear-gradient(180deg,#21252B 0%,#14171B 100%) !important;border:1px solid rgba(212,167,44,.75) !important;" in css_txt
          and ".mast .ribbon .rb-lesson .lq-dot{display:inline-block !important;width:5px !important;height:5px !important;border-radius:50% !important;background:#D4A72C !important;" in css_txt
          and "color:#F1D682 !important;font-weight:800 !important;letter-spacing:.035em !important" in css_txt,
          "/check/·/check/en/ r21 헤더 버튼 = B안 옵시디언 + 골드 림 (linear-gradient 21252B→14171B · 1px rgba(212,167,44,.75) · #F1D682 · 5px 골드 점 #D4A72C)")
    check("ribbon-lang" not in home, "홈 r21 헤더에 EN/KO 없음 (EN 은 시트 맨 아래 .foot-lang)")
    # ④ #1 /check/?start=1 · #2 인사 문장 · #6 이어하기 바 · #10 언어 토스트 · #20 UTM
    check('paramOf("start") === "1"' in js_ko and 'paramOf("start") === "1"' in js_en,
          "#1 /check/ · /check/en/ ?start=1 → 인트로 건너뛰고 STEP 01 직행")
    check("안녕하세요, 방금 8초 진단에서 [" in js_ko and "' · 원플 ' + oCnt + '/투플 ' + tCnt + '] 나왔어요!'" in js_ko,
          "#2 결과 화면 카톡 상담 버튼 → [타입 · 원플 X/투플 Y] 인사 문장 자동 복사")
    check("결과 문장 복사됨 · 카톡에 붙여넣기!" in js_ko and "Result copied · paste it in KakaoTalk!" in js_en,
          "#2 복사 토스트 = '결과 문장 복사됨 · 카톡에 붙여넣기!' (EN 'Result copied · paste it in KakaoTalk!')")
    check("8tg_progress_v1" in js_ko and "8tg_progress_v1" in js_en and 'id="progressResumeBar"' in ko and 'id="progressResumeBar"' in en
          and ".progress-resume-bar{" in css_txt,
          "#6 미완료 1~5단계 초슬림 이어하기 바 (localStorage 8tg_progress_v1 · 인트로 최상단 · 36px)")
    check('id="langToast"' in ko and "English version? " in ko and "navigator.language" in js_ko and "langToast" in js_ko
          and 'id="langToast"' in home,
          "#10 해외(영어권) 브라우저 자동 언어 토스트 — 한국어 폰 0px (hidden)")
    check("diag_start" in js_ko and "diag_complete" in js_ko and "kakao_cta_click" in js_ko and "pdf_save" in js_ko
          and "diag_start" in js_en and "diag_complete" in js_en and "kakao_cta_click" in js_en and "pdf_save" in js_en,
          "#20 GA4 diag_start · diag_complete · kakao_cta_click · pdf_save (KO·EN)")
    check("8tg_utm" in home and "8tg_utm" in ko and "8tg_utm" in en and "isUtmEvent" in home and "isUtmEvent" in ko and "isUtmEvent" in en,
          "#20 UTM(utm_source/medium/campaign) sessionStorage·localStorage 보존 + 4개 이벤트 utm_source 병합")
    # ⑤ r20.4.1 PWA 메타 유지
    META_SAFE = '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
    META_THEME = '<meta name="theme-color" content="#0E1013">'
    for name, html in (("홈 /", home), ("/check/", ko), ("/check/en/", en)):
        check(META_SAFE in html and META_THEME in html and 'viewport-fit=cover' in html,
              f"{name} r20.4.1 상단 PWA 메타 = black-translucent + theme-color #0E1013 + viewport-fit=cover")
    for mf in ("manifest.webmanifest", "check/manifest.webmanifest", "check/en/manifest.webmanifest"):
        mp = root / mf
        mt = mp.read_text(encoding="utf-8") if mp.exists() else ""
        check('"theme_color": "#0E1013"' in mt and '"display": "standalone"' in mt,
              f"{mf} r20.4.1 theme_color #0E1013 · display standalone 유지")
    check("padding-top:env(safe-area-inset-top,0px) !important;padding-bottom:6px !important;background-image:none !important;background-color:#14171A !important}" in css_txt,
          "/check/ r20.4.1 .mast 상단 safe-area-inset-top 까지 불투명 #14171A 단색")
    check("height:calc(62px + env(safe-area-inset-top,0px))" in home and "padding-top:env(safe-area-inset-top,0px)" in home
          and "background:#14171A" in home,
          "홈 r21 .mast = safe-area-inset-top 까지 #14171A 불투명 (높이 62px + safe-area)")
    # ⑥ /check/ 기존 r20.4.1·r20.4.2 규칙 원문 보존 (r21 B안 블록이 캐스케이드 최후로 덮음) · 푸터 EN/KO 유지
    check(".ribbon .rb-lesson{background:#D4A72C !important;border-color:#D4A72C !important;border-bottom-color:#D4A72C !important;color:#0E1013 !important;font-weight:900 !important;" in css_txt,
          "/check/ r20.4.1 골드 규칙 원문 보존(r21 B안 블록이 캐스케이드 최후로 덮음)")
    check(".site-foot .foot-links a.foot-lang{" in css_txt and "border:1.5px solid rgba(212,167,44,.75);border-radius:999px;background:rgba(255,255,255,.04);color:#FEFDE1 !important;" in css_txt,
          "/check/ r20.4.2 푸터 EN/KO 알약 = 투명 다크 아웃라인 + 1.5px 골드 테두리 (유지)")
    # r21.1 — 3페이지 헤더 공통: 워드마크 우측 노란 점 삭제 · 우측 1:1 레슨 버튼 삭제 (색·2중 선·화이트 워드마크는 유지)
    check('id="lessonTopBtn"' not in home and 'id="lessonTopBtn"' not in ko and 'id="lessonTopBtn"' not in en
          and '다이렉트 1:1 레슨 문의</a>' not in home and '다이렉트 1:1 레슨 문의</a>' not in ko and 'Direct 1:1 Lesson</a>' not in en,
          "3페이지 헤더 1:1 레슨 버튼 0 (r21.1)")
    check(".ribbon .rb1::after{content:none !important;display:none !important}" in css_txt,
          "/check/·/check/en/ .ribbon .rb1::after 노란 점 0 (r21.1 CSS 가드)")
    check(".ribbon .rb-redo{margin-left:auto}" in css_txt,
          "/check/·/check/en/ '다시하기' 버튼 우측 정렬 (헤더 버튼 삭제 뒤)")
    # ⑦ r21 홈 헤더 2중 선 (승인 시안: 빨강 4px 위 + 골드 2px 아래)
    _hm = last_rule(home, r"\.mast::after")
    _hstops = parse_grad(_hm[1]) if _hm else None
    check(_hstops is not None and _hstops[:2] == [("#8F1216", 4.0), ("#D4A72C", 2.0)] and _hstops[2][1] == 6.0 and "height:6px" in _hm[1].replace(" ", ""),
          "홈 r21 헤더 2중 선 = #8F1216 4px(위) + #D4A72C 2px(아래), 6px — 승인 시안 compare_bottomsheet_3states-2.jpg 그대로", str(_hstops))
    _hmast = last_rule(home, r"\.mast(?![-\w])")
    check(_hmast is not None and "padding-bottom:6px" in _hmast[1].replace(" ", ""),
          "홈 r21 .mast padding-bottom:6px (선 전용 띠 확보)", (_hmast[1][:90] if _hmast else ""))
    # ⑧ r21 홈: 구 r20.4.2 히어로 100dvh 피트 규칙은 '단일 무대(100dvh 고정)'로 대체 — 시트 스냅 규칙 존재 확인
    check("var PEEK = 68;" in home and "var FULL_GAP = 30;" in home and "snaps = {closed: closed, half: Math.round(half), full: full};" in home
          and "window.__sheet" in home,
          "홈 r21 시트 스냅 = 닫힘 peek 68px · 반 열림 · 전체 열림 top 30px (window.__sheet 실측 API)")

    # ══════════════════════════════════════════════════════════════
    # r21.1 (2026-12-30) — 슬림 바텀시트(/check/·/check/en/) · 3모드 A안 · 순수 6/6 씰 · 추적 · _redirects
    # ══════════════════════════════════════════════════════════════
    sheet_js = root / "check/assets/r211-sheet.js"
    seal_js = root / "check/assets/r211-seal.js"
    redirects = root / "_redirects"
    for p in (sheet_js, seal_js, redirects):
        check(p.exists(), f"r21.1 파일 존재: {p.name}")
    sheet_txt = sheet_js.read_text(encoding="utf-8") if sheet_js.exists() else ""
    seal_txt = seal_js.read_text(encoding="utf-8") if seal_js.exists() else ""
    red = redirects.read_text(encoding="utf-8") if redirects.exists() else ""

    # ② /check/ · /check/en/ 슬림 바텀시트 — 마크업·CSS·JS·peek 50px·본문 58px
    for name, html, pre in (("/check/", ko, "assets/"), ("/check/en/", en, "../assets/")):
        check('id="r211Sheet"' in html and 'data-peek="50"' in html and 'id="r211Scrim"' in html
              and 'id="r211Grab"' in html and 'class="r211-pill"' in html and 'id="r211Close"' in html,
              f"{name} r21.1 바텀시트 마크업 (핸들·peek 알약·✕·스크림)")
        check('id="r211Bento"' in html and html.count('class="r211-bc ') == 4,
              f"{name} r21.1 반 열림 = 벤토 4칸 (레슨·자가진단·스튜디오·1:1 문의)")
        check('class="r211-links"' in html and html.count('class="r211-sl"') == 3 and 'class="r211-socials"' in html and html.count('class="r211-soc"') == 5,
              f"{name} r21.1 전체 열림 = 협업·유튜브·스토어 3 + SNS 5채널")
        check('class="r211-lang"' in html and ((">EN</a>" in html and 'href="/check/en/"' in html) if name == "/check/" else (">KO</a>" in html and 'href="/check/"' in html)),
              f"{name} r21.1 시트 맨 아래 EN/KO 전환 알약")
        check(f'{pre}r211-sheet.js?v=20261230r2145' in html and f'{pre}r211-seal.js?v=20261230r2150' in html,
              f"{name} r21.5 r211-sheet.js(r2145) · r211-seal.js(r2150) 로드")
    check("--r211-peek:50px" in css_txt and ".r211-sheet{" in css_txt and "position:fixed" in css_txt
          and ".app{padding-bottom:calc(58px + env(safe-area-inset-bottom)) !important}" in css_txt,
          "r21.1 닫힘 peek 50px · 본문 하단 calc(58px + safe-area) 확보 (가림 0px)")
    check("bottom:var(--r211-peek) !important" in css_txt,
          "r21.1 하단 고정 바(한손·결과 CTA·언어 토스트)는 peek 50px 위로")
    check("var PEEK = parseInt(sheet.getAttribute('data-peek') || '50', 10)" in sheet_txt
          and "setState(state === 'closed' ? 'half' : state === 'half' ? 'full' : 'closed', true)" in sheet_txt
          and "if (e.key === 'Escape') setState('closed', true)" in sheet_txt,
          "r21.1 시트 동작 = 탭/드래그 반 열림→전체 · ✕/스크림/Esc 닫기")
    check("window.__8tEv('sheet_open'" in sheet_txt and "state: st" in sheet_txt,
          "r21.1 시트가 열릴 때 sheet_open 1회 발송 (state=half|full)")
    check("window.__8tEv('sheet_open', { page: 'bio', state: st })" in home,
          "홈 r21.1 시트 sheet_open 발송")

    # ③ 3모드 A안 (KO/EN)
    for name, html, labels, start in (
        ("/check/", ko, ("정답 숨김", "사진만 보고", "설명 보며"), "▶ 정답 숨김으로 바로 시작 →"),
        ("/check/en/", en, ("Blind Check", "Photo Only", "With Guide"), "▶ Start · Blind Check →"),
    ):
        m = re.search(r'id="modeBlind"[^>]*aria-checked="true"', html)
        order = [html.find(f'>{t}</span>') for t in labels]
        check(m is not None and all(i > 0 for i in order) and order == sorted(order),
              f"{name} r21.1 3모드 A안 = 기본 '정답 숨김'(Blind Check) 선택 · 가장 왼쪽", str(order))
        check(all(t in html for t in labels),
              f"{name} r21.1 모드 이름 = {' · '.join(labels)}")
        check(all(x in html for x in (("가장 정확", "추천", "가장 빠름", "입문") if name == "/check/" else ("Most accurate", "TOP PICK", "Fastest", "Beginner"))),
              f"{name} r21.1 모드 배지 = 추천·가장 정확 / 가장 빠름 / 입문")
        check(start in html, f"{name} r21.1 시작 버튼 초기 문구 = '{start}'")
    check(".mode-opt{opacity:.68;" in css_txt and '.mode-opt[aria-checked="true"]{opacity:1}' in css_txt,
          "r21.1 안 고른 2칸 opacity .68 · 고른 1칸 크림슨 2.5px + ✓ (기존 규칙 유지)")
    check('"▶ 정답 숨김으로 바로 시작 →"' in js_ko and '"▶ 사진만 보고 바로 시작 →"' in js_ko and '"▶ 설명 보며 바로 시작 →"' in js_ko
          and 'sbEl.textContent = T(sbKo, sbEn);' in js_ko,
          "r21.1 시작 버튼 문구가 고른 모드와 실시간 연동 (KO)")
    check('"▶ Start · Blind Check →"' in js_en and '"▶ Start · Photo Only →"' in js_en and '"▶ Start · With Guide →"' in js_en,
          "r21.1 시작 버튼 문구 연동 (EN)")

    # ④ 순수 6/6 씰 업그레이드 (IMG_7226)
    check("#resHero .res-hero-c .seal-img{width:108px !important;height:108px !important" in css_txt,
          "r21.1 화면 씰 = 84→108px (+28.6%)")
    check(".seal-halo{" in css_txt and "radial-gradient(circle,rgba(246,220,136" in css_txt,
          "r21.1 씰 뒤 샴페인 골드 글로우 (radial)")
    check(".seal-sparks i:nth-child(8)" in css_txt and "sealSpark" in css_txt,
          "r21.1 미니멀 골드 스파클 8개 (은은한 트윙클)")
    check(".seal-ribbon{" in css_txt and ".seal-ribbon::before" in css_txt and ".seal-ribbon::after" in css_txt,
          "r21.1 프리미엄 리본 배지 '순수 6/6 인증' (양 갈래 꼬리)")
    check("window.__8tg21SealHtml" in seal_txt and "window.__8tg21SealArt" in seal_txt,
          "r21.1 씰 마크업·카드 드로잉 공용 헬퍼 (r211-seal.js)")
    check("var dkSealSize = Math.round(156 * Math.min(1, CW / 992))" in js_ko and "var dkSealSize = Math.round(156 * Math.min(1, CW / 992))" in js_en,
          "r21.2c 카드 PNG 씰 = 196→156px (-20%) · 사진과 12px 간격 · 사진 존 수직 중앙 (KO·EN)")
    check("dkSealY = Math.round(FIGY + (FIGH - dkSealSize) / 2)" in js_ko,
          "r21.1 카드 씰 세로 중앙 = 사진 존 기준 (겹침 0 · 사진과 12px 간격)")
    check("__8tg21SealArt(c, { img: sealImg" in js_ko and "__8tg21SealArt(c, { img: sealImg" in js_en,
          "r21.2c 카드 PNG 씰 = 글로우·스파클 번짐 0 + 타이트 접촉 그림자 + 리본 배지 (KO·EN)")

    # ⑤ _redirects — 유튜브 3경로 + 채널 3곳 + 인스타 스토리
    for path, target in (
        ("/yt-desc", "utm_source=youtube&utm_medium=description"),
        ("/yt-pin", "utm_source=youtube&utm_medium=pinned_comment"),
        ("/yt-post", "utm_source=youtube&utm_medium=community"),
        ("/th", "utm_source=threads&utm_medium=bio"),
        ("/fb", "utm_source=facebook&utm_medium=bio"),
        ("/yt", "utm_source=youtube&utm_medium=bio"),
        ("/ig-story", "utm_source=instagram&utm_medium=story&utm_campaign=core4"),
    ):
        lines = [ln for ln in red.splitlines() if ln.strip().startswith(path + " ") or ln.strip().startswith(path + "/ ")]
        check(len(lines) == 2 and all(target in ln and ln.rstrip().endswith("301") for ln in lines),
              f"_redirects {path} · {path}/ → 301 ({target})")

    # ⑥ 추적 — isUtmEvent 확장 · window.__8tUtm · check_start/check_complete/sheet_open
    for name, html in (("/", home), ("/check/", ko), ("/check/en/", en)):
        check('n === "check_start"' in html and 'n === "check_complete"' in html and 'n === "sheet_open"' in html
              and 'n === "diag_start"' in html and 'n === "self_check"' in html and 'n === "kakao_cta_click"' in html and 'n === "pdf_save"' in html,
              f"{name} r21.1 isUtmEvent = check_start·check_complete·diag_*·kakao_cta_click·pdf_save·self_check·sheet_open")
        check("window.__8tUtm = UTM;" in html, f"{name} r21.1 window.__8tUtm 저장")
    check("ev('check_start', { page: 'check' })" in js_ko and "ev('check_complete', { page: 'check'" in js_ko
          and "if (typeof window.__8tEv === 'function') window.__8tEv(name, params);" in js_ko,
          "r21.1 check_start/check_complete 는 __8tEv 경유(UTM 자동 병합)")

    # ⑦ r21.1 — 구글 검색 파비콘(정식 URL) · 홈 SEO 문구 통일
    ico = root / "favicon.ico"
    f48 = root / "assets/favicon-48.png"
    f192 = root / "assets/favicon-192.png"
    ati = root / "assets/apple-touch-icon.png"
    check(ico.exists() and ico.read_bytes()[:4] == b"\x00\x00\x01\x00" and ico.stat().st_size > 1000,
          "r21.1 favicon.ico = 정식 멀티사이즈(16/32/48) 파일", f"{ico.stat().st_size if ico.exists() else 0}B")
    check(f48.exists() and f48.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n" and f192.exists() and f192.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n",
          "r21.1 assets/favicon-48.png · favicon-192.png (정본 T-코일 심볼)")
    check(ati.exists() and ati.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n" and (root / "check/assets/apple-touch-icon.png").exists(),
          "r21.1 apple-touch-icon.png 홈/체크 동일 교체 (180×180)")
    for name, html, pre in (("/", home, "/assets/"), ("/check/", ko, "/assets/"), ("/check/en/", en, "/assets/")):
        check('href="/favicon.ico" sizes="any"' in html
              and 'type="image/png" sizes="48x48" href="/assets/favicon-48.png?v=20261230r2150"' in html
              and 'type="image/png" sizes="192x192" href="/assets/favicon-192.png?v=20261230r2150"' in html,
              f"{name} r21.1 <link rel=icon> 3종 = 정식 URL (base64 인라인 0)")
        check('rel="icon" type="image/png" href="data:image/png;base64,' not in html,
              f"{name} r21.1 base64 인라인 파비콘 0")
        check('rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"' in html
              and 'rel="shortcut icon" href="/favicon.ico"' in html,
              f"{name} r21.5 apple-touch-icon → /apple-touch-icon.png (루트) · shortcut icon 추가")
    SEO_T = "8TONGOLF · 원플레인 스윙 기준 & 8초 자가진단"
    SEO_D = "스윙이 어려운 게 아니라 기준이 없던 겁니다. 원플·투플 8초 판정 + 무료 교정표 저장 · 서울 논현 1:1 예약제 레슨."
    check(f"<title>{SEO_T}</title>" in home and f'<meta property="og:title" content="{SEO_T}">' in home
          and f'<meta name="twitter:title" content="{SEO_T}">' in home,
          "홈 r21.1 <title>·og:title·twitter:title = '8TONGOLF · 원플레인 스윙 기준 & 8초 자가진단'")
    check(f'<meta name="description" content="{SEO_D}">' in home and f'<meta property="og:description" content="{SEO_D}">' in home
          and f'<meta name="twitter:description" content="{SEO_D}">' in home,
          "홈 r21.1 description·og:description·twitter:description 통일 (원플·투플 8초 판정 + 무료 교정표)")

    # ⑧ r21.2 — 홈 3모드 선택 카드 = IMG_7237 패턴 복원 + 슬림 (사진 아래 · 빨간 시작 버튼 위)
    check('id="homeModeRow"' in home and home.count('class="hmc"') == 3
          and 'data-mode="blind" role="radio" aria-checked="true"' in home
          and '>정답 숨김<' in home and '>사진만 보고<' in home and '>설명 보며<' in home,
          "홈 r21.2 3모드 선택 카드 3장 = 정답 숨김(기본 ✓) · 사진만 보고 · 설명 보며")
    check('>추천<' in home and '>보통<' in home and '>어려움<' in home and '>쉬움<' in home
          and '>A·B 정체 숨김<' in home and '>사진으로만 비교<' in home and '>원플·투플 비교<' in home
          and 'class="hmc-radio"' in home and home.count('class="hmc-radio"') == 3,
          "홈 r21.2 3카드 = 추천·보통/어려움/쉬움 배지 + 우측 원형 체크(✓) + 1줄 설명 (IMG_7237 패턴)")
    check(".hmc{position:relative;display:flex" in home and '.hmc[aria-checked="true"]{opacity:1;border-color:#8F1216;border-width:2px;' in home
          and ".hmc[aria-checked=\"true\"] .hmc-radio::before{content:\"✓\"" in home,
          "홈 r21.2 안 고른 카드 opacity .72 · 고른 카드 크림슨 2px + ✓ (기본 체크 통일)")
    check("'https://8tongolf.com/check/?start=1&mode=' + mode" in home
          and "정답 숨김으로 · 6단계 자가진단 시작" in home and "사진만 보고 · 6단계 자가진단 시작" in home
          and "설명 보며 · 6단계 자가진단 시작" in home and "눌러서 바로 시작" not in home,
          "홈 r21.2 빨간 시작 버튼 문구 = '정답 숨김으로 · 6단계 자가진단 시작' (모드 연동 · '눌러서 바로 시작' 삭제)")
    check("정답을 숨긴 A/B 선택 · 6단계 후 정체 공개" in home and "1번 원플레인 · 2번 투플레인 설명과 함께 비교" in home,
          "홈 r21.2 카드 아래 1줄 요약 설명 (모드 연동)")
    check("@media (max-height:720px)" in home and ".check-card{margin-top:4px;margin-left:20px;margin-right:20px}" in home
          and ".fig-shot img{max-height" not in home,
          "홈 r21.2 390×670 인앱 0스크롤 보정 (정본 사진 비율 유지 · 카드 폭 미세 축소)")
    # ⑨ r21.2 — PC 전용 마그네틱 버튼 (hover:hover + pointer:fine) · 홈 이어하기 · 헤더 홈 버튼 · 확대 알약 · 볼록 버튼
    check('id="home-magnetic-r212"' in home and "(hover: hover) and (pointer: fine)" in home and "var MAX = 5" in home
          and "pointerType !== 'mouse'" in home,
          "홈 r21.2 ⑧ PC 전용 마그네틱 버튼 (@media hover:hover + pointer:fine · 최대 5px · 터치 비활성)")
    check("STEP '+pad2(nx+1)+'부터 이어하기" in home or "STEP '+pad2(" in home,
          "홈 r21.2 ① 미완료 진행 데이터 → 'STEP 03부터 이어하기 →' 노출 (완료 시 자동 삭제)")
    check('class="rb-mini-home" id="rbMiniHome" href="/" aria-label="홈으로 이동">홈</a>' in ko
          and 'class="rb-mini-home" id="rbMiniHome" href="/" aria-label="Home">Home</a>' in en
          and '<a class="rb-home" href="/"' in ko and '<a class="rb-home" href="/"' in en,
          "r21.2 ② /check/·/check/en/ 로고 클릭 → / 즉시 · 다시하기 옆 초미니 아웃라인 홈/Home 버튼")
    check(".ribbon .rb-mini-home{display:none" in css_txt and "body.on-step .rb-mini-home,body.on-result .rb-mini-home{display:inline-flex}" in css_txt,
          "r21.2 ② 홈 버튼 CSS = 다시하기와 같은 표시 조건(진단 중·결과) · 초미니 아웃라인")
    check("🔍 크게 보기</span>" not in js_ko and "🔍 Zoom</span>" not in js_en
          and "R214_ZOOM_SVG" in js_ko and "R214_ZOOM_SVG" in js_en,
          "r21.4 사진 확대 = 텍스트 알약 제거 → 원형 돋보기 아이콘(28px · 사진 하단 오른쪽 6px)")
    check("#stepCards .card .zoom-btn{top:8px;right:8px;width:auto;height:26px;min-width:0;padding:0 9px 0 7px;border-radius:999px;background:rgba(14,16,19,.72);" in css_txt,
          "r21.2 ③ 확대 알약 규칙 원문 보존(뒤 r21.4 원형 돋보기 블록이 최종 덮음)")
    check("(plane === \"one\" ? '1번 선택 →' : '2번 선택 →')" in js_ko and "(plane === \"one\" ? 'Select 1 →' : 'Select 2 →')" in js_en
          and "원플레인 선택 →" not in js_ko and "Two plane →" not in js_en
          and '<span class="tap">터치해서 선택 →</span>' not in js_ko and '<span class="tap">Tap to choose →</span>' not in js_en,
          "r21.2f 선택 버튼 = 3모드 공통 '1번 선택 →' / '2번 선택 →' (EN 'Select 1 →' / 'Select 2 →') · nowrap")
    check("#stepCards .card .tap{order:1;position:relative;margin:9px 10px 0 !important;min-height:46px !important" in css_txt
          and "height:38px !important;" in css_txt and "margin:7px 8px 0 !important;" in css_txt
          and "border-radius:9px !important;" in css_txt and "font-size:13.5px !important;" in css_txt,
          "r21.4 선택 버튼 = 슬림 38px · margin 7px 8px 0 · radius 9px · 13.5px (기존 r21.2 블록 위에 r21.4 가 최종)")
    check("#stepCards .card.chosen .pick{display:none !important}" in css_txt and 'class="pick"' in js_ko,
          "r21.2 ⑥ '선택됨' 축소(.pick) 표시 0 — 1탭 즉시 다음 단계")
    check("#screen-step .qbox .qtext{min-height:calc(1.42em * 2)}" in css_txt and "#screen-step .three{min-height:1.45em}" in css_txt
          and "#stepCards .card .card-shot{aspect-ratio:260 / 420}" in css_txt
          and 'html[lang="en"] #screen-step .qbox .qtext{min-height:calc(1.42em * 3)}' in css_txt
          and 'html[lang="en"] #screen-step .three{min-height:66px}' in css_txt,
          "r21.2 ④ STEP 01~06 고정 — 확인 질문 2줄(KO)·3줄(EN) · 3초 구분 1줄(KO)·3줄(EN) · 사진 박스 aspect-ratio 고정")
    check("#screen-step .s-rest{padding-bottom:calc(var(--r211-peek) + 16px)}" in css_txt
          and "#stepCards.photo .card-shot{height:160px !important}" in css_txt,
          "r21.2 ⑤ 하단 안내 잘림 0 — peek 50px 위로 padding-bottom 보정 + 390×670 사진 박스 미세 축소")
    check("'step' && filled === 0) return null" not in js_ko and "scr === \"step\" && filled === 0) { clearSavedState()" not in js_ko
          and "scr === \"step\" && filled === 0) { clearSavedState()" not in js_en,
          "r21.2 ① STEP 01(선택 전)도 현재 단계·모드 자동 저장 · 복원")
    check('T("STEP " + pad2(nx) + "부터 이어하기"' in js_ko and '"Resume from STEP " + pad2(nx)' in js_en,
          "r21.2 ① 인트로 이어하기 바 = 'STEP 03부터 이어하기 →' (EN 'Resume from STEP 03')")
    check('id="en-magnetic-r212"' in en and ".r211-pill, .r211-bc-a, .r211-bc-d, #r9ChatBtn" in js_ko and "#startBtn, .r211-pill" in js_ko
          and ".r211-pill, .r211-bc-a, .r211-bc-d, #r9ChatBtn" in en,
          "r21.2 ⑧ /check/·/check/en/ PC 전용 마그네틱 버튼 (메인 빨간 CTA + 시트 상담 버튼 · 최대 5px)")
    # ⑩ r21.2b — 어절 쪼개짐 0 (keep-all) · 스토리 게이지 복원 · 4장 비교 모달 · 모달 게이지
    check(".qbox, .qtext, .three, .step-head, .step-bar, #stepGuide, .under-hint, .flow-hint, .fh-txt, .back-btn," in css_txt
          and "{word-break:keep-all;overflow-wrap:break-word}" in css_txt and "word-break:keep-all" in css_txt,
          "r21.2b ① 질문·카드 설명·O/X·하단 안내 word-break:keep-all (어절 쪼개짐 0)")
    check("function storySetPaused" not in js_ko and "function storyTogglePaused" not in js_ko and "일시정지됨 · 다시 눌러 계속" not in js_ko
          and "Paused · tap to resume" not in js_en and "storySetPaused" not in js_en,
          "r21.4 스토리 일시정지·게이지 삭제 (KO·EN) — 2번 탭·정지 없음")
    check('id="lightboxCompare"' in ko and 'id="lightboxCompare"' in en
          and 'id="lightboxImgA"' in ko and 'id="lightboxImgB"' in ko and 'id="lightboxImgC"' in ko and 'id="lightboxImgD"' in ko
          and 'class="lb2-head"' in ko and 'class="lb2-head"' in en
          and '<span class="lb2-n">1번</span>' in ko and '<span class="lb2-n">2번</span>' in ko
          and '<span class="lb2-n">No. 1</span>' in en and '<span class="lb2-n">No. 2</span>' in en
          and 'side-two' in en and 'front-two' in en and 'data-lb-view="side-one"' in ko and 'data-lb-view="front-one"' in ko,
          "r21.4 4장 비교 모달 = 1번·2번 × 옆면·정면 2×2 · 본문 정식 헤더([1번] 마크 One plane · [2번] 마크 Two plane · 옆면/정면)")
    check("function openCompare(card)" in js_ko and "function openCompare(card)" in js_en
          and 'srcOf("one", "side")' in js_ko and 'srcOf("two", "front")' in js_ko and 'srcOf("one", "side")' in en
          and "storyModalPaused" not in js_ko and "storyModalPaused" not in js_en,
          "r21.4 openCompare = 4장 비교 즉시 오픈 · 모달 게이지 자동 일시정지 로직 0 (KO·EN)")
    check('id="lightboxGauge"' not in ko and 'id="lightboxGaugePips"' not in ko and 'id="lightboxGaugePause"' not in ko
          and '⏸ 일시정지</span>' not in ko and '⏸ Paused</span>' not in en and 'lightboxGaugeStep' not in js_ko
          and 'lightboxGaugeStep' not in js_en,
          "r21.4 모달 상단 슬림 게이지·⏸ 일시정지 삭제 (KO·EN 마크업·JS 0건)")
    # ⑪ r21.2c — 씰 축소·번짐 0·스탬프 3D 스핀 + Web Audio 동기 사운드
    check("#resHero .res-hero-c .seal-img{width:84px !important;height:84px !important;margin:0 !important;filter:drop-shadow(0 3px 6px rgba(20,23,26,.22)) !important}" in css_txt
          and "#resHero.res-hero{column-gap:10px !important;gap:0 10px !important}" in css_txt
          and "#resHero .res-hero-c .seal-ghost{width:84px !important;height:84px !important;margin:0 !important}" in css_txt,
          "r21.2c 씰 108→84px (-22%) · margin 0 · 컬럼 gap 10px · 혼합형 실루엣 동일 크기")
    check("#resHero .res-hero-c .seal-halo{display:none !important" in css_txt and "#resHero .res-hero-c .seal-sparks{display:none !important}" in css_txt
          and "#screen-result.fx-pure-one::before,#screen-result.fx-pure-two::before{background:none !important" in css_txt
          and "#resHero .res-hero-c .uxm-seal-glow{display:none !important" in css_txt
          and "#resHero .res-hero-c .uxm-seal-ring{box-shadow:none !important;background:none !important;border:1.5px solid rgba(212,167,44,.92) !important}" in css_txt,
          "r21.2c 방사형 글로우·후광·스파클 100% 제거 (화면 CSS) · 쇼크 링 1개만")
    check("r21.5 — 투플레인(밝은 골드/크림)은 #FAF8F4 배경에서 외곽 미세 그림자를" in seal_txt
          and "c.shadowColor = 'rgba(20,23,26,.22)'" in seal_txt and "c.shadowColor = 'rgba(20,23,26,.25)'" in seal_txt
          and "createRadialGradient" not in seal_txt
          and 'class="seal-halo"' not in seal_txt and 'class="seal-sparks"' not in seal_txt,
          "r21.5 카드 PNG/PDF 캔버스 씰 = 글로우·스파클·링 0 · 원플 .22 / 투플 .25 타이트 그림자만 (r211-seal.js 전수)")
    check("@keyframes uxmSealDrop3D" in css_txt and "perspective(700px) rotateY(0deg)" in css_txt and "perspective(700px) rotateY(1080deg)" in css_txt
          and "animation:uxmSealDrop3D 1s linear both !important" in css_txt
          and "filter:none !important;will-change:transform !important;backface-visibility:visible !important}" in css_txt
          and "#resHeroSeal.uxm-seal-stamp .uxm-seal-ring{animation:uxmSealRing2 .52s cubic-bezier(.2,.7,.3,1) .88s both !important}" in css_txt
          and "#resHero.uxm-seal-hit{animation:uxmSealHit2 .3s ease-out .88s both !important}" in css_txt
          and "@keyframes uxmSealHit2" in css_txt
          and "\n  #resHeroSeal.uxm-seal-stamp .seal-img{animation:none !important" in css_txt,
          "r21.4 스탬프 = 순수 GPU 동전 스핀(transform·opacity 만 · 0.88s 0deg 착지 · 1.0s) + 쇼크 링·착지 흔들림 0.88s + reduce 정적")
    check("function playStampSound()" in tail_txt and "function warmAudio()" in tail_txt
          and 'so.frequency.setValueAtTime(110, ti); so.frequency.exponentialRampToValueAtTime(42, ti + 0.16);' in tail_txt
          and "bp.frequency.setValueAtTime(760, t0); bp.frequency.exponentialRampToValueAtTime(3600, t0 + 0.86);" in tail_txt
          and "var ticks = [0.07, 0.24, 0.42, 0.58, 0.74];" in tail_txt and "var ti = t0 + 0.88;" in tail_txt
          and "if (soundOn) playStampSound();" in tail_txt and "skipped: \"sound-off\"" in tail_txt
          and "document.addEventListener(\"pointerdown\", warmAudio" in tail_txt,
          "r21.4 Web Audio 합성 스탬프 사운드 (0~0.88s 샤샤라락 · 0.88s 110→42Hz 착지 · 소리 꺼짐 기본 존중 · 제스처 resume)")
    check("window.__resultSealInfo = { kind: d.kind, drawn: true, x: dkSealX, y: dkSealY, w: dkSealSize, h: dkSealSize, glow: false, sparks: 0, ribbon: sealArt ? sealArt.ribbon : null };" in js_ko
          and "glow: false, sparks: 0" in js_en,
          "r21.2c 카드 PNG 씰 정보 = glow false · sparks 0")
    # ⑫ r21.2h — 선택 버튼 골드 헤어라인 림 + 탭 스윕 · r21.2i 처음으로 → / · r21.2j 홈 '왜 만들었나?' 모달
    check("@property --tap-sweep" in css_txt and "#stepCards .card .tap::after{content:\"\";position:absolute;inset:-1px;border-radius:12px;padding:1px;" in css_txt
          and "#stepCards .card.chosen .tap::after{opacity:1;animation:tapSweep .9s linear 1 both}" in css_txt
          and "@keyframes tapSweep" in css_txt and "#89CADC 64%,#F2D88A 74%" in css_txt and "#FEFDE1 64%,#F2D88A 74%" in css_txt
          and "101, 202, 220" not in css_txt and "linear-gradient(180deg,#F2D88A 0%,#D4A72C 34%,#8A6A18 58%,#D4A72C 80%,#F2D88A 100%)" in css_txt,
          "r21.2h 선택 버튼 = 샴페인 골드 헤어라인 림(1px 그라데이션) + 선택 순간 테두리 스윕 1회(1번 스카이+골드 · 2번 크림+골드)")
    check('window.location.href = "/";' in js_ko and 'window.location.href = "/";' in js_en
          and 'show("intro");\n    });\n  }' not in js_ko[js_ko.find('if ($("resHomeBtn"))'):js_ko.find('if ($("resHomeBtn"))') + 400],
          "r21.2i 결과 화면 '처음으로'/'Home' = 최신 통합 홈(/)으로 이동 (옛 인트로 버그 수리)")
    why_block = home.split('id="homeWhyModal"')[1].split('home-why-r212j')[0] if 'id="homeWhyModal"' in home else ""
    check('id="homeWhyBtn"' in home and 'id="homeWhyModal"' in home and '누구도 내 스윙을 대신 선택해 주지 않습니다.' in home and '왜 만들었나?</h2>' in home
          and '원플레인과 투플레인, <b>둘로 나누면 다 풀립니다.</b>' in home and '내 스윙의 형태가 머릿속에 그려져야 비로소 완성됩니다.' in home
          and '기준이 서면 나한테 맞는 것만 골라 보고, <b>내 강점을 더 크게 키울 수 있습니다.</b>' in home
          and '—' not in why_block and '기준 없이 다들' not in why_block and '뒤죽박죽' not in why_block
          and "기획·분석 김윤택 프로 · 8TONGOLF (@8tongolf)" in home and "가입 없이 바로 · 8초 자가진단 · 6단계 완료 즉시 결과" in home and "왜 만들었나?" in home,
          "r21.3 홈 '왜 만들었나?' 브랜드 철학 모달 (긴 대시 0 · 비난 0 · 서명·메타 유지)")
    # ⑬ r21.3 — 결과 티어 문단 2줄(긴 대시 0) · 바텀시트 FREE PDF 카드 · 컨페티 유지
    check('tLine = "6단계 모두 원플레인 한 방향|그대로 이어가시면 됩니다";' in js_ko
          and 'tLine = "6단계 모두 투플레인 한 방향|그대로 이어가시면 됩니다";' in js_ko
          and 'tLine = "1단계만 반대 조건|그 한 곳을 맞추면 이어집니다";' in js_ko
          and 'tLine = "섞인 단계부터 차례로|맞추시면 됩니다";' in js_ko
          and "esc(tLine).replace(/\\|/g, '<br>')" in js_ko
          and "6단계 모두 원플레인 한 방향 —" not in js_ko and "그대로 이어가십시오" not in js_ko,
          "r21.3 결과 티어 문단 = 긴 대시 제거 · 2줄 고정(파이프→<br>) · 자연스러운 사람 말투")
    check("왼손목 손등 익스텐션/경첩 · 손목 '고정'이 아닌 릴리스" in js_ko and "릴리스 2가지 가능 · 권장:" in js_ko
          and "플랫 궤도 훅 위험 제거 · 구분용 기본" in js_ko and "릴리스는 1가지뿐 · 손목을" in js_ko,
          "r21.3 카드 비교 포인트(pt) 긴 대시 0건 (중점 표기로 교체)")
    check('#resHero .tier-banner .tier-line{font-size:10.5px !important;letter-spacing:-.045em !important;line-height:1.32}' in css_txt,
          "r21.3 결과 티어 문단 좌측 열 126px 2줄 고정 CSS (10.5px · -0.045em)")
    check('tLine = "All six steps follow|one-plane · keep going";' in en and 'tLine = "All six steps follow|two-plane · keep going";' in en
          and 'tLine = "Only one step is off|fix it and it connects";' in en and 'tLine = "Align the mixed steps|one at a time";' in en
          and "esc(tLine).replace(/\\|/g, '<br>')" in en and "one-plane direction — keep going" not in en,
          "r21.3b EN 결과 티어 문단 = 긴 대시 제거 · 2줄 고정 (순수 원플/투플·혼합 2종)")
    pdf_card = home.split('id="bcardPdf"')[1].split('</div>')[0] + home.split('id="bcardPdf"')[1].split('</div>')[1] if 'id="bcardPdf"' in home else ""
    check('id="bcardPdf"' in home and 'FREE PDF · 4쪽' in home and '내 스윙 타입 찾기표' in home and '<span class="bb-title">내 스윙 타입 찾기표 <b>PDF</b> →</span>' in home
          and '6단계 정면·측면 기준표 · 체크 기록칸 · 혼합 시 주의 미스' in home
          and 'class="bb-cardlink" href="/pdf.html" target="_blank" rel="noopener"' in home
          and 'href="/pdf.html"' in pdf_card and 'id="shareGuide"' in pdf_card
          and '화보형' not in pdf_card and '8초 자가진단' not in pdf_card and '—' not in pdf_card,
          "r21.3 바텀시트 왼쪽 아래 = FREE PDF · 4쪽 내 스윙 타입 찾기표 카드 (카드 전체 → /pdf.html · PDF·공유 버튼 유지 · 화보형/8초 자가진단/긴 대시 0)")
    check('window.__fxConfetti' in js_ko and 'celebCanvas' in js_ko and 'packConfettiCanvas' in css_txt,
          "r21.3 컨페티(꽃가루) 100% 유지 (__fxConfetti · celebCanvas · packConfettiCanvas)")
    check("seal_pure_' + sSide + '.png?v=20261230r2145" in js_ko and '"assets/seal_pure_" + needSeal + ".png?v=20261230r2145"' in js_ko
          and "seal_pure_' + sSide + '.png?v=20261230r2145" in en and "'seal_pure_' + side + '.png?v=20261230r2145" in seal_txt,
          "r21.4 새 왁스 씰 캐시버스터 ?v=20261230r2145 — 화면·카드 PNG·PDF 공통")

    # ⑨ r21.1c — 혼합형 '빈 인증 슬롯' 실루엣 (순수 씰과 1:1 동일 좌표)
    check(".seal-ghost{" in css_txt and "opacity:.26" in css_txt and ".seal-ribbon.is-pending{" in css_txt
          and "border:1.5px dashed rgba(143,18,22,.55)" in css_txt,
          "r21.1c 혼합형 빈 슬롯 CSS = 실루엣 opacity .26 + 점선 링·리본")
    check("1단계 남음" in js_ko and "2단계 남음" in js_ko and "방향 선택 전" in js_ko and "__8tg21SealGhostArt" in js_ko,
          "check-app.js r21.1c 혼합형 대기 문구 (1단계/2단계/3:3)")
    check("PENDING · " in js_en and "1 STEP LEFT" in js_en and "2 STEPS LEFT" in js_en and "SPLIT 3:3" in js_en
          and "__8tg21SealGhostArt" in js_en,
          "/check/en/ r21.1c 혼합형 대기 문구 (PENDING · 1/2 STEPS LEFT · SPLIT 3:3)")
    check('if (d.kind === "mixed") return "two";' in js_ko and 'if (d.kind === "mixed") return "two";' in js_en,
          "r21.1c 카드 PNG 혼합형도 씰 이미지 로드(실루엣용)")
    check('var dkPureSeal = (d.kind === "pure-one" || d.kind === "pure-two" || d.kind === "mixed");' in js_ko
          and 'var dkPureSeal = (d.kind === "pure-one" || d.kind === "pure-two" || d.kind === "mixed");' in js_en,
          "r21.1c 혼합형도 순수와 동일한 씰 칸(좌표) 확보")

    # ⑩ r21.4 (2026-12-30) — 캐시 박멸 _headers · 구파일 정리 · 카드 사진 4:5 · 슬림 버튼 · 원형 돋보기 · 4장 비교 · 가이드 3줄 · 비율 막대 · 하단 배너
    hdr_txt = (root / "_headers").read_text(encoding="utf-8") if (root / "_headers").exists() else ""
    hdr_paths = ["/", "/index.html", "/check/", "/check/index.html", "/check/en/", "/check/en/index.html",
                 "/pdf", "/pdf.html", "/privacy", "/privacy.html", "/404.html", "/404"]
    for hp in hdr_paths:
        check((hp + "\n  Cache-Control: no-store, no-cache, must-revalidate, max-age=0\n  Pragma: no-cache\n  Expires: 0") in hdr_txt,
              f"r21.4 _headers {hp} = no-store·Pragma·Expires")
    check("immutable" not in hdr_txt
          and "/check/assets/*\n  Cache-Control: no-cache, must-revalidate, max-age=0" in hdr_txt
          and "/assets/*\n  Cache-Control: no-cache, must-revalidate, max-age=0" in hdr_txt
          and "/og-cover-v2.png\n  Cache-Control: no-cache, must-revalidate, max-age=0" in hdr_txt
          and "/og-v219-ko.jpg\n  Cache-Control: no-cache, must-revalidate, max-age=0" in hdr_txt
          and "/og-v219-en.jpg\n  Cache-Control: no-cache, must-revalidate, max-age=0" in hdr_txt
          and "/favicon.ico\n  Cache-Control: public, max-age=3600, must-revalidate" in hdr_txt
          and "/apple-touch-icon.png\n  Cache-Control: public, max-age=3600, must-revalidate" in hdr_txt
          and "/assets/favicon-48.png\n  ! Cache-Control\n  Cache-Control: public, max-age=3600, must-revalidate" in hdr_txt,
          "r21.5 _headers immutable 1년 캐시 0 · 자산 no-cache 유지 · 파비콘·홈아이콘은 정상 캐시 max-age=3600")
    check(hdr_txt.count("Cache-Control: no-store") == 12 and "\n/*\n" not in hdr_txt and not hdr_txt.startswith("/*\n"),
          "r21.4 _headers no-store 12경로 · 와일드카드 /* 겹침 없음 (같은 헤더 콤마 연결 0)")
    check("if (state === 'closed' || sheet.dataset.state === 'closing') return;" in sheet_txt
          and "visualViewport" not in sheet_txt and "closeTimer" in sheet_txt and "sheetH = sheet.offsetHeight" in sheet_txt,
          "r21.4 하단 바텀시트 JS = 닫힘 상태 재계산 금지 · visualViewport scroll 리스너 제거(스크롤 떨림 0)")
    check("serviceWorker.register" not in ko and "serviceWorker.register" not in js_ko and "caches.keys()" not in js_ko
          and "caches.keys()" not in ko and "sw.js" not in ko and "sw.js" not in js_ko,
          "r21.4 숨은 서비스워커·CacheStorage 코드 0건 (전수 grep)")
    _rpages = [(root / "check/r/pure-one.html").read_text(encoding="utf-8"), (root / "check/r/pure-two.html").read_text(encoding="utf-8"), (root / "check/r/mixed.html").read_text(encoding="utf-8")]
    check(all("?v=v8" not in t and "og-v219-ko.jpg?v=20261231r219" in t and t.count("og-v219-ko.jpg?v=20261231r219") == 2 for t in _rpages),
          "r21.9 check/r 공유 랜딩 3장 = og:image·twitter:image og-v219-ko.jpg?v=20261231r219 통일")
    check("?v=r20" not in ko and "?v=v8" not in ko and "?v=v4" not in ko and "?v=20261228r7" not in (root / "pdf.html").read_text(encoding="utf-8")
          and "?v=20261231r219" in (root / "privacy.html").read_text(encoding="utf-8")
          and "?v=20261231r219" in (root / "index.html").read_text(encoding="utf-8"),
          "r21.9 index·check·en·pdf·privacy OG = og-v219 ?v=20261231r219 통일")

    # ⑪ r21.5 (2026-12-30) — 교정카드 겹침 문구 삭제 · 옛 버튼 3개 삭제 · 릴리스 2종 저장 · 파비콘 v2 A안 표준 서빙
    # ① 교정 처방 카드(02) 캔버스에서 사진 6장 하단 겹침 문구 2줄 완전 삭제 (KO·EN)
    check("c2-sec-h" not in js_ko and "c2-sec-sub" not in js_ko and "c2-sec-h" not in js_en and "c2-sec-sub" not in js_en,
          "r21.5 교정 처방 카드(02) 캔버스 STEP BY STEP·피해야 할 반대쪽 텍스트 줄 0건 (KO·EN)")
    check('"STEP BY STEP · " + (practice.side' not in js_ko and "내 스윙(유지) vs 피해야 할 반대쪽" not in js_ko
          and "STEP BY STEP · Move only the mixed steps" not in js_en and "Your chosen direction as-is" not in js_en
          and 'put(isMixed ? "STEP BY STEP' not in js_ko and 'put(isMixed ? "STEP BY STEP' not in js_en
          and "Left = current pick · Right = direction to move" not in js_en
          and "내 스윙(유지) vs 피해야 할 반대쪽" not in js_en and "Your chosen direction as-is" not in js_en
          and "r21.5 — 사진 6장 하단에 겹치던 STEP BY STEP 문구 2줄" in js_ko
          and "r21.5 — removed the overlapping STEP BY STEP caption lines" in js_en,
          "r21.5 교정 처방 카드 겹침 문구 삭제 표식 · 혼합형/EN 변형까지 전수 0건")
    check("var secY = stripBottom;" in js_ko and "var secY = stripBottom;" in js_en
          and "c.fillStyle = INK; c.fillRect(M, secY + 6, CW, 3);" not in js_ko
          and "c.fillStyle = INK; c.fillRect(M, secY + 6, CW, 3);" not in js_en,
          "r21.5 교정 처방 카드 사진 6장 아래 = 헤더 규칙선도 제거 · 여백만(secY = stripBottom)")
    # ② 옛 파일 버튼 3개 삭제 (KO·EN) + 유지 버튼 + 릴리스 2종 추가
    for nm, html in (("/check/", ko), ("/check/en/", en)):
        check('id="saveCardBtn"' not in html and 'id="saveStoryBtn"' not in html and 'id="saveWallBtn"' not in html
              and "saveAuxCard(" not in html and 'variant: "1x1"' not in html,
              f"{nm} r21.5 옛 버튼 3개(PNG 1080×1080 · 9:16 스토리 · 연습장 1장) 마크업·이벤트 0건")
        check('data-en="Save my result card (Kakao·Story)"' not in html and "내 결과 카드 저장 (카톡·스토리용)" not in html
              and "스토리용 세로 PNG 저장" not in html and "연습장 1장 요약 저장" not in html
              and "Save vertical Story PNG" not in html and "Save 1-page range summary" not in html,
              f"{nm} r21.5 옛 버튼 문구 잔존 0건")
        check('id="partnerShareBtn"' in html and 'id="igDmCopyBtn"' in html and 'id="againBtn"' in html
              and 'id="resultPhotoSaveBtn"' in html and 'id="resultPhotoSaveBtn2"' in html and 'id="resultPhotoSaveBothBtn"' in html,
              f"{nm} r21.5 카톡·DM·다시 진단 + 요약/교정/2장 한 번에 저장 유지")
    check("prepResultCard(d);" not in js_ko and "prepResultCard(d);" not in js_en,
          "r21.5 결과 화면에서 옛 1080×1080 카드 미리 생성(prepResultCard) 호출 제거")
    # 릴리스 2종 버튼·모달·이미지 자산
    check('id="relTwistBtn"' in ko and 'id="relThroughBtn"' in ko and 'id="relModal"' in ko
          and "트위스트 릴리즈 (투플레인)" in ko and "스루 릴리즈 (원플레인)" in ko
          and 'id="relTwistBtn"' in en and 'id="relThroughBtn"' in en and 'id="relModal"' in en
          and "Twist Release (Two Plane)" in en and "Through Release (One Plane)" in en,
          "r21.5 릴리스 2종 버튼·저장 모달 = KO(트위스트 릴리즈 (투플레인)·스루 릴리즈 (원플레인)) / EN(Twist Release (Two Plane)·Through Release (One Plane))")
    rel_files = ["check/assets/release_twist.jpg", "check/assets/release_through.jpg",
                 "check/assets/release_twist_en.jpg", "check/assets/release_through_en.jpg"]
    check(all((root / f).exists() and (root / f).stat().st_size > 100000 for f in rel_files),
          "r21.5 릴리스 정본 이미지 4장 (4K v6 마스터 디코드 프레임 · KO·EN × 트위스트·스루)")
    check("assets/release_twist.jpg?v=20261230r2150" in js_ko and "assets/release_through.jpg?v=20261230r2150" in js_ko
          and "../assets/release_twist_en.jpg?v=20261230r2150" in js_en and "../assets/release_through_en.jpg?v=20261230r2150" in js_en
          and "function openReleaseModal(key)" in js_ko and "function openReleaseModal(key)" in js_en
          and 'id="relDl"' in ko and 'id="relDl"' in en
          and 'download=' in ko.split('id="relModal"')[1].split('id="angleModal"')[0]
          and 'download=' in en.split('id="relModal"')[1].split('id="angleModal"')[0],
          "r21.5 릴리스 모달 = 이미지 보기 + <a download> 사진 저장 + 인앱 길게 눌러 저장 안내")
    check('"relModal"' in js_ko and js_ko.count('"relModal"') >= 4 and js_en.count('"relModal"') >= 4
          and 'if ($("relModal") && !$("relModal").hidden) $("relModal").hidden = true;' in js_ko
          and 'if ($("relModal") && !$("relModal").hidden) $("relModal").hidden = true;' in js_en,
          "r21.5 relModal ESC 닫힘 = MODALS 목록 + keydown Escape 핸들러 포함 (KO·EN)")
    # ③ 씰 — 원플·투플 렌더 크기 동일(84px · 카드 151px 동일 코드) + 투플 외곽 미세 그림자만 추가
    check("seal_pure_" in js_ko and "seal_pure_" in js_en
          and "dkSealSize = Math.round(156 * Math.min(1, CW / 992))" in js_ko and "dkSealSize = Math.round(156 * Math.min(1, CW / 992))" in js_en
          and "#resHero .res-hero-c .seal-img{width:84px !important;height:84px !important;margin:0 !important;filter:drop-shadow(0 3px 6px rgba(20,23,26,.22)) !important}" in css_txt
          and "#resHero .res-hero-c.pure-two .seal-img{filter:drop-shadow(0 3px 6px rgba(20,23,26,.22)) drop-shadow(0 1px 1px rgba(20,23,26,.20)) !important}" in css_txt,
          "r21.5 씰 = 원플/투플 같은 84px·같은 카드 151px · 투플만 외곽 미세 그림자(0 1px 1px .20) 추가")
    # ④ 파비콘 — v2 A안 표준 서빙 (루트 apple-touch-icon · shortcut icon · 멀티사이즈 ICO · _headers max-age=3600)
    import struct as _st
    ico = (root / "favicon.ico").read_bytes()
    ico_ok = ico[:4] == b"\x00\x00\x01\x00" and int.from_bytes(ico[4:6], "little") == 3
    ico_sizes = []
    if ico_ok:
        for i in range(3):
            off = 6 + i * 16
            ico_sizes.append(ico[off] if ico[off] else 256)
    check(ico_ok and sorted(ico_sizes) == [16, 32, 48],
          "r21.5 favicon.ico = 16/32/48 멀티사이즈 ICO", str(ico_sizes))
    root_ati = root / "apple-touch-icon.png"
    check(root_ati.exists() and root_ati.read_bytes() == (root / "assets/apple-touch-icon.png").read_bytes(),
          "r21.5 루트 /apple-touch-icon.png 추가 (assets/apple-touch-icon.png 와 동일 bytes)")
    check((root / "assets/favicon-48.png").exists() and (root / "assets/favicon-192.png").exists()
          and (root / "robots.txt").exists() and "Disallow" not in (root / "robots.txt").read_text(encoding="utf-8"),
          "r21.5 /assets/favicon-48.png · favicon-192.png 존재 · robots.txt 차단 0")
    check((root / "check/r/pure-one.html").read_text(encoding="utf-8").count("/favicon.ico") == 1
          and "mark_oneplane.png\">" not in (root / "check/r/pure-one.html").read_text(encoding="utf-8").split("</head>")[0]
          and "data:image/png;base64" not in (root / "privacy.html").read_text(encoding="utf-8")
          and "data:image/png;base64" not in (root / "pdf.html").read_text(encoding="utf-8")
          and "data:image/png;base64" not in (root / "404.html").read_text(encoding="utf-8"),
          "r21.5 pdf·privacy·404·check/r 아이콘 = 구 base64·마크 아이콘 → 정식 /favicon.ico 링크 교체")
    # ⑤ r21.6 (2026-12-30) — 초경량 UI 모션 5종 (KO·EN 공용 · 순수 CSS + 바닐라 JS · 0KB 추가)
    mot = (root / "check/assets/r216-motion.js").read_text(encoding="utf-8") if (root / "check/assets/r216-motion.js").exists() else ""
    for nm, html in (("/check/", ko), ("/check/en/", en)):
        check('id="r216FanWrap"' in html and 'id="r216GooeyBtn"' in html and 'id="r216Fan"' in html
              and html.count('class="r216-fan-b"') == 4 and html.count('class="r216-goo"') == 1
              and 'id="resPdfBtn"' in html and 'id="resShareBtn"' in html
              and 'id="r216RelTwistBtn"' in html and 'id="r216RelThroughBtn"' in html
              and html.count('class="r216-plus"') == 1,
              f"{nm} r21.6 구이 플러스 저장·공유 메뉴 = 트리거 + 물방울 레이어 + 부채꼴 버튼 4(4쪽 PDF·카톡 공유·릴리스 2종)")
        seg = html.split('id="r216FanWrap"')[0]
        check('id="resMainSaveBtn"' in seg and 'id="resMainSaveBtn"' in html,
              f"{nm} r21.6 메인 저장 CTA(#resMainSaveBtn) 는 구이 메뉴 앞에 그대로 노출 (숨김 0)")
    check("feGaussianBlur" in mot and "feColorMatrix" in mot and "feBlend" in mot and 'setAttribute("id", "r216Goo")' in mot
          and "r216-goo" in mot and "r216-fan-b" in mot,
          "r21.6 구이 필터 = SVG feGaussianBlur+feColorMatrix+feBlend — 배경 물방울 레이어(.r216-goo) 전용 · 버튼(텍스트/아이콘)은 별도 선명 레이어")
    check(".r216-fanwrap" in css_txt and "filter:url(#r216Goo)" in css_txt and ".r216-fan-b" in css_txt
          and "#modeToggle.r216-seg .r216-seg-ring" in css_txt
          and "@keyframes r216ClipDown" in css_txt and "@keyframes r216ClipPop" in css_txt
          and ".toast .r216-tcheck" in css_txt and "@keyframes r216CkDraw" in css_txt,
          "r21.6 CSS = 구이 메뉴 · 탭 슬라이딩(진단 방식 3탭 선택 링) · 클립패스 리빌 · 스프링 토스트 + 성공 체크")
    check("prefers-reduced-motion:reduce" in mot or "prefers-reduced-motion: reduce" in mot
          and "@media (prefers-reduced-motion:reduce)" in css_txt.split("r21.6 (2026-12-30)")[1],
          "r21.6 prefers-reduced-motion: reduce 대응 (CSS·JS 이중 가드)")
    for nm, js in (("check-app.js", js_ko), ("/check/en/ 인라인 JS", js_en)):
        check("function r216Pal(kind)" in js and "function playTopConfetti(kind)" in js and "function playPure(kind)" in js
              and '"#89CADC", "#89CADC", "#89CADC", "#FFFFFF", "#FFFFFF", "#D4AF37"' in js
              and '"#FEFDE1", "#FEFDE1", "#FEFDE1", "#D4AF37", "#D4AF37", "#FFFFFF"' in js
              and 'return ["#89CADC", "#FEFDE1", "#D4AF37", "#8F1216"]' in js
              and 'playTopConfetti("mixed")' in js and "#packConfettiCanvas" in js and "#celebCanvas" in js,
              f"{nm} r21.6 브랜드 컨페티 = 원플 #89CADC+화이트+골드 / 투플 #FEFDE1+골드+화이트 / 혼합 4색(#89CADC·#FEFDE1·#D4AF37·#8F1216) · 도장 착지 1회")
    check("tumble" in js_ko and "sway" in js_ko and "Math.pow(0.20, dt)" in js_ko and "Math.pow(0.20, dt)" in js_en
          and "if (reduced())" in js_ko and "if (reduced())" in js_en,
          "r21.6 컨페티 물리 = 공기 저항 감속 · 회전(tumble) · 흔들림(sway) · 페이드아웃 · reduced-motion 정지 컷")
    check("MutationObserver" in mot and "r216-seg-ring" in mot
          and "r216-reveal-step" in mot and "r216-reveal-result" in mot and "r216-clip-pop" in mot and "r216-tcheck" in mot
          and "r216-dotpill" not in mot,
          "r21.6 r216-motion.js = 탭 슬라이딩(모드 3탭 선택 링) · 클립패스 리빌(인트로→STEP·결과·모달) · 성공 체크 토스트 (숨김 처리된 미리보기 점에는 미적용)")

    # ── r21.7 (2026-12-31) — IMG_7302 인스타 인앱(390×660~690) STEP 상단 여백 압축: 선택 버튼이 바텀시트 peek 위에 노출 ──
    check("r21.7 (2026-12-31)" in css_txt
          and "#stepGuide{padding:2px 8px !important;margin:0 0 1px !important;font-size:14px !important;line-height:1.25 !important;min-height:0 !important}" in css_txt
          and "#screen-step .qbox{margin-top:3px !important;padding:3px 9px 3px !important}" in css_txt
          and "#screen-step .qbox .qtext{margin:2px 0 0 !important;font-size:15px !important;line-height:1.3 !important;min-height:calc(1.3em * 2) !important}" in css_txt
          and "html[lang=\"en\"] #screen-step .qbox .qtext{min-height:calc(1.3em * 3) !important}" in css_txt
          and "#screen-step .three{margin:1px 2px 0 !important;font-size:14px !important;line-height:1.25 !important;gap:5px !important;min-height:1.25em !important;flex-wrap:nowrap !important;align-items:center !important}" in css_txt,
          "r21.7 STEP 상단 리듬 압축 = 안내 띠·STEP 행·확인 질문·3초 구분 여백 축소 (≤959.98px · KO·EN 공통) · 글씨 14px·15px 가독성 유지 · 질문 2줄(KO)/3줄(EN) 고정")
    check("@media (max-width:959.98px) and (max-height:760px)" in css_txt
          and "@media (max-width:959.98px) and (max-height:700px)" in css_txt
          and "height:172px !important;aspect-ratio:auto !important" in css_txt
          and "height:126px !important" in css_txt
          and "object-fit:cover !important" in css_txt
          and "html[lang=\"en\"] #stepCards .card .pt{font-size:14.5px !important;line-height:1.34 !important}" in css_txt,
          "r21.7 인앱 높이 대응 = ≤760px 사진 172px · ≤700px 사진 126px (cover · 비율 유지 crop) · 설명 .pt 13px / EN 14.5px(844) → 12.5/11.5(≤700)")
    check("/* ═══ 2026-12-31 r21.7 EN" in en
          and "#screen-step .step-bar{flex-wrap:nowrap !important;gap:4px !important;min-height:24px !important}" in en
          and "#screen-step .step-bar .step-head h2{font-size:17px !important;white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important" in en,
          "r21.7 EN = step-bar 한 줄 고정(nowrap · 24px) · 긴 단계명 17px · 상단 여백 압축 (KO·EN 동일 적용)")
    check("#stepCards .card .tap{\n  order:3 !important;" in css_txt and "height:38px !important;" in css_txt,
          "r21.7 선택 버튼 확정 디자인 유지 = order 3(설명 아래) · 38px · 색·카드 순서 불변")
    import re as _re_r217
    _r217_block = css_txt.split("r21.7 (2026-12-31)")[-1].split("r21.8 (2026-12-31)")[0]
    check(not _re_r217.search(r"#[0-9A-Fa-f]{3,8}\b", _r217_block),
          "r21.7 브랜드 색(#89CADC·#FEFDE1·#D4AF37·매트 블랙) 변경 0 (새 색상값 추가 없음)")
    # r21.10 코인3D v2 — 새 색상값은 전부 브랜드 색(원플 스카이 · 투플 골드/크림)의 명도 변주만 허용 (색상환 188~198° / 38~60°)
    import colorsys as _cs_r2110
    _r2110_hex = sorted(set(h.upper() for h in _re_r217.findall(r"#[0-9A-Fa-f]{6}\b", css_txt.split("r21.10 (2026-12-31)")[-1])))
    _r2110_bad = []
    for _h in _r2110_hex:
        if _h in ("#14171A", "#FFFFFF"):
            continue
        _r, _g, _b = [int(_h[i:i+2], 16) / 255 for i in (1, 3, 5)]
        _hue = _cs_r2110.rgb_to_hsv(_r, _g, _b)[0] * 360
        if not (188 <= _hue <= 198 or 38 <= _hue <= 60):
            _r2110_bad.append(f"{_h}({_hue:.0f}°)")
    check(len(_r2110_hex) > 0 and not _r2110_bad,
          f"r21.10 코인3D v2 색상 = 전부 브랜드 색 변주만 ({len(_r2110_hex)}개 · 스카이 190~196° / 골드·크림 40~60° + 잉크 #14171A·흰색) · 새 색상 계열 0", ", ".join(_r2110_bad[:4]))
    check('window.__8tEv("release_modal_open", { page: "check"' in js_ko and 'window.__8tEv("result_share_click", { page: "check"' in js_ko
          and 'window.__8tEv("pattern_copy", { page: "check"' in js_ko and 'window.__8tEv("link_copy", { page: "check"' in js_ko
          and js_en.count('window.__8tEv("release_modal_open", { page: "en"') == 1 and js_en.count('window.__8tEv("result_share_click", { page: "en"') == 1
          and js_en.count('window.__8tEv("pattern_copy", { page: "en"') == 1 and js_en.count('window.__8tEv("link_copy", { page: "en"') == 1
          and 'window.__8tEv("save_menu_open"' in mot,
          "r21.7 GA4 누락 이벤트 보강 = save_menu_open(구이 메뉴 열기) · release_modal_open(트위스트/스루) · result_share_click(카톡 공유) · pattern_copy(1줄 요약 복사) · link_copy(공유 링크 복사) — KO·EN 공통")

    
    # ── r21.8 (2026-12-31) — 프로님 IMG_7318 · IMG_7320 · IMG_7323 ──
    check("r21.8 (2026-12-31)" in css_txt and ".flow-hint[hidden]{display:none !important}" in css_txt,
          "r21.8 study 전용 '기울기 힌트' 줄 숨김 CSS (.flow-hint[hidden] display:none) — blind·photo 유지")
    check("neutral ? (slot + ' 선택 →')" in js_ko and "neutral ? ('Select ' + slot + ' →')" in en,
          "r21.8 blind·photo 선택 버튼 = A 선택 → / B 선택 → (KO) · Select A → / Select B → (EN) 고정 — 1번·2번 셔플 스포일러 0 · study 는 1번·2번 선택 → 유지")
    check(js_ko.count("if (snap.mode === \"study\") { hint.setAttribute(\"hidden\", \"\")") == 1
          and en.count("if (snap.mode === \"study\") { hint.setAttribute(\"hidden\", \"\")") == 1,
          "r21.8 study 모드에서만 flowHint hidden 설정 (blind·photo 유지) — KO·EN")
    _r218 = css_txt.split("r21.8 (2026-12-31)")[-1]
    check("aspect-ratio:4 / 5 !important" in _r218 and "height:auto !important" in _r218 and "object-fit:contain" not in _r218,
          "r21.8 카드 사진 4:5 전신 복원 (r21.7 172/126 가로 압축 취소 · cover 유지 crop 0)")
    check("섞여 있던 내 스윙, 둘로 나누면 바로 풀립니다." in home and "확인 · 돌아가기" in home and "둘 다 맞습니다. 차이는 방향뿐." not in home,
          "r21.8 홈 부제 = '섞여 있던 내 스윙, 둘로 나누면 바로 풀립니다.' · 왜 만들었나 모달 버튼 = '확인 · 돌아가기'")
    check("A mixed swing clears up the moment you separate the two." in en,
          "r21.8 /check/en/ 부제 = 'A mixed swing clears up the moment you separate the two.'")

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
    footLinks: foot ? [...foot.querySelectorAll('.foot-links a:not(.foot-lang)')].map(a => ({t:(a.innerText||'').trim(), y: Math.round(a.getBoundingClientRect().y)})) : [],
    footLang: document.querySelectorAll('.foot-lang').length,
    footLangVis: (() => { const e = [...document.querySelectorAll('.foot-lang')].find(a => a.getBoundingClientRect().width > 0); if (!e) return null; const b = e.getBoundingClientRect(); const c = getComputedStyle(e); return {t:(e.innerText||'').trim(), href:e.getAttribute('href'), x:+b.x.toFixed(1), y:+b.y.toFixed(1), w:+b.width.toFixed(1), h:+b.height.toFixed(1), right:+b.right.toFixed(1), border:c.borderTopColor, bg:c.backgroundColor, h:b.height}; })(),
    ribbonLang: ribbon ? [...ribbon.querySelectorAll('.ribbon-lang')].map(a => ({t:(a.innerText||'').trim(), href:a.getAttribute('href'), target:a.getAttribute('target'), r:rect(a)})) : [],
    lessonTop: (() => { const a = document.getElementById('lessonTopBtn'); if (!a) return null; return {text:(a.innerText||'').trim(), href:a.getAttribute('href'), target:a.getAttribute('target'), r:rect(a)}; })(),
    rb1: ribbon && ribbon.querySelector('.rb1') ? rect(ribbon.querySelector('.rb1')) : null,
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


FX_WATCH_JS = r"""() => {
  window.__fxlog = [];
  const t0 = performance.now();
  const qa = s => document.querySelectorAll(s).length;
  const tick = () => {
    const bolts = [...document.querySelectorAll('#mixFxOverlay .fx-bolt')];
    const maxOp = bolts.reduce((m, b) => Math.max(m, parseFloat(b.style.opacity || '0')), 0);
    const fl = document.querySelector('#mixFxOverlay .fx-flash');
    window.__fxlog.push({ t: Math.round(performance.now() - t0), bolts: bolts.length, boltOp: maxOp,
      flash: fl ? parseFloat(fl.style.opacity || '0') : 0, mspark: qa('#mixFxOverlay canvas.fx-mspark'),
      celeb: qa('#celebCanvas'), pack: qa('#packConfettiCanvas'), crest: qa('#fxCrest'),
      stamps: qa('#screen-result .score-strip .sc.pack-stamp'),
      seal: (document.querySelector('#resHeroSeal') && document.querySelector('#resHeroSeal').classList.contains('uxm-seal-stamp')) ? 1 : 0 });
    if (performance.now() - t0 < 3200) setTimeout(tick, 40);
  };
  tick();
  return true;
}"""

FX_SUM_JS = r"""() => { const L = window.__fxlog || []; const mx = k => L.reduce((m, o) => Math.max(m, o[k] || 0), 0);
  return { everBolts: mx('bolts'), maxBoltOp: mx('boltOp'), maxFlash: mx('flash'), everMspark: mx('mspark') > 0,
           everCeleb: L.some(o => o.celeb), everPack: L.some(o => o.pack), everCrest: L.some(o => o.crest),
           maxStamps: mx('stamps'), everSeal: L.some(o => o.seal) }; }"""


R18_WATCH_JS = r"""() => {
  const snap = (t) => {
    const step = document.getElementById("screen-step");
    const cards = [...document.querySelectorAll("#stepCards .card")];
    const chosen = document.querySelector("#stepCards .card.chosen");
    const csC = chosen ? getComputedStyle(chosen) : null;
    const ca = chosen ? getComputedStyle(chosen, "::after") : null;
    const sw = chosen ? chosen.querySelector(".card-sweep") : null;
    const csS = sw ? getComputedStyle(sw) : null;
    const rect = (el) => { const r = el.getBoundingClientRect(); return [+r.x.toFixed(2), +r.y.toFixed(2), +r.width.toFixed(2), +r.height.toFixed(2)]; };
    const chosenShotEl = chosen ? chosen.querySelector(".card-shot img") : null;
    const pgs = [...document.querySelectorAll("#progress .pg")].map(e => { const s = getComputedStyle(e); return { cls: e.className, bg: s.backgroundColor, bd: s.borderTopColor }; });
    const fl = [...document.querySelectorAll("#mixFxOverlay, .uxm-flash, #packVignette, .fx-flash")].reduce((m, e) => Math.max(m, parseFloat(getComputedStyle(e).opacity || "0")), 0);
    return {
      t: t === null ? null : Math.round(t),
      stepName: (document.getElementById("stepName") || {}).textContent,
      stepClass: step ? step.className : "",
      cardAnims: cards.map(c => getComputedStyle(c).animationName),
      cardTfs: cards.map(c => getComputedStyle(c).transform),
      cardOps: cards.map(c => getComputedStyle(c).opacity),
      cardShots: cards.map(c => { const im = c.querySelector(".card-shot img"); return im ? rect(im) : null; }),
      chosen: chosen ? { tf: csC.transform, op: csC.opacity, an: csC.animationName, afterAn: ca.animationName, afterBg: ca.backgroundImage,
        border: csC.borderTopColor, shadow: csC.boxShadow, ring: csC.getPropertyValue("--r18-ring").trim() } : null,
      chosenIdx: chosen ? cards.indexOf(chosen) : -1,
      unchosenOp: cards.filter(c => !c.classList.contains("chosen")).map(c => getComputedStyle(c).opacity)[0] || null,
      sweep: sw ? { op: csS.opacity, an: csS.animationName, disp: csS.display, ang: csS.getPropertyValue("--r18-ring-a").trim() } : null,
      pgs: pgs, fl: fl,
    };
  };
  window.__r18w = { f: [], done: false, snap: snap };
  window.__r18w.base = snap(null);
  const t0 = performance.now();
  const loop = () => {
    const t = performance.now() - t0;
    window.__r18w.f.push(snap(t));
    if (t < 1000) requestAnimationFrame(loop); else window.__r18w.done = true;
  };
  requestAnimationFrame(loop);
  return true;
}"""

R18_SUM_JS = r"""() => {
  const W = window.__r18w, F = W.f, B = W.base;
  const step0 = B.stepName;
  const pre = F.filter(f => f.stepName === step0 && f.chosen);
  const iChange = F.findIndex(f => f.stepName !== step0);
  const post = iChange >= 0 ? F.slice(iChange) : [];
  const uniq = a => [...new Set(a)];
  const spread = (arr, k) => arr.length ? +(Math.max(...arr.map(v => v[k])) - Math.min(...arr.map(v => v[k]))).toFixed(2) : null;
  const chosenShots = pre.map(f => f.cardShots[f.chosenIdx]).filter(Boolean);
  const chosenTfs = uniq(pre.map(f => f.chosen.tf));
  const sweep = F.map(f => f.sweep).filter(Boolean);
  const sweepsAn = uniq(sweep.map(s => s.an));
  const sweepAngs = uniq(sweep.map(s => s.ang));
  const postCardAnims = uniq(post.flatMap(f => f.cardAnims));
  const anyStepFx = post.some(f => /uxm-fwd|uxm-back|dk-step-in/.test(f.stepClass));
  const first = pre[0] || null;
  return {
    baseStep: step0, nFrames: F.length, preFrames: pre.length, stepChangeT: iChange >= 0 ? F[iChange].t : null,
    chosenTfs: chosenTfs, chosenAnim: uniq(pre.map(f => f.chosen.an)),
    afterAnims: uniq(pre.map(f => f.chosen.afterAn)), afterBgNone: pre.every(f => !f.chosen.afterBg || f.chosen.afterBg === "none"),
    chosenBorder: first ? first.chosen.border : null, chosenRingVar: first ? first.chosen.ring : null,
    chosenShadow: first ? first.chosen.shadow : null,
    chosenShotSpread: [spread(chosenShots, 0), spread(chosenShots, 1), spread(chosenShots, 2), spread(chosenShots, 3)],
    preCardAnims: uniq(pre.flatMap(f => f.cardAnims)), preCardTfs: uniq(pre.flatMap(f => f.cardTfs)),
    preOps: uniq(pre.flatMap(f => f.cardOps)), unchosenOp: first ? first.unchosenOp : null, chosenOp: first ? first.chosen.op : null,
    sweepFrames: sweep.length, sweepVisibleFrames: sweep.filter(s => s.disp !== "none" && parseFloat(s.op) > 0).length,
    sweepAnims: sweepsAn, sweepAngles: sweepAngs.length,
    maxFlash: Math.max(0, ...F.map(f => f.fl || 0)),
    postCardAnims: postCardAnims, postAnyStepFx: anyStepFx, postMinOp: post.length ? Math.min(...post.flatMap(f => f.cardOps.map(Number))) : null,
    pgsBefore: B.pgs, pgsAfter: iChange >= 0 ? (post[Math.min(post.length - 1, 2)] || post[0]).pgs : [],
  };
}"""


R19_TRACK_JS = r"""() => {
  window.__r19 = { log: [], done: false, t0: performance.now(), tChange: null, first: null, lastPush: 0 };
  const snap = () => {
    const card = document.querySelector("#stepCards .card.chosen");
    const st = card ? card.querySelector(".r19-story") : null;
    const fill = card ? card.querySelector(".r19-story-fill") : null;
    const cap = card ? card.querySelector(".r19-story-cap") : null;
    const btn = card ? card.querySelector(".r19-story-pause") : null;
    const cs = fill ? getComputedStyle(fill) : null;
    const stepEl = document.getElementById("stepNo");
    const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, bottom: b.bottom, top: b.top, right: b.right }; };
    return { t: Math.round(performance.now() - window.__r19.t0),
      hidden: st ? st.hidden : null, paused: st ? st.classList.contains("is-paused") : null,
      p: st ? parseFloat(st.getAttribute("data-p") || "0") : null,
      fillW: fill ? fill.style.width : null, fillBg: cs ? cs.backgroundColor : null,
      step: stepEl ? stepEl.textContent : null,
      sec: (card && card.querySelector(".r19-story-sec") || {}).textContent || null,
      btn: btn ? btn.textContent : null,
      cap: cap ? cap.innerText.replace(/\s+/g, " ").trim() : null,
      storyRect: st && !st.hidden ? r(st) : null,
      shotRect: card ? r(card.querySelector(".card-shot")) : null,
      cardsRect: r(document.getElementById("stepCards")) };
  };
  window.__r19.snap = snap;
  const loop = () => {
    const now = performance.now();
    const s = snap();
    if (window.__r19.first === null) window.__r19.first = s.step;
    if (window.__r19.tChange === null && s.step !== window.__r19.first) window.__r19.tChange = Math.round(now - window.__r19.t0);
    if (now - window.__r19.lastPush >= 70) { window.__r19.lastPush = now; window.__r19.log.push(s); }
    if (now - window.__r19.t0 < 9000) requestAnimationFrame(loop); else { window.__r19.done = true; }
  };
  requestAnimationFrame(loop);
  return true;
}"""

PDF_SHARE_STUB = """
window.__shareCalls = [];
navigator.canShare = function (d) { return !!(d && d.files && d.files.length && d.files[0].type === 'application/pdf'); };
navigator.share = function (d) { window.__shareCalls.push({ title: d.title, n: d.files.length, name: d.files[0].name, type: d.files[0].type, size: d.files[0].size }); return Promise.resolve(); };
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

    def is_top_grad_home_r21(s):
        """r21 홈 / 승인 시안(compare_bottomsheet_3states-2.jpg): 헤더 2중 선 = 빨강 4px(위) + 골드 2px(아래)."""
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

        def boot_wait(pg, timeout=30000):
            """r19.1 — 라이브 간헐 로드 지연 대비: 앱 부트 완료(window.__bootDone)까지 기다린다 (정적 #startBtn 이 JS 바인딩 전에 눌리는 것 방지)"""
            try:
                pg.wait_for_function("() => window.__bootDone === true", timeout=timeout)
            except Exception:
                pass

        def goto_check(pg, url, need="#startBtn", tries=3):
            """r19.3 — 라이브 간헐 실패(빈 응답·로드 지연 등) 대비: 페이지 열기(+필요 요소 확인)를 최대 3회 재시도.
            Cloudflare 429/403(과호출 제한) 이면 잠시 쉬었다 다시 (r19.4)."""
            for _k in range(tries):
                st = None
                try:
                    _r = pg.goto(url, wait_until="load", timeout=60000)
                    st = getattr(_r, "status", None) if _r is not None else None
                    if (st is None or st < 400) and (need is None or pg.query_selector(need)):
                        return True
                except Exception:
                    pass
                try:
                    pg.wait_for_timeout(12000 if st in (403, 429) else 1200)
                except Exception:
                    pass
            return False

        for key, path in (("check", "/check/"), ("en", "/check/en/"), ("home", "/")):
            # ---- mobile 390x844 ----
            c = ctx_new(UA_IPHONE, 390, 844, True)
            pg = c.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            goto_check(pg, base + path, None)
            pg.wait_for_timeout(600)
            m = pg.evaluate(MEASURE_JS)
            tag = f"[390] {path}"
            if key == "home":
                check(is_top_grad_home_r21(m["afterBg"]), f"{tag} 헤더 ::after 2중 선 = 빨강 4px(위)+골드 2px(아래) (r21 승인 시안)", str(m["afterBg"])[:120])
                check(m["afterH"] == "6px", f"{tag} 헤더 ::after 높이 6px", str(m["afterH"]))
                check(m.get("footBg") in (None, "none"), f"{tag} r21 홈 푸터 2중 선 없음 — 바텀시트 .sheet-foot 헤어라인", str(m.get("footBg"))[:60])
            else:
                check(is_top_grad(m["afterBg"]), f"{tag} 헤더 ::after 2중 선 = 노랑 2px(위)+빨강 4px(아래)", str(m["afterBg"])[:120])
                check(m["afterH"] == "6px", f"{tag} 헤더 ::after 높이 6px", str(m["afterH"]))
                check(is_footer_grad(m["footBg"]), f"{tag} 푸터 2중 선 = 빨강 4px(위)+노랑 2px(아래)", str(m["footBg"])[:120])
            check(m["mastBg"] == "none", f"{tag} .mast 자체 그라디언트 없음(선은 ::after 한 곳)", str(m["mastBg"])[:80])
            # line sits below the black bar, not covered by ribbon
            check(m["ribbonRect"] and m["mastRect"] and m["ribbonRect"]["bottom"] <= m["mastRect"]["bottom"] - 6 + 0.6,
                  f"{tag} 2중 선이 리본(검은 바) 아래 6px 띠에 노출", f"ribbon.bottom={m['ribbonRect']['bottom']:.1f} mast.bottom={m['mastRect']['bottom']:.1f}")
            exp_label = {"home": "다이렉트 1:1 레슨 문의", "check": "다이렉트 1:1 레슨 문의", "en": "Direct 1:1 Lesson"}[key]
            exp_lang, exp_lhref = {"home": ("EN", "/check/en/"), "check": ("EN", "/check/en/"), "en": ("KO", "/check/")}[key]
            check(len(m["ribbonLang"]) == 0, f"{tag} 헤더에 EN/KO 알약 0개(r20.4.2 푸터로 이동)", str(m["ribbonLang"]))
            lt = m.get("lessonTop")
            # r21.1 — 헤더 우측 1:1 레슨 버튼 삭제 (하단 바텀시트 peek '1:1 문의' 알약 하나로)
            check(lt is None, f"{tag} 헤더 우측 1:1 레슨 버튼 0 (r21.1 중복 제거)", str(lt))
            if m.get("rb1"):
                lgr = m["rb1"]
                check(lgr["right"] <= 390 and lgr["x"] <= 20,
                      f"{tag} 8TONGOLF 워드마크 좌측 고정 · 겹침 0px · 한 줄", f"logo={lgr}")
            check(m["ribbonScrollW"] is not None and m["ribbonScrollW"] <= m["ribbonClientW"],
                  f"{tag} 헤더 가로 넘침 0", f"scrollW={m['ribbonScrollW']} clientW={m['ribbonClientW']}")
            fl = m.get("footLangVis")
            if key == "home":
                check(m["footLang"] == 1 and fl is not None and fl["t"] == exp_lang and fl["href"] == exp_lhref
                      and fl["border"] == "rgba(212, 167, 44, 0.75)" and fl["right"] <= 390 and fl["h"] >= 24,
                      f"{tag} 시트 맨 아래 {exp_lang} 언어 알약(옵시디언 + 1px 골드 림) → {exp_lhref}", str(fl))
            else:
                check(m["footLang"] == 3 and fl is not None and fl["t"] == exp_lang and fl["href"] == exp_lhref
                      and fl["border"] == "rgba(212, 167, 44, 0.75)" and fl["bg"] == "rgba(255, 255, 255, 0.04)" and fl["right"] <= 390,
                      f"{tag} 푸터에 {exp_lang} 언어 알약(투명 + 1.5px 골드 아웃라인) → {exp_lhref}", str(fl))
            if key in ("check", "en"):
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
            goto_check(pg, base + path, None)
            pg.wait_for_timeout(600)
            m = pg.evaluate(MEASURE_JS)
            tagp = f"[1440x900] {path}"
            check(m["scrollH"] <= 960, f"{tagp} 0스크롤 scrollHeight ≈ 900 (바텀시트 peek 여유 58px 포함)", str(m["scrollH"]))
            if key == "home":
                check(is_top_grad_home_r21(m["afterBg"]) and m.get("footBg") in (None, "none"),
                      f"{tagp} r21 홈 헤더 2중 선(빨강 4px+골드 2px) · 푸터 2중 선 없음", str(m["afterBg"])[:100])
            else:
                check(is_top_grad(m["afterBg"]) and is_footer_grad(m["footBg"]), f"{tagp} 헤더/푸터 2중 선 유지")
            check(len(m["ribbonLang"]) == 0 and m.get("lessonTop") is None,
                  f"{tagp} 헤더 = 워드마크만 (1:1 버튼 0 · EN/KO 알약 0)", str((m["ribbonLang"], m.get("lessonTop"))))
            check(m.get("footLangVis") is not None and m["footLangVis"]["t"] == ("EN" if key != "en" else "KO"),
                  f"{tagp} 푸터 언어 알약 표시", str(m.get("footLangVis")))
            if key in ("check", "en"):
                check(len(m["footLinks"]) == 3, f"{tagp} 푸터 링크 3개", str(len(m["footLinks"])))
            c.close()

        def flow(pg, pattern="111112", path="/check/"):
            goto_check(pg, base + path + "?notrack=1&reset=1&story=0")
            boot_wait(pg)
            pg.wait_for_timeout(250)
            pg.click("#startBtn", timeout=15000)
            pg.wait_for_timeout(250)
            for i in range(6):
                plane = "one" if pattern[i] == "1" else "two"
                sel = f'#stepCards .card[data-plane="{plane}"] .tap'
                pg.wait_for_selector(sel, timeout=20000)
                prev_no = pg.evaluate("() => (document.getElementById('stepNo') || {}).textContent")
                pg.click(sel)
                pg.wait_for_function("(p) => { const r = document.getElementById('screen-result'); if (r && !r.hidden) return true; const n = document.getElementById('stepNo'); return !!(n && n.textContent !== p); }", arg=prev_no, timeout=15000)
            pg.wait_for_function("() => document.getElementById('screen-result') && !document.getElementById('screen-result').hidden", timeout=20000)
            pg.wait_for_timeout(1500)

        # ---- r17: 홈 375px 헤더 겹침 0 + GA lesson_kakao(header) ----
        c = ctx_new(UA_IPHONE, 375, 812, True)
        pg = c.new_page()
        goto_check(pg, base + "/?notrack=1", None)
        pg.wait_for_timeout(1000)
        m375 = pg.evaluate(MEASURE_JS)
        lt375 = m375.get("lessonTop")
        check(lt375 is None and m375.get("rb1") and m375["rb1"]["right"] <= 375
              and m375["ribbonScrollW"] <= m375["ribbonClientW"] and len(m375["ribbonLang"]) == 0,
              "[375] 홈 헤더 = 8TONGOLF 워드마크 하나 (1:1 버튼 0 · 한 줄 · 넘침 0 · EN 알약은 푸터)",
              f"logo={m375.get('rb1')} lesson={lt375} lang={m375['ribbonLang']}")
        ga = pg.evaluate("""() => {
          /* ?notrack=1 이라 실 GA 로 안 보내고, __8tEv 를 스텁해 발화 이름·매개변수만 캡처 */
          window.__gaCapture = [];
          window.__8tEv = function (n, p) { window.__gaCapture.push([n, p || {}]); };
          /* r21.1 — 헤더 버튼은 없어졌고, 1:1 문의는 바텀시트 peek 알약 하나 */
          const a = document.querySelector('.sheet .peek-pill');
          if (a) { a.addEventListener('click', e => e.preventDefault(), { once: true }); a.click(); }
          const hits = window.__gaCapture.filter(h => h[0] === 'lesson_kakao').map(h => h[1]);
          return { n: hits.length, loc: hits.length ? hits[hits.length - 1].loc : null, page: hits.length ? hits[hits.length - 1].page : null,
                   headerBtn: !!document.getElementById('lessonTopBtn') };
        }""")
        check(ga["n"] >= 1 and ga["loc"] == "sheet" and ga["page"] == "bio" and ga["headerBtn"] is False,
              "[홈] r21.1 시트 peek '1:1 문의' 클릭 → GA4 lesson_kakao (loc=sheet) · 헤더 버튼 0", str(ga))
        c.close()

        # ---- r17: 결과 이펙트 실측 (혼합 번개 · 순수 축하/도장 · 다시 재생 · reduced-motion) ----
        def effect_flow(pg, pattern, path, reduced=False):
            goto_check(pg, base + path + "?notrack=1&reset=1&story=0")
            boot_wait(pg)
            pg.wait_for_timeout(250)
            pg.click("#startBtn", timeout=15000)
            pg.wait_for_timeout(250)
            for i in range(6):
                plane = "one" if pattern[i] == "1" else "two"
                sel = f'#stepCards .card[data-plane="{plane}"] .tap'
                pg.wait_for_selector(sel, timeout=20000)
                prev_no = pg.evaluate("() => (document.getElementById('stepNo') || {}).textContent")
                pg.click(sel)
                pg.wait_for_function("(p) => { const r = document.getElementById('screen-result'); if (r && !r.hidden) return true; const n = document.getElementById('stepNo'); return !!(n && n.textContent !== p); }", arg=prev_no, timeout=15000)
            pg.wait_for_function("() => { const r=document.getElementById('screen-result'); return r && !r.hidden; }", timeout=25000)
            pg.wait_for_timeout(150)
            pg.evaluate(FX_WATCH_JS)
            pg.wait_for_timeout(3300)
            return pg.evaluate(FX_SUM_JS)

        for key, path, rbtn in (("ko", "/check/", "↻ 다시 재생"), ("en", "/check/en/", "↻ Replay")):
            # mixed (원1 투5) → 번개
            c = ctx_new(UA_IPHONE, 390, 844, True)
            if key == "en":
                c.add_init_script("try{Object.defineProperty(Navigator.prototype,'language',{get:function(){return 'en-US';}});}catch(e){}")
            pg = c.new_page()
            fx = effect_flow(pg, "111112", path)
            check(fx["everBolts"] >= 3 and fx["maxBoltOp"] >= 0.5 and fx["maxFlash"] > 0 and fx["everMspark"],
                  f"[{key} 혼합 5:1] 번개 이펙트 실제 재생 (#mixFxOverlay .fx-bolt 3 · opacity≥0.5 · .fx-flash · .fx-mspark)", str(fx))
            check(fx["maxStamps"] == 6, f"[{key} 혼합] STAMP 01~06 도장 6개 pop 애니메이션(pack-stamp)", str(fx["maxStamps"]))
            rb = pg.evaluate("() => { const b=document.getElementById('uxmReplayBtn'); return b ? b.innerText.trim() : null; }")
            check(rb == rbtn, f"[{key}] 결과 다시 재생 버튼 존재 ('{rbtn}')", str(rb))
            pg.evaluate(FX_WATCH_JS)
            pg.click("#uxmReplayBtn")
            pg.wait_for_timeout(3300)
            f2 = pg.evaluate(FX_SUM_JS)
            check(f2["everBolts"] >= 3 and f2["maxBoltOp"] >= 0.5 and f2["maxStamps"] == 6,
                  f"[{key} 혼합] 다시 재생 버튼 → 번개·도장 재발동", str(f2))
            # 저장 영역 분리 실측 (혼합 결과 화면)
            sv = pg.evaluate(r"""() => { const q=s=>document.querySelector(s);
              const b1=q('#r17SavePhotosBtn'), b2=q('#r17SavePdfBtn'), t1=q('#r17Thumb1'), t2=q('#r17Thumb2');
              const r=e=>{ if(!e) return null; const b=e.getBoundingClientRect(); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),right:Math.round(b.right),bottom:Math.round(b.bottom)}; };
              const txt = document.body.innerText || '';
              return { p1: b1?b1.innerText.trim():null, p2: b2?b2.innerText.trim():null, r1:r(b1), r2:r(b2),
                       t1: t1 ? {hidden:t1.hidden, w:t1.naturalWidth, h:t1.naturalHeight, r:r(t1)} : null,
                       t2: t2 ? {hidden:t2.hidden, w:t2.naturalWidth, h:t2.naturalHeight, r:r(t2)} : null,
                       old: !!q('#r9PdfBtn'), combined: (txt.match(/무료 4쪽 PDF|Free 4-Page Guide \+ Save/g) || []).length }; }""")
            lab1 = "결과 사진 저장" if key == "ko" else "Save Result Photos"
            lab2 = "4쪽 PDF 저장" if key == "ko" else "Save 4-Page PDF"
            check(sv["p1"] == lab1 and sv["p2"] == lab2 and sv["r1"] and sv["r2"] and sv["r1"]["right"] <= sv["r2"]["x"] + 0.5 and sv["r2"]["right"] <= 390,
                  f"[{key}] 저장 영역 분리 버튼 2개 나란히 ('{lab1}' | '{lab2}')", str(sv))
            check(sv["t1"] and sv["t2"] and not sv["t1"]["hidden"] and not sv["t2"]["hidden"] and sv["t1"]["w"] == 1080 and sv["t2"]["w"] == 1080
                  and sv["t1"]["h"] == 1350 and sv["t2"]["h"] == 1350,
                  f"[{key}] 저장 영역 결과 사진 미리보기 썸네일 2장 실제 이미지(1080×1350) 표시", str((sv["t1"], sv["t2"])))
            check(not sv["old"] and sv["combined"] == 0, f"[{key}] 결과 화면에 기존 통합 버튼/문구 0건", str(sv["combined"]))
            c.close()

            # pure (투6) → 축하 컨페티 + 크레스트 + 씰 도장
            c = ctx_new(UA_IPHONE, 390, 844, True)
            if key == "en":
                c.add_init_script("try{Object.defineProperty(Navigator.prototype,'language',{get:function(){return 'en-US';}});}catch(e){}")
            pg = c.new_page()
            fx = effect_flow(pg, "222222", path)
            check(fx["everCeleb"] and fx["everPack"] and fx["everCrest"] and fx["everSeal"],
                  f"[{key} 순수 투6] 축하 이펙트 재생 (#celebCanvas · #packConfettiCanvas · #fxCrest · 씰 도장)", str(fx))
            check(fx["maxStamps"] == 6, f"[{key} 순수] STAMP 01~06 도장 6개 pop", str(fx["maxStamps"]))
            pg.evaluate(FX_WATCH_JS)
            pg.click("#uxmReplayBtn")
            pg.wait_for_timeout(3300)
            f2 = pg.evaluate(FX_SUM_JS)
            check(f2["everCeleb"] and f2["everPack"] and f2["everCrest"] and f2["maxStamps"] == 6,
                  f"[{key} 순수] 다시 재생 버튼 → 컨페티·크레스트·도장 재발동", str(f2))
            c.close()

            # reduced-motion: 핵심 연출(번개 · 축하 · 도장 · 씰)이 안 죽는지
            c = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale=("ko-KR" if key == "ko" else "en-US"),
                               user_agent=UA_IPHONE, is_mobile=True, has_touch=True, reduced_motion="reduce")
            c.add_init_script(INIT)
            pg = c.new_page()
            fxm = effect_flow(pg, "111112", path)
            check(fxm["everBolts"] >= 3 and fxm["maxBoltOp"] >= 0.5 and fxm["everMspark"] and fxm["maxStamps"] == 6,
                  f"[{key} reduced-motion] 혼합 번개 + 도장 유지", str(fxm))
            c.close()
            c = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale=("ko-KR" if key == "ko" else "en-US"),
                               user_agent=UA_IPHONE, is_mobile=True, has_touch=True, reduced_motion="reduce")
            c.add_init_script(INIT)
            pg = c.new_page()
            fxp = effect_flow(pg, "222222", path)
            check(fxp["everCeleb"] and fxp["everPack"] and fxp["everCrest"] and fxp["everSeal"] and fxp["maxStamps"] == 6,
                  f"[{key} reduced-motion] 순수 축하 + 크레스트 + 씰 도장 + 도장 유지", str(fxp))
            c.close()

        # ---- mixed result: STAMP 01~06 → STEP BY STEP (mobile 390, local /check/) + 저장 플로우 ----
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

        # r17 — iPhone Safari + 공유 시트 지원: 📸 결과 사진 저장 → 사진 PNG 2장만 공유(파일앱 <a download> 0)
        c = ctx_new(UA_IPHONE, 390, 844, True, SHARE_STUB_OK)
        pg = c.new_page()
        dl = []
        pg.on("download", lambda d: dl.append(d.suggested_filename))
        flow(pg)
        pg.click("#r17SavePhotosBtn"); pg.wait_for_timeout(900)
        calls = pg.evaluate("() => window.__shareCalls")
        check(len(calls) == 1 and calls[0]["n"] == 2 and all(t == "image/png" for t in calls[0]["types"]) and len(dl) == 0,
              "[iPhone Safari·공유 지원] 📸 결과 사진 저장 → PNG 2장만 navigator.share · <a download> 0건(파일앱 안 뜸)", f"calls={calls} dl={dl}")
        c.close()

        # r17 — iPhone Safari + 공유 취소(AbortError): 파일앱 대신 깔끔한 미리보기 모달
        c = ctx_new(UA_IPHONE, 390, 844, True, SHARE_STUB_REJECT)
        pg = c.new_page()
        dl = []
        pg.on("download", lambda d: dl.append(d.suggested_filename))
        flow(pg)
        pg.click("#r17SavePhotosBtn"); pg.wait_for_timeout(800)
        stm = pg.evaluate("""() => { const m = document.getElementById('resultPhotoModal'); const a = document.getElementById('rpPdfOpen'); const lp = document.getElementById('rpLongPressNote');
          return {modalOpen: !!(m && !m.hidden), clean: m ? m.classList.contains('r11-clean') : null,
                  imgs: [...document.querySelectorAll('#resultPhotoModal img')].filter(i => !i.hidden && i.getBoundingClientRect().height > 0).length,
                  lpHidden: lp ? lp.hidden : null, lpText: lp ? lp.innerText.trim() : null,
                  pdfVisible: !!(a && !a.hidden && a.getBoundingClientRect().height > 0), pdfHref: a ? a.getAttribute('href') : null,
                  saveHidden: (document.getElementById('rpSaveBtn') || {}).hidden}; }""")
        check(stm["modalOpen"] and stm["clean"] and stm["imgs"] == 2 and stm["lpHidden"] is False and "사진함" in (stm["lpText"] or "")
              and stm["pdfVisible"] and stm["pdfHref"] == "https://8tongolf.com/pdf.html" and stm["saveHidden"] is True and len(dl) == 0,
              "[iPhone Safari·공유 취소] 파일앱 대신 깔끔한 미리보기 모달(사진 2장 + 꾹 눌러 사진함에 저장 + 4쪽 PDF 바로 보기)", str(stm))
        c.close()

        # r17 — iPhone Safari + 공유 미지원(share 없음): 다운로드 금지 · 깔끔한 미리보기 모달
        c = ctx_new(UA_IPHONE, 390, 844, True)
        pg = c.new_page()
        dl = []
        pg.on("download", lambda d: dl.append(d.suggested_filename))
        flow(pg)
        pg.evaluate("() => { try { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); } catch (e) {} }")
        pg.click("#r17SavePhotosBtn"); pg.wait_for_timeout(700)
        stn = pg.evaluate("""() => { const m = document.getElementById('resultPhotoModal'); const lp = document.getElementById('rpLongPressNote');
          return {modalOpen: !!(m && !m.hidden), clean: m ? m.classList.contains('r11-clean') : null,
                  imgs: [...document.querySelectorAll('#resultPhotoModal img')].filter(i => !i.hidden && i.getBoundingClientRect().height > 0).length,
                  lpText: lp ? lp.innerText.trim() : null}; }""")
        check(stn["modalOpen"] and stn["clean"] and stn["imgs"] == 2 and "사진함" in (stn["lpText"] or "") and len(dl) == 0,
              "[iPhone Safari·공유 미지원] <a download> 0건 + 깔끔한 미리보기 모달", str(stn))
        c.close()

        # r17 — 모바일 📄 4쪽 PDF 저장 → https://8tongolf.com/pdf.html 같은 탭
        c = ctx_new(UA_IPHONE, 390, 844, True)
        pg = c.new_page()
        pdf_reqs = []
        pg.on("request", lambda r: pdf_reqs.append(r.url) if "pdf.html" in r.url else None)
        pg.route("**/pdf.html", lambda r: r.fulfill(status=200, content_type="text/html", body="<html><body>pdf.html stub</body></html>"))
        flow(pg)
        pg.click("#r17SavePdfBtn"); pg.wait_for_timeout(1200)
        check(any(u.endswith("/pdf.html") for u in pdf_reqs) and pg.url.endswith("/pdf.html"),
              "[iPhone Safari] 📄 4쪽 PDF 저장 → https://8tongolf.com/pdf.html 같은 탭 열기", f"url={pg.url} reqs={pdf_reqs[:2]}")
        c.close()

        # IN_APP (Instagram UA) + share resolves → 2 files only (no PDF)
        c = ctx_new(UA_IG, 390, 844, True, SHARE_STUB_OK)
        pg = c.new_page()
        flow(pg)
        pg.click("#r17SavePhotosBtn"); pg.wait_for_timeout(900)
        calls = pg.evaluate("() => window.__shareCalls")
        check(len(calls) == 1 and calls[0]["n"] == 2 and all("pdf" not in (t or "").lower() for t in calls[0]["types"]),
              "[IN_APP] 저장 1탭 → 사진 2장만 공유(PDF 제외)", str(calls))
        c.close()

        # IN_APP + share rejected (AbortError) → clean modal with pdf.html button
        c = ctx_new(UA_IG, 390, 844, True, SHARE_STUB_REJECT)
        pg = c.new_page()
        flow(pg)
        pg.click("#r17SavePhotosBtn"); pg.wait_for_timeout(900)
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
        pg.click("#r17SavePhotosBtn"); pg.wait_for_timeout(700)
        st2 = pg.evaluate("""() => { const m = document.getElementById('resultPhotoModal'); const a = document.getElementById('rpPdfOpen');
          return {modalOpen: !!(m && !m.hidden), href: a ? a.getAttribute('href') : null, visible: !!(a && !a.hidden && a.getBoundingClientRect().height > 0)}; }""")
        check(st2["modalOpen"] and st2["visible"] and st2["href"] == "https://8tongolf.com/pdf.html",
              "[IN_APP·share 미지원] 모달 바로 뜨고 PDF 버튼 노출", str(st2))
        c.close()

        # Desktop (1440×900) — 데스크톱만 <a download>: 사진 2장 + PDF 직접 다운로드
        c = ctx_new(None, 1440, 900, False)
        pg = c.new_page()
        dl = []
        pg.on("download", lambda d: dl.append(d.suggested_filename))
        flow(pg)
        pg.click("#resMainSaveBtn"); pg.wait_for_timeout(2600)
        pg.click("#r216GooeyBtn"); pg.wait_for_timeout(700)   # r21.6 구이 플러스 저장·공유 메뉴 펼침
        pg.click("#resPdfBtn"); pg.wait_for_timeout(900)
        check(len(dl) >= 3 and sum(1 for n in dl if n.lower().endswith(".png")) == 2 and any(n.lower().endswith(".pdf") for n in dl),
              "[데스크톱 1440] 사진 2장 PNG 다운로드 + 4쪽 PDF 직접 다운로드 유지", str(dl))
        c.close()

        # ---- r21.2b~h: 선택 버튼 = 골드 림 볼록 버튼 · 1탭 게이지 시작 · 재탭 즉시 · 사진=일시정지 · 🔍=4장 비교 모달(자동 일시정지) · Y 0px (ko/en) ----
        def r212_open(pg, path, query="?notrack=1&reset=1&story=0"):
            goto_check(pg, base + path + query)
            boot_wait(pg)
            pg.wait_for_timeout(300)
            pg.click("#startBtn", timeout=15000)
            pg.wait_for_function("() => { const s = document.getElementById('screen-step'); return !!(s && !s.hidden && document.querySelectorAll('#stepCards .card').length >= 2); }", timeout=9000)
            pg.wait_for_timeout(450)

        R212_JS = r"""() => {
          const r = e => { if(!e) return null; const b=e.getBoundingClientRect(); return {t:Math.round(b.top), b:Math.round(b.bottom), h:Math.round(b.height), w:Math.round(b.width), l:Math.round(b.left), rr:Math.round(b.right)}; };
          const cs = (e, p) => e ? getComputedStyle(e, p || null) : null;
          const cards = [...document.querySelectorAll('#stepCards .card')];
          const c0 = cards[0];
          const tap0 = c0 ? c0.querySelector('.tap') : null;
          const zoom0 = c0 ? c0.querySelector('.zoom-btn') : null;
          const zr = zoom0 ? zoom0.getBoundingClientRect() : null, sr = c0 && c0.querySelector('.card-shot') ? c0.querySelector('.card-shot').getBoundingClientRect() : null;
          return {
            step: (document.getElementById('stepNo') || {}).textContent,
            tapTxt: cards.map(c => c.querySelector('.tap') ? c.querySelector('.tap').innerText.trim() : null),
            tapGeom: cards.map(c => c.querySelector('.tap') ? r(c.querySelector('.tap')) : null),
            tapBg: cs(tap0) ? cs(tap0).backgroundImage : null, tapShadow: cs(tap0) ? cs(tap0).boxShadow : null,
            tapBgColor: cs(tap0) ? cs(tap0).backgroundColor : null, tapColor: cs(tap0) ? cs(tap0).color : null,
            tapBorder: cs(tap0) ? cs(tap0).borderTopColor : null, tapFont: cs(tap0) ? cs(tap0).fontSize : null,
            tapRadius: cs(tap0) ? cs(tap0).borderTopLeftRadius : null, tapH: tap0 ? Math.round(tap0.getBoundingClientRect().height) : null,
            tapNowrap: cs(tap0) ? cs(tap0).whiteSpace : null,
            zoomTxt: cards.map(c => c.querySelector('.zoom-btn') ? c.querySelector('.zoom-btn').innerText.trim() : null),
            zoomBg: cs(zoom0) ? cs(zoom0).backgroundColor : null, zoomColor: cs(zoom0) ? cs(zoom0).color : null,
            zoomGeom: zoom0 ? r(zoom0) : null, zoomRadius: cs(zoom0) ? cs(zoom0).borderTopLeftRadius : null,
            zoomBorder: cs(zoom0) ? cs(zoom0).borderTopColor : null, zoomIco: !!(zoom0 && zoom0.querySelector("svg.zoom-ico")),
            zoomFont: cs(zoom0) ? cs(zoom0).fontSize : null,
            zoomInsideShot: !!(zr && sr && zr.right <= sr.right + 1 && zr.bottom <= sr.bottom + 1 && zr.right > sr.left + sr.width / 2 && zr.bottom > sr.top + sr.height / 2),
            picks: [...document.querySelectorAll('#stepCards .pick')].map(e => cs(e).display),
            chosen: document.querySelectorAll('#stepCards .card.chosen').length,
            pgs: [...document.querySelectorAll('#progress .pg')].map(e => ({ cls: e.className, bg: getComputedStyle(e).backgroundColor, bd: getComputedStyle(e).borderTopColor })),
            qbox: r(document.querySelector('.qbox')), three: r(document.querySelector('.three')), cards: r(document.getElementById('stepCards')),
            shotH: cards.map(c => c.querySelector('.card-shot') ? Math.round(c.querySelector('.card-shot').getBoundingClientRect().height) : null),
            shotW: cards.map(c => c.querySelector('.card-shot') ? Math.round(c.querySelector('.card-shot').getBoundingClientRect().width) : null),
            underHint: r(document.querySelector('.under-hint')), sheetTop: Math.round(document.querySelector('.r211-sheet').getBoundingClientRect().top),
            lbHidden: document.getElementById('lightboxModal') ? document.getElementById('lightboxModal').hidden : null,
            kb: cs(document.querySelector('.qtext')) ? cs(document.querySelector('.qtext')).wordBreak : null,
            wordBreakPt: cs(document.querySelector('#stepCards .pt')) ? cs(document.querySelector('#stepCards .pt')).wordBreak : null,
            wordBreakG: cs(document.querySelector('#stepCards .g-tx')) ? cs(document.querySelector('#stepCards .g-tx')).wordBreak : null
          };
        }"""

        R212_TAP = {"ko": ["1번 선택 →", "2번 선택 →"], "en": ["Select 1 →", "Select 2 →"]}

        for key, path, locale in (("ko", "/check/", "ko-KR"), ("en", "/check/en/", "en-US")):
            for mode in ("blind", "study"):
                tagm = f"[r21.2 {key}·{mode}]"
                initm = "try { localStorage.setItem('8tg_check_mode', '%s'); } catch(e){}\n" % mode
                c = br.new_context(viewport={"width": 390, "height": 670}, device_scale_factor=2, locale=locale, user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
                c.add_init_script(INIT); c.add_init_script(initm)
                pg = c.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                r212_open(pg, path)
                m0 = pg.evaluate(R212_JS)
                exp_taps = R212_TAP[key]
                check(sorted(m0["tapTxt"]) == sorted(exp_taps) and m0["tapNowrap"] == "nowrap",
                      f"{tagm} 선택 버튼 문구 = {' / '.join(exp_taps)} · 줄바꿈 0 (nowrap)", str((m0["tapTxt"], m0["tapNowrap"])))
                check(m0["tapBgColor"] == "rgb(28, 32, 38)" and m0["tapColor"] == "rgb(250, 248, 244)"
                      and "rgba(20, 23, 26, 0.25)" in (m0["tapBorder"] or "")
                      and "rgba(212, 167, 44, 0.32) 0px 1px 0px 0px inset" in (m0["tapShadow"] or "")
                      and m0["tapRadius"] == "9px" and m0["tapH"] == 38 and m0["tapFont"] == "13.5px",
                      f"{tagm} r21.4 확정 선택 버튼 = 슬림 38px · #1C2026 · #FAF8F4 · 골드 헤어라인 inset · radius 9px · 13.5px",
                      str((m0["tapBgColor"], m0["tapColor"], m0["tapBorder"], (m0["tapShadow"] or "")[:60], m0["tapH"], m0["tapFont"])))
                check(m0["zoomTxt"] == ["", ""] and m0["zoomIco"] is True
                      and m0["zoomBg"] == "rgba(20, 23, 26, 0.72)" and m0["zoomColor"] == "rgb(255, 255, 255)"
                      and m0["zoomRadius"] == "50%" and "rgba(255, 255, 255, 0.7" in (m0["zoomBorder"] or "").replace(", 0.7", ", 0.7")
                      and m0["zoomGeom"] and m0["zoomGeom"]["w"] == 28 and m0["zoomGeom"]["h"] == 28 and m0["zoomInsideShot"] is True,
                      f"{tagm} r21.4 원형 돋보기 = 28px · rgba(20,23,26,.72) · 흰 1.5px 윤곽 · SVG 아이콘(텍스트 0) · 사진 하단 오른쪽 안쪽",
                      str((m0["zoomTxt"], m0["zoomBg"], m0["zoomBorder"], m0["zoomGeom"], m0["zoomIco"])))
                wb_card = m0["wordBreakPt"] if m0["wordBreakPt"] is not None else m0.get("wordBreakG")
                check(m0["picks"] == ["none", "none"] and m0["chosen"] == 0 and m0["kb"] == "keep-all" and wb_card == "keep-all",
                      f"{tagm} '선택됨' 축소(.pick) 0 · 질문·불릿 word-break keep-all (어절 쪼개짐 0)", str((m0["picks"], m0["chosen"], m0["kb"], wb_card)))

                # 1) 선택 버튼 1탭 = 선택 확정 + 게이지 시작 (story=0 QA 에선 .38s 뒤 자동 전진)
                pg.click('#stepCards .card[data-plane="one"] .tap')
                pg.wait_for_function("() => document.getElementById('stepNo').textContent.trim() !== '01'", timeout=4000)
                m1 = pg.evaluate(R212_JS)
                check(m1["step"] == "02" and "done one" in m1["pgs"][0]["cls"] and m1["pgs"][1]["cls"] == "pg now",
                      f"{tagm} 선택 버튼 1탭 → STEP 02 · STEP 칸 완료(one) 갱신", str((m1["step"], m1["pgs"][0]["cls"], m1["pgs"][1]["cls"])))

                # 2) STEP 01~05 선택 버튼 상단 Y좌표 · 질문 박스 · 3초 구분 · 사진 박스 높이 0px 고정
                tops, qhs, ths, shh, shw = [m0["tapGeom"][0]["t"]], [m0["qbox"]["h"]], [m0["three"]["h"]], [tuple(m0["shotH"])], [tuple(m0["shotW"])]
                cur = m1
                for _ in range(4):
                    tops.append(cur["tapGeom"][0]["t"]); qhs.append(cur["qbox"]["h"]); ths.append(cur["three"]["h"])
                    shh.append(tuple(cur["shotH"])); shw.append(tuple(cur["shotW"]))
                    pg.click('#stepCards .card .tap')
                    pg.wait_for_timeout(650)
                    cur = pg.evaluate(R212_JS)
                check(len(tops) == 5 and len(set(qhs)) == 1 and len(set(ths)) == 1 and len(set(shh)) == 1 and len(set(shw)) == 1,
                      f"{tagm} STEP 01~05 질문 박스·3초 구분·사진 박스 높이 모두 동일 (0px)", str((qhs, ths, shh)))
                # r21.4 확정: 설명(.pts) 이 선택 버튼 위 → 단계별 설명 줄 수가 달라 버튼 Y 는 단계 간 달라진다.
                # 대신 같은 단계 좌·우 카드 선택 버튼은 같은 Y(0px) + 버튼이 바텀시트 peek 위에 있어야 한다.
                same_step_y = all(abs(m0["tapGeom"][0]["t"] - m0["tapGeom"][1]["t"]) == 0 for _ in [0])
                tap_under_sheet = [m0["tapGeom"][0]["b"] - m0["sheetTop"]]
                check(same_step_y and m0["tapGeom"][0]["t"] == m0["tapGeom"][1]["t"],
                      f"{tagm} r21.4 같은 단계 좌·우 카드 선택 버튼 상단 Y 동일 (0px)", str([m0["tapGeom"][0]["t"], m0["tapGeom"][1]["t"]]))
                check(len(errs) == 0, f"{tagm} 콘솔/페이지 에러 0", str(errs[:2]))
                c.close()

            # ④ STEP 06까지 포함 0px 실측 (390×844 사파리) + ⑤ 사진만 모드 390×670 하단 안내 잘림 0
            c = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale=locale, user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
            c.add_init_script(INIT); c.add_init_script("try { localStorage.setItem('8tg_check_mode', 'blind'); } catch(e){}\n")
            pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            r212_open(pg, path)
            tops6, bottoms6 = [], []
            for i in range(6):
                mm = pg.evaluate(R212_JS)
                tops6.append(mm["tapGeom"][0]["t"]); bottoms6.append(mm["tapGeom"][0]["b"] - mm["sheetTop"])
                if i < 5:
                    pg.click('#stepCards .card .tap'); pg.wait_for_timeout(650)
            check(len(tops6) == 6 and all(x is not None and x <= 795 for x in bottoms6),
                  f"[r21.4 {key}·blind 390×844] STEP 01~06 선택 버튼 하단 = 바텀시트 peek 위 (겹침 0)", str(bottoms6))
            check(len(errs) == 0, f"[r21.2 {key}·blind 390×844] 콘솔/페이지 에러 0", str(errs[:2]))
            c.close()

            c = br.new_context(viewport={"width": 390, "height": 670}, device_scale_factor=2, locale=locale, user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
            c.add_init_script(INIT); c.add_init_script("try { localStorage.setItem('8tg_check_mode', 'photo'); } catch(e){}\n")
            pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            r212_open(pg, path)
            cut, cutb = [], []
            for i in range(6):
                mm = pg.evaluate(R212_JS)
                cut.append(mm["underHint"]["b"] - mm["sheetTop"])
                pg.evaluate("() => window.scrollTo(0, 99999)"); pg.wait_for_timeout(140)
                mb = pg.evaluate(R212_JS)
                cutb.append(mb["underHint"]["b"] - mb["sheetTop"])
                pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(90)
                if i < 5:
                    pg.click('#stepCards .card .tap'); pg.wait_for_timeout(650)
            if key == "ko":
                check(max(cut) <= -2,
                      f"[r21.2 {key}·photo 390×670] '가까운 쪽을 누르면…' 안내 = 시트 peek 위 · 잘림 0px (스크롤 0 · STEP 01~06)", str(cut))
            else:
                check(max(cutb) <= -2,
                      f"[r21.2 {key}·photo 390×670] '가까운 쪽을 누르면…' 안내 = 맨 아래 스크롤 시 시트 peek 위 · 잘림 0px (STEP 01~06)", str(cutb))
            check(len(errs) == 0, f"[r21.2 {key}·photo 390×670] 콘솔/페이지 에러 0", str(errs[:2]))
            c.close()

        # ---- r21.4 확정(게이지 0): 1탭 즉시 다음 단계 · 돋보기/사진 = 4장 비교 모달(2×2) · 헤더 클릭 확대 0 · 자동 전환 0 (KO 390×670) ----
        c = br.new_context(viewport={"width": 390, "height": 670}, device_scale_factor=2, locale="ko-KR", user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
        c.add_init_script(INIT); c.add_init_script("try { localStorage.setItem('8tg_check_mode', 'blind'); } catch(e){}\n")
        pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        goto_check(pg, base + "/check/?start=1&mode=blind&notrack=1&reset=1", None)
        boot_wait(pg)
        pg.wait_for_function("() => { const s = document.getElementById('screen-step'); return !!(s && !s.hidden && document.querySelectorAll('#stepCards .card').length >= 2); }", timeout=9000)
        pg.wait_for_timeout(500)
        G_JS = r"""() => { const q = s => document.querySelector(s);
          const gr = q('#lightboxCompare'), m = q('#lightboxModal'), im = q('#lightboxImg');
          const imgs = gr ? [...gr.querySelectorAll('.lb2-shot img')].map(i => ({ src: (i.getAttribute('src') || '').split('/').pop(), nw: i.naturalWidth, h: Math.round(i.getBoundingClientRect().height), vis: i.getBoundingClientRect().height > 0 && i.getBoundingClientRect().bottom <= innerHeight + 1 })) : [];
          return { step: (q('#stepNo') || {}).textContent, modalHidden: m ? m.hidden : null, gridHidden: gr ? gr.hidden : null, singleHidden: im ? im.hidden : null,
            imgs: imgs, heads: gr ? [...gr.querySelectorAll('.lb2-head')].map(e => e.innerText.replace(/\s+/g, ' ').trim()) : [],
            closeH: q('#lightboxClose') ? Math.round(q('#lightboxClose').getBoundingClientRect().height) : null,
            gauge: !!q('#lightboxGauge'), singleSrc: im ? (im.getAttribute('src') || '').split('/').pop() : null,
            pgs: [...document.querySelectorAll('#progress .pg')].map(e => e.className) }; }"""
        # 1) 선택 버튼 1탭 = 선택 확정 + 즉시 다음 단계 (게이지·대기 0)
        t0 = pg.evaluate("() => performance.now()")
        pg.click('#stepCards .card[data-plane="one"] .tap')
        pg.wait_for_function("() => document.getElementById('stepNo').textContent.trim() !== '01'", timeout=3000)
        dt1 = pg.evaluate("(t) => Math.round(performance.now() - t)", t0)
        g1 = pg.evaluate(G_JS)
        check(dt1 <= 600 and g1["step"] == "02" and "done one" in g1["pgs"][0] and g1["pgs"][1] == "pg now",
              "[r21.4 즉시전환] 선택 버튼 1탭 = 선택 확정 + 즉시 다음 단계 (게이지·자동 대기 0 · ≤600ms)",
              str((dt1, g1["step"], g1["pgs"][:2])))
        # 2) 이전 단계로 → 돋보기 클릭 → 4장 비교 모달(2×2)
        pg.click("#backBtn"); pg.wait_for_timeout(400)
        pg.click('#stepCards .card[data-plane="one"] .zoom-btn'); pg.wait_for_timeout(500)
        g2 = pg.evaluate(G_JS)
        check(g2["modalHidden"] is False and g2["gridHidden"] is False and g2["singleHidden"] is True and len(g2["imgs"]) == 4
              and all(i["nw"] > 0 and i["vis"] for i in g2["imgs"])
              and sorted(i["src"] for i in g2["imgs"]) == ["step1_front_op.jpg", "step1_front_tp.jpg", "step1_side_op.jpg", "step1_side_tp.jpg"]
              and g2["heads"] == ["1번 One plane · 옆면", "2번 Two plane · 옆면", "1번 One plane · 정면", "2번 Two plane · 정면"]
              and g2["closeH"] and g2["closeH"] >= 30 and g2["gauge"] is False,
              "[r21.4 모달] 돋보기 = 4장 비교(2×2: 옆면 2 + 정면 2) · 라벨 4 · 닫기 ✕ · 상단 게이지 0(삭제)",
              str((g2["imgs"], g2["heads"], g2["closeH"], g2["gauge"])))
        # 3) 3.2초 대기 → 자동 전환 0 (모달 유지)
        pg.wait_for_timeout(3200)
        g3 = pg.evaluate(G_JS)
        check(g3["step"] == "01" and g3["modalHidden"] is False and g3["gridHidden"] is False,
              "[r21.4 모달] 3.2초 대기해도 자동으로 다음 단계로 넘어가지 않음 (자동 전환 0)", str((g3["step"], g3["modalHidden"])))
        # 4) 헤더(라벨·아이콘) 클릭 = 확대 0 (r21.4b IMG_7280 수리)
        pg.click("#lightboxCompare .lb2-f .lb2-head"); pg.wait_for_timeout(300)
        g4 = pg.evaluate(G_JS)
        check(g4["singleHidden"] is True and g4["gridHidden"] is False,
              "[r21.4b 모달] 헤더(.lb2-head) 클릭 → 확대 안 됨 (4장 비교 유지)", str((g4["singleHidden"], g4["gridHidden"])))
        # 5) 사진 탭 = 1장 확대 → 다시 탭 = 4장 비교 복귀
        pg.click("#lightboxCompare .lb2-f .lb2-shot img"); pg.wait_for_timeout(350)
        g5 = pg.evaluate(G_JS)
        check(g5["singleHidden"] is False and g5["gridHidden"] is True and g5["singleSrc"] in ("step1_side_op.jpg", "step1_side_tp.jpg", "step1_front_op.jpg", "step1_front_tp.jpg"),
              "[r21.4 모달] 4칸 중 사진 탭 = 그 스윙 사진 1장 확대", str((g5["singleHidden"], g5["gridHidden"], g5["singleSrc"])))
        pg.click("#lightboxImg"); pg.wait_for_timeout(350)
        g6 = pg.evaluate(G_JS)
        check(g6["singleHidden"] is True and g6["gridHidden"] is False, "[r21.4 모달] 1장 다시 탭 = 4장 비교로 복귀", str((g6["singleHidden"], g6["gridHidden"])))
        pg.click("#lightboxClose"); pg.wait_for_timeout(300)
        g7 = pg.evaluate(G_JS)
        check(g7["modalHidden"] is True and g7["step"] == "01", "[r21.4 모달] 닫기 ✕ → 모달 닫힘 · 단계 유지", str((g7["modalHidden"], g7["step"])))
        # 6) 카드 사진 탭 = 바로 4장 비교 모달 (r21.4)
        pg.click('#stepCards .card[data-plane="one"] .card-shot'); pg.wait_for_timeout(500)
        g8 = pg.evaluate(G_JS)
        check(g8["modalHidden"] is False and g8["gridHidden"] is False,
              "[r21.4 모달] 카드 사진 탭 = 바로 4장 비교 모달", str((g8["modalHidden"], g8["gridHidden"])))
        pg.click("#lightboxClose"); pg.wait_for_timeout(250)
        check(len(errs) == 0, "[r21.4 즉시전환·모달] 콘솔/페이지 에러 0", str(errs[:2]))
        c.close()

        # ---- r21.2c: 씰 84px · 우측 사진 겹침 0(≥8px) · 번짐 0 · 3D 스탬프(착지 0.62s) · Web Audio 동기 사운드(소리 꺼짐 존중) ----
        SEALC_JS = r"""() => { const q = s => document.querySelector(s);
          const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), l: Math.round(b.left), r: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) }; };
          const img = q('#resHeroSeal .seal-img'), st = img ? getComputedStyle(img) : null;
          return { img: r(img), fig: r(q('#resHeroFig')), ribbon: r(q('#resHeroSeal .seal-ribbon')), ribbonTxt: q('#resHeroSeal .seal-ribbon') ? q('#resHeroSeal .seal-ribbon').innerText.trim() : null,
            halo: !!q('#resHeroSeal .seal-halo'), sparks: !!q('#resHeroSeal .seal-sparks'), glowDisp: q('#resHeroSeal .uxm-seal-glow') ? getComputedStyle(q('#resHeroSeal .uxm-seal-glow')).display : null,
            filter: st ? st.filter : null, anim: st ? st.animationName : null, dur: st ? st.animationDuration : null,
            ringShadow: q('#resHeroSeal .uxm-seal-ring') ? getComputedStyle(q('#resHeroSeal .uxm-seal-ring')).boxShadow : null,
            fxBefore: (() => { const s = getComputedStyle(document.getElementById('screen-result'), '::before'); return s.backgroundImage; })(),
            info: window.__resultSealInfo || null, afterLeft: q('#resHeroSeal') ? q('#resHeroSeal').getBoundingClientRect().right : null };
        }"""
        for sound_flag in ("0", "1"):
            c = ctx_new(UA_IPHONE, 390, 844, True, "try { localStorage.setItem('uxm_sound', '%s'); } catch(e){}\n" % sound_flag)
            pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            goto_check(pg, base + "/check/?notrack=1&r=111111", None)
            pg.wait_for_timeout(1700)
            sl = pg.evaluate(SEALC_JS)
            if sound_flag == "0":
                check(sl["img"] and 80 <= sl["img"]["w"] <= 88 and 80 <= sl["img"]["h"] <= 88,
                      "[r21.2c 씰] 화면 씰 84px (108→84 · -22%)", str(sl["img"]))
                check(sl["img"] and sl["fig"] and sl["fig"]["l"] - sl["img"]["r"] >= 8 and sl["ribbon"]["r"] <= sl["fig"]["l"] - 2,
                      "[r21.2c 씰] 우측 사진과 간격 ≥ 8px (겹침 0px · 리본 포함)", str((sl["img"], sl["ribbon"], sl["fig"])))
                check(sl["halo"] is False and sl["sparks"] is False and sl["glowDisp"] in (None, "none")
                      and sl["ringShadow"] in (None, "none") and sl["filter"] == "drop-shadow(rgba(20, 23, 26, 0.22) 0px 3px 6px)"
                      and sl["fxBefore"] == "none",
                      "[r21.2c 번짐 0] 글로우·스파클·후광·배경 방사형 제거 · 타이트 접촉 그림자 1개만", str((sl["halo"], sl["sparks"], sl["glowDisp"], sl["ringShadow"], sl["filter"], sl["fxBefore"])))
                check(sl["info"] and sl["info"].get("drawn") is True and 140 <= sl["info"].get("w", 0) <= 165
                      and sl["info"].get("glow") is False and sl["info"].get("sparks") == 0 and sl["info"].get("ribbon") is not None,
                      "[r21.2c 카드PNG] 씰 156px(-20%) · glow false · sparks 0 · 리본", str(sl["info"]))
            # 다시 재생 → 3D 스탬프 애니메이션 + 사운드 타임라인
            pg.click("#uxmReplayBtn"); pg.wait_for_timeout(150)
            mid = pg.evaluate("""() => { const s = getComputedStyle(document.querySelector('#resHeroSeal .seal-img')); const col = document.getElementById('resHeroSeal');
              return { anim: s.animationName, dur: s.animationDuration, cls: col.classList.contains('uxm-seal-stamp'), seq: window.__uxmImpactSeq || null }; }""")
            if sound_flag == "0":
                check(mid["anim"] == "uxmSealDrop3D" and mid["dur"] == "1s" and mid["cls"] is True and mid["seq"] and mid["seq"].get("stamped") is True and mid["seq"].get("peakAt") == 880,
                      "[r21.2c 스탬프] 다시 재생 = 3D 스핀 낙하(uxmSealDrop3D · 1s · r21.5) 재실행 · 착지 0.88s", str(mid))
            pg.wait_for_timeout(650)
            snd = pg.evaluate("() => window.__uxmStampSound || null")
            if sound_flag == "1":
                check(snd is not None and (snd.get("impact") == 880 or snd.get("skipped") == "no-audio"),
                      "[r21.2c 사운드] 소리 켜짐 → 스탬프 사운드 재생 (스핀 0~880ms · 착지 임팩트 880ms · r21.5)", str(snd))
            else:
                check(snd is not None and snd.get("skipped") == "sound-off",
                      "[r21.2c 사운드] 소리 꺼짐(기본) → 스탬프 사운드 0 (기존 소리 정책 존중)", str(snd))
            check(len(errs) == 0, f"[r21.2c 씰/스탬프 sound={sound_flag}] 콘솔/페이지 에러 0", str(errs[:2]))
            c.close()

        # ---- r20.3: 02 교정 방법 카드 — [✕ 원플/투플] 크림슨 배지 + 섞임·꼬임·충돌 문구 + 상단 요약 1줄 (KO/EN) ----
        # 8케이스 모두 카드 렌더러가 같은 경로를 타도록 저장된 결과 상태(screen=result) 복원으로 빠르게 실측
        # (마지막에 실제 6단계 클릭 흐름 1회 추가 — 별도 확인)
        R203 = {
            "ko": {
                "avoid": {
                    "one": ["척추각·왼골반·스탠스", "손 두덩이 먼저·작은 아크", "오른어깨 바깥·낮은 탑", "구심력·왼발 차기", "Through(접어 감기)", "낮고 안쪽 피니시"],
                    "two": ["우측 기울임·좁은 스탠스", "헤드 먼저·넓은 아크", "오른귀 안쪽·높은 탑", "원심력·우→좌 체중 이동", "Twist(돌려 감기)", "높은 왼어깨 피니시"],
                },
                "res": ["정반대 셋업 섞임", "출발 타이밍 꼬임", "탑 위치·라인 충돌", "체중 이동·회전 꼬임", "정반대 릴리스 충돌", "마무리 궤도 섞임"],
                "sum": "한 스윙에 원플·투플이 섞이면 타이밍이 꼬이고 방향이 충돌합니다.",
                "badge": {"one": "✕ 원플", "two": "✕ 투플"},
            },
            "en": {
                "avoid": {
                    "one": ["Spine·hip·stance", "Hands first·small arc", "Outside shoulder·low top", "Pull force·left push", "Through release", "Low inside finish"],
                    "two": ["Right tilt·narrow stance", "Clubhead first·wide arc", "Inside ear·high top", "Centrifugal·right→left shift", "Twist release", "High left-shoulder finish"],
                },
                "res": ["Opposite setup mix", "Start timing tangle", "Top position clash", "Weight shift tangle", "Opposite release clash", "Finish arc mix"],
                "sum": "Mixing One & Two plane tangles timing and clashes direction.",
                "badge": {"one": "✕ One", "two": "✕ Two"},
            },
        }
        R203_CASES = [
            ("ko", "/check/", "ko-KR", "pure_one", "111111", [(i + 1, "two") for i in range(6)]),
            ("ko", "/check/", "ko-KR", "pure_two", "222222", [(i + 1, "one") for i in range(6)]),
            ("ko", "/check/", "ko-KR", "mixed_3_3", "111222", [(4, "two"), (5, "two"), (6, "two")]),
            ("ko", "/check/", "ko-KR", "mixed_1_5", "122222", [(1, "one")]),
            ("en", "/check/en/", "en-US", "pure_one", "111111", [(i + 1, "two") for i in range(6)]),
            ("en", "/check/en/", "en-US", "pure_two", "222222", [(i + 1, "one") for i in range(6)]),
            ("en", "/check/en/", "en-US", "mixed_3_3", "111222", [(4, "two"), (5, "two"), (6, "two")]),
            ("en", "/check/en/", "en-US", "mixed_1_5", "122222", [(1, "one")]),
        ]
        R203_EN_BASE_OVERFLOW = {("mixed_3_3", "tier-line"), ("mixed_3_3", "c2-name")}  # r20.2 부터 있던 EN 3:3 기존 2건 (신규 아님)

        def r203_verify(tag3, lang, cname, exp_rows, info, errs):
            spec = R203[lang]
            c2i = info.get("c2") or {}
            mix = info.get("mix") or (c2i.get("mix") or {})
            rows = mix.get("rows") or []
            check(bool(c2i) and c2i.get("card") == 2 and c2i.get("kind") is not None and len(rows) == len(exp_rows),
                  f"{tag3} r20.3 배지 줄 {len(exp_rows)}행 기록", f"rows={len(rows)} kind={c2i.get('kind')} k={c2i.get('k')}")
            good = len(rows) == len(exp_rows)
            mism = []
            if good:
                for rw_, (stp, bside) in zip(rows, exp_rows):
                    exp_badge = spec["badge"][bside]; exp_attr = spec["avoid"][bside][stp - 1]; exp_res = spec["res"][stp - 1]
                    if not (rw_.get("step") == stp and rw_.get("side") == bside and rw_.get("badge") == exp_badge
                            and rw_.get("attr") == exp_attr and rw_.get("result") == exp_res and rw_.get("fit") is True):
                        mism.append((rw_.get("step"), rw_.get("badge"), rw_.get("attr"), rw_.get("result"), rw_.get("fit")))
            check(good and not mism, f"{tag3} r20.3 [✕ 원플/투플] 배지 + 동작 + 결과 문구 1:1 일치",
                  "" if (good and not mism) else f"mism={mism[:2]}")
            tr = c2i.get("trace") or []
            badges_tr = [t_ for t_ in tr if t_.get("tag") == "c2-mix-badge"]
            check(len(badges_tr) == len(exp_rows) and [t_.get("text") for t_ in badges_tr] == [spec["badge"][bs] for _, bs in exp_rows],
                  f"{tag3} r20.3 크림슨 배지 trace {len(exp_rows)}개 일치", str([t_.get("text") for t_ in badges_tr])[:120])
            sum_tag = "dir-note" if cname.startswith("pure") else "c2-mix-summary"
            sum_txt = "".join(t_.get("text", "") for t_ in tr if t_.get("tag") == sum_tag)
            check(sum_txt == spec["sum"], f"{tag3} r20.3 상단 요약 1줄 = '{spec['sum']}'", sum_txt[:120])
            old_av = [t_ for t_ in tr if t_.get("tag") == "c2-avoid"
                      or ("피해야 할 반대쪽 · " in (t_.get("text") or "")) or ("섞지 말아야 할 핵심 · " in (t_.get("text") or "")) or ("Never mix in · " in (t_.get("text") or ""))]
            check(len(old_av) == 0, f"{tag3} r20.3 옛 주의 문구 0건(전면 교체)", str(old_av[:1])[:120])
            rows_ov = [r_ for r_ in rows if (r_.get("right", 0) > r_.get("limit", 0) + 0.5) or (r_.get("w", 0) > r_.get("maxW", 0) + 0.5)]
            check(len(rows_ov) == 0, f"{tag3} r20.3 배지 줄 가로 넘침 0px", str(rows_ov[:1])[:140])
            tr_new = [t_ for t_ in tr if t_.get("tag") in ("c2-mix-badge", "c2-mix-attr", "c2-mix-result", "c2-mix-summary", "dir-note")]
            tr_new_ov = [t_ for t_ in tr_new if t_.get("maxW") and t_.get("w", 0) > t_.get("maxW") + 0.5]
            check(len(tr_new_ov) == 0, f"{tag3} r20.3 신규 텍스트 trace 넘침 0px", str(tr_new_ov[:1])[:140])
            tr_ov = [t_ for t_ in tr if t_.get("maxW") and t_.get("w", 0) > t_.get("maxW") + 0.5 and (cname, t_.get("tag")) not in R203_EN_BASE_OVERFLOW]
            check(len(tr_ov) == 0, f"{tag3} r20.3 카드 전체 텍스트 넘침 0px (기존 EN 3:3 2건 제외)", str(tr_ov[:1])[:140])
            check(c2i.get("bottom", 9999) <= (c2i.get("footerTop", 0) - 14) + 0.6 and (c2i.get("k") or 0) >= 0.60,
                  f"{tag3} r20.3 CARD 02 LIMIT 이내(k ≥ 0.60 · 풋터 침범 0px)", f"k={c2i.get('k')} bottom={c2i.get('bottom')} footerTop={c2i.get('footerTop')}")
            check(len(errs) == 0, f"{tag3} r20.3 콘솔/페이지 에러 0", str(errs[:2]))

        for lang, path, locale, cname, pattern, exp_rows in R203_CASES:
            tag3 = f"[r20.3 {lang} {cname}]"
            state_js = "[" + ",".join('"one"' if ch == "1" else '"two"' for ch in pattern) + "]"
            c = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale=locale, user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
            c.add_init_script(INIT)
            c.add_init_script("try { localStorage.setItem('8tg_check_mode', 'study'); localStorage.setItem('8tongolf_check_saved_state_v1', JSON.stringify({ v: 1, screen: 'result', state: " + state_js + ", confidence: [null,null,null,null,null,null], cur: 5, stepSwap: [false,false,false,false,false,false], testMode: 'study', ts: Date.now() })); } catch(e) {}")
            pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            goto_check(pg, base + path + "?notrack=1", None)
            boot_wait(pg)
            okflow = True
            try:
                pg.wait_for_function("() => { const i=document.getElementById('r17Thumb2'); return i && !i.hidden && i.naturalWidth === 1080; }", timeout=30000)
                pg.wait_for_timeout(150)
            except Exception as ex:
                okflow = False
                errs.append("flow:" + str(ex)[:160])
            check(okflow, f"{tag3} 저장된 결과 복원 → CARD 02 렌더 완료(1080px)", "" if okflow else str(errs[:2]))
            info = pg.evaluate("() => ({ c2: window.__resultPhotoCard2Info || null, mix: window.__r203Mix || null, sum: window.__r203Summary || null })")
            r203_verify(tag3, lang, cname, exp_rows, info, errs)
            c.close()

        # r20.3 추가 1회 — 실제 6단계 클릭 흐름으로도 같은 카드가 나오는지 (KO 순수 원플)
        c = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="ko-KR", user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
        c.add_init_script(INIT); c.add_init_script("try { localStorage.setItem('8tg_check_mode', 'study'); } catch(e){}")
        pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        goto_check(pg, base + "/check/?notrack=1&reset=1&story=0", "#startBtn")
        boot_wait(pg); pg.wait_for_timeout(250)
        pg.click("#startBtn", timeout=15000); pg.wait_for_timeout(250)
        okflow = True
        try:
            for i in range(6):
                sel = '#stepCards .card[data-plane="one"] .tap'
                pg.wait_for_selector(sel, timeout=20000)
                prev = pg.evaluate("() => (document.getElementById('stepNo')||{}).textContent")
                pg.click(sel)
                pg.wait_for_function("(p) => { const r=document.getElementById('screen-result'); if (r && !r.hidden) return true; const n=document.getElementById('stepNo'); return !!(n && n.textContent !== p); }", arg=prev, timeout=15000)
            pg.wait_for_function("() => { const r=document.getElementById('screen-result'); return r && !r.hidden; }", timeout=25000)
            pg.wait_for_function("() => { const i=document.getElementById('r17Thumb2'); return i && !i.hidden && i.naturalWidth === 1080; }", timeout=30000)
            pg.wait_for_timeout(150)
        except Exception as ex:
            okflow = False
            errs.append("flow:" + str(ex)[:160])
        check(okflow, "[r20.3 ko pure_one 클릭흐름] 6단계 클릭 → 결과 → CARD 02 렌더 완료(1080px)", "" if okflow else str(errs[:2]))
        info = pg.evaluate("() => ({ c2: window.__resultPhotoCard2Info || null, mix: window.__r203Mix || null, sum: window.__r203Summary || null })")
        r203_verify("[r20.3 ko pure_one 클릭흐름]", "ko", "pure_one", [(i + 1, "two") for i in range(6)], info, errs)
        c.close()

        # ---- r20.4: 홈 '최근 결과 이어보기' 컴팩트 바 — 빨간 CTA 바로 밑 · 높이 ≤ 54px · 순서 · 첫 방문자 숨김 (390×844) ----
        HOME_RESUME_JS = r"""() => {
          const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return {top:+b.top.toFixed(1), bottom:+b.bottom.toFixed(1), x:+b.x.toFixed(1), w:+b.width.toFixed(1), h:+b.height.toFixed(1), right:+b.right.toFixed(1)}; };
          const q = s => document.querySelector(s);
          const res = q('#resumeCheck'), cta = q('.ccta'), h1 = q('.cover-h1'), fig = q('.check-card .hero-fig'), ct = q('.ctitle'), card = q('.check-card'), mast = q('.mast');
          return { hidden: res ? res.hidden : null, disp: res ? getComputedStyle(res).display : null, res: r(res), cta: r(cta), h1: r(h1), fig: r(fig), ct: r(ct), card: r(card), mast: r(mast),
            text: res ? res.innerText.replace(/\s+/g, ' ').trim() : null, href: res ? res.getAttribute('href') : null,
            bg: res ? getComputedStyle(res).backgroundColor : null, fs: res && res.querySelector('strong') ? parseFloat(getComputedStyle(res.querySelector('strong')).fontSize) : null,
            docW: document.documentElement.scrollWidth, vw: innerWidth, scrollH: document.documentElement.scrollHeight };
        }"""
        c = ctx_new(UA_IPHONE, 390, 844, True, "try { localStorage.setItem('8tg_last_result', JSON.stringify({ code: '222222', kind: 'pure-two', o: 0, t: 6, ts: Date.now() })); } catch(e) {}")
        pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        goto_check(pg, base + "/?notrack=1", None)
        pg.wait_for_timeout(900)
        hr = pg.evaluate(HOME_RESUME_JS)
        check(hr["hidden"] is False and hr["disp"] == "flex" and hr["res"] and hr["res"]["h"] >= 24 and hr["res"]["h"] <= 54,
              "[r21 홈 재방문] 최근 결과 이어보기 컴팩트 바 표시 · 높이 24~54px(한 줄 슬림 바 · r21 30px)", str(hr["res"]))
        check(hr["cta"] and hr["res"] and hr["cta"]["bottom"] <= hr["res"]["top"] + 0.5,
              "[r20.4 홈 재방문] 시작 버튼(.ccta '지금 눌러서 8초 자가진단') 밑에 배치 — cta.bottom ≤ recentBar.top",
              f"cta.bottom={hr['cta'] and hr['cta']['bottom']} bar.top={hr['res'] and hr['res']['top']}")
        o = hr
        check(o["mast"] and o["h1"] and o["fig"] and o["cta"] and o["res"]
              and o["mast"]["bottom"] <= o["h1"]["top"] + 0.5 and o["h1"]["bottom"] <= o["fig"]["top"] + 0.5
              and o["fig"]["bottom"] <= o["cta"]["top"] + 0.5
              and o["cta"]["bottom"] <= o["res"]["top"] + 0.5,
              "[r21 홈 재방문] 순서 = 헤더 → 제목 → 비교 사진 → 빨간 시작 버튼 → 최근 결과 바",
              str({k: (o[k] or {}).get("bottom") for k in ("mast", "h1", "fig", "cta", "res")}))
        check((hr["text"] or "").startswith("최근 결과 이어보기 · 순수 투플레인 6/6") and (hr["text"] or "").endswith("→")
              and hr["href"] == "/check/?r=222222" and hr["bg"] == "rgb(28, 32, 38)"
              and hr["fs"] is not None and 11.5 <= hr["fs"] <= 13.5,
              "[r20.4 홈 재방문] 한 줄 문구 '최근 결과 이어보기 · 순수 투플레인 6/6 →' · 12~13px · #1C2026 · 링크 유지",
              str((hr["text"], hr["href"], hr["bg"], hr["fs"])))
        check(hr["docW"] <= 390 and (hr["res"] or {}).get("right", 999) <= 390,
              "[r20.4 홈 재방문] 컴팩트 바 가로 넘침 0", str((hr["docW"], hr["res"])))
        check(len(errs) == 0, "[r20.4 홈 재방문] 콘솔/페이지 에러 0", str(errs[:2]))
        c.close()
        c = ctx_new(UA_IPHONE, 390, 844, True)
        pg = c.new_page()
        goto_check(pg, base + "/?notrack=1", None)
        pg.wait_for_timeout(700)
        hf = pg.evaluate(HOME_RESUME_JS)
        check(hf["hidden"] is True and hf["disp"] == "none" and (hf["res"] or {}).get("h", 0) == 0,
              "[r20.4 홈 첫 방문] 저장된 결과 없음 → 최근 결과 바 숨김(display:none · 높이 0)", str((hf["hidden"], hf["disp"], hf["res"])))
        c.close()

        # ---- r21.0: 홈 단일 메인 무대 + 리퀴드 글래스 바텀시트 — 390×670(인스타)·390×700(카톡)·390×844(사파리)·320×660 · 재방문/첫 방문 0스크롤 ----
        HOME_R21_JS = r"""() => {
          const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return {top:+b.top.toFixed(1), bottom:+b.bottom.toFixed(1), h:+b.height.toFixed(1), w:+b.width.toFixed(1), x:+b.x.toFixed(1), right:+b.right.toFixed(1)}; };
          const q = s => document.querySelector(s);
          const cs = e => e ? getComputedStyle(e) : null;
          const sheet = q('#sheet'), h1 = q('.cover-h1'), card = q('.check-card'), res = q('#resumeCheck'), shot = q('.fig-shot'), img = q('.fig-shot img');
          const peek = q('.peek-row');
          const m = window.__sheet ? window.__sheet.metrics() : null;
          return { vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight,
            state: m ? m.state : null, snaps: m ? m.snaps : null, ty: m ? m.ty : null,
            mast: r(q('.mast')), hero: r(q('section.hero')), h1: r(h1), card: r(card), res: r(res), resHidden: res ? res.hidden : null,
            shot: r(shot), img: r(img), imgFit: cs(img) ? cs(img).objectFit : null, imgW: img ? img.naturalWidth : null, imgH: img ? img.naturalHeight : null,
            sheet: r(sheet), peek: r(peek) };
        }"""
        SAVED_INIT = "try { localStorage.setItem('8tg_last_result', JSON.stringify({ code: '222222', kind: 'pure-two', o: 0, t: 6, ts: Date.now() })); } catch(e) {}\n"
        for w, h, label in ((390, 670, "인스타 인앱"), (390, 700, "카톡 인앱"), (390, 844, "일반 사파리"), (320, 660, "320 소형")):
            for state in ("revisit", "first"):
                c = ctx_new(UA_IPHONE, w, h, True, SAVED_INIT if state == "revisit" else None)
                pg = c.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                goto_check(pg, base + "/?notrack=1", None)
                pg.wait_for_timeout(700)
                f = pg.evaluate(HOME_R21_JS)
                tagf = f"[r21 홈 {w}x{h} {label} {'재방문' if state == 'revisit' else '첫 방문'}]"
                check(f["docH"] == h and f["docW"] <= w,
                      f"{tagf} 0스크롤 단일 무대 (scrollHeight === {h} · 가로 넘침 0)", str((f["docH"], f["docW"], f["vh"])))
                check(f["state"] == "closed" and f["sheet"] and abs(f["sheet"]["top"] - (h - 68)) <= 1.0,
                      f"{tagf} State 1 닫힘 = 시트 peek 68px (시트 상단 {h - 68}px)", str((f["state"], f["sheet"])))
                check(f["mast"] and f["hero"] and f["h1"] and f["card"] and f["card"]["bottom"] <= h - 68 + 0.5
                      and f["h1"]["top"] >= f["mast"]["bottom"] - 0.5,
                      f"{tagf} 메인 무대(제목·정본 사진·빨간 CTA)가 시트 위로 완결 — 잘림 0",
                      str((f["mast"], f["h1"], f["card"], h - 68)))
                if state == "revisit":
                    check(f["resHidden"] is False and f["res"] and 24 <= f["res"]["h"] <= 34 and f["res"]["bottom"] <= h - 68 + 0.5,
                          f"{tagf} '최근 결과 이어보기' 바(30px) 완전 표시 · 시트 위 (잘림 0)", str((f["resHidden"], f["res"])))
                    check(f["card"]["bottom"] <= f["res"]["top"] + 0.5,
                          f"{tagf} 순서 = 사진 카드 → 빨간 CTA → 최근 결과 바 (겹침 0)", str((f["card"], f["res"])))
                else:
                    check(f["resHidden"] is True, f"{tagf} 첫 방문자 = 최근 결과 바 숨김", str(f["res"]))
                    check(f["card"]["bottom"] <= h - 68 - 6,
                          f"{tagf} 첫 방문자 = 카드까지 완결 · 시트 위 여유 확보", str((f["card"], h - 68)))
                check(f["imgFit"] == "cover" and f["img"] and f["shot"]
                      and f["img"]["top"] >= f["shot"]["top"] - 0.6 and f["img"]["bottom"] <= f["shot"]["bottom"] + 0.6
                      and abs((f["img"]["w"] / f["img"]["h"]) - (1377.0 / 1142.0)) <= 0.03
                      and f["img"]["h"] >= 180,
                      f"{tagf} 정본 비교 사진 = 1377/1142 비율 유지(cover·aspect-ratio) · 잘림 0", str((f["imgFit"], f["img"], f["shot"])))
                check(len(errs) == 0, f"{tagf} 콘솔/페이지 에러 0", str(errs[:2]))
                c.close()

        # ---- r21.0: 바텀시트 상호작용 — 탭 → 반 열림 → 전체 열림 · Esc · 스크림 · ✕ · 드래그 ----
        def _grab_xy(pg):
            return pg.evaluate("() => { const b=document.querySelector('.grab-bar').getBoundingClientRect(); return {x:b.x + b.width/2, y:b.y + b.height/2}; }")
        c = ctx_new(UA_IPHONE, 390, 844, True)
        pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        goto_check(pg, base + "/?notrack=1", None)
        pg.wait_for_timeout(600)
        st0 = pg.evaluate("() => window.__sheet.getState()")
        s0 = pg.evaluate("() => window.__sheet.snaps()")
        g = _grab_xy(pg)
        pg.mouse.click(g["x"], g["y"])
        pg.wait_for_timeout(500)
        st1 = pg.evaluate("() => ({s: window.__sheet.getState(), ty: window.__sheet.metrics().ty})")
        g = _grab_xy(pg)
        pg.mouse.click(g["x"], g["y"])
        pg.wait_for_timeout(500)
        st2 = pg.evaluate("() => ({s: window.__sheet.getState(), ty: window.__sheet.metrics().ty, foot: document.querySelector('.sheet-foot').getBoundingClientRect().bottom})")
        check(st0 == "closed" and st1["s"] == "half" and abs(st1["ty"] - s0["half"]) <= 1.5,
              "[r21 홈 시트] 탭 → State 2 반 열림 (스냅 half)", str((st0, st1, s0)))
        check(st2["s"] == "full" and abs(st2["ty"] - s0["full"]) <= 1.5 and st2["foot"] <= 844 + 0.5,
              "[r21 홈 시트] 탭 → State 3 전체 열림 (y 30px · 개인정보/EN 하단 844 이내)", str((st2, s0)))
        pg.keyboard.press("Escape")
        pg.wait_for_timeout(500)
        st3 = pg.evaluate("() => window.__sheet.getState()")
        check(st3 == "closed", "[r21 홈 시트] Esc → 닫힘", str(st3))
        g = _grab_xy(pg)
        pg.mouse.click(g["x"], g["y"])
        pg.wait_for_timeout(500)
        st4 = pg.evaluate("() => window.__sheet.getState()")
        pg.mouse.click(195, 90)   # 스크림(시트 위 어두운 영역)
        pg.wait_for_timeout(500)
        st5 = pg.evaluate("() => window.__sheet.getState()")
        check(st4 == "half" and st5 == "closed", "[r21 홈 시트] 스크림 탭 → 닫힘", str((st4, st5)))
        g = _grab_xy(pg)
        pg.mouse.click(g["x"], g["y"]); pg.wait_for_timeout(450)
        g = _grab_xy(pg)
        pg.mouse.click(g["x"], g["y"]); pg.wait_for_timeout(450)
        stf = pg.evaluate("() => window.__sheet.getState()")
        pg.click("#sheetClose")
        pg.wait_for_timeout(500)
        st6 = pg.evaluate("() => window.__sheet.getState()")
        check(stf == "full" and st6 == "closed", "[r21 홈 시트] ✕ 닫기 버튼 → 닫힘", str((stf, st6)))
        # 드래그(핸들): 닫힘에서 위로 300px 끌기 → 열림(반/전체)
        g = _grab_xy(pg)
        pg.mouse.move(g["x"], g["y"]); pg.mouse.down()
        pg.mouse.move(g["x"], g["y"] - 60, steps=4); pg.mouse.move(g["x"], g["y"] - 300, steps=10)
        pg.mouse.up()
        pg.wait_for_timeout(600)
        st7 = pg.evaluate("() => ({s: window.__sheet.getState(), ty: window.__sheet.metrics().ty})")
        check(st7["s"] in ("half", "full"), "[r21 홈 시트] 핸들 위로 300px 드래그 → 열림(반/전체)", str(st7))
        pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
        check(len(errs) == 0, "[r21 홈 시트] 콘솔/페이지 에러 0", str(errs[:2]))
        c.close()

        # ---- r21.2 ②: 헤더 홈 복귀 동선 — 로고 → / 즉시 · '다시하기' 옆 초미니 아웃라인 '홈'/'Home' (진단 중) ----
        for key, path, locale, home_txt in (("ko", "/check/", "ko-KR", "홈"), ("en", "/check/en/", "en-US", "Home")):
            tagh = f"[r21.2 ② {key}]"
            c = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale=locale, user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
            c.add_init_script(INIT)
            pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            goto_check(pg, base + path + "?notrack=1&reset=1", None)
            boot_wait(pg); pg.wait_for_timeout(350)
            ih = pg.evaluate("""() => { const h = document.getElementById('rbMiniHome'); return { disp: h ? getComputedStyle(h).display : null, logoHref: (document.querySelector('.rb1 .rb-home') || {}).getAttribute ? document.querySelector('.rb1 .rb-home').getAttribute('href') : null }; }""")
            check(ih["logoHref"] == "/", f"{tagh} 8TONGOLF 로고 클릭 → / 즉시 이동", str(ih["logoHref"]))
            check(ih["disp"] == "none", f"{tagh} 인트로에서는 홈 버튼 숨김(진단 중에만)", str(ih["disp"]))
            pg.click("#startBtn", timeout=15000)
            pg.wait_for_function("() => { const s = document.getElementById('screen-step'); return !!(s && !s.hidden); }", timeout=8000)
            pg.wait_for_timeout(350)
            hd = pg.evaluate("""() => { const q = s => document.querySelector(s);
              const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), t: Math.round(b.top), b: Math.round(b.bottom), l: Math.round(b.left), rr: Math.round(b.right) }; };
              const home = q('#rbMiniHome'), redo = q('#redoTopBtn');
              const cs = home ? getComputedStyle(home) : null;
              return { home: r(home), homeTxt: home ? home.innerText.trim() : null, homeHref: home ? home.getAttribute('href') : null, homeDisp: cs ? cs.display : null,
                homeBorder: cs ? cs.borderTopWidth + ' ' + cs.borderTopColor : null, homeBg: cs ? cs.backgroundColor : null, homeFs: cs ? parseFloat(cs.fontSize) : null,
                redo: r(redo), ribbonScrollW: q('.ribbon') ? q('.ribbon').scrollWidth : null, ribbonClientW: q('.ribbon') ? q('.ribbon').clientWidth : null,
                docW: document.documentElement.scrollWidth }; }""")
            check(hd["homeTxt"] == home_txt and hd["homeHref"] == "/" and hd["homeDisp"] in ("inline-flex", "flex"),
                  f"{tagh} 진단 중 '다시하기' 옆 초미니 '{home_txt}' 버튼 → /", str((hd["homeTxt"], hd["homeHref"], hd["homeDisp"])))
            check(hd["home"] and hd["redo"] and hd["home"]["l"] >= hd["redo"]["rr"] - 1 and hd["home"]["rr"] <= 390
                  and hd["home"]["h"] <= 34 and hd["home"]["h"] >= 24 and hd["homeFs"] and hd["homeFs"] <= 12.5
                  and "1px" in (hd["homeBorder"] or "") and (hd["homeBg"] in ("rgba(255, 255, 255, 0.03)", "rgba(0, 0, 0, 0)")),
                  f"{tagh} 초미니 아웃라인(1px 테두리 · 높이 24~34 · 글씨 ≤12.5px) · 다시하기 바로 오른쪽 · 화면 안",
                  str((hd["home"], hd["redo"], hd["homeBorder"], hd["homeBg"])))
            check(hd["ribbonScrollW"] is not None and hd["ribbonScrollW"] <= hd["ribbonClientW"] and hd["docW"] <= 390,
                  f"{tagh} 헤더 가로 넘침 0 (390px 한 줄)", str((hd["ribbonScrollW"], hd["ribbonClientW"], hd["docW"])))
            check(len(errs) == 0, f"{tagh} 콘솔/페이지 에러 0", str(errs[:2]))
            c.close()

        # ---- r21.2 ①: STEP 01 자동 저장 → 재방문 시 그 단계로 복원 + 인트로 'STEP 0N부터 이어하기 →' ----
        for key, path, locale in (("ko", "/check/", "ko-KR"), ("en", "/check/en/", "en-US")):
            tagr = f"[r21.2 ① {key}]"
            c = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale=locale, user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
            c.add_init_script(INIT)
            pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            goto_check(pg, base + path + "?notrack=1&reset=1", "#startBtn")
            boot_wait(pg); pg.wait_for_timeout(300)
            pg.click("#startBtn", timeout=15000)
            pg.wait_for_function("() => { const s = document.getElementById('screen-step'); return !!(s && !s.hidden && document.querySelectorAll('#stepCards .card').length >= 2); }", timeout=8000)
            pg.wait_for_timeout(400)
            # STEP 01 선택 전에도 저장되는가
            sv = pg.evaluate("() => { try { const o = JSON.parse(localStorage.getItem('8tongolf_check_saved_state_v1') || 'null'); return o ? { screen: o.screen, cur: o.cur, filled: (o.state || []).filter(x => x === 'one' || x === 'two').length, mode: o.testMode } : null; } catch (e) { return null; } }")
            check(sv is not None and sv["screen"] == "step" and sv["cur"] == 0 and sv["filled"] == 0,
                  f"{tagr} STEP 01(선택 전)도 현재 단계·모드 자동 저장", str(sv))
            # 2단계까지 진행 → 새로 열면 STEP 03 으로 복원 (단계 전환 확인 후 다음 탭)
            pg.click('#stepCards .card .tap')
            pg.wait_for_function("() => document.getElementById('stepNo').textContent.trim() !== '01'", timeout=5000)
            pg.wait_for_timeout(250)
            pg.click('#stepCards .card .tap')
            pg.wait_for_function("() => document.getElementById('stepNo').textContent.trim() !== '02'", timeout=5000)
            pg.wait_for_timeout(250)
            pg.reload(wait_until="load")
            boot_wait(pg); pg.wait_for_timeout(500)
            rs = pg.evaluate("() => ({ stepHidden: document.getElementById('screen-step').hidden, step: (document.getElementById('stepNo') || {}).textContent, introHidden: document.getElementById('screen-intro').hidden })")
            check(rs["stepHidden"] is False and rs["step"] == "03",
                  f"{tagr} 새로 열면 미완료 단계(STEP 03)부터 자동 복원", str(rs))
            # 인트로 이어하기 바 문구 = 'STEP 03부터 이어하기 →'
            pg.evaluate("() => { document.getElementById('backBtn').click(); }"); pg.wait_for_timeout(250)
            pg.evaluate("() => { document.getElementById('backBtn').click(); }"); pg.wait_for_timeout(250)
            pg.evaluate("() => { document.getElementById('backBtn').click(); }"); pg.wait_for_timeout(400)
            bar = pg.evaluate("""() => { const b = document.getElementById('progressResumeBar'); return b ? { hidden: b.hidden, txt: b.innerText.replace(/\\s+/g, ' ').trim() } : null; }""")
            exp_bar = ("STEP 03부터 이어하기 →" if key == "ko" else "Resume from STEP 03 →")
            check(bar is not None and bar["hidden"] is False and bar["txt"] == exp_bar,
                  f"{tagr} 인트로 이어하기 바 = '{exp_bar}'", str(bar))
            check(len(errs) == 0, f"{tagr} 콘솔/페이지 에러 0", str(errs[:2]))
            c.close()

        # ---- r21.2 ⑧: PC 전용 마그네틱 버튼 (hover:hover + pointer:fine) · 터치 기기 완전 비활성 ----
        c = ctx_new(None, 1440, 900, False)
        pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        goto_check(pg, base + "/?notrack=1&instant=1", None)
        pg.wait_for_timeout(700)
        mg = pg.evaluate("""() => { const b = document.getElementById('homeCheckCard'); if (!b) return null;
          const r = b.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          b.dispatchEvent(new PointerEvent('pointermove', { clientX: r.right - 4, clientY: cy, pointerType: 'mouse', bubbles: true }));
          const tf1 = b.style.transform || getComputedStyle(b).transform;
          b.dispatchEvent(new PointerEvent('pointermove', { clientX: cx, clientY: cy, pointerType: 'mouse', bubbles: true }));
          const tf2 = b.style.transform || 'none';
          b.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
          return { api: !!window.__mg212, max: window.__mg212 ? window.__mg212.max : null, tf1: tf1, tf2: tf2, after: b.style.transform || '' }; }""")
        check(mg and mg["api"] and mg["max"] == 5 and "translate(" in (mg["tf1"] or ""),
              "[r21.2 ⑧ PC] 홈 빨간 CTA 마그네틱 — 마우스 커서 반응(최대 5px)", str(mg))

        def _mag_px(tf):
            import re as _re
            m = _re.search(r"translate\(([-\d.]+)px,\s*([-\d.]+)px\)", tf or "")
            if not m:
                return None
            return max(abs(float(m.group(1))), abs(float(m.group(2))))
        check(_mag_px(mg["tf1"] if mg else "") is not None and _mag_px(mg["tf1"]) <= 5.01,
              "[r21.2 ⑧ PC] 마그네틱 변위 최대 4~6px 이내", str(mg["tf1"]) if mg else None)
        check(_mag_px((mg or {}).get("tf2")) is not None and _mag_px((mg or {}).get("tf2")) <= 1.0,
              "[r21.2 ⑧ PC] 커서가 가운데면 변위 ≈0 (±1px)", str((mg or {}).get("tf2")))
        check(len(errs) == 0, "[r21.2 ⑧ PC] 홈 콘솔/페이지 에러 0", str(errs[:2]))
        c.close()
        c = ctx_new(UA_IPHONE, 390, 844, True)
        pg = c.new_page()
        goto_check(pg, base + "/?notrack=1&instant=1", None)
        pg.wait_for_timeout(600)
        check(pg.evaluate("() => window.__mg212 === undefined") is True,
              "[r21.2 ⑧ 모바일] 터치 기기는 마그네틱 완전 비활성")
        c.close()

        # ---- r21.1: ① 헤더 정리(노란 점 0 · 1:1 레슨 버튼 0 · 다시하기 유지) — 홈 · /check/ · /check/en/ 공통 320/375/390 ----
        HDR211_JS = r"""() => {
          const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return {x:+b.x.toFixed(1), w:+b.width.toFixed(1), right:+b.right.toFixed(1), cy:+(b.y + b.height/2).toFixed(1)}; };
          const q = s => document.querySelector(s);
          const mast = q('.mast'), rib = q('.mast .ribbon') || q('.ribbon');
          const cs = (e, ps) => e ? getComputedStyle(e, ps || null) : null;
          const wm = rib ? rib.querySelector('.rb1') : null;
          const les = rib ? rib.querySelector('.rb-lesson') : null;
          const redo = document.getElementById('redoTopBtn');
          const kids = rib ? [...rib.children].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).display !== 'none'; }).map(e => r(e)) : [];
          const wmAfter = wm ? cs(wm, '::after') : null;
          const fl = [...document.querySelectorAll('.foot-lang')].find(e => e.getBoundingClientRect().width > 0) || null;
          return { vw: innerWidth, docW: document.documentElement.scrollWidth,
            ribScrollW: rib ? rib.scrollWidth : null, ribClientW: rib ? rib.clientWidth : null,
            wm: r(wm), wmAfterContent: wmAfter ? wmAfter.content : null, wmAfterDisplay: wmAfter ? wmAfter.display : null,
            les: r(les), lesDisplay: les ? cs(les).display : null,
            redo: r(redo), redoDisplay: redo ? cs(redo).display : null, redoText: redo ? redo.innerText.trim() : null,
            kids: kids, flText: fl ? fl.innerText.trim() : null, flHref: fl ? fl.getAttribute('href') : null,
            mastBg: cs(mast) ? cs(mast).backgroundColor : null, mastBgImg: cs(mast) ? cs(mast).backgroundImage : null };
        }"""
        for path, exp_fl, exp_href, exp_redo in (("/", "EN", "/check/en/", None),
                                                 ("/check/", "EN", "/check/en/", "다시하기"),
                                                 ("/check/en/", "KO", "/check/", "Restart")):
            for w, h in ((320, 568), (390, 844)):
                c = ctx_new(UA_IPHONE, w, h, True)
                pg = c.new_page()
                goto_check(pg, base + path + "?notrack=1", None)
                pg.wait_for_timeout(320)
                hd = pg.evaluate(HDR211_JS)
                tagh = f"[r21.1 헤더 {path} @{w}]"
                check(hd["les"] is None or hd["lesDisplay"] == "none",
                      f"{tagh} 헤더 우측 1:1 레슨 버튼 0 (r21.1 중복 제거)", str((hd["les"], hd["lesDisplay"])))
                check(hd["wmAfterContent"] in ("none", "normal", "\"\"") or hd["wmAfterDisplay"] == "none",
                      f"{tagh} 8TONGOLF 우측 노란 점(•) 0", str((hd["wmAfterContent"], hd["wmAfterDisplay"])))
                check(hd["wm"] is not None and hd["wm"]["x"] <= 18 and hd["wm"]["w"] >= 60,
                      f"{tagh} 화이트 8TONGOLF 워드마크 좌측 고정", str(hd["wm"]))
                check(hd["docW"] <= w and hd["ribScrollW"] <= hd["ribClientW"],
                      f"{tagh} 가로 넘침 0 · 헤더 한 줄", str((hd["docW"], hd["ribScrollW"], hd["ribClientW"])))
                check(hd["flText"] == exp_fl and hd["flHref"] == exp_href,
                      f"{tagh} 푸터/시트 맨 아래 {exp_fl} 알약 유지 → {exp_href}", str((hd["flText"], hd["flHref"])))
                check(hd["mastBg"] == "rgb(20, 23, 26)",
                      f"{tagh} 헤더 매트 블랙 #14171A 유지 (2중 선은 별도 검사)", str(hd["mastBg"]))
                if exp_redo:
                    check(hd["redoText"] is not None and exp_redo in hd["redoText"],
                          f"{tagh} '다시하기' 버튼 유지 = '{exp_redo}' (인트로엔 숨김 · STEP/결과에서 노출)", str((hd["redo"], hd["redoDisplay"], hd["redoText"])))
                c.close()

        # ---- r21.1: ② /check/ · /check/en/ 슬림 바텀시트 (닫힘 48~52px · 반 열림 벤토 · 전체 열림 · ✕/Esc · 가림 0px · sheet_open) ----
        SHEET211_JS = r"""() => {
          const q = s => document.querySelector(s);
          const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return {t:Math.round(b.top), b:Math.round(b.bottom), l:Math.round(b.left), r:Math.round(b.right), w:Math.round(b.width), h:Math.round(b.height)}; };
          const sh = q('#r211Sheet'), peek = q('#r211Grab');
          return { vh: innerHeight, state: sh ? sh.getAttribute('data-state') : null, sheet: r(sh), peek: r(peek),
            peekH: sh && sh.getAttribute('data-state') === 'closed' ? Math.round(innerHeight - sh.getBoundingClientRect().top) : null,
            bento: r(q('#r211Bento')), links: r(q('#r211Links') || q('.r211-links')), socials: r(q('.r211-socials')),
            pill: r(q('.r211-pill')), start: r(q('#startBtn')), back: r(q('#backBtn')), pick: r(q('#stepCards .card .tap')),
            tailH: (() => { const p = document.querySelector('.r211-foot'); return p ? p.getBoundingClientRect().height : 0; })(),
            snaps: window.__r211Sheet ? window.__r211Sheet.snaps() : null };
        }"""
        for path, tag in (("/check/", "/check/"), ("/check/en/", "/check/en/")):
            for w, h in ((390, 844), (390, 670)):
                c = ctx_new(UA_IPHONE, w, h, True)
                pg = c.new_page()
                errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
                goto_check(pg, base + path + "?notrack=1&reset=1", None)
                boot_wait(pg)
                pg.wait_for_timeout(300)
                s0 = pg.evaluate(SHEET211_JS)
                tag2 = f"[r21.1 시트 {tag} @{w}×{h}]"
                check(s0["state"] == "closed" and s0["peekH"] is not None and 48 <= s0["peekH"] <= 52,
                      f"{tag2} 닫힘 peek = 48~52px 슬림", str(s0["peekH"]))
                check(s0["pill"] is not None and s0["pill"]["b"] <= h + 0.5 and s0["peek"]["b"] <= h + 0.5,
                      f"{tag2} 닫힘 상태 peek 알약 '1:1 문의' · 핸들 화면 안", str((s0["pill"], s0["peek"])))
                # 시트가 열리면 sheet_open 1회 발화 (__8tEv 스텁)
                pg.evaluate("() => { window.__cap = []; const o = window.__8tEv; window.__8tEv = function(n,p){ window.__cap.push([n, p||{}]); if (typeof o === 'function') return o(n,p); }; }")
                pg.click("#r211Grab")
                pg.wait_for_timeout(620)
                s1 = pg.evaluate(SHEET211_JS)
                check(s1["state"] == "half" and s1["bento"] is not None and s1["bento"]["b"] <= h + 1,
                      f"{tag2} 탭 → 반 열림 벤토 4칸 화면 안", str((s1["state"], s1["bento"])))
                pg.click("#r211Grab")
                pg.wait_for_timeout(620)
                s2 = pg.evaluate(SHEET211_JS)
                check(s2["state"] == "full" and s2["socials"] is not None and s2["socials"]["w"] > 250,
                      f"{tag2} 한 번 더 탭 → 전체 열림 (협업·채널·SNS 5채널)", str((s2["state"], s2["socials"])))
                pg.keyboard.press("Escape")
                pg.wait_for_timeout(420)
                s3 = pg.evaluate(SHEET211_JS)
                check(s3["state"] == "closed", f"{tag2} Esc → 닫힘", str(s3["state"]))
                evs = pg.evaluate("() => (window.__cap || []).filter(h => h[0] === 'sheet_open').map(h => h[1].state)")
                check(len(evs) == 1 and evs[0] == "half", f"{tag2} 시트 열림 1회당 sheet_open 1회 (state=half)", str(evs))
                # 가림 0px — 인트로 시작 버튼 / STEP 선택 버튼이 닫힘 peek 위에 있는지
                pg.evaluate("() => document.getElementById('startBtn').scrollIntoView({block:'center'})")
                pg.wait_for_timeout(350)
                st = pg.evaluate(SHEET211_JS)["start"]
                check(st is not None and st["b"] <= h - 50,
                      f"{tag2} 인트로 시작 버튼이 시트 peek 에 가리지 않음", str(st))
                pg.evaluate("() => document.getElementById('startBtn').click()")
                pg.wait_for_timeout(1100)
                pg.evaluate("() => { const b = document.querySelector('#stepCards .card .tap'); if (b) b.scrollIntoView({block:'center'}); }")
                pg.wait_for_timeout(350)
                s4 = pg.evaluate(SHEET211_JS)
                redo_vis = pg.evaluate("() => { const b = document.getElementById('redoTopBtn'); if (!b) return null; const r = b.getBoundingClientRect(); return {w: Math.round(r.width), display: getComputedStyle(b).display, text: b.innerText.trim()}; }")
                check(redo_vis is not None and redo_vis["w"] > 20 and redo_vis["display"] != "none",
                      f"{tag2} STEP 화면 상단 중앙 '다시하기' 버튼 유지", str(redo_vis))
                pick = s4["pick"]
                check(pick is not None and pick["b"] <= h - 50,
                      f"{tag2} STEP 선택 버튼(.tap)이 시트 peek 에 가리지 않음", str(pick))
                pg.evaluate("() => window.scrollTo(0, document.documentElement.scrollHeight)")
                pg.wait_for_timeout(350)
                s5 = pg.evaluate(SHEET211_JS)
                last_btn = s5["pick"] if s5["pick"] else s5["back"]
                check(s5["back"] is None or (last_btn is not None and last_btn["b"] <= h - 46),
                      f"{tag2} 페이지 맨 아래까지 스크롤해도 마지막 버튼이 peek 위 (가림 0px)", str((s5["pick"], s5["back"])))
                check(len(errs) == 0, f"{tag2} 페이지 에러 0", str(errs[:2]))
                c.close()

        # ---- r21.1: ③ 3모드 A안 (기본=정답 숨김 · 안 고른 2칸 opacity .68 · 시작 버튼 문구 연동) ----
        MODE211_JS = r"""() => {
          const q = s => document.querySelector(s);
          const opts = [...document.querySelectorAll('.mode-opt')];
          return { order: opts.map(o => (o.querySelector('.mo-t') || {}).innerText ? o.querySelector('.mo-t').innerText.trim() : ''),
            checked: opts.map(o => o.getAttribute('aria-checked')),
            opacity: opts.map(o => getComputedStyle(o).opacity),
            border: opts.map(o => getComputedStyle(o).borderTopWidth + ' ' + getComputedStyle(o).borderTopColor),
            checkMark: opts.map(o => getComputedStyle(o, '::after').content),
            ringOnSel: (() => { const r = q('.r216-seg-ring'); const a = opts.find(o => o.getAttribute('aria-checked') === 'true'); if (!r || !a) return false; const rr = r.getBoundingClientRect(), ar = a.getBoundingClientRect(); return Math.abs((rr.x + rr.width / 2) - (ar.x + ar.width / 2)) < 3 && Math.abs(rr.width - ar.width) < 4; })(),
            start: q('#startBtn') ? q('#startBtn').innerText.trim() : null,
            note: q('#modeNote') ? q('#modeNote').innerText.trim() : null };
        }"""
        for path, labels, starts, tag in (
            ("/check/", ["정답 숨김", "사진만 보고", "설명 보며"],
             ["▶ 정답 숨김으로 바로 시작 →", "▶ 사진만 보고 바로 시작 →", "▶ 설명 보며 바로 시작 →"], "/check/"),
            ("/check/en/", ["Blind Check", "Photo Only", "With Guide"],
             ["▶ Start · Blind Check →", "▶ Start · Photo Only →", "▶ Start · With Guide →"], "/check/en/"),
        ):
            c = ctx_new(UA_IPHONE, 390, 844, True)
            pg = c.new_page()
            goto_check(pg, base + path + "?notrack=1&reset=1", None)
            boot_wait(pg)
            pg.wait_for_timeout(250)
            m0 = pg.evaluate(MODE211_JS)
            check(m0["order"] == labels and m0["checked"] == ["true", "false", "false"],
                  f"[r21.1 3모드 {tag}] 순서 = {' · '.join(labels)} · 기본 = 가장 왼쪽 선택", str((m0["order"], m0["checked"])))
            check(m0["opacity"][0] == "1" and m0["opacity"][1] == "0.68" and m0["opacity"][2] == "0.68",
                  f"[r21.1 3모드 {tag}] 안 고른 2칸 opacity .68 · 고른 1칸 1", str(m0["opacity"]))
            # r21.6: 고른 1칸 테두리 = 투명(링이 대신) + r216-seg-ring 슬라이딩 선택 링이 고른 칸을 덮는다
            _b0 = (m0["border"][0] or "").strip()
            check(("transparent" in _b0 or _b0.endswith(", 0)") or _b0.endswith("0)")) and m0.get("ringOnSel") is True,
                  f"[r21.6 3모드 {tag}] 고른 1칸 = 테두리 대신 r216-seg-ring 슬라이딩 링이 덮음", str((m0["border"][0], m0.get("ringOnSel"))))
            check("✓" in (m0["checkMark"][0] or ""), f"[r21.1 3모드 {tag}] 고른 1칸 ✓ 체크 강조", str(m0["checkMark"][0]))
            check(m0["start"] == starts[0], f"[r21.1 3모드 {tag}] 시작 버튼 = '{starts[0]}'", str(m0["start"]))
            for idx, mode in ((1, "photo"), (2, "study"), (0, "blind")):
                pg.evaluate("(m) => document.querySelector('.mode-opt[data-mode=\"' + m + '\"]').click()", mode)
                pg.wait_for_timeout(220)
                mi = pg.evaluate(MODE211_JS)
                check(mi["start"] == starts[idx] and mi["checked"][idx] == "true" and mi["opacity"][idx] == "1",
                      f"[r21.1 3모드 {tag}] '{labels[idx]}' 선택 → 시작 버튼 '{starts[idx]}' 실시간 연동", str((mi["start"], mi["checked"])))
            c.close()

        # ---- r21.1: ④ 순수 6/6 인증 씰 업그레이드 (화면 108px · 글로우 · 스파클 8 · 리본 · 카드 PNG 196 · 겹침 0) ----
        SEAL211_JS = r"""() => {
          const q = s => document.querySelector(s);
          const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return {t:Math.round(b.top), b:Math.round(b.bottom), l:Math.round(b.left), r:Math.round(b.right), w:Math.round(b.width), h:Math.round(b.height)}; };
          return { img: r(q('#resHeroSeal .seal-img')), halo: r(q('#resHeroSeal .seal-halo')),
            sparks: document.querySelectorAll('#resHeroSeal .seal-sparks i').length,
            ribbon: r(q('#resHeroSeal .seal-ribbon')), ribbonTxt: q('#resHeroSeal .seal-ribbon') ? q('#resHeroSeal .seal-ribbon').innerText.trim() : null,
            title: r(q('#resTitle')), fig: r(q('#resHeroFig')), hero: r(q('#resHero')), col: r(q('#resHeroSeal')),
            sealInfo: window.__resultSealInfo || null, docW: document.documentElement.scrollWidth, vw: innerWidth };
        }"""
        for path, code, exp_txt, tag in (("/check/", "111111", "순수 6/6 인증", "/check/"),
                                         ("/check/en/", "111111", "Pure 6/6 certified", "/check/en/")):
            c = ctx_new(UA_IPHONE, 390, 844, True)
            pg = c.new_page()
            boot_wait_ok = True
            goto_check(pg, base + path + "?notrack=1&r=" + code, None)
            try:
                pg.wait_for_function("() => { const i = window.__resultSealInfo; return !!(i && (i.drawn === true || i.pending === true)); }", timeout=12000)
            except Exception:
                pass
            pg.wait_for_timeout(600)
            sl = pg.evaluate(SEAL211_JS)
            tag3 = f"[r21.1 씰 {tag}]"
            check(sl["img"] is not None and 80 <= sl["img"]["w"] <= 88 and 80 <= sl["img"]["h"] <= 88,
                  f"{tag3} 화면 씰 84px (r21.2c 108→84 · -22%)", str(sl["img"]))
            check(sl["halo"] is None and sl["sparks"] == 0,
                  f"{tag3} 글로우·스파클 0 (r21.2c 번짐 제거)", str((sl["halo"], sl["sparks"])))
            check(sl["ribbonTxt"] == exp_txt and sl["ribbon"] is not None and sl["ribbon"]["w"] <= 92,
                  f"{tag3} 프리미엄 리본 배지 = '{exp_txt}'", str((sl["ribbonTxt"], sl["ribbon"])))
            # 겹침 0 — 씰·리본이 우측 사진과 8px 이상 간격 (겹침 0px)
            check(sl["fig"] is not None and sl["fig"]["l"] - sl["img"]["r"] >= 8 and sl["ribbon"]["r"] <= sl["fig"]["l"] - 2
                  and sl["ribbon"]["t"] >= sl["title"]["b"] - 4 and sl["hero"]["b"] >= sl["ribbon"]["b"] - 1,
                  f"{tag3} 씰·리본이 우측 사진과 간격 ≥8px · 제목 침범 0 · 잘림 0", str((sl["img"], sl["ribbon"], sl["fig"], sl["title"], sl["hero"])))
            check(sl["sealInfo"] and sl["sealInfo"].get("drawn") is True and 140 <= sl["sealInfo"].get("w", 0) <= 165
                  and sl["sealInfo"].get("glow") is False and sl["sealInfo"].get("sparks") == 0
                  and sl["sealInfo"].get("ribbon") is not None,
                  f"{tag3} 카드 PNG 씰 = 156px(-20%) · glow false · sparks 0 · 리본", str(sl["sealInfo"]))
            check(sl["docW"] <= sl["vw"] + 1, f"{tag3} 가로 넘침 0", str((sl["docW"], sl["vw"])))
            c.close()

        # ---- r21.1: ⑥ 추적 — sheet_open · check_start 에 utm_source 병합 (GA 네트워크만 차단 · dataLayer 로컬 확인) ----
        for path, src, tag in (("/check/", "youtube", "/check/"), ("/check/en/", "threads", "/check/en/")):
            c = ctx_new(UA_IPHONE, 390, 844, True)
            pg = c.new_page()
            for pat in ("googletagmanager.com", "google-analytics.com"):
                try:
                    pg.route("**/*" + pat + "/**", lambda route: route.abort())
                except Exception:
                    pass
            goto_check(pg, base + path + "?utm_source=" + src + "&utm_medium=description&utm_campaign=r211", None)
            boot_wait(pg)
            pg.wait_for_timeout(700)
            pg.click("#r211Grab")
            pg.wait_for_timeout(500)
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(250)
            pg.evaluate("() => { const b = document.getElementById('startBtn'); if (b) b.click(); }")
            pg.wait_for_timeout(1200)
            trk = pg.evaluate(r"""() => {
              const out = [];
              (window.dataLayer || []).forEach(a => { try { if (a && a[0] === 'event') { const p = a[2] || {}; out.push({ n: a[1], utm: p.utm_source || null }); } } catch (e) {} });
              return { utm: window.__8tUtm || null, ev: out };
            }""")
            hit = {e["n"]: e["utm"] for e in trk["ev"]}
            check(trk["utm"] and trk["utm"].get("source") == src,
                  f"[r21.1 추적 {tag}] window.__8tUtm = {src} 보존", str(trk["utm"]))
            check(hit.get("sheet_open") == src,
                  f"[r21.1 추적 {tag}] sheet_open 에 utm_source 병합", str(hit.get("sheet_open")))
            check(hit.get("check_start") == src,
                  f"[r21.1 추적 {tag}] check_start 에 utm_source 병합 (이벤트명 버그 수리)", str(hit.get("check_start")))
            c.close()

        # ---- r21.2 ⑦: 홈 3모드 선택 카드 (IMG_7237 패턴 · 정본 사진 아래 · 빨간 버튼 위) · 390×670/844 0스크롤 · CTA 문구/href 연동 ----
        HOME_MODE_JS = r"""() => {
          const q = s => document.querySelector(s);
          const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return {t:Math.round(b.top), b:Math.round(b.bottom), h:Math.round(b.height), w:Math.round(b.width), l:Math.round(b.left), rr:Math.round(b.right)}; };
          const sh = q('#sheet'), card = q('#homeCheckCard'), photo = q('#homePhotoCard');
          return { vh: innerHeight, docH: document.documentElement.scrollHeight, vw: innerWidth, docW: document.documentElement.scrollWidth,
            row: r(q('#homeModeRow')), cards: [...document.querySelectorAll('.hmc')].map(r),
            badges: [...document.querySelectorAll('.hmc')].map(b => [...b.querySelectorAll('.hmc-badge')].map(x => x.textContent.trim())),
            names: [...document.querySelectorAll('.hmc .hmc-t')].map(b => b.textContent.trim()),
            subs: [...document.querySelectorAll('.hmc .hmc-s')].map(b => b.textContent.trim()),
            checked: [...document.querySelectorAll('.hmc')].map(b => b.getAttribute('aria-checked')),
            radio: [...document.querySelectorAll('.hmc')].map(b => getComputedStyle(b.querySelector('.hmc-radio')).backgroundColor),
            hint: q('#homeModeHint') ? q('#homeModeHint').textContent.trim() : null,
            hintOver: q('#homeModeHint') ? q('#homeModeHint').scrollWidth - q('#homeModeHint').clientWidth : null,
            photo: r(photo), cta: r(q('.ccta')), ctaText: q('#homeCtaLabel') ? q('#homeCtaLabel').textContent.trim() : null,
            href: card ? card.getAttribute('href') : null, photoHref: photo ? photo.getAttribute('href') : null,
            sheetTop: sh ? Math.round(sh.getBoundingClientRect().top) : null, resume: r(q('#resumeCheck')) };
        }"""
        MODE_EXPECT = (("blind", "정답 숨김으로 · 6단계 자가진단 시작", "정답을 숨긴 A/B 선택 · 6단계 후 정체 공개"),
                       ("photo", "사진만 보고 · 6단계 자가진단 시작", "사진만 보고 A·B 선택 · 설명은 설명 보기로 펼침 · 6단계 후 공개"),
                       ("study", "설명 보며 · 6단계 자가진단 시작", "1번 원플레인 · 2번 투플레인 설명과 함께 비교"))
        for w, h in ((390, 670), (390, 844)):
            c = ctx_new(UA_IPHONE, w, h, True)
            pg = c.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
            goto_check(pg, base + "/?notrack=1&instant=1", None)
            pg.wait_for_timeout(900)
            m = pg.evaluate(HOME_MODE_JS)
            tag = f"[r21.2 ⑦ 홈 @390×{h}]"
            check(m["badges"] == [["추천", "보통"], ["어려움"], ["쉬움"]],
                  f"{tag} 난이도 배지 = 추천·보통 / 어려움 / 쉬움", str(m["badges"]))
            check(m["names"] == ["정답 숨김", "사진만 보고", "설명 보며"] and m["subs"] == ["A·B 정체 숨김", "사진으로만 비교", "원플·투플 비교"]
                  and m["checked"] == ["true", "false", "false"] and m["radio"][0] == "rgb(143, 18, 22)" and m["radio"][1] == "rgb(255, 255, 255)",
                  f"{tag} 3카드 = 정답 숨김(기본 ✓ 크림슨) · 사진만 보고 · 설명 보며 + 1줄 설명", str((m["names"], m["subs"], m["checked"], m["radio"])))
            check(m["cards"] and len(m["cards"]) == 3 and len(set(cc["t"] for cc in m["cards"])) == 1 and 56 <= m["cards"][0]["h"] <= 74,
                  f"{tag} 카드 3장 한 줄 정렬 · 슬림 높이 56~74px", str(m["cards"]))
            check(m["photo"] and m["row"] and m["cta"] and m["photo"]["b"] <= m["row"]["t"] + 0.5 and m["row"]["b"] <= m["cta"]["t"] + 0.5,
                  f"{tag} 위치 = 정본 사진 바로 아래 · 빨간 시작 버튼 바로 위", str((m["photo"], m["row"], m["cta"])))
            check(m["ctaText"] == "정답 숨김으로 · 6단계 자가진단 시작" and "start=1&mode=blind" in (m["href"] or "")
                  and m["photoHref"] == m["href"] and m["hint"] == MODE_EXPECT[0][2] and m["hintOver"] == 0,
                  f"{tag} CTA = '정답 숨김으로 · 6단계 자가진단 시작' · href ?start=1&mode=blind · 1줄 요약 잘림 0",
                  str((m["ctaText"], m["href"], m["hint"], m["hintOver"])))
            scroll_ok = m["docH"] <= h + 1 and m["cta"] and m["cta"]["b"] <= (m["sheetTop"] or h) - 2
            resume_ok = (m["resume"] is None or m["resume"]["h"] == 0) or (m["sheetTop"] and m["resume"]["b"] <= m["sheetTop"] - 1)
            check(scroll_ok and resume_ok and m["docW"] <= w + 1,
                  f"{tag} 한 화면 0스크롤 · peek 50px·이어보기 바 포함 잘림·겹침 0px", str((m["docH"], m["cta"], m["sheetTop"], m["resume"])))
            for mode, cta, hint in MODE_EXPECT:
                pg.click(f'.hmc[data-mode="{mode}"]')
                pg.wait_for_timeout(180)
                mi = pg.evaluate(HOME_MODE_JS)
                check(mi["ctaText"] == cta and mi["hint"] == hint and f"mode={mode}" in (mi["href"] or "") and mi["photoHref"] == mi["href"]
                      and mi["checked"] == ["true" if mode == "blind" else "false",
                                            "true" if mode == "photo" else "false",
                                            "true" if mode == "study" else "false"],
                      f"{tag} '{mode}' 선택 → CTA '{cta}' · href mode={mode} · 요약 1줄 연동", str((mi["ctaText"], mi["href"], mi["checked"])))
                pg.goto(base + "/check/?start=1&mode=" + mode + "&notrack=1&reset=1", wait_until="load", timeout=60000)
                boot_wait(pg)
                pg.wait_for_timeout(700)
                mv = pg.evaluate("""() => { const q=s=>document.querySelector(s);
                  const st = q('#screen-step'), intro = q('#screen-intro');
                  return { stepHidden: st ? st.hidden : null, stepNo: q('#stepNo') ? q('#stepNo').textContent.trim() : null,
                    mode: [...document.querySelectorAll('.mode-opt')].filter(b => b.getAttribute('aria-checked') === 'true').map(b => b.getAttribute('data-mode')),
                    tap: q('#stepCards .card .tap') ? q('#stepCards .card .tap').innerText.trim() : null }; }""")
                check(mv["stepHidden"] is False and mv["stepNo"] == "01" and mode in mv["mode"] and mv["tap"] in ("1번 선택 →", "2번 선택 →"),
                      f"{tag} ?start=1&mode={mode} → 인트로 건너뛰고 STEP 01 (모드 적용 · '1번/2번 선택 →')", str(mv))
                pg.goto(base + "/?notrack=1&instant=1", wait_until="load", timeout=60000)
                pg.wait_for_timeout(700)
            check(len(errs) == 0, f"{tag} 페이지 에러 0", str(errs[:2]))
            c.close()

        # ---- r21.2 ①: 홈 'STEP 03부터 이어하기 →' (미완료 진행 데이터) ----
        for w, h in ((390, 670), (390, 844)):
            c = ctx_new(UA_IPHONE, w, h, True,
                        "try { localStorage.setItem('8tongolf_check_saved_state_v1', JSON.stringify({v:1,screen:'step',state:['one','two',null,null,null,null],confidence:[null,null,null,null,null,null],cur:2,stepSwap:[false,false,false,false,false,false],testMode:'blind',ts:Date.now()})); } catch(e){}")
            pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
            goto_check(pg, base + "/?notrack=1&instant=1", None)
            pg.wait_for_timeout(800)
            rb = pg.evaluate("""() => { const e = document.getElementById('resumeCheck'); if (!e) return null; const b = e.getBoundingClientRect();
              return { hidden: e.hidden, txt: e.innerText.replace(/\\s+/g, ' ').trim(), href: e.getAttribute('href'), h: Math.round(b.height), b: Math.round(b.bottom),
                sheetTop: Math.round(document.getElementById('sheet').getBoundingClientRect().top), docH: document.documentElement.scrollHeight, vh: innerHeight }; }""")
            check(rb and rb["hidden"] is False and rb["txt"].startswith("STEP 03부터 이어하기") and rb["txt"].endswith("→") and rb["href"] == "/check/"
                  and rb["b"] <= rb["sheetTop"] - 1 and rb["docH"] <= h + 1,
                  f"[r21.2 ① 홈 @390×{h}] 미완료 진행 → 'STEP 03부터 이어하기 →' · 시트 위 표시 · 0스크롤", str(rb))
            check(len(errs) == 0, f"[r21.2 ① 홈 @390×{h}] 페이지 에러 0", str(errs[:2]))
            c.close()

        # ---- r21.1c: 혼합형 '빈 인증 슬롯' 실루엣 (5:1 · 4:2 · 3:3) ----
        MIXED_SLOT_JS = r"""() => {
          const q = s => document.querySelector(s);
          const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return {t:Math.round(b.top), b:Math.round(b.bottom), l:Math.round(b.left), r:Math.round(b.right), w:Math.round(b.width), h:Math.round(b.height)}; };
          return { ghost: r(q('#resHeroSeal .seal-ghost')), img: r(q('#resHeroSeal .seal-img')),
            ribbon: r(q('#resHeroSeal .seal-ribbon')), ribbonTxt: q('#resHeroSeal .seal-ribbon') ? q('#resHeroSeal .seal-ribbon').innerText.trim() : null,
            ribbonStyle: q('#resHeroSeal .seal-ribbon') ? getComputedStyle(q('#resHeroSeal .seal-ribbon')).borderStyle : null,
            info: window.__resultSealInfo || null, noSeal: q('#resHero') ? q('#resHero').classList.contains('no-seal') : null,
            fig: r(q('#resHeroFig')), title: r(q('#resTitle')) };
        }"""
        for path, tag in (("/check/", "/check/"), ("/check/en/", "/check/en/")):
            for code, ko_txt, en_txt in (("111112", "인증 대기 · 1단계 남음", "PENDING · 1 STEP LEFT"),
                                         ("111122", "인증 대기 · 2단계 남음", "PENDING · 2 STEPS LEFT"),
                                         ("111222", "인증 대기 · 방향 선택 전", "PENDING · SPLIT 3:3")):
                exp = ko_txt if tag == "/check/" else en_txt
                c = ctx_new(UA_IPHONE, 390, 844, True)
                pg = c.new_page()
                goto_check(pg, base + path + "?notrack=1&r=" + code, None)
                try:
                    pg.wait_for_function("() => { const i = window.__resultSealInfo; return !!(i && i.pending === true); }", timeout=12000)
                except Exception:
                    pass
                pg.wait_for_timeout(500)
                mx = pg.evaluate(MIXED_SLOT_JS)
                t3 = f"[r21.1c 혼합 {tag} {code[:3]}:{code[3:]}]"
                check(mx["ghost"] is not None and mx["img"] is None and 80 <= mx["ghost"]["w"] <= 88,
                      f"{t3} 순수 씰과 같은 크기(84px) 빈 실루엣", str(mx["ghost"]))
                check(mx["ribbonTxt"] == exp, f"{t3} 대기 문구 = '{exp}'", str(mx["ribbonTxt"]))
                check(mx["ribbonStyle"] == "dashed", f"{t3} 점선 리본", str(mx["ribbonStyle"]))
                check(mx["info"] and mx["info"].get("pending") is True and 140 <= mx["info"].get("w", 0) <= 165
                      and mx["info"].get("ribbon") is not None,
                      f"{t3} 카드 PNG 도 같은 좌표에 빈 슬롯(점선 리본)", str(mx["info"]))
                check(mx["noSeal"] is False and mx["ribbon"]["r"] <= mx["fig"]["l"] - 2,
                      f"{t3} 씰 칸 유지 · 사진 침범 0px", str((mx["noSeal"], mx["ribbon"], mx["fig"])))
                c.close()
            # 순수는 그대로 찬란하게 (회귀 0)
            c = ctx_new(UA_IPHONE, 390, 844, True)
            pg = c.new_page()
            goto_check(pg, base + path + "?notrack=1&r=111111", None)
            pg.wait_for_timeout(2400)
            mx = pg.evaluate(MIXED_SLOT_JS)
            check(mx["img"] is not None and mx["ghost"] is None and mx["info"] and mx["info"].get("drawn") is True,
                  f"[r21.1c 순수 {tag}] 순수 6/6 씰은 그대로 (실루엣 0)", str((mx["img"], mx["ghost"])))
            c.close()

        # ---- r21 홈: 무대 글씨 실측 (승인 시안 값) ----
        c = ctx_new(UA_IPHONE, 390, 844, True)
        pg = c.new_page()
        goto_check(pg, base + "/?notrack=1", None)
        pg.wait_for_timeout(1000)
        fh = pg.evaluate("""() => { const fs = s => { const e = document.querySelector(s); return e ? parseFloat(getComputedStyle(e).fontSize) : null; };
          return { h1: fs('.cover-h1'), deck: fs('.cover-deck'), figTab: fs('.fig-tab'), cmeta: fs('.cmeta'), cta: fs('.ccta'), peek: fs('.peek-title') }; }""")
        check(fh["h1"] is not None and fh["h1"] >= 21 and fh["cta"] is not None and fh["cta"] >= 15
              and fh["figTab"] is not None and fh["figTab"] >= 13 and fh["deck"] is not None and fh["deck"] >= 11
              and fh["peek"] is not None and fh["peek"] >= 12,
              "[r21 홈] 무대 글씨 실측 = 제목 ≥21 · 빨간 CTA ≥15 · 정본 탭 ≥13 · 덱 ≥11 · 시트 핸들 ≥12", str(fh))
        c.close()

        for key, path, locale in (("ko", "/check/", "ko-KR"), ("en", "/check/en/", "en-US")):
            c = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale=locale, user_agent=UA_IPHONE, is_mobile=True, has_touch=True)
            c.add_init_script(INIT)
            pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            goto_check(pg, base + path + "?notrack=1&reset=1&story=0")
            boot_wait(pg)
            pg.wait_for_timeout(300)
            intro = pg.evaluate("""() => { const fs = s => { const e = document.querySelector(s); return e ? parseFloat(getComputedStyle(e).fontSize) : null; };
              const sels = ['.credit-line', '.mg-badge', '.mode-note', '.start-sub', '.fig-cap', '.mode-opt .mo-t', '.mode-opt .mo-s'];
              const o = {}; sels.forEach(s => o[s] = fs(s));
              o.docW = document.documentElement.scrollWidth; return o; }""")
            check(all(intro[s] is not None and intro[s] >= 14 for s in ('.credit-line', '.mg-badge', '.mode-note', '.start-sub', '.fig-cap', '.mode-opt .mo-t', '.mode-opt .mo-s')),
                  f"[r19 {key}] 인트로 읽기 글씨 실측 ≥ 14px", str(intro))
            check(intro["docW"] <= 390, f"[r19 {key}] 인트로 가로 넘침 0", str(intro["docW"]))
            pg.click("#startBtn", timeout=15000)
            pg.wait_for_timeout(600)
            st = pg.evaluate("""() => { const fs = e => e ? parseFloat(getComputedStyle(e).fontSize) : null; const q = s => document.querySelector(s);
              const pts = [...document.querySelectorAll('#stepCards .pt')].map(fs);
              const kws = [...document.querySelectorAll('#stepCards .pt .r19-kw')];
              const txt = [...document.querySelectorAll('#stepCards .pt')].map(e => e.textContent);
              const fh = q('#flowHintTxt');
              return { pts: pts, three: fs(q('#stepThree')), under: fs(q('.under-hint')), tg: fs(q('#stepGuide .tg-txt') || q('.tg-txt')),
                fhTxt: fs(fh), fhLeft: fs(q('#flowHintLeft')), kwN: kws.length, kwW: kws.length ? getComputedStyle(kws[0]).fontWeight : null,
                kwTxt: kws.map(e => e.textContent), ptText: txt,
                fhOver: fh ? [fh.scrollWidth, fh.clientWidth] : null, docW: document.documentElement.scrollWidth,
                storyN: document.querySelectorAll('#stepCards .r19-story').length,
                storyHidden: [...document.querySelectorAll('#stepCards .r19-story')].every(e => e.hidden) }; }""")
            check(len(st["pts"]) >= 2 and all(v >= 14.5 for v in st["pts"]),
                  f"[r19 {key} STEP] 카드 비교 불릿 computed ≥ 14.5px", str(st["pts"]))
            check(all(v is not None and v >= 14 for v in (st["three"], st["tg"], st["fhTxt"], st["fhLeft"])) and st["under"] is not None and 11.5 <= st["under"] <= 14.5,
                  f"[r19 {key} STEP] 3초 구분·터치 안내·흐름 힌트 ≥ 14px · 하단 안내 = r21.2g 1줄 12px",
                  str({k: st[k] for k in ("three", "under", "tg", "fhTxt", "fhLeft")}))
            check(st["kwN"] >= 4 and st["kwW"] == "800",
                  f"[r19 {key} STEP] 카드 비교 포인트 핵심 단어 굵게(.r19-kw) ≥ 4개 · font-weight 800",
                  f"n={st['kwN']} w={st['kwW']} {st['kwTxt'][:4]}")
            check(all(k in "".join(st["ptText"]) for k in st["kwTxt"]) and st["kwN"] > 0,
                  f"[r19 {key} STEP] 굵게 표시한 단어는 기존 문구 그대로(문구 변경 0)", str(st["kwTxt"][:3]))
            check(st["fhOver"] and st["fhOver"][0] <= st["fhOver"][1] + 1 and st["docW"] <= 390,
                  f"[r19 {key} STEP] 흐름 힌트 잘림 0 · 가로 넘침 0", str((st["fhOver"], st["docW"])))
            check(st["storyN"] == 0, f"[r19 {key} STEP] r21.4 스토리 게이지 완전 삭제 (.r19-story 0건)", str(st["storyN"]))
            check(len(errs) == 0, f"[r19 {key} 글씨] 콘솔/페이지 에러 0", str(errs[:2]))
            c.close()

        # ---- r19: pdf.html 최상단 고정 📥 PDF 파일 저장 버튼 (390×844 · share stub / 폴백 / PC) ----
        c = ctx_new(UA_IPHONE, 390, 844, True, PDF_SHARE_STUB)
        pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        goto_check(pg, base + "/pdf.html?notrack=1", None)
        pg.wait_for_function("() => window.__r19Pdf && window.__r19Pdf.ready", timeout=15000)
        p0 = pg.evaluate(r"""() => { const q = s => document.querySelector(s); const b = q('#r19PdfSaveBtn'), bar = q('#r19PdfBar'), back = q('#r19PdfBackBtn');
          const r = e => { const x = e.getBoundingClientRect(); return { x: Math.round(x.x), y: Math.round(x.y), w: Math.round(x.width), h: Math.round(x.height), bottom: Math.round(x.bottom) }; };
          return { btn: b ? r(b) : null, bar: bar ? r(bar) : null, back: back ? r(back) : null, btnText: b ? b.innerText.replace(/\s+/g, ' ').trim() : null,
            backText: back ? back.innerText.replace(/\s+/g, ' ').trim() : null, note: (q('#r19PdfSaveNote') || {}).innerText || null,
            pos: bar ? getComputedStyle(bar).position : null, bg: b ? getComputedStyle(b).backgroundColor : null,
            fileReady: window.__r19Pdf.ready, canShare: window.__r19Pdf.canShare, name: window.__r19Pdf.name }; }""")
        check(p0["btn"] and p0["btn"]["h"] >= 48 and p0["btn"]["w"] >= 180 and "PDF 파일 저장" in (p0["btnText"] or ""),
              "[r19 pdf.html] 최상단 📥 PDF 파일 저장 버튼 · min-height ≥ 48px", str(p0["btn"]))
        check(p0["pos"] == "sticky" and p0["bar"] and p0["bar"]["y"] == 0 and p0["bg"] == "rgb(137, 202, 220)",
              "[r19 pdf.html] 저장 바 sticky top 0 · 스카이 #89CADC 버튼", str((p0["pos"], p0["bar"], p0["bg"])))
        check("돌아가기" in (p0["backText"] or "") and p0["back"] and p0["back"]["h"] >= 44 and p0["back"]["x"] < (p0["btn"]["x"] + 1),
              "[r19 pdf.html] ← 돌아가기 버튼이 저장 버튼 왼쪽", str((p0["backText"], p0["back"], p0["btn"])))
        check(p0["fileReady"] and p0["canShare"] and p0["name"] == "8TONGOLF_4p_Guide.pdf",
              "[r19 pdf.html] 로드 직후 PDF 미리 fetch 완료(File 8TONGOLF_4p_Guide.pdf · canShare true)", str((p0["fileReady"], p0["canShare"], p0["name"])))
        check("파일에 저장" in (p0["note"] or ""), "[r19 pdf.html] 1줄 안내 = 누르면 '파일에 저장' 창이 떠요", str(p0["note"]))
        pg.evaluate("() => window.scrollTo(0, 900)")
        pg.wait_for_timeout(250)
        sy = pg.evaluate("() => { const b = document.getElementById('r19PdfBar').getBoundingClientRect(); const bt = document.getElementById('r19PdfSaveBtn').getBoundingClientRect(); return { barY: Math.round(b.y), btnTop: Math.round(bt.y), btnBottom: Math.round(bt.bottom), vh: innerHeight }; }")
        check(sy["barY"] == 0 and sy["btnTop"] >= 0 and sy["btnBottom"] <= sy["vh"],
              "[r19 pdf.html] 스크롤 900px 뒤에도 저장 바가 화면 최상단에 고정(sticky)", str(sy))
        pg.click("#r19PdfSaveBtn")
        pg.wait_for_timeout(300)
        calls = pg.evaluate("() => window.__shareCalls")
        check(len(calls) == 1 and calls[0]["n"] == 1 and calls[0]["name"] == "8TONGOLF_4p_Guide.pdf"
              and calls[0]["type"] == "application/pdf" and calls[0]["title"] == "8TONGOLF 4쪽 가이드" and calls[0]["size"] > 1000000,
              "[r19 pdf.html] 📥 탭 → navigator.share({files:[PDF File]}) 즉시 호출(파일에 저장 시트)", str(calls))
        note2 = pg.evaluate("() => document.getElementById('r19PdfSaveNote').innerText")
        check("저장" in note2, "[r19 pdf.html] 공유 호출 뒤 안내 문구 갱신", str(note2))
        check(len(errs) == 0, "[r19 pdf.html] 콘솔/페이지 에러 0", str(errs[:2]))
        c.close()

        # 폴백: navigator.share 없는 브라우저 → <a download> 로 PDF 저장 + 공유(□↑) 안내
        c = ctx_new(UA_IPHONE, 390, 844, True)
        pg = c.new_page(); dl = []
        pg.on("download", lambda d: dl.append(d.suggested_filename))
        # r20 — PDF_URL 절대 HTTPS 로 변경(로컬 127.0.0.1 에선 교차 출처라 download 속성이 무시됨) → 앵커 클릭 기록으로 검증
        pg.add_init_script("""(() => { window.__aClicks = []; const _c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { try { if (this.download) window.__aClicks.push({ name: this.download, href: String(this.href || '') }); } catch (e) {} try { _c.call(this); } catch (e) {} }; })();""")
        goto_check(pg, base + "/pdf.html?notrack=1", None)
        pg.wait_for_function("() => window.__r19Pdf && window.__r19Pdf.ready", timeout=15000)
        pg.wait_for_timeout(200)
        note_fb = pg.evaluate("() => document.getElementById('r19PdfSaveNote').innerText")
        pg.click("#r19PdfSaveBtn")
        pg.wait_for_timeout(900)
        ac_fb = pg.evaluate("() => window.__aClicks || []")
        ok_ac = any(x["name"] == "8TONGOLF_4p_Guide.pdf" and x["href"].endswith("/check/assets/8tongolf-swing-guide-4p.pdf?v=20261230r2145") for x in ac_fb)
        check("공유(□↑)" in note_fb and (any(n == "8TONGOLF_4p_Guide.pdf" for n in dl) or ok_ac),
              "[r19 pdf.html·폴백] share 미지원 → <a download> 로 PDF 저장(절대 HTTPS URL) + '공유(□↑) → 파일에 저장' 안내", f"note={note_fb} dl={dl} a={ac_fb[:1]}")
        c.close()

        # PC 1440×900: 저장 바·버튼 존재 + 48px 이상
        c = ctx_new(None, 1440, 900, False)
        pg = c.new_page()
        goto_check(pg, base + "/pdf.html?notrack=1", None)
        pg.wait_for_timeout(600)
        pc = pg.evaluate("""() => { const q = s => document.querySelector(s); const b = q('#r19PdfSaveBtn'), bar = q('#r19PdfBar');
          const r = e => { const x = e.getBoundingClientRect(); return { x: Math.round(x.x), y: Math.round(x.y), w: Math.round(x.width), h: Math.round(x.height) }; };
          return { btn: b ? r(b) : null, bar: bar ? r(bar) : null, pos: bar ? getComputedStyle(bar).position : null, docW: document.documentElement.scrollWidth }; }""")
        check(pc["btn"] and pc["btn"]["h"] >= 48 and pc["pos"] == "sticky" and pc["docW"] <= 1440,
              "[r19 pdf.html PC 1440] 저장 버튼 ≥ 48px · sticky 바 · 가로 넘침 0", str(pc))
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
