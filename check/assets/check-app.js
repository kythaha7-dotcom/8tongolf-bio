/* 8tongolf.com/check/ 외부 스크립트 (본문 1/2 — main app + result-fx + 보조 · 2026-12-27 · check/index.html 인라인 <script> 블록 11개를 문서 순서 그대로 외부화)
   v4(2026-12-27): STEPS(01~06) · VER_3L(동작·체크·주의) · VER_DIFF 를 정본 SWING_CANON_20261227.md 기준 1:1 대조로 리라이트 (동작 맨 앞 굵은 핵심 1포인트 kp) */

(function () {
  "use strict";

  /* 외부 공개용 정적 페이지 · 서버·개인정보 없음 */
  var SITE_URL = "https://8tongolf.com/check/";
  var LINKS = {
    yt: "https://www.youtube.com/@8TonGolf/join",
    ig: "https://www.instagram.com/8tongolf/",
    kakao: "https://open.kakao.com/o/sTO6vx6e",
    linktree: "https://8tongolf.com/"
  };
  /* 카드 하단 구석 초소형 빌드 각인 — 다음 업데이트 때 숫자만 바꿔 준다 (2026-12-25 사용자 #107635·#107644·#107655·#107658) */
  var CARD_BUILD_TAG = "r261225";
  try { window.__8tBuildTag = CARD_BUILD_TAG; } catch (e) {}
  var PLANE = { one: "원플레인", two: "투플레인" };
  var PLANE_KEY = { one: "1번", two: "2번" };
  var PLANE_EN = { one: "One", two: "Two" };
  /* 2026-12-28 r2 — 릴리스 표기: 본문은 쉬운 말, 영문 정식 용어는 아래 보조 줄(.rel-en)로 분리
     문자열 안 구분자 "||" 앞 = 본문(쉬운 말) · 뒤 = 보조 영문 줄 */
  var REL_SEP = "||";
  function relSplit(s) { s = String(s == null ? "" : s); var i = s.indexOf(REL_SEP); return i < 0 ? [s, ""] : [s.slice(0, i), s.slice(i + 2)]; }
  function relMain(s) { return oxPlain(relSplit(s)[0]); }
  function relText(s) { var p = relSplit(s); var m = oxPlain(p[0]); return p[1] ? m + " (" + p[1] + ")" : m; }
  function relHtml(s) { var p = relSplit(s); return esc(p[0]).replace(/\|/g, '<br>') + (p[1] ? '<span class="rel-en">' + esc(p[1]).replace(/\|/g, '<br>') + '</span>' : ''); } /* r21.2g — '|' = 강제 줄바꿈(어절 고아 줄 0) */
  /* 2026-12-28 r3 — STEP 03 O/X: 문자열의 'O:' / 'X:' 마커를 색 배지(.oxb)로 분리.
     HTML 은 배지(.oxb) + 새 줄(.oxseg/.oxrow), 플레인 텍스트·캔버스는 oxPlain → "(O) … (X) …" */
  function oxHas(s) { return /(^| · )[OX]:/.test(String(s == null ? "" : s)); }
  function oxBadge(m) { return '<span class="oxb ox-' + (m === "O" ? "o" : "x") + '">' + m + '</span>'; }
  function oxPlain(s) { return String(s == null ? "" : s).replace(/(^| · )O:/g, "$1(O) ").replace(/(^| · )X:/g, "$1(X) "); }
  function oxMainHtml(main) {
    var segs = String(main).split(" · "), out = [], buf = [];
    function flush() { if (buf.length) { out.push('<span class="oxp">' + esc(buf.join(" · ")) + '</span>'); buf = []; } }
    segs.forEach(function (seg) {
      var m = /^([OX]):(.*)$/.exec(seg);
      if (m) { flush(); out.push('<span class="oxseg ox-' + (m[1] === "O" ? "o" : "x") + '">' + oxBadge(m[1]) + '<span class="oxtx">' + esc(m[2]) + '</span></span>'); }
      else buf.push(seg);
    });
    flush();
    return out.join("");
  }
  function oxHtml(s) { var p = relSplit(s); return oxHas(p[0]) ? oxMainHtml(p[0]) + (p[1] ? '<span class="rel-en">' + esc(p[1]) + '</span>' : '') : relHtml(s); }
  /* r19 (2026-12-29) — 카드 비교 포인트 핵심 차이 1~2단어만 굵게 (기존 문구 그대로 · 단어만 <strong class="r19-kw"> 로 감쌈) */
  var R19_KWS = [
    "정면 일자", "넓은 스탠스", "우측 기울임", "좁은 스탠스",
    "손 두덩이 먼저", "헤드 약간 닫힘", "헤드 먼저", "살짝 열림",
    "손 두덩이 등 뒤", "오른어깨 바깥선 기준", "오른귀~오른어깨", "오른어깨선 위쪽~귀", "레이오프", "크로스오버",
    "구심력", "왼골반 뒤로", "원심력", "우→좌 체중 이동", "왼쪽 벽",
    "인투인", "페이드", "인아웃(1시)", "드로우",
    "낮게 안쪽 감김", "좌회전 완성", "높게 왼어깨(귀) 위", "시선 공에 오래"
  ];
  function r19Mark(html) {
    var s = String(html == null ? "" : html);
    for (var i = 0; i < R19_KWS.length; i++) {
      var kw = esc(R19_KWS[i]);
      var from = 0, idx = -1;
      while (true) {
        var j = s.indexOf(kw, from);
        if (j < 0) break;
        var lt = s.lastIndexOf("<", j), gt = s.lastIndexOf(">", j);
        if (lt <= gt) { idx = j; break; } /* 태그 밖의 본문에서만 */
        from = j + kw.length;
      }
      if (idx >= 0) s = s.slice(0, idx) + '<strong class="r19-kw">' + kw + '</strong>' + s.slice(idx + kw.length);
    }
    return s;
  }
  function rowItHtml(cls, p) {
    var s = String(p == null ? "" : p), m = /^([OX]):(.*)$/.exec(s);
    if (m) return '<span class="' + cls + ' oxrow ox-' + (m[1] === "O" ? "o" : "x") + '">' + oxBadge(m[1]) + '<span class="oxtx">' + r19Mark(relHtml(m[2])) + '</span></span>';
    return '<span class="' + cls + '">' + r19Mark(relHtml(p)) + '</span>';
  }

  /* 6단계 · 실제 동작 사진 24장(4:5 블러 최종본 · 720×900 · 정면·측면) + PDF 4쪽 혼합 미스/미스 사전 그대로 */
  var STEPS = [
    {
      n: 1, day: "실제 동작 사진 · 01", name: "어드레스",
      q: "정면에서 봤을 때, <b>척추는 어떤 각도로</b> 서 있고 <b>상체는 얼마나 숙였습니까?</b>",
      three: "정면 영상에서 척추 기울기와 상체 숙인 각도",
      one: {
        metaphor: "", img: "assets/step1_side_op.jpg", altImg: "assets/step1_front_op.jpg",
        pts: ["정면 일자로 서고 허리를 깊게 숙인다 · 어깨회전 감각은 물레방아", "넓은 스탠스로 무게중심을 낮춰 강한 회전을 안정시킨다", "왼발 끝을 목표 쪽으로 연다 (코일 빠른 생성 · 무릎 보호 · 좌회전)", "공은 발에서 조금 멀다 · 상체 숙임 35~45° 범위"],
        pts2: ["정면 일자 · 허리 숙임 깊게", "넓은 스탠스 · 왼발 오픈"]
      },
      two: {
        metaphor: "", img: "assets/step1_side_tp.jpg", altImg: "assets/step1_front_tp.jpg",
        pts: ["척추를 우측으로 살짝 기울이고 왼골반을 왼쪽으로 옮긴다 (평면적 · 등지기)", "좁은 스탠스로 중심점을 높여 수직 낙하 위치에너지를 확보한다", "왼발은 닫고 오른발은 살짝 오픈해 뒤로 둔다 (우측 회전 · 인아웃 공간)", "공은 몸 가깝게 · 체중은 오른발 쪽 약 60%"],
        pts2: ["우측 기울임 · 왼골반 왼쪽", "좁은 스탠스 · 왼발 닫음"]
      },
      misses: { one: ["배치기", "뒤땅", "생크"], two: ["엎어치기", "푸시 · 훅"] },
      mix: {
        one: "양어깨가 수평이고 허리를 깊게 숙인 원플레인 어드레스에 팔을 높이 드는 투플레인 스윙을 섞으면 테이크백부터 클럽이 몸 밖으로 빠집니다. 어깨가 도는 면은 물레방아처럼 비스듬히 기울어 도는데 팔은 도끼처럼 위로 올라가니 방향이 정반대입니다. 원플레인 낮은 턴이 투플레인 스윙에 섞이면 다운스윙에서 왼어깨가 올라가며 얼리익스텐션(배치기)이 생깁니다. 배치기 · 뒤땅 · 생크처럼 공과 클럽이 어긋나는 미스가 나기 쉽습니다.",
        two: "우측으로 기울이고 왼골반을 왼쪽으로 옮긴 어드레스에 낮고 깊은 안쪽 스윙을 억지로 시키면 팔이 몸 뒤쪽에 갇히기 쉽습니다. 이 어드레스는 어깨가 평면적으로 돌며 등지는 투플레인의 출발점입니다. 여기에 원플레인의 작은 아크 · 인투인이 섞이면 왼어깨가 안 열려 엎어치기나 앞으로 쏟아지는 동작으로 이어질 수 있고, 푸시 · 훅이 번갈아 나오기 쉽습니다."
      }
    },
    {
      n: 2, day: "실제 동작 사진 · 02", name: "테이크백",
      q: "샤프트가 <b>지면과 평행해지는 순간</b>, 헤드면은 어디를 바라보는 느낌입니까?",
      three: "지면과 평행하는 순간의 헤드면 · 샤프트 방향",
      one: {
        metaphor: "", img: "assets/step2_side_op.jpg", altImg: "assets/step2_front_op.jpg",
        pts: ["손 두덩이가 먼저 출발한다 · 작은 아크로 스웨이를 억제한다", "헤드면은 약간 닫혀 보인다 = 척추각 스퀘어 (왜곡 최소화)", "왼겨드랑이를 밀착하고 오른팔꿈치는 위·뒤로 접는다", "왼팔 윗부분이 가슴을 가로질러 몸 안쪽으로 감긴다"],
        pts2: ["손 두덩이 먼저 · 작은 아크", "헤드 약간 닫힘 =|척추각 스퀘어"]
      },
      two: {
        metaphor: "", img: "assets/step2_side_tp.jpg", altImg: "assets/step2_front_tp.jpg",
        pts: ["헤드가 먼저 출발한다 · 넓은 아크", "헤드면은 지면과 일자(수직) = 살짝 열림 (Twist Release로 닫을 힘 확보)", "오른팔꿈치를 뻗고 우측 이동·스웨이는 허용한다", "팔이 몸 앞에서 위로 올라간다"],
        pts2: ["헤드 먼저 · 넓은 아크", "헤드 지면과 일자 =|살짝 열림"]
      },
      misses: { one: ["갇힘", "엎어치기", "뒤땅", "왼쪽 훅"], two: ["슬라이스", "엎어치기"] },
      mix: {
        one: "손 두덩이로 작게 빼는 원플레인 테이크백에 투플레인의 '헤드 먼저 · 넓은 아크'를 얹으면 아크가 커지고 스웨이가 생겨 클럽이 몸 밖으로 빠집니다. 낮고 깊게 감은 궤도에 '팔을 먼저 내려라'는 투플 방식을 얹어도 클럽 헤드가 몸 뒤에 갇히기 쉽습니다. 그러다 가슴이 멈추고 손으로 만회하면서 엎어치기 · 뒤땅 · 왼쪽 훅이 번갈아 나올 수 있습니다.",
        two: "헤드 먼저 넓은 아크로 빠지는 투플레인 테이크백에 원플레인의 '손 두덩이 먼저 · 작은 아크'와 '가슴을 계속 돌려라'를 얹으면, 팔이 내려오기 전에 어깨가 먼저 덮입니다. 오른어깨가 공 쪽으로 튀어나와 왼쪽으로 출발해 오른쪽으로 크게 휘는 슬라이스나, 급히 손을 돌리는 엎어치기가 나기 쉽습니다."
      }
    },
    {
      n: 3, day: "실제 동작 사진 · 03", name: "백스윙 탑",
      q: "백스윙을 마친 <b>탑에서 클럽과 손은 어디에</b> 있고, <b>샤프트는 어느 방향</b>입니까?",
      three: "백스윙 탑에서 클럽 샤프트 방향 · 손 높이",
      one: {
        metaphor: "", img: "assets/step3_side_op.jpg", altImg: "assets/step3_front_op.jpg",
        pts: ["오른어깨보다 손 두덩이가 등 뒤에 온다 (영상에선 몸 가까이 · '뒤통수 위'는 감각)", "O:샤프트는 레이오프 ~ 타겟 평행 (단일 벡터 회전)", "X:크로스오버", "탑 높이는 오른어깨 바깥선 기준 · 유연성에 따라 위아래 자유 변형 (너무 높이면 투플레인으로 바뀜)", "시각적 회전량은 적어도 코일(장력)이 커진다 (90° 미만 OK)"],
        pts2: ["오른어깨보다|손 두덩이 등 뒤", "오른어깨 바깥선 기준|자유 변형", "O:레이오프 ~ 타겟 평행", "X:크로스오버"]
      },
      two: {
        metaphor: "", img: "assets/step3_side_tp.jpg", altImg: "assets/step3_front_tp.jpg",
        pts: ["손이 오른귀~오른어깨 사이 안쪽에 온다 (오른팔꿈치가 오른가슴 앞 느낌)", "O:샤프트는 크로스오버 ~ 타겟 평행 (인아웃에 유리)", "X:레이오프 (깎아치면 아웃-인 위험)", "탑 높이는 오른어깨선 위쪽~귀 쪽 기준 · 유연성에 따라 위아래 자유 변형 (너무 낮추면 원플레인으로 바뀜)", "등진 자세라 시각적 회전량이 더 크다"],
        pts2: ["오른귀~오른어깨|사이 안쪽", "오른어깨선 위~귀 기준|자유 변형", "O:크로스오버 ~ 타겟 평행", "X:레이오프"]
      },
      misses: { one: ["갇힘", "뒤땅 · 탑볼"], two: ["슬라이스", "엎어치기"] },
      mix: {
        one: "손 두덩이가 등 뒤로 가는 원플레인 탑에 팔을 높이 드는 투플레인 방식을 얹으면 클럽이 몸통 회전면 밖으로 빠지고 어깨면과 팔의 방향이 어긋납니다. 원플레인 낮은 턴이 투플레인 스윙에 섞이면 다운스윙에서 왼어깨가 올라가며 얼리익스텐션(배치기)이 생깁니다. 탑이 흐트러진 채 내려오면 클럽 헤드가 몸 뒤에 갇히거나 뒤땅 · 탑볼로 이어지기 쉽습니다.",
        two: "오른귀~오른어깨 사이 안쪽의 투플레인 탑에 팔을 몸 뒤로 깊게 감는 원플레인 방식을 얹으면 왼팔이 몸 뒤에 갇혀 회전 공간이 줄어듭니다. 투플레인 높은 턴에 원플레인 인투인이 섞이면 왼어깨가 안 열려 엎어치기 · 앞으로 쏟아지는 동작으로 이어집니다. 그 상태로 내려오면 어깨가 먼저 덮여 슬라이스나 급한 손 회전의 엎어치기가 나오기 쉽습니다."
      }
    },
    {
      n: 4, day: "실제 동작 사진 · 04", name: "다운스윙",
      q: "백스윙을 마치고 <b>다운스윙 시작 시</b>, 엉덩이는 어디로 움직입니까?",
      three: "다운스윙 시작 시의 골반 · 제자리 회전 vs 옆 이동",
      one: {
        metaphor: "", img: "assets/step4_side_op.jpg", altImg: "assets/step4_front_op.jpg",
        pts: ["구심력으로 넓게 쓰는 느낌 · 왼발로 지면을 찬다", "오른발은 뒤로 빼고 왼골반은 뒤로 보낸다 (많은 회전 OK)", "왼어깨와 왼쪽이 훨씬 많이 열린다", "체중을 크게 옮기지 않고 제자리에서 몸통 회전이 풀린다 (팽이 · 회전문 · 야구 배트)"],
        pts2: ["구심력 · 왼발 지면 차기", "왼골반 뒤로|왼어깨 많이 열림"]
      },
      two: {
        metaphor: "", img: "assets/step4_side_tp.jpg", altImg: "assets/step4_front_tp.jpg",
        pts: ["원심력으로 그립 끝을 끌고 와 던지는 느낌", "오른발에서 왼발로 체중을 옮긴다 (우→좌)", "왼골반을 왼쪽으로 밀고 왼쪽 벽을 세운다 · 오른 복숭아뼈를 누른다", "원플 대비 왼어깨는 덜 열린다 (등진 상태 유지 · 인아웃)"],
        pts2: ["원심력 · 우→좌 체중 이동", "왼쪽 벽|오른 복숭아뼈 누르기"]
      },
      misses: { one: ["슬라이스", "뒤땅 · 탑볼"], two: ["갇힘", "훅"] },
      mix: {
        one: "높은 투플의 탑에서 골반 이동 없이 제자리에서 몸통만 풀리면, 팔이 내려오기 전에 어깨가 먼저 덮입니다. 공이 왼쪽으로 출발해 오른쪽으로 크게 휘거나(슬라이스), 팔이 지나갈 공간이 줄어 뒤땅 · 탑볼이 나기 쉽습니다. 원플레인 낮은 턴이 투플레인 스윙에 섞이면 다운스윙에서 왼어깨가 올라가며 얼리익스텐션(배치기)이 생깁니다.",
        two: "낮고 깊은 원플의 탑에서 '골반을 옆으로, 팔을 먼저'를 그대로 쓰면, 팔을 더 내려 클럽 헤드가 몸 뒤에 갇힙니다. 공이 오른쪽으로 밀리다가, 그걸 피하려고 손을 급히 돌리면 왼쪽으로 감기는 훅으로 번지기 쉽습니다. 투플레인 높은 턴에 원플레인 인투인이 섞이면 왼어깨가 안 열려 엎어치기 · 앞으로 쏟아지는 동작으로 이어집니다."
      }
    },
    {
      n: 5, day: "실제 동작 사진 · 05", name: "임팩트·팔로스루",
      q: "임팩트 직후, <b>클럽과 손은 어디로</b> 빠져나갑니까?",
      three: "임팩트 직후 클럽·손이 빠져나가는 방향",
      one: {
        metaphor: "", img: "assets/step5_side_op.jpg", altImg: "assets/step5_front_op.jpg",
        pts: ["인투인(in‑to‑in) 궤도 · 손목을 왼손등 쪽으로 접어가는 릴리스||Through Release · 왜곡 없는 릴리스", "왼손목 손등 익스텐션/경첩 · 손목 '고정'이 아닌 릴리스", "릴리스 2가지 가능 · 권장: 손목을 왼손등 쪽으로 접어가는 릴리스(방향 일정 · 큰 훅 방지) / 손목을 왼쪽으로 돌리는 릴리스(거리↑ · 변동폭↑)||2가지 가능 · Through Release 권장 / Twist Release", "페이드를 치는 느낌 (플랫 궤도 훅 위험 제거 · 구분용 기본)", "대표 연습법: 가슴 앞에 공 끼고 몸통 회전"],
        pts2: ["인투인 · 손목을 왼손등 쪽으로|접어가는 릴리스||Through Release · 왜곡 없는 릴리스", "페이드 · 2가지 가능(권장)|큰 훅 방지"]
      },
      two: {
        metaphor: "", img: "assets/step5_side_tp.jpg", altImg: "assets/step5_front_tp.jpg",
        pts: ["인아웃(in-out · 1시) 궤도 · 손목을 왼쪽으로 돌리는 릴리스||Twist Release · 열림→닫힘 필수", "페이스 열림→닫힘을 반드시 써야 한다", "릴리스는 1가지뿐 · 손목을 왼손등 쪽으로 접어가는 릴리스(경첩)는 쓰면 안 된다||Twist Release · 왼손등 접는 릴리스 쓰면 캐스팅·스쿠핑·우측 터짐", "드로우를 치는 느낌", "대표 연습법: 왼어깨 높은 채 등지고 1시로 던지기"],
        pts2: ["인아웃(1시) · 손목을 왼쪽으로|돌리는 릴리스||Twist Release · 열림→닫힘 필수", "드로우 · 1가지뿐"]
      },
      misses: { one: ["갇힘", "엎어치기", "생크"], two: ["엎어치기", "뒤땅 · 탑볼"] },
      mix: {
        one: "인아웃(1시) · 손목을 왼쪽으로 돌리는 릴리스(Twist Release)로 치는 투플레인 스윙에 원플레인의 인투인 · 손목을 왼손등 쪽으로 접어가는 릴리스(Through Release)가 섞이면, 열림→닫힘으로 닫아야 할 페이스를 닫지 못해 공이 오른쪽으로 밀리거나(푸시) 큰 훅으로 번지기 쉽습니다. 05 단계만 원플레인 손목을 왼손등 쪽으로 접어가는 릴리스로 두면 나머지 투플레인 궤도와 어긋나 방향이 일정하지 않습니다.",
        two: "인투인 · 손목을 왼손등 쪽으로 접어가는 릴리스(Through Release)로 치는 원플레인 스윙에 투플레인의 인아웃(1시) · 손목을 왼쪽으로 돌리는 릴리스(Twist Release)가 섞이면, 임팩트에서 손목이 급히 닫히며 큰 훅이 나기 쉽습니다. 팔로 목표선 위를 길게 밀거나 왼손목을 먼저 꺾어 공을 퍼 올리면 인투인 궤도가 끊기고 엎어치기와 뒤땅 · 탑볼로 이어질 수 있습니다.",
      }
    },
    {
      n: 6, day: "실제 동작 사진 · 06", name: "피니시",
      q: "피니시에서 <b>배꼽은 어디를 보고</b>, <b>손은 어디에</b> 있습니까?",
      three: "피니시의 어깨 회전과 손 위치",
      one: {
        metaphor: "", img: "assets/step6_side_op.jpg", altImg: "assets/step6_front_op.jpg",
        pts: ["클럽이 낮게 안쪽으로 감기고 허리는 곧게 선다", "공에 시선을 오래 두지 않는다 → 타겟 쪽으로 빠르게 돌려야 좌회전이 완성된다", "골반보다 왼어깨가 목표 방향으로 충분히 돌고 체중 대부분이 왼발에 실린다", "배꼽이 목표를 보고 어깨가 크게 돌아 목표선 왼쪽을 향한다"],
        pts2: ["낮게 안쪽 감김 · 허리 곧게", "시선 타겟으로 빠르게|→ 좌회전 완성"]
      },
      two: {
        metaphor: "", img: "assets/step6_side_tp.jpg", altImg: "assets/step6_front_tp.jpg",
        pts: ["손이 왼어깨(귀) 위로 높게 · 우측으로 기울어짐", "왼쪽 뒤로 높게 넘어온다", "공에 시선을 오래 바라본다 (등진 채 1시로 던지기)", "오른팔이 왼팔 위로 회전하며 마무리"],
        pts2: ["높게 왼어깨(귀) 위|우측 기울어짐", "시선 공에 오래"]
      },
      misses: { one: ["치킨윙", "훅 · 뒤땅"], two: ["엎어치기", "뒤땅"] },
      mix: {
        one: "몸통이 끝까지 이끄는 원플 피니시에 어깨 회전이 적고 손이 높이 올라오는 마무리가 얹히면, 가슴이 일찍 멈추고 손만 급히 뒤집힙니다. 팔로스루에서 클럽을 목표선 위로 밀게 되어 인투인(in‑to‑in) 방향이 끊기고, 치킨윙이나 훅 · 뒤땅이 나기 쉽습니다.",
        two: "어깨 회전이 적고 손이 높이 올라오는 투플레인 피니시에 원플레인처럼 몸통 회전을 끝까지 밀어붙이거나 손을 안쪽으로 감는 마무리를 얹으면, 팔과 클럽이 지나갈 공간이 줄고 마무리 타이밍이 흔들립니다. 어깨는 멈춘 채 손만 급히 돌리게 되어 엎어치기 · 뒤땅 · 왼쪽 훅이 나기 쉽습니다."
      }
    }
  ];

  var DICT = [
    ["갇힘", "클럽 헤드가 몸 뒤에 남아 팔이 지나갈 공간이 사라집니다."],
    ["엎어치기", "공을 퍼 올리려 손목을 먼저 꺾어 공 맞는 지점이 흔들립니다."],
    ["생크", "클럽의 굽은 부분(힐)에 맞아 공이 오른쪽으로 곧게 튑니다."],
    ["뒤땅 · 탑볼", "클럽 헤드가 바닥에 먼저 닿거나 공 위를 지나갑니다."],
    ["푸시 · 훅", "공이 오른쪽으로 밀리다가 급한 손 회전으로 왼쪽에 감깁니다."],
    ["슬라이스", "어깨가 먼저 열려 왼쪽으로 출발해 오른쪽으로 크게 휩니다."]
  ];
  var DICT_MAP = {};
  DICT.forEach(function (d) { DICT_MAP[d[0]] = d[1]; });

  var state = [null, null, null, null, null, null];
  var cur = 0;
  var lock = false;
  /* r19 (2026-12-29) — 스토리식 진행 게이지 바: 카드 선택 뒤 다음 사진(단계)까지 4.5초 정지 + 터치/누름 일시정지
     (QA 전용 ?story=0 이면 기존 r18 .38s 전환 그대로 — verify_invariants 레거시 플로우가 사용) */
  var R19_STORY_MS = 4500;
  try { if (paramOf("story") === "0") R19_STORY_MS = 380; } catch (e) {}
  var story = { active: false, elapsed: 0, last: 0, raf: 0, timer: 0, pauseAt: 0, ctlHandled: false, userPaused: false, holding: false, token: 0, next: null };
  var fromResult = false;
  var lastCode = "";
  var testMode = "blind"; /* blind | photo | study */
  var stepSwap = [false, false, false, false, false, false];
  var confidence = [null, null, null, null, null, null]; /* sure | unsure | null (선택 사항) */
  var SAVED_STATE_KEY = "8tongolf_check_saved_state_v1"; /* 진단 상태 영구 저장 (2026-12-25) */
  var friendCode = null;   /* ?f= 또는 친구 공유 링크에서 읽은 6자리 코드 */
  var viewingFriend = false; /* ?r= 로 친구 결과를 보는 중 */
  var sessionRecorded = false; /* 이번 진단 1회당 1번만 기록 */
  var suspenseToken = 0;
  var REDUCE_MOTION = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var SHORT_LABELS = ["어드레스", "테이크백", "백스윙 탑", "다운스윙", "임팩트", "피니시"];

  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function paramOf(name) { var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(window.location.search || ""); return m ? decodeURIComponent(m[1]) : null; }
  function gaEv(name, params) { try { if (typeof window.__8tEv === "function") window.__8tEv(name, params); else if (typeof window.gtag === "function") window.gtag("event", name, params || {}); } catch (e) {} }
  function kindShort(kind, o, t) {
    if (kind === "pure-one") return "순수 원플 6/6";
    if (kind === "pure-two") return "순수 투플 6/6";
    return "원플 " + o + " · 투플 " + t;
  }

  var $ = function (id) { return document.getElementById(id); };
  var scrIntro = $("screen-intro"), scrStep = $("screen-step"), scrResult = $("screen-result");
  var toastEl = $("toast"), toastTimer = null;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  /* ── GA4 · result_dwell_bucket (2026-12-25): 결과 화면 체류 10s/30s/60s/120s+ · 결과 타입(oneplane/twoplane/mixed) ── */
  var dwellTimers = [], dwellCode = "", dwellFired = {};
  function clearResultDwell() {
    for (var i = 0; i < dwellTimers.length; i++) { try { clearTimeout(dwellTimers[i]); } catch (e) {} }
    dwellTimers = [];
  }
  function startResultDwell() {
    clearResultDwell();
    if (viewingFriend) return;
    var dd = diagnose();
    var dtype = resultTypeKey(dd);
    var dcode = codeOf();
    if (dwellCode !== dcode) { dwellCode = dcode; dwellFired = {}; }
    var marks = [[10000, "10s"], [30000, "30s"], [60000, "60s"], [120000, "120s+"]];
    for (var mi = 0; mi < marks.length; mi++) {
      (function (bucket, ms) {
        dwellTimers.push(setTimeout(function () {
          if (dwellFired[bucket]) return;
          dwellFired[bucket] = 1;
          gaEv("result_dwell_bucket", { bucket: bucket, type: dtype });
        }, ms));
      })(marks[mi][1], marks[mi][0]);
    }
  }
  function show(name) {
    scrIntro.hidden = name !== "intro";
    scrStep.hidden = name !== "step";
    scrResult.hidden = name !== "result";
    try {
      document.body.classList.toggle("on-intro", name === "intro");
      document.body.classList.toggle("on-step", name === "step");
      document.body.classList.toggle("on-result", name === "result");
    } catch (e) {}
    if (name === "intro") { try { showResumeBanner(); } catch (e) {} try { updateProgressBar(); } catch (e) {} }
    else { try { var _prb = $("progressResumeBar"); if (_prb) _prb.hidden = true; } catch (e) {} }
    try { if (name === "result") startResultDwell(); else clearResultDwell(); } catch (e) {}
    try { saveState(); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2800);
  }
  function allAnswered() {
    for (var i = 0; i < 6; i++) { if (!state[i]) return false; }
    return true;
  }
  function codeOf() {
    return state.map(function (v) { return v === "one" ? "1" : "2"; }).join("");
  }
  function setUrlCode(code) {
    try {
      var params = new URLSearchParams(window.location.search || "");
      if (code) params.set("r", code); else params.delete("r");
      if (friendCode && !viewingFriend) params.set("f", friendCode); else params.delete("f");
      var qs = params.toString();
      window.history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
    } catch (e) {}
  }

  function dictKeysFor(miss) {
    var keys = [];
    if (miss.indexOf("치킨윙") !== -1) return keys;
    if (miss.indexOf("갇힘") !== -1) keys.push("갇힘");
    if (miss.indexOf("엎어치기") !== -1) keys.push("엎어치기");
    if (miss.indexOf("생크") !== -1) keys.push("생크");
    if (miss.indexOf("뒤땅") !== -1 || miss.indexOf("탑볼") !== -1) keys.push("뒤땅 · 탑볼");
    if (miss.indexOf("훅") !== -1 || miss.indexOf("푸시") !== -1) keys.push("푸시 · 훅");
    if (miss.indexOf("슬라이스") !== -1) keys.push("슬라이스");
    return keys;
  }

  /* ── 진단 모드 3종 토글 (블라인드 / 사진만 / 비교 학습) ── */
  function newShuffle() {
    for (var i = 0; i < 6; i++) stepSwap[i] = Math.random() < 0.5;
  }
  newShuffle();
  function updateModeUI() {
    var ids = { blind: "modeBlind", photo: "modePhoto", study: "modeStudy" };
    Object.keys(ids).forEach(function (m) {
      var el = $(ids[m]);
      if (el) el.setAttribute("aria-checked", testMode === m ? "true" : "false");
    });
    var hb = $("how01Blind"), hp = $("how01Photo"), hs = $("how01Study"), note = $("modeNote");
    if (hb) hb.hidden = testMode !== "blind";
    if (hp) hp.hidden = testMode !== "photo";
    if (hs) hs.hidden = testMode !== "study";
    if (note) note.textContent = testMode === "blind"
      ? T("정답을 숨긴 A/B 진단 · 가장 정확 · 6단계 후 정체 공개", "Blind A/B check · most accurate · names revealed after step 6")
      : (testMode === "photo"
        ? T("사진만 보고 A·B 선택 · 가장 빠름 · 6단계 후 정체 공개", "Photos only · fastest · names revealed after step 6")
        : T("1번 One plane · 2번 Two plane을 설명과 함께 비교", "Compare No.1 One plane vs No.2 Two plane with notes"));
    /* r21.1 A안 — 아래 메인 시작 버튼 문구를 고른 모드와 실시간 연동 */
    var sbEl = $("startBtn");
    if (sbEl) {
      var sbKo = testMode === "blind" ? "▶ 정답 숨김으로 바로 시작 →" : (testMode === "photo" ? "▶ 사진만 보고 바로 시작 →" : "▶ 설명 보며 바로 시작 →");
      var sbEn = testMode === "blind" ? "▶ Start · Blind Check →" : (testMode === "photo" ? "▶ Start · Photo Only →" : "▶ Start · With Guide →");
      sbEl.textContent = T(sbKo, sbEn);
      sbEl.setAttribute("data-en", sbEn);
    }
  }
  function setMode(m, fromUser) {
    testMode = (m === "photo" || m === "study") ? m : "blind";
    updateModeUI();
    lsSet("8tg_check_mode", testMode);
    try { if (window.__bootDone) saveState(); } catch (e) {}
    if (fromUser) gaEv("check_mode_select", { mode: testMode });
  }
  (function initMode() {
    var qm = paramOf("mode");
    if (qm === "blind" || qm === "photo" || qm === "study") testMode = qm;
    else { var sv = lsGet("8tg_check_mode", ""); if (sv === "blind" || sv === "photo" || sv === "study") testMode = sv; }
    var tg = $("modeToggle");
    if (tg) tg.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest(".mode-opt") : null;
      if (!b) return;
      setMode(b.getAttribute("data-mode"), true);
    });
    updateModeUI();
  })();

  /* ── step render ── */
  function cardHtml(s, plane, neutral, slot) {
    var o = s[plane];
    var key = PLANE_KEY[plane], en = PLANE_EN[plane], ko = PLANE[plane];
    var label = neutral ? (slot + " 타입") : (key + " " + ko);
    var keyLabel = neutral ? slot : key;
    var ptsArr = (o.pts2 && o.pts2.length) ? o.pts2 : o.pts;
    var pts = ptsArr.map(function (p) { return rowItHtml("pt", p); }).join("");
    var markFile = plane === "one" ? "assets/mark_oneplane.png" : "assets/mark_twoplane.png";
    /* r20 (2026-12-30) — 스토리 진행 바를 별도 흰 박스가 아니라 선택한 카드 사진(.card-shot) 안쪽 오버레이로 통합.
       카드마다 같은 마크업을 넣고 CSS 는 .card.chosen 안에서만 표시한다(선택 전·다음 단계에서는 hidden). */
    var r20Story = '<span class="r19-story" hidden>'
      + '<span class="r19-story-track" aria-hidden="true"><i class="r19-story-fill"></i></span>'
      + '<span class="r19-story-meta">'
      + '<span class="r19-story-cap"><span class="r19-story-sec">4.5</span><span class="r19-story-unit">초</span><span class="r19-story-rest"> · 사진을 잠시 눌러 멈춤</span></span>'
      + '<span class="r19-story-pause" role="button" tabindex="0" aria-label="일시정지" aria-pressed="false">⏸</span>'
      + '</span></span>';
    var shotHtml = o.altImg
      ? '<span class="card-shot has-alt" data-side-src="' + o.img + '" data-front-src="' + o.altImg + '">'
        + '<img class="shot-side" src="' + o.img + '" alt="' + label + ' 실제 ' + esc(s.name) + ' 측면 사진" width="260" height="420" loading="lazy" decoding="async">'
        + '<img class="shot-front" src="' + o.altImg + '" alt="' + label + ' 실제 ' + esc(s.name) + ' 정면 사진" width="260" height="420" loading="lazy" decoding="async">'
        + '<span class="shot-tag" aria-hidden="true">' + (neutral ? slot : key) + '</span>'
        + '<span class="zoom-btn" role="button" tabindex="0" aria-label="사진 크게 보기" title="사진 크게 보기">🔍 크게 보기</span>' + r20Story + '</span>'
      : '<span class="card-shot"><img src="' + o.img + '" alt="' + label + ' 실제 ' + esc(s.name) + ' 동작 사진" width="260" height="420" loading="lazy" decoding="async"><span class="shot-tag" aria-hidden="true">' + (neutral ? slot : key) + '</span><span class="zoom-btn" role="button" tabindex="0" aria-label="사진 크게 보기" title="사진 크게 보기">🔍 크게 보기</span>' + r20Story + '</span>';
    var cls = "card " + plane + (neutral ? " blindcard slot-" + slot.toLowerCase() : "");
    var top = neutral
      ? '<span class="card-top"><span class="key">' + slot + '</span> <span class="plane"><b>타입</b></span></span>'
      : '<span class="card-top"><span class="key">' + key + '</span><img class="mark" src="' + markFile + '" alt="" width="22" height="22" decoding="async"><span class="plane"><b>' + en + '</b> plane</span></span>';
    var photoMode = neutral && testMode === "photo";
    return '<button type="button" class="' + cls + '" data-plane="' + plane + '" aria-label="' + label + (o.metaphor ? ' · ' + esc(o.metaphor) : '') + '">'
      + top
      + (o.metaphor ? '<span class="card-meta"><span class="meta">' + esc(o.metaphor) + '</span></span>' : '')
      + shotHtml
      + (photoMode
        ? '<span class="pts-toggle" role="button" tabindex="0" aria-expanded="false">설명 보기 ▾</span><span class="pts" hidden>' + pts + '</span>'
        : '<span class="pts">' + pts + '</span>')
      + '<span class="tap">' + (plane === "one" ? '1번 선택 →' : '2번 선택 →') + '</span>' /* r21.2f — 3모드 공통 통일 (1번 선택 → / 2번 선택 →) */
      + '<span class="pick">이쪽 선택됨</span>'
      + '<span class="card-sweep" aria-hidden="true"></span>'
      + '</button>';
  }

  function extraHtml(s, neutral, leftP, rightP) {
    if (!s.extra) return "";
    var x = s.extra;
    if (neutral) {
      function fig(pl, slot) {
        return '<figure><div class="t tn"><span>' + slot + ' 타입</span><span class="lab2">DAY 4</span></div>'
          + '<img class="shot2" src="' + (pl === "one" ? x.one : x.two) + '" alt="' + slot + ' 타입 DAY 4 백스윙 탑에서 임팩트 직전 동작 사진" loading="lazy" decoding="async"></figure>';
      }
      return '<details class="extra-box"><summary><span class="boxhd">추가 컷</span><span>' + esc(x.title) + '</span><span class="more">보기 ▾</span></summary>'
        + '<div class="extra-grid">' + fig(leftP, "A") + fig(rightP, "B") + '</div></details>';
    }
    return '<details class="extra-box"><summary><span class="boxhd">추가 컷</span><span>' + esc(x.title) + '</span><span class="more">보기 ▾</span></summary>'
      + '<div class="extra-grid">'
      + '<figure><div class="t one"><img src="assets/mark_oneplane.png" alt="" width="18" height="18" decoding="async"><span>1번 원플레인</span><span class="lab2">DAY 4</span></div><img class="shot2" src="' + x.one + '" alt="1번 원플레인 DAY 4 백스윙 탑에서 임팩트 직전 동작 사진" loading="lazy" decoding="async"></figure>'
      + '<figure><div class="t two"><img src="assets/mark_twoplane.png" alt="" width="18" height="18" decoding="async"><span>2번 투플레인</span><span class="lab2">DAY 4</span></div><img class="shot2" src="' + x.two + '" alt="2번 투플레인 DAY 4 백스윙 탑에서 임팩트 직전 동작 사진" loading="lazy" decoding="async"></figure>'
      + '</div></details>';
  }

  function renderStep() {
    storyCancel(); /* r19: 단계가 바뀌면 진행 바 닫기 */
    var s = STEPS[cur];
    var neutral = testMode !== "study";
    var photo = testMode === "photo";
    $("stepNo").textContent = pad2(cur + 1);
    $("stepDay").textContent = s.day;
    $("stepNumeral").textContent = pad2(s.n);
    $("stepName").textContent = s.name;
    $("stepQ").innerHTML = s.q;
    $("stepThree").textContent = s.three;

    var prog = "";
    for (var i = 0; i < 6; i++) {
      var cls = "pg";
      if (state[i]) cls += " done " + state[i];
      if (i === cur) cls += " now";
      prog += '<button type="button" class="' + cls + '" data-jump="' + i + '" aria-label="' + (i + 1) + '단계로 이동"' + (i === cur ? ' aria-current="step"' : '') + '></button>';
    }
    $("progress").innerHTML = prog;
    var msbEl = $("mobileStepBar");
    if (msbEl) msbEl.innerHTML = ""; /* 2026-12-27: 상단 진행바만 유지 — 하단 중복 진행바 삭제 */

    var cards = $("stepCards");
    cards.classList.remove("has-choice");
    cards.classList.toggle("blind", neutral);
    cards.classList.toggle("photo", photo);
    var leftP = stepSwap[cur] ? "two" : "one";
    var rightP = stepSwap[cur] ? "one" : "two";
    cards.innerHTML = neutral
      ? cardHtml(s, leftP, true, "A") + cardHtml(s, rightP, true, "B")
      : cardHtml(s, "one") + cardHtml(s, "two");
    /* r18: 다음 카드 등장 애니메이션(cardIn) 없음 — 흔들림·번쩍임 0으로 바로 표시 */
    $("stepExtra").innerHTML = extraHtml(s, neutral, leftP, rightP);
    var stepSec = $("screen-step");
    if (stepSec) stepSec.classList.toggle("blind", neutral);
    $("backBtn").textContent = fromResult ? T("← 결과로 돌아가기", "← Back to result") : (cur === 0 ? T("← 처음 화면", "← Home") : T("← 이전 단계", "← Previous"));
    renderConf();
    var tA = $("thumbOptA"), tB = $("thumbOptB");
    if (tA && tB) {
      tA.textContent = neutral ? T("A 타입 선택", "Pick A") : "1번 원플레인";
      tB.textContent = neutral ? T("B 타입 선택", "Pick B") : "2번 투플레인";
      tA.setAttribute("data-plane", leftP); tB.setAttribute("data-plane", rightP);
    }
    if (cur === 0) setTimeout(preloadStepImages, 250);
    try { if (window.__uxmStepShown) window.__uxmStepShown(cur, state, testMode, fromResult); } catch (e) {}
    saveResume();
    saveProgress();
    applyLang();
  }

  /* 2) 단계 확신도 pill (선택 사항 · 탭해도 넘어가지 않음) */
  function renderConf() {
    /* 2026-12-27 프로님 지시: STEP 01~06 하단 '이 단계, 확실한가요? 확실 / 애매' 블록 삭제 */
    var host = $("stepConf");
    if (!host) return;
    host.innerHTML = "";
  }
  if ($("stepConf")) $("stepConf").addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest(".conf-btn") : null;
    if (!b) return;
    var v = b.getAttribute("data-conf");
    confidence[cur] = confidence[cur] === v ? null : v;
    try { saveState(); } catch (e) {}
    renderConf();
  });

  /* ── r19/r20 스토리식 진행 게이지 바 (4.5초 · 터치/누름 일시정지) — 선택한 카드 사진(.card-shot) 안쪽 오버레이 ── */
  function storyEls() {
    var host = $("stepCards");
    var card = host ? host.querySelector(".card.chosen") : null;
    var q = function (sel) { return card ? card.querySelector(sel) : null; };
    return { card: card, wrap: q(".r19-story"), fill: q(".r19-story-fill"), cap: q(".r19-story-cap"), sec: q(".r19-story-sec"), btn: q(".r19-story-pause") };
  }
  function storyPausedNow() { return !!(story.userPaused || story.holding); }
  /* r20.2 (2026-12-30) — 자동 전환 클럭(raf + 타이머)을 세우고/멈추는 단일 창구.
     일시정지되면 돌고 있는 프레임(raf)과 완료 타이머(timeout)를 즉시 취소한다. 일시정지 중에는 프레임·타이머 0. */
  function storyStopClock() {
    if (story.raf) { cancelAnimationFrame(story.raf); story.raf = 0; }
    if (story.timer) { clearTimeout(story.timer); story.timer = 0; }
  }
  function storyArmClock() {
    storyStopClock();
    if (!story.active || storyPausedNow()) return; /* r20.2 일시정지 상태면 클럭 시작 자체를 막는다 */
    story.last = 0;
    story.raf = requestAnimationFrame(storyLoop);
    story.timer = setTimeout(function () { /* r20.2 RAF 가 멈춰도 시간이 되면 한 번만 깨되, 일시정지면 절대 전환하지 않는다 */
      if (!story.active || storyPausedNow()) return;
      storyFinish();
    }, Math.max(0, R19_STORY_MS - story.elapsed) + 120);
  }
  function storyLabel() {
    var e = storyEls(); if (!e.wrap) return;
    var pz = storyPausedNow();
    e.wrap.classList.toggle("is-paused", pz);
    if (e.btn) {
      e.btn.textContent = pz ? "▶" : "⏸";
      e.btn.setAttribute("aria-pressed", pz ? "true" : "false");
      e.btn.setAttribute("aria-label", pz ? T("계속 보기", "Resume") : T("일시정지", "Pause"));
    }
    if (e.cap) {
      if (pz) e.cap.textContent = T("일시정지됨 · 다시 눌러 계속", "Paused · tap to resume");
      else e.cap.innerHTML = '<span class="r19-story-sec">' + (Math.max(0, R19_STORY_MS - story.elapsed) / 1000).toFixed(1) + '</span><span class="r19-story-unit">' + T("초", "s") + '</span><span class="r19-story-rest"> · ' + T("사진을 잠시 눌러 멈춤", "Tap or hold to pause") + '</span>';
    }
  }
  function storyPaint() {
    var e = storyEls(); if (!e.wrap) return;
    var p = Math.max(0, Math.min(1, story.elapsed / R19_STORY_MS));
    if (e.fill) e.fill.style.width = (p * 100).toFixed(2) + "%";
    var secEl = e.card ? e.card.querySelector(".r19-story-sec") : null;
    if (secEl && !storyPausedNow()) secEl.textContent = (Math.max(0, R19_STORY_MS - story.elapsed) / 1000).toFixed(1);
    e.wrap.setAttribute("data-p", p.toFixed(3));
  }
  function storyLoop(ts) {
    if (!story.active || storyPausedNow()) { story.raf = 0; return; } /* r20.2 일시정지 가드: 살아 있는 프레임도 진행·전환 0 */
    var dt = story.last ? Math.min(80, ts - story.last) : 0;
    story.last = ts;
    story.elapsed += dt;
    storyPaint();
    if (story.elapsed >= R19_STORY_MS) { storyFinish(); return; }
    story.raf = requestAnimationFrame(storyLoop);
  }
  function storyCancel() {
    var e = storyEls();
    story.active = false; story.next = null; story.userPaused = false; story.holding = false; story.ctlHandled = false;
    storyStopClock();
    if (e.wrap) { e.wrap.hidden = true; e.wrap.classList.remove("is-paused"); e.wrap.removeAttribute("data-p"); }
  }
  function storySetPaused(on) {
    if (!story.active) return;
    if (on) { story.userPaused = true; story.holding = false; storyStopClock(); }
    else { story.userPaused = false; story.holding = false; storyArmClock(); }
    storyLabel(); storyPaint();
  }
  /* r20.2 — 일시정지 ↔ 계속 단일 토글(버튼·하단 띠·짧은 탭·키보드 공용). 멈출 때는 클럭 취소, 재개 때는 남은 시간으로 재시작 */
  function storyTogglePaused() {
    if (!story.active) return;
    story.userPaused = !story.userPaused;
    story.holding = false;
    if (story.userPaused) storyStopClock(); else storyArmClock();
    storyLabel(); storyPaint();
  }
  function storyStart(next, plane) {
    var e = storyEls();
    if (!(R19_STORY_MS > 1000) || !e.wrap) { story.active = false; setTimeout(next, R19_STORY_MS); return; }
    storyStopClock();
    story.token++;
    story.active = true; story.elapsed = 0; story.last = 0; story.userPaused = false; story.holding = false; story.ctlHandled = false; story.next = next;
    e.wrap.hidden = false; e.wrap.classList.remove("is-paused"); e.wrap.removeAttribute("data-p");
    e.wrap.setAttribute("data-plane", plane === "two" ? "two" : "one"); /* r19: 진행 바 색 = 고른 쪽(원플 #89CADC · 투플 #D4A72C) */
    if (e.fill) e.fill.style.width = "0%";
    storyLabel(); storyPaint();
    storyArmClock();
  }
  function storyFinish() {
    if (!story.active || storyPausedNow()) return; /* r20.2 일시정지 중이면 절대 다음 단계로 넘기지 않는다 */
    var next = story.next;
    story.active = false; story.next = null; story.userPaused = false; story.holding = false;
    storyStopClock();
    var e = storyEls(); if (e.wrap) { e.wrap.hidden = true; e.wrap.classList.remove("is-paused"); e.wrap.removeAttribute("data-p"); }
    if (typeof next === "function") next();
  }
  /* r20.4 (2026-12-30) — 일시정지/재개 터치 영역 = '선택한 카드의 사진 영역'(.card.chosen .card-shot = 사진·진행 바·하단 띠·⏸ 아이콘)만.
     · 사진 짧은 탭 = 일시정지 ↔ 계속 · 길게 누름(hold) = 손을 뗀 뒤에도 정지 유지('다시 눌러 계속'으로만 재개)
     · 하단 선택 버튼(.tap '터치해서 선택 →' / .pick '이쪽 선택됨')·'설명 보기'(.pts-toggle)·제목(.card-top)·여백·반대 카드 = 일시정지 토글 0 */
  var PAUSE_ZONE = ".card.chosen .card-shot"; /* [r20.4 불변] 일시정지 터치 영역 = 사진 영역 한정 */
  function storyPhotoZone(ev) {
    var t = ev && ev.target;
    if (!t || !t.closest) return null;
    if (t.closest(".zoom-btn") || t.closest(".pts-toggle") || t.closest(".tap") || t.closest(".pick")) return null;
    var shot = t.closest(".card-shot");
    if (!shot) return null;
    var card = shot.closest(".card");
    return (card && card.classList.contains("chosen")) ? shot : null;
  }
  /* r20.4 — 하단 선택 버튼(.tap/.pick): 일시정지 해제 + 즉시 선택 확정 + 다음 단계(또는 결과)로 이동.
     진행 중 반대쪽 카드의 '터치해서 선택 →' 를 누르면 그 카드로 선택을 바꿔 확정한다. */
  function storyCommitNow(cardEl) {
    if (!story.active) return false;
    var host = $("stepCards");
    var plane = cardEl ? cardEl.getAttribute("data-plane") : null;
    var chosen = host ? host.querySelector(".card.chosen") : null;
    if (chosen && cardEl && chosen !== cardEl && (plane === "one" || plane === "two")) {
      chosen.classList.remove("chosen");
      var oldWrap = chosen.querySelector(".r19-story");
      if (oldWrap) { oldWrap.hidden = true; oldWrap.classList.remove("is-paused"); oldWrap.removeAttribute("data-p"); }
      state[cur] = plane;
      try { saveState(); } catch (e) {}
      cardEl.classList.add("chosen");
      var nw = cardEl.querySelector(".r19-story");
      if (nw) { nw.hidden = false; nw.classList.remove("is-paused"); nw.setAttribute("data-plane", plane === "two" ? "two" : "one"); }
      try { if (window.__uxmPick) window.__uxmPick(cur, plane, state); } catch (e) {}
    }
    story.userPaused = false; story.holding = false; story.ctlHandled = true;
    story.pauseAt = (window.performance && performance.now) ? performance.now() : Date.now();
    storyStopClock();
    storyFinish();
    return true;
  }
  (function () {
    var host = $("stepCards");
    if (!host) return;
    var downAt = 0, downValid = false, moved = false, sx = 0, sy = 0, wasPaused = false;
    function nowMs() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
    function pauseZone(ev) { return storyPhotoZone(ev); }
    /* r20.4 iOS 터치: 사진 영역 위 touchstart 기본동작(합성 click · 더블탭 확대) 차단 → 같은 탭이 두 번 토글되지 않는다 */
    host.addEventListener("touchstart", function (ev) {
      if (!story.active || !pauseZone(ev)) return;
      if (ev.cancelable) ev.preventDefault();
      ev.stopPropagation();
    }, { passive: false });
    /* r20.4 iOS 폴백: pointerdown 이 사진 영역에 닿지 못한 경우에도 touchend 에서 한 번만 토글 */
    host.addEventListener("touchend", function (ev) {
      if (!story.active || story.ctlHandled || !pauseZone(ev)) return;
      if (ev.cancelable) ev.preventDefault();
      ev.stopPropagation();
      story.ctlHandled = true;
      story.pauseAt = nowMs();
      storyTogglePaused();
    }, { passive: false });
    host.addEventListener("pointerdown", function (ev) {
      if (!story.active) return;
      story.ctlHandled = false;
      if (!pauseZone(ev)) { downValid = false; return; } /* r20.4: 사진 영역 밖(제목·설명·선택 버튼·여백·반대 카드) = 일시정지 토글 0 */
      ev.stopPropagation();
      downValid = true; moved = false; wasPaused = story.userPaused;
      sx = ev.clientX || 0; sy = ev.clientY || 0;
      downAt = nowMs();
      story.holding = true; storyStopClock(); storyLabel(); storyPaint();
    }, { passive: false });
    host.addEventListener("pointermove", function (ev) {
      if (!downValid) return;
      var dx = (ev.clientX || 0) - sx, dy = (ev.clientY || 0) - sy;
      if (dx * dx + dy * dy > 144) moved = true; /* 12px 이상 끌면 스크롤로 보고 탭에서 제외 */
    }, { passive: true });
    function release(ev) {
      if (!story.active || !downValid) return;
      downValid = false;
      var dur = nowMs() - downAt;
      story.holding = false;
      story.ctlHandled = true; story.pauseAt = nowMs();
      if (ev && ev.type === "pointercancel") story.userPaused = wasPaused; /* 취소(스크롤·제스처) = 누르기 전 상태 유지 */
      else if (moved) story.userPaused = wasPaused; /* 12px 이상 끄는 스크롤 = 탭 아님 */
      else if (dur < 280) story.userPaused = !story.userPaused; /* 짧게 탭 = 일시정지 ↔ 계속 토글 */
      else story.userPaused = true; /* r20.2 길게 누름 = 손을 떼도 일시정지 유지 ('다시 눌러 계속'으로만 재개) */
      if (storyPausedNow()) storyStopClock(); else storyArmClock();
      storyLabel(); storyPaint();
    }
    host.addEventListener("pointerup", release);
    host.addEventListener("pointercancel", release);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && story.active) storySetPaused(true);
    });
  })();

  $("stepCards").addEventListener("click", function (ev) {
    var zb = ev.target && ev.target.closest ? ev.target.closest(".zoom-btn") : null;
    if (zb) {
      ev.preventDefault();
      ev.stopPropagation();
      var zc = zb.closest(".card");
      if (zc) openCompare(zc); /* r21.2b — 1번·2번 2장 동시 비교 모달 (열려 있는 동안 게이지 자동 일시정지) */
      return;
    }
    var tg = ev.target && ev.target.closest ? ev.target.closest(".pts-toggle") : null;
    if (tg) {
      ev.preventDefault();
      var cardEl = tg.closest(".card");
      var ptsEl = cardEl ? cardEl.querySelector(".pts") : null;
      if (ptsEl) {
        var open = ptsEl.hasAttribute("hidden");
        if (open) ptsEl.removeAttribute("hidden"); else ptsEl.setAttribute("hidden", "");
        tg.setAttribute("aria-expanded", open ? "true" : "false");
        tg.textContent = open ? "설명 접기 ▴" : "설명 보기 ▾";
      }
      return;
    }
    /* r20.4: 사진 영역(선택 카드 .card-shot = 사진·진행 바·하단 띠·⏸) 클릭 = 일시정지/계속 전용 (선택 0).
       pointerdown/up 에서 이미 토글한 같은 탭의 click 은 무시(중복 토글 0) · 키보드/프로그램 click 만 단독 토글 */
    if (story.active && storyPhotoZone(ev)) {
      ev.preventDefault(); ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      var pnow = (window.performance && performance.now) ? performance.now() : Date.now();
      if (!story.ctlHandled && !(story.pauseAt && Math.abs(pnow - story.pauseAt) < 900)) storyTogglePaused();
      story.ctlHandled = false;
      return;
    }
    /* r21.2b ⑥ — 선택 버튼(.tap 'A로 선택 →' / 'B로 선택 →'):
       · 진행 중이면 = 게이지 건너뛰고 즉시 다음 단계(반대 카드 버튼이면 그 카드로 바꿔 확정)
       · 선택 전이면 = 선택 확정 + 스토리 게이지 시작 (사진 탭/⏸ 로 일시정지 가능) */
    var selBtn = ev.target && ev.target.closest ? ev.target.closest(".tap") : null;
    if (!selBtn) return;
    var btn = selBtn.closest(".card");
    if (!btn) return;
    var plane = btn.getAttribute("data-plane");
    if (plane !== "one" && plane !== "two") return;
    if (story.active) {
      ev.preventDefault(); ev.stopPropagation();
      storyCommitNow(btn);
      return;
    }
    if (lock) return;
    ev.preventDefault(); ev.stopPropagation();
    lock = true;
    state[cur] = plane;
    try { saveState(); } catch (e) {}
    try { saveProgress(); } catch (e) {}
    btn.classList.add("chosen");
    btn.parentNode.classList.add("has-choice");
    try { if (window.__uxmPick) window.__uxmPick(cur, plane, state); } catch (e) {}
    /* r19/r21.2b: 선택 카드 사진 위 스토리 진행 바가 차오른다 · 사진 짧은 탭/⏸ = 일시정지·계속, 길게 누름 = 누르는 동안 정지 */
    storyStart(function () {
      if (storyPausedNow()) return; /* r20.2 일시정지 중이면 다음 단계로 넘기지 않는다 */
      story.active = false;
      lock = false;
      if (allAnswered()) { showResult({ suspense: !fromResult }); return; }
      var next = -1;
      for (var i = cur + 1; i < 6; i++) { if (!state[i]) { next = i; break; } }
      if (next === -1) { for (var j = 0; j < 6; j++) { if (!state[j]) { next = j; break; } } }
      if (next === -1) { showResult({ suspense: !fromResult }); return; }
      fromResult = false;
      cur = next;
      renderStep();
      show("step");
    }, plane);
  });

  /* 사진만 진단 모드 ‘설명 보기’ 토글 · Enter / Space 키보드 지원 (2026-12-23) */
  $("stepCards").addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter" && ev.key !== " " && ev.key !== "Spacebar") return;
    var kpb = ev.target && ev.target.closest ? ev.target.closest(".r19-story-pause") : null;
    if (kpb) {
      ev.preventDefault();
      ev.stopPropagation();
      storyTogglePaused();
      return;
    }
    var zb = ev.target && ev.target.closest ? ev.target.closest(".zoom-btn") : null;
    if (zb) {
      ev.preventDefault();
      ev.stopPropagation();
      var zc = zb.closest(".card");
      if (zc) openCompare(zc);
      return;
    }
    var tg = ev.target && ev.target.closest ? ev.target.closest(".pts-toggle") : null;
    if (!tg) return;
    ev.preventDefault();
    ev.stopPropagation();
    tg.click();
  });

  function jumpToStep(idx) {
    if (lock && !story.active) return;
    if (isNaN(idx) || idx < 0 || idx > 5 || idx === cur) return;
    if (story.active) { storyCancel(); lock = false; }
    fromResult = false;
    cur = idx;
    renderStep();
    show("step");
    gaEv("step_progress_jump", { step: idx + 1 });
  }
  ["progress", "mobileStepBar"].forEach(function (pid) {
    var pel = $(pid);
    if (!pel) return;
    pel.addEventListener("click", function (ev) {
      var jb = ev.target && ev.target.closest ? ev.target.closest(".pg[data-jump]") : null;
      if (!jb) return;
      ev.preventDefault();
      jumpToStep(parseInt(jb.getAttribute("data-jump"), 10));
    });
  });

  $("backBtn").addEventListener("click", function () {
    if (lock && !story.active) return;
    if (story.active) { storyCancel(); lock = false; }
    if (fromResult) { fromResult = false; showResult(); return; }
    if (cur === 0) { setUrlCode(""); updateLocalHistory(); show("intro"); return; }
    cur -= 1;
    renderStep();
    show("step");
  });

  if ($("resBackBtn")) {
    $("resBackBtn").addEventListener("click", function () {
      if (lock || viewingFriend) return;
      fromResult = false;
      cur = 5;
      renderStep();
      show("step");
    });
  }
  if ($("resHomeBtn")) {
    $("resHomeBtn").addEventListener("click", function () {
      if (lock) return;
      /* r21.2i — '처음으로' = 최신 통합 홈(/)으로 즉시 이동 (옛 /check/ 인트로로 돌리던 버그 수리) */
      try { window.location.href = "/"; } catch (e) { }
    });
  }

  $("startBtn").addEventListener("click", function () {
    clearResume();
    clearSavedState();
    clearProgress();
    var rb = $("resumeBanner"); if (rb) rb.hidden = true;
    state = [null, null, null, null, null, null];
    confidence = [null, null, null, null, null, null];
    cur = 0; fromResult = false; lock = false; sessionRecorded = false;
    viewingFriend = false;
    newShuffle();
    setUrlCode("");
    renderStep();
    show("step");
    gaEv("diag_start", { page: "check", from: "start_btn" });
  });

  /* ── 혼합형 핵심 1가지 문구 (원인 단계 우선 · 3:3 동률은 03 탑 높이 1순위 / 06 피니시 2순위) ── */
  function addJosa(word, withBatchim, withoutBatchim) {
    var c = word.charCodeAt(word.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return word + (((c - 0xAC00) % 28) ? withBatchim : withoutBatchim);
    return word + withoutBatchim;
  }
  /* 2026-12-25 사용자 #107580·#107592·#107608 — 프로님 실전 2단계 기준
     1순위 03 백스윙 탑 높이(state[2]): '1'=낮은 탑(올리기 어려움) → 원플레인 / '2'=높은 탑(낮추기 어려움) → 투플레인
     2순위 06 피니시 높이(state[5]): '1'=인투인 릴리스(왼쪽 회전 많음 · 손 낮음) / '2'=인아웃(왼쪽 회전 덜함 · 손 높음) */
  function mixedTieBreakInfo(d) {
    var topCode = state[2] === "one" ? "1" : "2";
    var finCode = state[5] === "one" ? "1" : "2";
    var topSide = topCode === "1" ? "one" : "two";
    return {
      topCode: topCode, finCode: finCode, topSide: topSide, finSide: finCode === "1" ? "one" : "two",
      target: PLANE[topSide],
      topLabel: topCode === "1" ? "낮은 탑" : "높은 탑",
      topDesc: topCode === "1" ? "낮은 탑(올리기 어려움)" : "높은 탑(낮추기 어려움)",
      finLabel: finCode === "1" ? "손 낮음·인투인(회전 많음)" : "손 높음·인아웃(회전 덜함)",
      finDesc: finCode === "1" ? "인투인 릴리스라 왼쪽 회전이 많고 손이 낮게 빠지는 성향" : "인아웃으로 던져 왼쪽 회전이 덜 나오고 손이 높게 빠지는 성향",
      same: topCode === finCode
    };
  }
  /* 3:3 동률 상단 근거 문장 (2~3문장을 그대로 문단 단위로 반환 · CARD 02 와 웹 #resBody 공용) */
  function mixedTieReasonLines(d) {
    var ti = mixedTieBreakInfo(d);
    if (ti.same) return [
      "3:3 동률은 우열이 아닌 기준 선택입니다. 1순위 03 백스윙 탑이 " + ti.topDesc + "이라 이 감각을 억지로 바꾸기 어렵고,",
      "2순위 06 피니시도 " + ti.finDesc + "입니다.",
      "가지고 있는 스윙을 최대한 살려 " + ti.target + "으로 나머지 3단계만 맞추면 가장 편하게 완성됩니다."
    ];
    return [
      "3:3 동률은 우열이 아닌 기준 선택입니다. 1순위 03 백스윙 탑이 " + ti.topDesc + "이라 가장 바꾸기 어려운 감각입니다.",
      "2순위 06 피니시는 " + ti.finDesc + "이지만, 탑 높이를 우선 살려 " + ti.target + "으로 3단계를 맞추는 쪽이 몸에 잘 붙습니다."
    ];
  }
  /* 4:2 · 5:1 다수 쪽 통일 근거 1줄 (+ 03 탑 높이가 목표와 같으면 짧게 덧붙임) */
  function mixedReasonLine(d) {
    var tgt = PLANE[d.majority];
    var majN = Math.max(d.o, d.t), minN = Math.min(d.o, d.t);
    var r = "근거 · 6단계 중 " + majN + "단계가 이미 " + tgt + " · " + minN + "단계만 맞추는 게 가장 빠른 길";
    if ((state[2] === "one" && d.majority === "one") || (state[2] === "two" && d.majority === "two")) {
      r += " · 03 탑(" + (state[2] === "one" ? "낮은 탑" : "높은 탑") + ")도 일치";
    }
    return r;
  }
  function mixedKeyText(d) {
    if (d.o === 3 && d.t === 3) {
      var ti = mixedTieBreakInfo(d);
      if (ti.same) return "3:3 동률이면 03 백스윙 탑 높이(1순위)와 06 피니시 높이(2순위)가 모두 " + ti.target + " · 타고난 감각을 살려 " + ti.target + " 기준으로 맞춘다";
      return "3:3 동률이면 03 백스윙 탑 높이(1순위, " + ti.topLabel + ") 기준 " + ti.target + " 우선 · 06 피니시(" + ti.finLabel + ")는 2순위 기준으로 삼는다";
    }
    var idx = d.minority.slice().sort(function (a, b) { return a - b; });
    var minIsTwo = d.majority === "one";
    var minLabel = minIsTwo ? "투플 구간" : "원플 구간";
    var majLabel = minIsTwo ? "원플" : "투플";
    var first = STEPS[idx[0]].n + "번 " + STEPS[idx[0]].name;
    if (idx.length === 1) return minLabel + "인 " + addJosa(first, "을", "를") + " " + majLabel + " 기준으로 맞춘다 · 나머지 " + majLabel + "과 이어져 스윙이 매끄러워진다";
    var rest = idx.slice(1).map(function (ix) { return STEPS[ix].n + "번 " + STEPS[ix].name; }).join(" · ");
    return "가장 앞쪽 " + minLabel + "인 " + first + "부터 " + majLabel + " 기준으로 맞춘다 · 뒤쪽 " + addJosa(rest, "은", "는") + " 따라온다";
  }
  function mixedKeyTextEn(d) {
    if (d.o === 3 && d.t === 3) {
      var ti = mixedTieBreakInfo(d);
      var tgtEn = ti.topSide === "one" ? "one-plane" : "two-plane";
      if (ti.same) return "At 3:3, Step 03 backswing top height (1st) and Step 06 finish height (2nd) both point to " + tgtEn + " · keep your natural feel";
      return "At 3:3, Step 03 backswing top height (1st, " + (ti.topCode === "1" ? "low top" : "high top") + ") puts " + tgtEn + " first · Step 06 finish height is the 2nd check";
    }
    var idx = d.minority.slice().sort(function (a, b) { return a - b; });
    var minIsTwo = d.majority === "one";
    var first = STEPS[idx[0]].n + " " + STEPS[idx[0]].name;
    if (idx.length === 1) return "Set the " + (minIsTwo ? "two-plane" : "one-plane") + " step " + first + " to the " + (minIsTwo ? "one-plane" : "two-plane") + " standard · the rest connects smoothly";
    var rest = idx.slice(1).map(function (ix) { return STEPS[ix].n + " " + STEPS[ix].name; }).join(" · ");
    return "Start with the front " + (minIsTwo ? "two-plane" : "one-plane") + " step " + first + " to the " + (minIsTwo ? "one-plane" : "two-plane") + " standard · the later " + rest + " follow";
  }
  /* ── diagnosis ── */
  function diagnose() {
    var one = [], two = [];
    for (var i = 0; i < 6; i++) {
      if (state[i] === "one") one.push(i);
      else if (state[i] === "two") two.push(i);
    }
    var o = one.length, t = two.length;
    if (t === 0) return { kind: "pure-one", o: o, t: t, one: one, two: two };
    if (o === 0) return { kind: "pure-two", o: o, t: t, one: one, two: two };
    var majority = o > t ? "one" : "two";
    /* 3:3 동률은 1순위 03 백스윙 탑 높이(state[2]) 기준으로 추천 방향을 정한다 · '1'(낮은 탑)=원플레인, '2'(높은 탑)=투플레인 */
    if (o === 3 && t === 3) majority = state[2] === "one" ? "one" : "two";
    return {
      kind: "mixed", o: o, t: t, one: one, two: two, majority: majority,
      minority: majority === "one" ? two : one
    };
  }

  function verdictLabel(d) {
    if (d.kind === "pure-one") return "순수 원플레인 (6/6)";
    if (d.kind === "pure-two") return "순수 투플레인 (6/6)";
    return "혼합형 (원플 " + d.o + " · 투플 " + d.t + ")";
  }

  function shareText(d) {
    var t;
    if (d.kind === "pure-one") t = "나는 순수 원플레인 6/6 나옴!";
    else if (d.kind === "pure-two") t = "나는 순수 투플레인 6/6 나옴!";
    else t = "나는 혼합형(원플 " + d.o + "·투플 " + d.t + ") 나옴!";
    t += " 너는 원플이야 투플이야?";
    if (d.kind === "mixed" && d.minority.length === 1) {
      var idx = d.minority[0], s = STEPS[idx];
      t += " (" + s.n + "번 " + s.name + "만 " + PLANE[state[idx]] + "이 섞였대)";
    }
    return t;
  }

  function missLegendHtml(misses) {
    var seen = {}, keys = [];
    misses.forEach(function (m) {
      dictKeysFor(m).forEach(function (k) { if (!seen[k]) { seen[k] = 1; keys.push(k); } });
    });
    if (!keys.length) return "";
    return '<dl class="miss-legend">' + keys.map(function (k) {
      return '<div class="dl-row"><dt>' + esc(k) + '</dt><dd>' + esc(DICT_MAP[k]) + '</dd></div>';
    }).join("") + '</dl>';
  }

  function mixedCardHtml(idx, single, d) {
    var s = STEPS[idx], val = state[idx];
    var misses = s.misses[val];
    var chips = misses.map(function (m) { return '<span class="miss-chip">' + esc(m) + '</span>'; }).join("");
    var phrase = "<b>" + s.n + "번 " + esc(s.name) + " 단계" + (single ? "만" : "가") + " " + PLANE[val] + "이 섞여서</b>";
    var vd = VER_DIFF[idx];
    var verHtml = '<div class="mix-ver">'
      + '<div class="mv-row one"><span class="mv-k">원플레인</span><span class="mv-v">' + oxHtml(vd.one) + '</span></div>'
      + '<div class="mv-row two"><span class="mv-k">투플레인</span><span class="mv-v">' + oxHtml(vd.two) + '</span></div>'
      + '<p class="mv-avoid"><b>섞지 말아야 할 핵심</b> · ' + esc(vd.avoid) + '</p></div>';
    return '<article class="mix-card">'
      + '<div class="mix-head"><span class="mix-num">' + s.n + '</span><div><div class="mix-name">' + esc(s.name) + '</div><span class="mix-tag ' + val + '">' + PLANE[val] + ' 조건</span></div></div>'
      + verHtml
      + '<p class="mix-lead">당신은 지금 ' + phrase + ' <span class="mix-misses">' + chips + '</span> 같은 미스가 나오기 쉬운 상태입니다.</p>'
      + '<p class="mix-text"><b class="warn">주의:</b> ' + esc(s.mix[val]) + '</p>'
      + missLegendHtml(misses)
      + '</article>';
  }

  /* ── 타입별 추천 카드 (결과 화면 · 유료 멤버십 v10 6편 연결 · 2026-12-25) ── */
  function resultTypeKey(d) {
    if (d.kind === "pure-one") return "oneplane";
    if (d.kind === "pure-two") return "twoplane";
    return "mixed";
  }

  var MEM_EP = {
    "01": { id: "ix-4oFIGyAQ", len: "12:50" },
    "02": { id: "Pvf5dfWWjGg", len: "17:44" },
    "03": { id: "clkK3N8nvYw", len: "18:51" },
    "04": { id: "lEortxY0ZrU", len: "18:22" },
    "05": { id: "LaQm0W6_SyM", len: "14:15" },
    "06": { id: "7_lsG6QtVqg", len: "9:03" }
  };
  function memVideoUrl(ep, content) {
    return "https://www.youtube.com/watch?v=" + MEM_EP[ep].id + "&utm_source=check_result&utm_medium=rec_card&utm_content=" + content;
  }
  var MEM_ALL_URL = LINKS.yt + "?utm_source=check_result&utm_medium=rec_all";

  function recCardHtml(c) {
    return '<article class="rec-card ' + c.cls + '" data-rec-card="' + c.coach + '">'
      + '<div class="rec-top"><span class="rec-who">' + esc(c.eyebrow) + '</span><img class="rec-mark" src="' + c.mark + '" alt="" width="24" height="24" decoding="async"></div>'
      + '<div class="rec-coach">' + esc(c.coachName) + '</div>'
      + '<div class="rec-ttl"><span>' + esc(c.title) + '</span><span class="rec-badge">유료 멤버십 · 1편</span></div>'
      + '<p class="rec-sub">' + esc(c.sub) + '</p>'
      + '<div class="rec-actions">'
      + '<a class="rec-btn yt" href="' + memVideoUrl(c.ep, c.content) + '" target="_blank" rel="noopener" data-rec-type="' + c.type + '" data-rec-coach="' + c.coach + '" data-rec-ep="' + c.ep + '"><span>' + esc(c.label) + '</span><span class="arr">→</span></a>'
      + (c.nextEp ? '<a class="rec-btn next" href="' + memVideoUrl(c.nextEp, c.nextContent) + '" target="_blank" rel="noopener" data-rec-type="' + c.type + '" data-rec-coach="' + c.coach + '" data-rec-ep="' + c.nextEp + '"><span>' + esc(c.nextLabel) + '</span><span class="arr">→</span></a>' : '')
      + '<a class="rec-btn ig" href="' + LINKS.ig + '" target="_blank" rel="noopener" data-rec-type="' + c.type + '" data-rec-coach="' + c.coach + '"><span>◎ 인스타 구독</span><span class="arr">→</span></a>'
      + '</div></article>';
  }

  function renderRec(d) {
    var type = resultTypeKey(d);
    var cards, guide = "", line = "";
    if (type === "oneplane") {
      cards = recCardHtml({
        cls: "one", eyebrow: "원플레인 맞춤", coach: "eric", coachName: "에릭 코고노 ①",
        title: "업라이트 vs 플랫 백스윙", sub: "내 백스윙 높이에 맞는 릴리스 찾기 · 12:50",
        ep: "01", content: "oneplane_ep01", label: "▶ [01] 내 백스윙에 맞는 릴리스 보기",
        nextEp: "04", nextContent: "oneplane_ep04", nextLabel: "다음 · [04] 인투인 릴리스 패턴 보기",
        mark: "assets/mark_oneplane.png", type: type
      });
    } else if (type === "twoplane") {
      cards = recCardHtml({
        cls: "two", eyebrow: "투플레인 맞춤", coach: "eric", coachName: "에릭 코고노 ①",
        title: "업라이트 vs 플랫 백스윙", sub: "업라이트 백스윙 · 팔이 먼저, 몸은 나중 · 12:50",
        ep: "01", content: "twoplane_ep01", label: "▶ [01] 업라이트 백스윙과 릴리스 보기",
        nextEp: "02", nextContent: "twoplane_ep02", nextLabel: "다음 · [02] Twist Release 보기",
        mark: "assets/mark_twoplane.png", type: type
      });
    } else {
      var m2 = d.majority === "two";
      cards = recCardHtml({
        cls: "one", eyebrow: "혼합형 · 원플레인 편 기준", coach: "eric", coachName: "에릭 코고노 ①",
        title: "업라이트 vs 플랫 백스윙", sub: "업라이트 vs 플랫 백스윙 · 12:50",
        ep: "01", content: m2 ? "mixed_two_ep01" : "mixed_ep01",
        label: m2 ? "▶ [01] 낮은 탑과 높은 어깨턴 정리하기" : "▶ [01] 섞인 백스윙·탑부터 맞추기",
        mark: "assets/mark_oneplane.png", type: type
      }) + recCardHtml({
        cls: "two", eyebrow: "혼합형 · 투플레인 편 기준", coach: "malaska", coachName: "마이크 말라스카 ①",
        title: "전환 구간 샬로잉", sub: "“빠르게”가 아니라 “더 이르게” · 14:15",
        ep: "05", content: m2 ? "mixed_two_ep05" : "mixed_ep05",
        label: m2 ? "▶ [05] 전환 구간 샬로잉 보기" : "▶ [05] 전환 구간 교정 보기",
        mark: "assets/mark_twoplane.png", type: type
      });
      guide = '<p class="rec-guide">섞인 단계부터 먼저 맞추십시오</p>';
      line = '<p class="rec-line">섞인 단계부터 먼저 맞추십시오 · 3:3 동률은 03 백스윙 탑 높이 기준</p>';
    }
    var gridCls = type === "mixed" ? "rec-grid two" : "rec-grid";
    var wrap = $("recWrap");
    wrap.innerHTML = '<div class="kicker"><span class="chip">내 타입 맞춤 1편 추천</span><span class="kline"></span><span class="kright">유료 멤버십 · 1편</span></div>'
      + guide
      + '<div class="' + gridCls + '">' + cards + '</div>'
      + '<div class="rec-foot">' + line
      + '<a class="rec-all" href="' + MEM_ALL_URL + '" target="_blank" rel="noopener" data-rec-type="' + type + '" data-rec-all="1"><span>▶ 유튜브에서 6편 전체 보기</span><span class="arr">→</span></a></div>';
    wrap.hidden = false;
  }

  /* 결과 화면 스플릿 스포트라이트 — 6:0 한쪽만 밝게 / 혼합형 양쪽 밝게 + 경고 심 */
  function resSpotHtml(d) {
    var isMixed = d.kind === "mixed";
    var tier = resultTier(d);
    var cls = isMixed ? ("is-mixed" + (tier.key === "warn" ? " warn" : "")) : (d.kind === "pure-one" ? "is-one" : "is-two");
    var dimL = d.kind === "pure-two" ? " dim" : "";
    var dimR = d.kind === "pure-one" ? " dim" : "";
    var alt = "원플레인과 투플레인 실제 동작 비교 사진 · 왼쪽 원플레인, 오른쪽 투플레인";
    var leftBadge, rightBadge;
    if (d.kind === "pure-one") {
      leftBadge = '<span class="spot-badge mine one">✓ 내 스윙</span>';
      rightBadge = '<span class="spot-badge other r">반대쪽</span>';
    } else if (d.kind === "pure-two") {
      leftBadge = '<span class="spot-badge other l">반대쪽</span>';
      rightBadge = '<span class="spot-badge mine two">✓ 내 스윙</span>';
    } else {
      leftBadge = '<span class="spot-badge count one">원플 ' + d.o + '</span>';
      rightBadge = '<span class="spot-badge count two">투플 ' + d.t + '</span>';
    }
    var seam = isMixed ? ('<span class="spot-seam" aria-hidden="true"></span><span class="spot-warn">' + esc("원플 " + d.o + " · 투플 " + d.t) + '</span>') : '';
    var cap = isMixed
      ? '<figcaption class="spot-cap warn">따로 쓰면 완벽 · 섞이면 충돌!</figcaption>'
      : '<figcaption class="spot-cap">같은 스윙, 정반대 조건 · 밝은 쪽이 내 스윙</figcaption>';
    return '<figure class="spot-fig ' + cls + '" id="resSpotFig" aria-label="내 스윙 스포트라이트">'
      + '<div class="spot-row">'
      + '<div class="spot-half left' + dimL + '"><img src="assets/compare_swing_original.jpg" alt="' + alt + '" width="1377" height="1142" decoding="async"><span class="spot-pl">원플레인</span>' + leftBadge + '</div>'
      + '<div class="spot-half right' + dimR + '"><img src="assets/compare_swing_original.jpg" alt="" width="1377" height="1142" decoding="async"><span class="spot-pl r">투플레인</span>' + rightBadge + '</div>'
      + seam
      + '</div>' + cap + '</figure>';
  }

  function renderResult(d, ctx) {
    ctx = ctx || {};
    try { setResultFileNames(d); } catch (e) {}
    $("resTitle").innerHTML = '';
    var titleText;
    if (d.kind === "pure-one") titleText = "순수 원플레인";
    else if (d.kind === "pure-two") titleText = "순수 투플레인";
    else titleText = "혼합형";
    var score = d.kind === "mixed" ? "(원플 " + d.o + " · 투플 " + d.t + ")" : "(6/6)";
    $("resTitle").innerHTML = esc(titleText) + ' <span class="res-score">' + esc(score) + '</span>';

    var tbEl = $("tierBanner");
    if (tbEl) {
      var tr = resultTier(d);
      tbEl.className = "tier-banner tier-" + tr.key;
      var tLabel, tLine;
      if (d.kind === "pure-one") { tLabel = "PURE SWING · 6 / 6"; tLine = "6단계 모두 원플레인 한 방향|그대로 이어가시면 됩니다"; }
      else if (d.kind === "pure-two") { tLabel = "PURE SWING · 6 / 6"; tLine = "6단계 모두 투플레인 한 방향|그대로 이어가시면 됩니다"; }
      else if ((d.minority || []).length <= 1) { tLabel = "MIXED SWING · 1 STEP OFF"; tLine = "1단계만 반대 조건|그 한 곳을 맞추면 이어집니다"; }
      else { tLabel = "MIXED SWING · " + d.o + " / " + d.t; tLine = "섞인 단계부터 차례로|맞추시면 됩니다"; }
      tbEl.innerHTML = '<span class="tier-badge" id="tierBadge">' + esc(tLabel) + '</span><p class="tier-line" id="tierLine">' + esc(tLine).replace(/\|/g, '<br>') + '</p>';
      tbEl.hidden = false;
    }

    var mixSetStrip = {};
    if (d.kind === "mixed") d.minority.forEach(function (ix) { mixSetStrip[ix] = 1; });
    var stampSub = d.kind === "mixed"
      ? '<span class="stamp-sub" data-en="Red border = mixed step">빨간 테두리 = 섞인 단계</span>'
      : '<span class="stamp-sub" data-en="Number · color = my pick">숫자 · 색 = 내가 고른 조건</span>';
    var strip = '<div class="stamp-head"><span class="stamp-h" data-en="My 6 steps · STAMP 01~06">내 6단계 선택 · STAMP 01~06</span>' + stampSub + '</div><div class="score-strip">';
    for (var i = 0; i < 6; i++) {
      var cfU = confidence[i] === "unsure";
      var isMixS = !!mixSetStrip[i];
      strip += '<button type="button" class="sc ' + state[i] + (cfU ? " unsure" : "") + (isMixS ? " mix-step" : "") + '" data-stage="' + i + '" aria-label="' + (i + 1) + '번 ' + esc(STEPS[i].name) + ' 선택 보기 · 양쪽 비교 크게 보기"><span class="sc-top"><span class="sc-n">' + pad2(i + 1) + '</span><span class="sc-ck" aria-hidden="true">✓</span></span><span class="sc-v">' + (state[i] === "one" ? "원" : "투") + '</span><span class="sc-l">' + SHORT_LABELS[i] + '</span>' + (isMixS ? '<span class="sc-bang" aria-hidden="true">!</span>' : '') + (cfU ? '<span class="sc-u">핵심</span>' : '') + '</button>';
    }
    strip += '</div><p class="score-hint" data-en="Tap a step tile to compare both sides side by side">칸을 누르면 양쪽 비교가 크게 열립니다</p>';

    var counts = '<div class="res-counts"><span class="cnt one"><span>원플레인</span><b>' + d.o + '</b></span><span class="cnt two"><span>투플레인</span><b>' + d.t + '</b></span></div>';

    var desc = "";
    if (d.kind === "pure-one") {
      desc = "힘은 몸통 회전에서 나옵니다. <b>‘몸통을 적극적으로 돌려라’</b>가 기준이고, 클럽은 몸 왼쪽 인투인(in‑to‑in) 방향으로 감겨 들어갑니다. 6단계 모두 원플레인 조건으로 이어져 있습니다.";
    } else if (d.kind === "pure-two") {
      desc = "힘은 왼발을 딛는 것과 팔이 내려오는 데서 나옵니다. <b>‘팔을 위로 크게 들어라’</b>가 조건이고, 오른팔이 왼팔 위로 교차하며 클럽을 던집니다. 6단계 모두 투플레인 조건으로 이어져 있습니다.";
    } else if (d.o === 3 && d.t === 3) {
      /* 2026-12-25 #107580·#107592·#107608 — 3:3 동률은 우열이 아닌 기준 선택: 03 탑 높이 1순위 · 06 피니시 2순위 */
      var ti3 = mixedTieBreakInfo(d);
      desc = "<b>3:3 동률은 우열이 아닌 기준 선택입니다.</b> 1순위 <b>03 백스윙 탑 높이</b>가 " + esc(ti3.topDesc) + "이라 이 감각을 기준으로 <b>" + ti3.target + "</b> 방향을 추천합니다. 2순위 06 피니시는 " + esc(ti3.finDesc) + "입니다. 가지고 있는 스윙을 최대한 살려 " + ti3.target + "으로 나머지 3단계만 맞추면 가장 편하게 완성됩니다.";
    } else {
      var maj = PLANE[d.majority], min = PLANE[d.majority === "one" ? "two" : "one"];
      var m = d.minority.length;
      desc = "나머지 <b>" + (6 - m) + "단계는 " + maj + " 조건</b>인데, 아래 <b>" + m + "단계만 " + min + " 조건</b>입니다. 우열이 아니라, 어느 단계가 어느 플레인 기준인지부터 맞추십시오. 서로 다른 기준이 섞이면 보상동작이 나오고, 공의 구질이 흔들리며, 스윙이 막히는 감각으로 이어집니다.";
    }

    var pdfCta = '<a class="pdf-btn stamps" id="pdfUnderStamps" data-loc="under_stamps" href="https://8tongolf.com/pdf.html">'
      + '<span class="pdf-tag" aria-hidden="true">PDF</span>'
      + '<span class="pdf-txt"><span data-en="📄 Save the step-by-step correction PDF <i class=&quot;pdf-nw&quot;>4-page</i>">📄 단계별 디테일 교정법 <i class="pdf-nw">PDF 저장</i></span><small data-en="One &amp; Two plane full comparison + step-by-step corrections · <i class=&quot;pdf-nw&quot;>4-page lookbook</i>">원·투플레인 전체 비교 + 단계별 교정법 수록 · <i class="pdf-nw">4쪽 화보형</i></small></span>'
      + '<span class="pdf-arr" aria-hidden="true">↓</span></a>';
    var body = '';

    if (d.kind === "mixed") {
      var single = d.minority.length === 1;
      var isTie3 = d.o === 3 && d.t === 3;
      var summary;
      if (isTie3) {
        var tiH = mixedTieBreakInfo(d);
        summary = "3:3 동률 · 1순위 03 백스윙 탑 높이(" + esc(tiH.topDesc) + ") 기준 <b>" + tiH.target + "</b> 추천 → 나머지 3단계만 맞추기";
      } else if (single) {
        var si = d.minority[0], ss = STEPS[si], sv = state[si];
        summary = "지금 " + ss.n + "번 " + esc(ss.name) + " 단계만 " + PLANE[sv] + "이 섞여 있습니다. → 보상동작 · 구질 흔들림 · 스윙 막힘";
      } else {
        summary = d.minority.map(function (ix) { return STEPS[ix].n + "번 " + esc(STEPS[ix].name); }).join(" · ") + " · " + d.minority.length + "단계가 " + PLANE[state[d.minority[0]]] + "으로 섞여 있습니다. → 보상동작 · 구질 흔들림 · 스윙 막힘";
      }
      body += '<div class="mix-wrap">';
      if (isTie3) {
        var tieLines = mixedTieReasonLines(d);
        body += '<div class="tie-reason" id="tieReason"><span class="tie-k">3:3 기준 안내</span><p class="tie-p">' + tieLines.map(function (ln) { return esc(ln); }).join("<br>") + '</p></div>';
      }
      body += '<div class="mix-summary"><span class="mix-alert-k">' + (isTie3 ? "3:3 동률 · 기준 안내" : "혼합 감지") + '</span><br>' + summary + '</div><div class="mix-list">';
      d.minority.forEach(function (ix) { body += mixedCardHtml(ix, single, d); });
      body += '</div></div>';
    } else {
      var pc = d.kind === "pure-one" ? "one" : "two";
      var lead = d.kind === "pure-one"
        ? "6단계가 모두 <b>원플레인</b> 방향으로 이어져 있습니다. 클럽은 몸 왼쪽 인투인(in‑to‑in) 방향으로 감겨 들어오고, 어드레스부터 피니시까지 몸통 회전이 중심입니다."
        : "6단계가 모두 <b>투플레인</b> 방향으로 이어져 있습니다. 팔은 몸 앞에서 위로 올라가고, 왼발을 딛고 팔이 먼저 내려오면서 오른팔이 왼팔 위를 지나 마무리합니다.";
      body += '<div class="pure-card ' + pc + '"><div class="pure-head"><span class="boxhd">합격 포인트</span><span>한 방향으로 이어진 ' + (d.kind === "pure-one" ? "원플레인" : "투플레인") + ' 타입</span></div>'
        + '<p class="pure-lead">' + lead + '</p>'
        + '<p class="pure-hint">단, 한 단계만 정반대 조건이 섞여도 미스가 따라옵니다. 아래 ‘내 6단계 선택’을 눌러 헷갈렸던 단계가 없는지 한 번 더 확인하십시오.</p>'
        + '</div>';
    }
    /* 2026-12-25 IMG_6798 순서·배치: Hero(제목+반반 사진) → 01~06 도장 → 10초 요약 → PDF+설명 → 사진 카드 → (아래) 보기 토글·지난번 대비·혼합 카드·단계 카드 */
    $("resHeroFig").innerHTML = resSpotHtml(d);
    $("resStamps").innerHTML = strip;
    $("resPdfSlot").innerHTML = '<p class="res-desc">' + desc + '</p>';
    $("resBody").innerHTML = body;

    /* 2026-12-26 Card 01 정합 — 메타 라인 · 중앙 6/6 골드 씰(+미니 태그) · 타입 배지 · 범례/게이지 */
    var metaEl = $("resMeta");
    if (metaEl) {
      var enTitle = d.kind === "pure-one" ? "ONE PLANE SWING" : (d.kind === "pure-two" ? "TWO PLANE SWING" : "MIXED SWING");
      metaEl.textContent = enTitle + " · 원플 " + d.o + " · 투플 " + d.t;
      metaEl.hidden = false;
    }
    var sealCol = $("resHeroSeal");
    var heroEl = $("resHero");
    /* r21.1c — 혼합형도 순수 씰과 같은 자리에 '빈 인증 슬롯' 실루엣 (no-seal 해제) */
    if (heroEl) heroEl.classList.remove("no-seal");
    if (sealCol) {
      if (d.kind === "mixed") {
        var pendText = (window.__8tg21Lang === "en")
          ? "PENDING · " + (Math.min(d.o, d.t) >= 3 ? "SPLIT 3:3" : (Math.min(d.o, d.t) === 2 ? "2 STEPS LEFT" : "1 STEP LEFT"))
          : "인증 대기 · " + (Math.min(d.o, d.t) >= 3 ? "방향 선택 전" : (Math.min(d.o, d.t) === 2 ? "2단계 남음" : "1단계 남음"));
        sealCol.className = "res-hero-c is-pending";
        sealCol.innerHTML = (window.__8tg21SealPendingHtml
          ? window.__8tg21SealPendingHtml(pendText)
          : '<span class="seal-ribbon is-pending"><span class="sr-t">' + pendText + '</span></span>');
        sealCol.hidden = false;
      } else {
      if (d.kind === "pure-one" || d.kind === "pure-two") {
        var sSide = d.kind === "pure-one" ? "one" : "two";
        sealCol.className = "res-hero-c pure-" + sSide;
        /* r21.1 (IMG_7226) — 씰 +30% · 샴페인 골드 글로우 + 스파클 8 + 프리미엄 리본 배지 */
        window.__8tg21Asset = 'assets/';
        sealCol.innerHTML = (window.__8tg21SealHtml
          ? window.__8tg21SealHtml(sSide, '순수 6/6 인증')
          : '<img class="seal-img" src="assets/seal_pure_' + sSide + '.png?v=20261230r2140" alt="순수 6/6 공식 인증 씰" width="512" height="512" loading="eager" decoding="async"><span class="seal-ribbon"><span class="sr-t">순수 6/6 인증</span></span>');
        sealCol.hidden = false;
      } else {
        sealCol.className = "res-hero-c";
        sealCol.innerHTML = "";
        sealCol.hidden = true;
      }
      }
    }
    var idBox = $("resIdentity");
    if (idBox) {
      var pctOne = Math.round(d.o / 6 * 100);
      var dkTwoSide = d.t > d.o;
      var dkFillPct = dkTwoSide ? (100 - pctOne) : pctOne;
      var dkSide = d.kind === "pure-one" ? "one" : (d.kind === "pure-two" ? "two" : (d.majority || "two"));
      var mixGauge = '<div class="rid-bar" aria-hidden="true"><span class="rid-fill ' + (dkTwoSide ? "two" : "one") + '" style="width:' + dkFillPct + '%"></span></div>'
        + '<div class="rid-nums"><span>원플 ' + d.o + '</span><span>투플 ' + d.t + '</span></div>';
      var pureLegend = '<div class="rid-legend" data-en="Left: One Plane · Right: Two Plane">왼쪽 원플레인 · 오른쪽 투플레인</div>';
      idBox.innerHTML = '<div class="rid-row"><img class="rid-mark" src="assets/mark_' + (dkSide === "one" ? "oneplane" : "twoplane") + '.png" alt="" width="44" height="44" decoding="async"><span class="rid-chip">' + esc(resultPhotoIdentity(d)) + '</span></div>'
        + mixGauge;
      idBox.hidden = false;
    }
    /* Hero 반반 비교 사진 클릭 → 라이트박스로 크게 보기 */
    var sfEl = $("resSpotFig");
    if (sfEl) {
      sfEl.setAttribute("role", "button");
      sfEl.setAttribute("tabindex", "0");
      sfEl.setAttribute("aria-label", "원플레인 · 투플레인 비교 사진 크게 보기");
      sfEl.addEventListener("click", function () { openCompareLightbox(); });
      sfEl.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openCompareLightbox(); } });
    }

    /* 결과 상단 추가: 지난번 대비 배지 · 친구 결과 배너 · 나 vs 친구 비교 · 핵심 확인 구간 */
    var topExtra = '';
    if (ctx.prev) {
      topExtra += '<div class="delta-badge" id="deltaBadge"><span class="db-k">지난번 대비</span><span>이전 ' + esc(kindShort(ctx.prev.kind, ctx.prev.o, ctx.prev.t)) + ' → 오늘 ' + esc(kindShort(d.kind, d.o, d.t)) + (d.kind !== "mixed" ? "!" : "") + '</span></div>';
    }
    if (ctx.friendView) {
      topExtra += '<div class="friend-bar" id="friendBar"><span class="fb-k">친구가 보낸 결과</span><span class="fb-t">친구의 스윙 타입은 「' + esc(verdictLabel(d)) + '」입니다. 내 스윙도 진단하면 6단계를 나란히 비교해 드립니다.</span><button type="button" class="fb-btn" id="compareStartBtn">나도 8초 확인 →</button></div>';
    }
    if (friendCode && !ctx.friendView) topExtra += compareCardHtml(d);
    var unsureIdx = [];
    for (var ui = 0; ui < 6; ui++) { if (confidence[ui] === "unsure") unsureIdx.push(ui); }
    if (unsureIdx.length) {
      topExtra += '<div class="conf-hl" id="confHighlight"><span class="chl-k">핵심 확인 구간</span>' + unsureIdx.map(function (ix) { return STEPS[ix].n + '번 ' + esc(STEPS[ix].name); }).join(' · ') + '. 애매하다고 표시하신 단계입니다. 아래 ‘내 6단계 선택’에서 다시 확인하거나 1:1 레슨에서 먼저 짚어 보십시오.</div>';
    }
    if ($("resTopExtra")) $("resTopExtra").innerHTML = topExtra;

    /* 내 6단계 선택 */
    var sel = "";
    STEPS.forEach(function (s, idx) {
      sel += '<button type="button" class="sel-row" data-revisit="' + idx + '"' + (ctx.friendView ? ' disabled' : '') + '>'
        + '<span class="rn">' + pad2(s.n) + '</span><span class="rname">' + esc(s.name) + '</span>'
        + (confidence[idx] === "unsure" ? '<span class="rconf">핵심</span>' : '')
        + '<span class="rchip ' + state[idx] + '">' + PLANE[state[idx]] + '</span>'
        + '<span class="redit">' + (ctx.friendView ? '친구 선택' : '바꾸기 ›') + '</span></button>';
    });
    $("selList").innerHTML = sel;

    /* 미스 사전 */
    var dict = '<details class="dict-box"><summary><span class="boxhd">MISS</span><span>미스 사전 · 이름을 알아 두면 영상에서 바로 찾을 수 있습니다</span><span class="more">펼치기 ▾</span></summary><dl class="dict-list">';
    DICT.forEach(function (row) {
      dict += '<div class="dl-row"><dt><span>' + esc(row[0]) + '</span></dt><dd>' + esc(row[1]) + '</dd></div>';
    });
    dict += '</dl></details>';
    $("resDict").innerHTML = dict;

    /* 타입별 추천 카드 + 결과 카드 PNG 준비 + 드릴·체크리스트·상담코드·다음영상 */
    renderRec(d);
    renderTools(d);
    prepResultCard(d);
    prepResultPhotoCard(d);

    /* 혼합형 전용: 자주 섞이는 조합 TOP 2 */
    var mn = $("mixedNote");
    if (mn) {
      var mnBase = "지금 섞여 있는 단계만 정리해도 공의 방향성과 일관성이 크게 달라집니다.";
      if (d.kind === "mixed") {
        mn.innerHTML = mnBase
          + '<span class="mt2"><span class="mt2-h">자주 섞이는 조합 TOP 2</span>'
          + '<span class="mt2-l">① 원플레인 낮은 어깨턴 + 투플레인 → 다운스윙에서 왼어깨가 열려 버림 · 턴이 섞여 얼리익스텐션(Early Extension)이 생기는 가장 큰 이유</span>'
          + '<span class="mt2-l">② 투플레인 높은 어깨턴 + 낮은 탑(원플레인 탑) → 다운스윙에서 왼어깨가 열리지 않고 과한 플랫 스윙 → 큰 훅·큰 슬라이스 원인</span></span>';
        mn.style.display = "block";
      } else {
        mn.innerHTML = mnBase;
        mn.style.display = "none";
      }
    }

    /* 헷갈리는 단계 칩에 실제 섞인 단계(d.minority) 빨간 배지 표시 */
    var chips = document.querySelectorAll("#confuseChips .c-chip");
    if (chips.length) {
      var mixSet = {};
      if (d.kind === "mixed") {
        d.minority.forEach(function (ix) { mixSet[ix] = 1; });
      }
      chips.forEach(function (chip, idx) {
        var baseLabel = chip.getAttribute("data-st") || "";
        var isMix = !!mixSet[idx];
        chip.innerHTML = isMix ? baseLabel + '<span class="mix-pill">섞임</span>' : baseLabel;
        chip.setAttribute("data-is-mix", isMix ? "1" : "0");
        if (isMix) {
          chip.style.borderColor = "#8F1216";
          chip.style.background = "#FEFDE1";
          chip.style.color = "#14171A";
        } else {
          chip.style.borderColor = "#DCD6C8";
          chip.style.background = "#FFFFFF";
          chip.style.color = "#14171A";
        }
      });
    }

    renderResultExtras(d, ctx);
    try { var evD = $("resEvidence"); if (evD) evD.open = false; } catch (e) {}
    try { if (window.__8tResEnhance) window.__8tResEnhance(d); } catch (e) {}
  }

  /* ───────────── Phase 2~4 추가 UI (2026-12-23) ───────────── */

  /* 6) 나 vs 친구 · 6단계 나란히 비교 */
  function compareCardHtml(d) {
    var fcode = friendCode || "";
    if (!/^[12]{6}$/.test(fcode)) return "";
    var same = 0, rows = "";
    for (var i = 0; i < 6; i++) {
      var mine = state[i];
      var fr = fcode.charAt(i) === "1" ? "one" : "two";
      var eq = mine === fr;
      if (eq) same++;
      rows += '<span class="cl">' + (i + 1) + '. ' + SHORT_LABELS[i] + '</span>'
        + '<span class="cc ' + mine + (eq ? "" : " diff") + '">나 · ' + (mine === "one" ? "원플" : "투플") + '</span>'
        + '<span class="cc ' + fr + (eq ? "" : " diff") + '">친구 · ' + (fr === "one" ? "원플" : "투플") + '</span>'
        + '<span class="cr ' + (eq ? "same" : "diff") + '">' + (eq ? "같음" : "다름") + '</span>';
    }
    return '<div class="cmp-card" id="compareCard"><div class="cmp-head"><span class="boxhd">나 vs 친구</span><span>6단계 나란히 비교</span></div>'
      + '<p class="cmp-sub">6단계 중 <b>' + same + '단계 일치</b> · ' + (6 - same) + '단계 다름 · 친구 코드 ' + fcode + '</p>'
      + '<div class="cmp-grid"><span class="ch">단계</span><span class="ch">나</span><span class="ch">친구</span><span class="ch">결과</span>' + rows + '</div></div>';
  }

  /* 7) 타입 맞춤 1가지 드릴 — 2005 골프다이제스트 원전 정식 드릴 이름·내용만 */
  function drillFor(d) {
    var majSide = d.kind === "pure-one" ? "one" : (d.kind === "pure-two" ? "two" : d.majority);
    var dr = VER_DRILLS[majSide];
    if (d.kind === "mixed") {
      var names = d.minority.map(function (ix) { return STEPS[ix].n + "번 " + STEPS[ix].name; }).join(" · ");
      return { title: PLANE[majSide] + " 정식 드릴 · " + dr.name,
        body: dr.body + " 섞인 " + names + " 단계를 " + PLANE[majSide] + " 기준으로 맞춥니다." };
    }
    return { title: PLANE[majSide] + " 정식 드릴 · " + dr.name, body: dr.body };
  }

  /* 12) 7일 교정 체크리스트 — 6단계 차이점(원전 빨간 글씨) + 정식 드릴 기준 */
  function checklistItems(d) {
    if (d.kind === "pure-one") return [
      "어드레스: " + VER_DIFF[0].one + " 확인 (영상 1회)",
      "테이크백: " + VER_DIFF[1].one + " 확인",
      "백스윙 탑: " + oxPlain(VER_DIFF[2].one) + " 확인",
      "다운스윙: " + VER_DIFF[3].one + " 확인",
      "임팩트: " + relText(VER_DIFF[4].one) + " 확인",
      "피니시: " + VER_DIFF[5].one + " 확인",
      "어깨면 검사 · 손의 내부 원 연습 후 6단계 전체 스윙을 정면 영상으로 1회 점검"
    ];
    if (d.kind === "pure-two") return [
      "어드레스: " + VER_DIFF[0].two + " 확인 (영상 1회)",
      "테이크백: " + VER_DIFF[1].two + " 확인",
      "백스윙 탑: " + oxPlain(VER_DIFF[2].two) + " 확인",
      "다운스윙: " + VER_DIFF[3].two + " 확인",
      "임팩트: " + relText(VER_DIFF[4].two) + " 확인",
      "피니시: " + VER_DIFF[5].two + " 확인",
      "전완 회전 릴리스 후 6단계 전체 스윙을 정면 영상으로 1회 점검"
    ];
    var majSide = d.majority;
    var mixLines = d.minority.map(function (ix) {
      return pad2(STEPS[ix].n) + " " + STEPS[ix].name + " → " + relText(VER_DIFF[ix][majSide]);
    }).join(" / ");
    return [
      "섞인 단계 차이점 확인: " + mixLines,
      "옮길 방향 " + PLANE[majSide] + " 기준으로 가장 앞쪽 섞인 단계부터 맞추기",
      "섞지 말아야 할 핵심: " + d.minority.map(function (ix) { return VER_DIFF[ix].avoid; }).join(" / "),
      PLANE[majSide] + " 정식 드릴 · " + VER_DRILLS[majSide].name,
      "섞인 단계를 정면 또는 다운더라인 한 각도로 촬영",
      "같은 각도로 다시 촬영해 비교",
      "6단계 자가진단을 다시 해서 오늘 결과와 비교"
    ];
  }
  function checklistHtml(d) {
    var items = checklistItems(d);
    var keyBase = "8tg_chk_" + codeOf();
    var doneN = 0;
    var li = items.map(function (t, i) {
      var k = keyBase + "_" + i;
      var on = lsGet(k, "0") === "1";
      if (on) doneN++;
      return '<label class="chk-item' + (on ? " done" : "") + '"><input type="checkbox" data-chk="' + k + '"' + (on ? " checked" : "") + '><span class="ci-d">DAY ' + (i + 1) + '</span><span class="ci-t">' + esc(t) + '</span></label>';
    }).join("");
    return '<details class="chk-box" id="chkBox"><summary><span class="boxhd">7일 교정</span><span>내 타입 7일 교정 체크리스트</span><span class="chk-prog" id="chkProg">' + doneN + '/7</span><span class="more">펼치기 ▾</span></summary><div class="chk-list">' + li + '</div></details>';
  }
  function bindChecklist() {
    var box = $("chkBox");
    if (!box) return;
    box.addEventListener("change", function (ev) {
      var cb = ev.target && ev.target.closest ? ev.target.closest('input[data-chk]') : null;
      if (!cb) return;
      lsSet(cb.getAttribute("data-chk"), cb.checked ? "1" : "0");
      var lab = cb.closest(".chk-item"); if (lab) lab.classList.toggle("done", cb.checked);
      var cbs = box.querySelectorAll('input[data-chk]');
      var n = 0; for (var i = 0; i < cbs.length; i++) if (cbs[i].checked) n++;
      var pr = $("chkProg"); if (pr) pr.textContent = n + "/7";
    });
    box.addEventListener("toggle", function () { var m = box.querySelector("summary .more"); if (m) m.textContent = box.open ? "접기 ▴" : "펼치기 ▾"; });
  }

  /* 14) 1:1 레슨 상담 코드 + 한 줄 요약 */
  function consultCode() { return "8TG-" + (lastCode || codeOf()); }
  function consultSummary(d) {
    var parts = [consultCode(), verdictLabel(d)];
    if (d.kind === "mixed") {
      parts.push("섞인 단계: " + d.minority.map(function (ix) { return STEPS[ix].n + "번 " + STEPS[ix].name + "(" + PLANE[state[ix]] + ")"; }).join(", "));
    }
    parts.push("6단계 선택 " + (lastCode || codeOf()));
    return parts.join(" · ");
  }

  /* 15) 다음 추천 영상 (채널 링크만 사용 · 영상 ID 생성 안 함) */
  function nextVideoFor(d) {
    var href = "https://www.youtube.com/@8TonGolf?utm_source=check_result&utm_medium=next_video";
    if (d.kind === "pure-one") return { href: href, title: "@8TonGolf 원플레인 영상 이어서 보기", sub: "유튜브 채널 @8TonGolf · 다음 추천 영상" };
    if (d.kind === "pure-two") return { href: href, title: "@8TonGolf 투플레인 영상 이어서 보기", sub: "유튜브 채널 @8TonGolf · 다음 추천 영상" };
    return { href: href, title: "@8TonGolf 섞인 구간 교정 영상 보기", sub: "유튜브 채널 @8TonGolf · 다음 추천 영상" };
  }

  function renderTools(d) {
    var drill = drillFor(d);
    if ($("resDrill")) $("resDrill").innerHTML = '<div class="tool-card" id="drillCard"><div class="tool-head"><span class="boxhd">오늘의 1가지 드릴</span><span>내 타입 맞춤 처방</span></div>'
      + '<p class="tool-title">' + esc(drill.title) + '</p><p class="tool-body">' + esc(drill.body) + '</p>'
      + '<a class="tool-btn yt" id="drillYtBtn" href="https://www.youtube.com/@8TonGolf/join?utm_source=check_result&utm_medium=drill" target="_blank" rel="noopener"><span>▶ 유튜브에서 단계별 교정 영상 보기</span><span>→</span></a></div>';

    if ($("resChecklist")) $("resChecklist").innerHTML = checklistHtml(d);

    var sum = consultSummary(d);
    if ($("resCode")) $("resCode").innerHTML = '<div class="tool-card code-card" id="codeCard"><div class="tool-head"><span class="boxhd">상담 코드</span><span>카카오톡 오픈채팅 채팅창에 붙여 넣기</span></div>'
      + '<span class="code-big" id="consultCode">' + esc(consultCode()) + '</span>'
      + '<p class="code-line" id="consultLine">' + esc(sum) + '</p>'
      + '<button type="button" class="tool-btn" id="codeCopyBtn"><span class="cc-lead"><svg class="cc-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#14171A" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="8" y="8" width="14" height="14" rx="2.2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg><span class="cc-txt">상담 코드 · 한 줄 요약 복사</span></span><span class="cc-arrow" aria-hidden="true">→</span></button>'
      + '<p class="cc-flow" id="codeFlowHint">① 위 버튼으로 코드 복사 → ② 아래 카카오톡 오픈채팅 채팅창에 붙여 넣기</p></div>';
    var copyBtn = $("codeCopyBtn");
    if (copyBtn) {
      var ccOrig = copyBtn.innerHTML;
      copyBtn.addEventListener("click", function () {
        copyText(sum + "\n" + SITE_URL + "?r=" + (lastCode || codeOf()), "상담 코드와 요약을 복사했습니다. 카카오톡 오픈채팅 채팅창에 붙여넣으십시오.");
        gaEv("consult_code_copy", { code: consultCode() });
        copyBtn.classList.add("cc-done");
        copyBtn.innerHTML = '<span class="cc-lead"><svg class="cc-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#14171A" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg><span class="cc-txt">✓ 복사됨! 아래 카카오톡 오픈채팅 채팅창에 붙여 넣으세요 ↓</span></span>';
        clearTimeout(copyBtn._ccTimer);
        copyBtn._ccTimer = setTimeout(function () {
          copyBtn.classList.remove("cc-done");
          copyBtn.innerHTML = ccOrig;
        }, 2600);
        var lq = $("lessonQuickBtn");
        if (lq) {
          lq.classList.remove("jump-pulse");
          void lq.offsetWidth;
          lq.classList.add("jump-pulse");
          setTimeout(function () { lq.classList.remove("jump-pulse"); }, 950);
        }
      });
    }

    var nv = nextVideoFor(d);
    if ($("nextVideoWrap")) $("nextVideoWrap").innerHTML = '<a class="nextvid" id="nextVideoCard" href="' + nv.href + '" target="_blank" rel="noopener" data-rec-type="' + resultTypeKey(d) + '"><span class="nv-txt"><span class="nv-k">NEXT · 다음 추천 영상</span><span class="nv-t">' + esc(nv.title) + '</span><span class="nv-s">' + esc(nv.sub) + '</span></span><span class="nv-go" aria-hidden="true">▶</span></a>';

    bindChecklist();

    var ft = $("fxToggle");
    if (ft) { ft.setAttribute("aria-pressed", soundOn ? "true" : "false"); ft.textContent = soundOn ? T("소리·진동 ON", "Sound·vibe ON") : T("소리·진동 OFF", "Sound·vibe OFF"); }
  }

  /* 6) 친구 결과 화면의 ‘나도 진단하고 비교하기’ */
  function startOwnTest() {
    state = [null, null, null, null, null, null];
    confidence = [null, null, null, null, null, null];
    cur = 0; fromResult = false; lock = false; sessionRecorded = false;
    viewingFriend = false;
    newShuffle();
    setUrlCode("");
    clearProgress();
    renderStep();
    show("step");
    gaEv("diag_start", { page: "check", from: "friend_compare" });
  }
  if ($("resTopExtra")) $("resTopExtra").addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("#compareStartBtn") : null;
    if (b) startOwnTest();
  });

  /* 5) 로컬 기록 카운터 (2026-12-23 사용자 요청: 화면에 표시하지 않음 · localStorage 기록은 유지) */
  function updateLocalHistory() {
    var el = $("localHistory"); if (!el) return;
    el.hidden = true;
    el.textContent = "";
  }
  updateLocalHistory();

  /* 1) 1.4초 서스펜스 분석 오버레이 (6단계 완료 탭에서만 · ?r= 직접 링크는 즉시) */
  function runSuspense(done) {
    var ov = document.createElement("div");
    ov.id = "suspenseOverlay";
    ov.setAttribute("role", "status");
    ov.setAttribute("aria-live", "polite");
    ov.innerHTML = '<div class="sp-in"><span class="sp-kicker">8TONGOLF · SWING ANALYSIS</span>'
      + '<p class="sp-title">내 스윙 타입 분석 중...</p>'
      + '<p class="sp-sub">6단계 선택을 원플·투플 기준에 맞춰 정리하고 있습니다</p>'
      + '<div class="sp-gauge"><i></i></div>'
      + '<div class="sp-steps"><span>어드레스</span><span>테이크백</span><span>백스윙 탑</span><span>다운스윙</span><span>임팩트</span><span>피니시</span></div></div>';
    document.body.appendChild(ov);
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      ov.classList.add("sp-out");
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 220);
      done();
    }
    setTimeout(finish, 1400);
  }

  /* 5) GA4 이벤트 + 결과 공개 본체 */
  function realShowResult(opts) {
    opts = opts || {};
    window.__restoredNoFx = false;
    var d = diagnose();
    lastCode = codeOf();
    setUrlCode(lastCode);
    var isOwn = !viewingFriend && !opts.friendView;
    var prev = null;
    if (isOwn && !sessionRecorded) {
      try { prev = JSON.parse(lsGet("8tg_last_result", "null")); } catch (e) { prev = null; }
      if (!prev || !prev.ts) prev = null;
    }
    clearResume();
    renderResult(d, { prev: prev, friendView: !!viewingFriend });
    fromResult = false;
    show("result");
    if (isOwn && !sessionRecorded) gaEv("diag_complete", { page: "check", type: d.kind, one: d.o, two: d.t });
    if (isOwn) recordOwnResult(d);
    if (isOwn) clearProgress();
    if (!viewingFriend) gaEv("swing_result_" + d.kind.replace(/-/g, "_"), { code: lastCode, one: d.o, two: d.t });
    try {
      var tierMeta = { tier: resultTier(d).key, minority: (d.minority || []).slice(), sound: !viewingFriend, o: d.o, t: d.t };
      if (typeof window.__fxResult === "function") window.__fxResult(d.kind, tierMeta);
      else window.__wantResultFx = { kind: d.kind, meta: tierMeta };
    } catch (e) {}
  }

  function recordOwnResult(d) {
    if (sessionRecorded) { updateLocalHistory(); return; }
    sessionRecorded = true;
    var hist = [];
    try { hist = JSON.parse(lsGet("8tg_history", "[]")) || []; } catch (e) { hist = []; }
    var now = Date.now();
    hist.push({ code: codeOf(), kind: d.kind, o: d.o, t: d.t, ts: now });
    if (hist.length > 50) hist = hist.slice(-50);
    lsSet("8tg_history", JSON.stringify(hist));
    lsSet("8tg_last_result", JSON.stringify({ code: codeOf(), kind: d.kind, o: d.o, t: d.t, ts: now }));
    updateLocalHistory();
    try { renderHistory(); } catch (e) {}
  }

  function showResult(opts) {
    if (!allAnswered()) return;
    opts = opts || {};
    if (opts.suspense && !REDUCE_MOTION) {
      var token = ++suspenseToken;
      runSuspense(function () { if (token === suspenseToken) realShowResult(opts); });
      return;
    }
    realShowResult(opts);
  }

  $("selList").addEventListener("click", function (ev) {
    if (viewingFriend) return;
    var row = ev.target && ev.target.closest ? ev.target.closest(".sel-row") : null;
    if (!row) return;
    var idx = parseInt(row.getAttribute("data-revisit"), 10);
    if (isNaN(idx) || idx < 0 || idx > 5) return;
    cur = idx;
    fromResult = true;
    lock = false;
    renderStep();
    show("step");
  });

  /* ── share / copy ── */
  function copyText(t, okMsg) {
    function fallback() {
      var ok = false, ta = document.createElement("textarea");
      ta.value = t;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "0"; ta.style.left = "-9999px"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      try { ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? okMsg : "복사가 되지 않았습니다. 길게 눌러 직접 복사하십시오.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { toast(okMsg); }, fallback);
    } else { fallback(); }
  }

  /* 10) 타입별 정적 OG 공유 페이지 주소 (r/pure-one.html · r/pure-two.html · r/mixed.html) */
  function shareUrlForCode(code, kind) {
    var page = kind === "pure-one" ? "r/pure-one.html" : (kind === "pure-two" ? "r/pure-two.html" : "r/mixed.html");
    return SITE_URL + page + "?r=" + code + "&utm_source=kakao_share&utm_medium=referral";
  }

  if ($("shareBtn")) $("shareBtn").addEventListener("click", function () {
    if (!allAnswered()) return;
    var d = diagnose();
    var url = shareUrlForCode(lastCode, d.kind);
    var text = shareText(d);
    var messageWithUrl = text + "\n" + url;
    if (navigator.share) {
      try {
        /* iOS 카카오톡 중복 OG 카드 방지 · url 필드 없이 text 안의 링크 1개만 전달 */
        navigator.share({ title: "8TONGOLF 내 스윙 타입 찾기표", text: messageWithUrl }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copyText(text + "\n" + url, "결과 문구와 링크를 복사했습니다. 카톡에 붙여넣어 보내십시오.");
        });
        return;
      } catch (e) {}
    }
    copyText(text + "\n" + url, "결과 문구와 링크를 복사했습니다. 카톡에 붙여넣어 보내십시오.");
  });

  if ($("linkBtn")) $("linkBtn").addEventListener("click", function () {
    if (!allAnswered()) return;
    var d = diagnose();
    copyText(shareUrlForCode(lastCode, d.kind), "결과 링크를 복사했습니다.");
  });

  $("againBtn").addEventListener("click", function () {
    clearResume();
    clearSavedState();
    clearProgress();
    var rb2 = $("resumeBanner"); if (rb2) rb2.hidden = true;
    state = [null, null, null, null, null, null];
    confidence = [null, null, null, null, null, null];
    cur = 0; fromResult = false; lock = false; sessionRecorded = false;
    viewingFriend = false;
    newShuffle();
    setUrlCode("");
    updateLocalHistory();
    show("intro");
  });

  /* ── 내 결과 카드 저장 · 1080×1080 PNG (외부 라이브러리 없이 canvas) ── */
  var cardDataUrl = "";
  var cardForCode = "";
  var cardShareFile = null;

  function withCardFonts(cb) {
    try {
      if (document.fonts && document.fonts.load) {
        var ftxt = resultPhotoFontText();
        Promise.all([
          document.fonts.load('700 112px "Noto Serif KR"', '순수 원플레인 순수 투플레인 혼합형'),
          document.fonts.load('900 112px "Noto Serif KR"', '순수 원플레인 순수 투플레인 혼합형'),
          document.fonts.load('900 46px "Pretendard Variable"', '8TONGOLF 내 스윙 타입 찾기표'),
          document.fonts.load('italic 700 30px "Playfair Display"', 'ONE PLANE vs. TWO PLANE'),
          document.fonts.load('900 40px "Pretendard Variable"', ftxt),
          document.fonts.load('800 40px "Pretendard Variable"', ftxt),
          document.fonts.load('700 40px "Pretendard Variable"', ftxt),
          document.fonts.load('600 40px "Pretendard Variable"', ftxt),
          document.fonts.load('900 90px "Noto Serif KR"', ftxt),
          document.fonts.load('italic 900 44px "Playfair Display"', ftxt),
          document.fonts.load('italic 800 44px "Playfair Display"', ftxt),
          document.fonts.load('900 44px "Playfair Display"', ftxt),
          document.fonts.ready
        ]).then(cb, cb);
        return;
      }
    } catch (e) {}
    cb();
  }

  function fitFontSize(c, text, weight, size, family, maxW) {
    var s = size;
    while (s > 20) {
      c.font = weight + " " + s + "px " + family;
      if (c.measureText(text).width <= maxW) break;
      s -= 4;
    }
    return s;
  }

  /* 공식 정본 벡터 워드마크(순백) · 캔버스 마스트 공용 (2026-12-25 통일)
     loadDrawableImage(onload + img.decode() + 12×12 실제 픽셀 프로브)로 ‘실제로 그려지는 Image’만 사용.
     실패하면 기존 텍스트("8TONGOLF")로 자동 폴백 · 카드가 비거나 깨지지 않는다. */
  var WM_WHITE = null, wmLoading = null;
  function withWordmark(cb) {
    if (WM_WHITE) { cb(WM_WHITE); return; }
    if (!wmLoading) {
      wmLoading = loadDrawableImage("assets/logo_wordmark_white.png", { probe: true, timeout: 4000 }).then(function (im) {
        if (im && im.naturalWidth > 0) WM_WHITE = im;
        return WM_WHITE;
      }, function () { return null; });
    }
    wmLoading.then(function (wm) {
      if (!wm) wmLoading = null;
      try { cb(wm); } catch (e) {}
    }, function () { wmLoading = null; try { cb(null); } catch (e) {} });
  }
  /* 워드마크를 (x, 세로중심 cy, 높이 h)에 그린다 · 성공 시 실제 폭(px), 실패 시 0 반환 */
  function wmDraw(c, wm, x, cy, h) {
    if (!wm || !wm.complete || !(wm.naturalWidth > 0)) return 0;
    var w = h * (wm.naturalWidth / wm.naturalHeight);
    try { c.drawImage(wm, x, cy - h / 2, w, h); return w; } catch (e) { return 0; }
  }

  /* ── 내 결과 카드 저장 · 1080×1080 PNG (2026-12-26 블랙세트: 매트 블랙 마스트·푸터 + 빨강 4px/골드 2px 이중 선 + QR) ── */
  function drawResultCard(d) {
    var W = 1080, H = 1080, M = 60;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    if (!c) throw new Error("canvas 2d unavailable");
    var PAPER = "#FAF8F4", WHITE = "#FFFFFF", INK = "#14171A", RED = "#8F1216",
        QUIET = "#4A4F55", LINE = "#DCD6C8", SKY = "#89CADC", CREAM = "#FEFDE1",
        CREAM_LINE = "#DDD8A8", GOLD = "#D4A72C", GOLD_TXT = "#E3BD5B", SOFT_LINE = "#E9E3D6";
    var SANS = "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif", SERIF = "'Noto Serif KR', 'Nanum Myeongjo', serif", DISP = "'Playfair Display', Georgia, serif";
    var CW = W - M * 2;
    var i, ri;
    var isMixed = d.kind === "mixed";
    var tier = resultTier(d);
    var FOOT_H = 172, FOOT_TOP = H - FOOT_H, LIMIT = FOOT_TOP - 14;
    var trace = [];
    function ls(px) { try { c.letterSpacing = px + "px"; } catch (e) {} }
    function rr(x, y, w, h, r) { rrect(c, x, y, w, h, r); }
    function wrap(text, maxW) {
      var out = [], cur = "", i, wi;
      var words = String(text).split(" ");
      for (wi = 0; wi < words.length; wi++) {
        var wd = words[wi];
        var test = cur ? (cur + " " + wd) : wd;
        if (c.measureText(test).width <= maxW) { cur = test; continue; }
        if (cur) { out.push(cur); cur = ""; }
        if (c.measureText(wd).width > maxW) {
          var ch = "";
          for (i = 0; i < wd.length; i++) {
            var nxt = ch + wd.charAt(i);
            if (c.measureText(nxt).width > maxW && ch) { out.push(ch); ch = wd.charAt(i); }
            else ch = nxt;
          }
          cur = ch;
        } else cur = wd;
      }
      if (cur) out.push(cur);
      return out;
    }
    function put(txt, x, y, font, color, align, maxW, tag) {
      c.font = font; c.fillStyle = color; c.textAlign = align || "left";
      var w = c.measureText(txt).width;
      c.fillText(txt, x, y);
      trace.push({ tag: tag || "", text: String(txt), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: Math.round(w * 10) / 10, align: align || "left", maxW: maxW || 0 });
      return w;
    }
    function wrapRuns(runs, maxW) {
      var tokens = [];
      runs.forEach(function (rn) {
        var parts = String(rn.t).split(/(\s+)/).filter(function (s) { return s.length; });
        parts.forEach(function (pt) { tokens.push({ t: pt, font: rn.font, color: rn.color }); });
      });
      var lines = [], line = [], lw = 0;
      function pushLine() { if (line.length) { lines.push({ toks: line, w: lw }); line = []; lw = 0; } }
      tokens.forEach(function (tk) {
        c.font = tk.font;
        var w = c.measureText(tk.t).width;
        var isSpace = /^\s+$/.test(tk.t);
        if (!isSpace && lw > 0 && lw + w > maxW) pushLine();
        if (isSpace && lw === 0) return;
        line.push({ t: tk.t, font: tk.font, color: tk.color, w: w });
        lw += w;
      });
      pushLine();
      return lines;
    }
    function paint(k, xg) {
      trace = [];
      var sf = k;
      c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
      c.textBaseline = "alphabetic"; ls(0);

      /* 1 · 마스트헤드 — 크림슨 레드 + 좌측 '8TONGOLF · 내 스윙 타입 찾기표' + 골드 2px 하단선 (2026-12-26 빨간 배너) */
      c.fillStyle = RED; c.fillRect(0, 0, W, 82);
      var bw = wmDraw(c, WM_WHITE, M, 43, 30);
      if (bw > 0) trace.push({ tag: "mast-brand", text: "8TONGOLF", x: M, y: 43, w: Math.round(bw * 10) / 10, align: "left", maxW: 0, img: true });
      else { put("8TONGOLF", M, 54, "900 38px " + SANS, "#FEFDE1", "left", 0, "mast-brand"); bw = c.measureText("8TONGOLF").width; }
      c.fillStyle = "rgba(254,253,225,.6)"; c.beginPath(); c.arc(M + bw + 18, 43, 3.2, 0, Math.PI * 2); c.fill();
      put("내 스윙 타입 찾기표", M + bw + 34, 52, "800 25px " + SANS, "#FEFDE1", "left", W - M - (M + bw + 34), "mast-title");
      c.fillStyle = GOLD; c.fillRect(0, 82, W, 2);

      /* 2 · 서브바 + 골드 헤어라인 */
      put("스윙분석 특집 · 결과 카드", M, 112, "800 21px " + SANS, INK, "left", 0, "sub-l");
      c.fillStyle = GOLD; c.fillRect(M, 121, CW, 3);
      c.fillStyle = "rgba(20,23,26,.16)"; c.fillRect(0, 124, W, 1);

      /* 3 · RESULT 필 */
      ls(2); c.font = "900 19px " + SANS;
      var pillTxt = "RESULT · 진단 결과";
      var pillW = c.measureText(pillTxt).width + 34;
      c.fillStyle = RED; rr(M, 134, pillW, 34, 4); c.fill();
      put(pillTxt, M + 17, 157, "900 19px " + SANS, "#FFFFFF", "left", pillW - 20, "pill"); ls(0);

      /* 4 · 히어로 — 타이틀 + 점수 + 메타 + 3단계 잠금 배지 */
      var titleKo = d.kind === "pure-one" ? "순수 원플레인" : (d.kind === "pure-two" ? "순수 투플레인" : "혼합형");
      var scoreTxt = isMixed ? ("(원플 " + d.o + " · 투플 " + d.t + ")") : "(6/6)";
      var enTitle = d.kind === "pure-one" ? "ONE PLANE SWING" : (d.kind === "pure-two" ? "TWO PLANE SWING" : "MIXED SWING");
      var ts = 92, ss = 38, tw0 = 0, sw0 = 0;
      while (ts > 44) {
        c.font = "900 " + ts + "px " + SERIF; tw0 = c.measureText(titleKo).width;
        c.font = "900 " + ss + "px " + SANS; sw0 = c.measureText(scoreTxt).width;
        if (tw0 + 12 + sw0 <= CW) break;
        ts -= 4; ss = Math.max(24, Math.round(ts * 0.44));
      }
      put(titleKo, M, 250, "900 " + ts + "px " + SERIF, INK, "left", CW, "hero-title");
      put(scoreTxt, M + tw0 + 12, 250, "900 " + ss + "px " + SANS, INK, "left", CW - tw0 - 12, "hero-score");
      ls(1); var mfs = 19; var mTxt = enTitle + " · 원플 " + d.o + " · 투플 " + d.t; c.font = "800 " + mfs + "px " + SANS;
      while (mfs > 12 && c.measureText(mTxt).width > CW) { mfs -= 1; c.font = "800 " + mfs + "px " + SANS; }
      put(mTxt, M, 279, "800 " + mfs + "px " + SANS, QUIET, "left", CW, "hero-meta"); ls(0);

      ls(1); var bfs = 20; c.font = "900 " + bfs + "px " + SANS;
      while (bfs > 13 && c.measureText(tier.badge).width + 44 > CW) { bfs -= 1; c.font = "900 " + bfs + "px " + SANS; }
      var badgeW = Math.min(CW, c.measureText(tier.badge).width + 44), badgeY = 292, badgeH = 38;
      var bg = c.createLinearGradient(M, 0, M + badgeW, 0);
      if (tier.key === "danger") { bg.addColorStop(0, "#C4161C"); bg.addColorStop(0.55, "#9E0B0F"); bg.addColorStop(1, "#7C0609"); }
      else if (tier.key === "warn") { bg.addColorStop(0, "#FFD98A"); bg.addColorStop(0.5, "#E8A21C"); bg.addColorStop(1, "#C4830A"); }
      else { bg.addColorStop(0, "#F3DC92"); bg.addColorStop(0.52, "#D9AE38"); bg.addColorStop(1, "#BE8F1B"); }
      c.fillStyle = bg; rr(M, badgeY, badgeW, badgeH, badgeH / 2); c.fill();
      c.strokeStyle = tier.key === "danger" ? "#5E0508" : (tier.key === "warn" ? "#A36A00" : "#B08517"); c.lineWidth = 2; rr(M, badgeY, badgeW, badgeH, badgeH / 2); c.stroke();
      put(tier.badge, M + 22, badgeY + 26.5, "900 " + bfs + "px " + SANS, tier.key === "danger" ? "#FFFFFF" : "#1A1408", "left", badgeW - 16, "tier-badge"); ls(0);
      put(tier.line, M, badgeY + badgeH + 24, "900 21px " + SANS, tier.key === "danger" ? "#9E0B0F" : (tier.key === "warn" ? "#9A5A00" : INK), "left", CW, "tier-line");

      /* 5 · 구분선 */
      var divY = 376;
      c.fillStyle = INK; c.fillRect(M, divY, CW, 3);

      /* 6 · 01~06 스탬프 타일 */
      var stHeadY = divY + 26 + Math.round(xg * 0.5);
      put("내 6단계 선택 · STAMP 01~06", M, stHeadY, "900 20px " + SANS, INK, "left", 0, "stamp-h");
      put(isMixed ? "빨간 테두리 = 섞인 단계" : "숫자 · 색 = 내가 고른 조건", W - M, stHeadY, "700 17px " + SANS, QUIET, "right", 0, "stamp-sub");
      var stY = stHeadY + 12, stH = 96, stGap = 8, stW = (CW - stGap * 5) / 6;
      var mixSet = {};
      if (isMixed) d.minority.forEach(function (ix) { mixSet[ix] = 1; });
      for (i = 0; i < 6; i++) {
        var sx = M + i * (stW + stGap), isOne = state[i] === "one", isMix = !!mixSet[i];
        c.fillStyle = isOne ? SKY : CREAM;
        rr(sx, stY, stW, stH, 10); c.fill();
        var bLw = isMix ? 4 : 1.6;
        c.strokeStyle = isMix ? RED : (isOne ? "rgba(20,23,26,.30)" : CREAM_LINE);
        c.lineWidth = bLw;
        rr(sx + bLw / 2, stY + bLw / 2, stW - bLw, stH - bLw, 9); c.stroke();
        put(pad2(i + 1), sx + 12, stY + 27, "900 19px " + DISP, INK, "left", 0, "stamp-num");
        var bcx = sx + stW - 20, bcy = stY + 20;
        c.beginPath(); c.arc(bcx, bcy, 10, 0, Math.PI * 2); c.fillStyle = RED; c.fill();
        if (isMix) {
          c.fillStyle = "#FFFFFF"; c.font = "900 15px " + SANS; c.textAlign = "center";
          c.fillText("!", bcx, bcy + 5);
          trace.push({ tag: "stamp-bang", text: "!", x: bcx, y: bcy + 5, w: 8, align: "center", maxW: 0 });
        } else {
          c.beginPath(); c.moveTo(bcx - 4.6, bcy + 0.4); c.lineTo(bcx - 1.4, bcy + 3.8); c.lineTo(bcx + 4.8, bcy - 3.2);
          c.strokeStyle = "#FFFFFF"; c.lineWidth = 2.4; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
        }
        put(isOne ? "원" : "투", sx + stW / 2, stY + 67, "900 33px " + SANS, INK, "center", stW - 12, "stamp-val");
        put(SHORT_LABELS[i], sx + stW / 2, stY + 87, "800 16px " + SANS, INK, "center", stW - 10, "stamp-lab");
      }
      var stampsBottom = stY + stH;

      /* 7 · 10-SECOND SUMMARY 카드 */
      var rows = resultPhotoSummary(d);
      var sumTop = stampsBottom + 16 + xg, padX = 20;
      var chipW = 162, chipH = 30;
      var valX = M + padX + chipW + 14, valMaxW = CW - padX * 2 - chipW - 14;
      var valFs = Math.round(21 * sf), valLH = Math.round(27 * sf);
      var valFont = "800 " + valFs + "px " + SANS;
      var rowPad = Math.round(7 * sf), sumHeadH = Math.round(40 * sf);
      c.font = valFont;
      var wrapped = rows.map(function (r) { return wrap(r.v, valMaxW); });
      var rowHs = wrapped.map(function (ln) { return Math.max(chipH, ln.length * valLH) + rowPad * 2; });
      var rowsH = 0; for (ri = 0; ri < rowHs.length; ri++) rowsH += rowHs[ri];
      var sumH = sumHeadH + rowsH + 6;

      c.fillStyle = WHITE; rr(M, sumTop, CW, sumH, 14); c.fill();
      c.strokeStyle = LINE; c.lineWidth = 1.6; rr(M + 0.8, sumTop + 0.8, CW - 1.6, sumH - 1.6, 14); c.stroke();
      c.save(); rr(M, sumTop, CW, sumH, 14); c.clip();
      c.fillStyle = RED; c.fillRect(M, sumTop, CW, 6);
      c.restore();
      ls(1.2); put("10-SECOND SUMMARY · 10초 요약", M + padX, sumTop + Math.round(31 * sf), "900 " + Math.round(19 * sf) + "px " + SANS, RED, "left", CW - padX * 2, "sum-h"); ls(0);

      var ry = sumTop + sumHeadH;
      for (ri = 0; ri < rows.length; ri++) {
        var rh = rowHs[ri];
        if (ri > 0) { c.fillStyle = SOFT_LINE; c.fillRect(M + padX, ry, CW - padX * 2, 1.2); }
        var chipY = ry + (rh - chipH) / 2;
        c.fillStyle = CREAM; rr(M + padX, chipY, chipW, chipH, 4); c.fill();
        c.strokeStyle = CREAM_LINE; c.lineWidth = 1.5; rr(M + padX + 0.75, chipY + 0.75, chipW - 1.5, chipH - 1.5, 4); c.stroke();
        put(rows[ri].k, M + padX + chipW / 2, chipY + 20.5, "900 16px " + SANS, INK, "center", chipW - 12, "sum-k");
        var linesArr = wrapped[ri];
        var blockH = linesArr.length * valLH;
        var blockTop = ry + (rh - blockH) / 2;
        for (var li = 0; li < linesArr.length; li++) put(linesArr[li], valX, blockTop + Math.round(valFs * 0.94) + li * valLH, valFont, INK, "left", valMaxW, "sum-v");
        ry += rh;
      }
      var sumBottom = sumTop + sumH;

      /* 8 · 연습법 구분 원칙 박스 (크림 + 골드 좌측 바) */
      var remTop = sumBottom + 16 + Math.round(xg * 0.6), pPadX = 20, remPadX = 14, remPadY = Math.round(9 * sf);
      var remFs = Math.round(17.5 * sf), remLH = Math.round(22 * sf);
      var ruleBold = "900 " + remFs + "px " + SANS, ruleReg = "700 " + remFs + "px " + SANS;
      var ruleTail = PRACTICE_RULE.replace("연습법 구분 원칙: ", "");
      var ruleRuns = [
        { t: "연습법 구분 원칙: ", font: ruleBold, color: RED },
        { t: ruleTail, font: ruleReg, color: INK }
      ];
      var remW = CW - pPadX * 2 - remPadX * 2 - 8;
      var remLines = wrapRuns(ruleRuns, remW);
      var remH = remPadY * 2 + remLines.length * remLH;
      c.fillStyle = CREAM; rr(M + pPadX, remTop, CW - pPadX * 2, remH, 8); c.fill();
      c.strokeStyle = CREAM_LINE; c.lineWidth = 1.6; rr(M + pPadX + 0.8, remTop + 0.8, CW - pPadX * 2 - 1.6, remH - 1.6, 8); c.stroke();
      c.fillStyle = GOLD; rr(M + pPadX, remTop + 8, 5, remH - 16, 2.5); c.fill();
      for (var rli = 0; rli < remLines.length; rli++) {
        var ln = remLines[rli];
        var lx = M + pPadX + remPadX + 8;
        var ly = remTop + remPadY + Math.round(remFs * 0.95) + 2 + rli * remLH;
        var lineTxt = "";
        for (var ti = 0; ti < ln.toks.length; ti++) {
          var tk = ln.toks[ti];
          c.font = tk.font; c.fillStyle = tk.color; c.textAlign = "left";
          c.fillText(tk.t, lx, ly);
          lx += tk.w; lineTxt += tk.t;
        }
        trace.push({ tag: "rule", text: lineTxt, x: M + pPadX + remPadX + 8, y: ly, w: Math.round(ln.w * 10) / 10, align: "left", maxW: remW + 2 });
      }
      return remTop + remH;
    }

    var bottom0 = paint(1, 0);
    var k = 1;
    while (bottom0 > LIMIT && k > 0.70) {
      k = Math.round((k - 0.03) * 100) / 100;
      bottom0 = paint(k, 0);
    }
    var slack = LIMIT - bottom0;
    var xg = Math.max(0, Math.min(34, slack / 4));
    var bottom = paint(k, xg);

    /* 9 · 풋터 — 매트 블랙 + 빨강 4px / 골드 2px 이중 선 + 흰 워드마크 + QR */
    c.fillStyle = INK; c.fillRect(0, FOOT_TOP, W, FOOT_H);
    c.fillStyle = RED; c.fillRect(0, FOOT_TOP, W, 4);
    c.fillStyle = GOLD; c.fillRect(0, FOOT_TOP + 4, W, 2);

    var qm = QR_MATRICES.share;
    var qn = qm.length, qmod = 3, qpad = 8;
    var qbox = qn * qmod + qpad * 2;
    var qx = W - M - qbox, qy = FOOT_TOP + 16;
    c.fillStyle = WHITE; rr(qx, qy, qbox, qbox, 8); c.fill();
    c.fillStyle = "#14171A";
    for (var qyy = 0; qyy < qn; qyy++) {
      var qrow = qm[qyy];
      for (var qxx = 0; qxx < qn; qxx++) {
        if (qrow.charAt(qxx) === "1") c.fillRect(qx + qpad + qxx * qmod, qy + qpad + qyy * qmod, qmod, qmod);
      }
    }
    put("8초 자가진단", qx + qbox / 2, FOOT_TOP + 154, "800 15px " + SANS, GOLD_TXT, "center", qbox + 24, "foot-qr-cap");

    var leftMaxW = qx - M - 22;
    var fwm = wmDraw(c, WM_WHITE, M, FOOT_TOP + 46, 42);
    if (fwm > 0) {
      trace.push({ tag: "foot-brand", text: "8TONGOLF", x: M, y: FOOT_TOP + 46, w: Math.round(fwm * 10) / 10, align: "left", maxW: 0, img: true });
      put("기획 · 분석 김윤택 프로 · @8tongolf", M, FOOT_TOP + 102, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    } else {
      put("8TONGOLF · 기획 · 분석 김윤택 프로 · @8tongolf", M, FOOT_TOP + 92, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    }
    put("ONE PLANE SWING SPECIALIST", M, FOOT_TOP + 140, "800 13px " + SANS, GOLD, "left", leftMaxW, "foot-tag");

    window.__resultCard1080Info = { w: W, h: H, kind: d.kind, o: d.o, t: d.t, k: k, xg: xg, bottom: bottom, limit: LIMIT, footerTop: FOOT_TOP, trace: trace };
    return cv;
  }

  function prepResultCard(d) {
    cardDataUrl = "";
    cardForCode = codeOf();
    var codeAt = cardForCode;
    withWordmark(function () { withCardFonts(function () {
      try {
        var cv = drawResultCard(d);
        if (codeOf() === codeAt) cardDataUrl = cv.toDataURL("image/png");
      } catch (e) { cardDataUrl = ""; }
    }); });
  }

  function dataUrlToPngFile(dataUrl, name) {
    var bin = atob(dataUrl.split(",")[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new File([arr], name, { type: "image/png" });
  }

  /* iOS·Android 인스타·카톡·틱톡·네이버·페북 인앱 브라우저 감지 · <a download>·canvas 길게 누르기가 막히는 환경 안내 */
  var IN_APP = /Instagram|KAKAOTALK|FBAN|FBAV|FB_IAB|Line|NAVER|TikTok|musical_ly|Bytedance|Threads/i.test(navigator.userAgent || "");

  /* 3·11) 모든 PNG 모달 공통: 실제 <img src="data:image/png;base64,..."> 미리보기 + 공유 시트 우선 + 길게 눌러 ‘사진에 저장’ 안내 */
  function openCardSheet(dataUrl, opts) {
    opts = opts || {};
    var modal = $("cardModal");
    var heading = opts.heading || "내 결과 카드 · 1080×1080 PNG";
    var filename = opts.filename || "8TONGOLF_내스윙결과.png";
    var w = opts.w || 1080, h = opts.h || 1080;
    $("cardModalH").textContent = heading;
    $("cardSaveGuide").textContent = IN_APP
      ? "아래 이미지를 꾹 눌러 ‘사진에 저장’ 하세요."
      : "아래 이미지를 꾹 눌러 \"사진에 저장\" 하거나, PNG 저장 버튼으로 저장하십시오.";
    var img = $("cardPreview");
    img.src = dataUrl;
    img.setAttribute("width", String(w));
    img.setAttribute("height", String(h));
    img.classList.toggle("tall", h > w);
    /* r20 — Android Chrome 은 data: URL 다운로드·새 창 열기를 차단 → Blob objectURL 사용 */
    try { if (window.__cardSheetBlobUrl) URL.revokeObjectURL(window.__cardSheetBlobUrl); } catch (eR0) {}
    var sheetBlobUrl = "";
    try { sheetBlobUrl = URL.createObjectURL(dataUrlToBlob(dataUrl)); window.__cardSheetBlobUrl = sheetBlobUrl; } catch (eB0) { sheetBlobUrl = ""; }
    var sheetHref = sheetBlobUrl || dataUrl;
    $("cardDl").href = sheetHref;
    $("cardDl").setAttribute("download", filename);
    $("cardDl").textContent = "⬇ PNG 저장 (" + filename + ")";
    $("cardOpen").href = sheetHref;
    $("cardShareBtn").hidden = true;
    cardShareFile = null;
    var canShare = false;
    try {
      /* r4: 공유 시트 저장 버튼은 iOS 전용 — Android Chrome·삼성인터넷은 바로 <a download> 저장(공유 시트엔 '저장' 선택지가 없음) */
      if (IS_MOBILE_SHARE && navigator.canShare && window.File) {
        var file = dataUrlToPngFile(dataUrl, filename);
        if (navigator.canShare({ files: [file] })) { cardShareFile = file; canShare = true; }
      }
    } catch (e) { canShare = false; }
    if (canShare && navigator.share) $("cardShareBtn").hidden = false;
    $("cardDl").classList.toggle("secondary", canShare);
    /* r11 — 인앱: 경고 박스·링크 복사 0. 공유 시트 버튼(지원 시) + 이미지를 꾹 눌러 저장 안내만 표시 */
    var cdl = $("cardDl"), cop = $("cardOpen");
    if (IN_APP) {
      /* r20 — 갤럭시 인앱에서도 버튼 0개 금지: <a download>만 숨기고 ‘이미지 새 창에서 열기’(blob URL)는 남긴다.
         공유 시트가 되면 공유 버튼, 안 되면 ‘길게 눌러 저장’ + ‘⋮ → 다른 브라우저로 열기’ 안내 */
      if (cdl) { cdl.hidden = true; cdl.style.display = "none"; }
      if (cop) { cop.hidden = false; cop.style.display = ""; cop.textContent = IS_ANDROID_UA ? "🖼 이미지 새 창에서 열기 (길게 눌러 저장)" : "이미지 새 창에서 열기"; }
      if ($("cardShareBtn")) $("cardShareBtn").hidden = !canShare;
      $("cardSaveGuide").textContent = IS_ANDROID_UA
        ? (canShare ? "‘공유 시트로 저장’을 누르거나 이미지를 꾹 눌러 ‘사진에 저장’ 하십시오. 안 되면 우측 상단 ⋮ → 다른 브라우저(Chrome·삼성인터넷)로 열어 저장하십시오."
                    : "이미지를 꾹 눌러 ‘사진에 저장’ 하십시오. 안 되면 우측 상단 ⋮ → 다른 브라우저(Chrome·삼성인터넷)로 열어 저장하십시오.")
        : (canShare ? "‘공유 시트로 저장’을 누르거나 이미지를 꾹 눌러 ‘사진에 저장’ 하십시오." : "아래 이미지를 꾹 눌러 ‘사진에 저장’ 하세요.");
    } else {
      if (cdl) { cdl.hidden = false; cdl.style.display = ""; }
      if (cop) { cop.hidden = false; cop.style.display = ""; cop.textContent = "이미지 새 창에서 열기"; }
    }
    modal.hidden = false;
    if (!canShare) {
      var dlOk = false;
      if (!IN_APP) { dlOk = triggerDownload(dataUrl, filename); }
      toast(IN_APP ? (IS_ANDROID_UA ? "이미지를 꾹 눌러 저장 · 안 되면 우측 상단 ⋮ → 다른 브라우저로 열기" : "아래 이미지를 꾹 눌러 ‘사진에 저장’ 하세요.") : (dlOk ? "PNG 저장을 시도했습니다 · 안 되면 이미지를 길게 눌러 저장하십시오." : "저장이 막혔습니다 · 아래 이미지를 길게 눌러 저장하십시오."));
    } else {
      toast("‘공유 시트로 저장’ 또는 이미지를 길게 눌러 ‘사진에 저장’ 하십시오.");
    }
  }

  $("saveCardBtn").addEventListener("click", function () {
    if (!allAnswered()) return;
    var d = diagnose();
    var type = resultTypeKey(d);
    try { gaEv("result_card_save", { page: "check", type: type, variant: "1x1" }); } catch (e) {}
    var code = codeOf();
    if (cardDataUrl && cardForCode === code) { openCardSheet(cardDataUrl, { heading: "내 결과 카드 · 1080×1080 PNG", filename: "8TONGOLF_" + resultFileSlug(d) + "_카드.png", w: 1080, h: 1080 }); return; }
    cardForCode = code;
    withWordmark(function () { withCardFonts(function () {
      try {
        cardDataUrl = drawResultCard(d).toDataURL("image/png");
        openCardSheet(cardDataUrl, { heading: "내 결과 카드 · 1080×1080 PNG", filename: "8TONGOLF_" + resultFileSlug(d) + "_카드.png", w: 1080, h: 1080 });
      } catch (e) { toast("카드를 만들지 못했습니다. 다시 누르십시오."); }
    }); });
  });

  /* ══════════ 결과 카드 사진 저장 v2 (4:5 · 1080×1350 · 2026-12-25 로컬 시안 · 배포 안 함) ══════════
     Card 1 · 결과 카드 (매거진 커버)      : 스플릿 스포트라이트(compare_swing_original.jpg) + 01~06 스탬프 + 10초 요약 + 02 내 연습법 vs 쟤 연습법
     Card 2 · 나만의 교정 처방 카드        : 섞인 단계 From → To 이동표 + 대표 연습법 / 피해야 할 반대쪽 연습법
     모든 코칭 문구는 사용자 확정 카피 원문 그대로 · 사설 드릴 0 · 외부 인명 0 */
  var RESULT_PHOTO_NAME = "8TONGOLF_결과카드_4x5.png";
  var RESULT_PHOTO_NAME2 = "8TONGOLF_교정처방카드_4x5.png";
  var RESULT_PDF_NAME = "8TONGOLF_4쪽가이드.pdf";
  function resultFileSlug(d) {
    if (d.kind === "pure-one") return "순수원플레인_6";
    if (d.kind === "pure-two") return "순수투플레인_6";
    return "혼합형_원플" + d.o + "투플" + d.t;
  }
  function setResultFileNames(d) {
    var sl = resultFileSlug(d);
    RESULT_PHOTO_NAME = "8TONGOLF_" + sl + "_요약.png";
    RESULT_PHOTO_NAME2 = "8TONGOLF_" + sl + "_교정법.png";
    RESULT_PDF_NAME = "8TONGOLF_" + sl + ".pdf";
    var pb = document.getElementById("resPdfBtn"); if (pb) pb.setAttribute("download", RESULT_PDF_NAME);
  }
  var resultPhotoDataUrl = "", resultPhoto2DataUrl = "";
  var resultPhotoForCode = "";
  var resultPhotoOk = false;          /* 카드 01 스플릿 사진이 실제로 그려졌는지 (빈칸 여부) */
  var resultMarkBase = null;          /* { one, two, cmp } — 실제로 그려지는 Image 만 */
  var resultStepImgs = {};            /* { "2_one": Image, ... } — CARD 02 단계 비교 사진 */
  var resultSealImgs = { one: null, two: null }; /* 2026-12-25 순수 6/6 공식 8TONGOLF 인증 씰 (CARD 01 전용) */

  var rpModalShareFile = null;
  var rpModalWhich = 1, rpModalDataUrl = "", rpModalFileName = RESULT_PHOTO_NAME;
  var rpModalItems = [];
  var UA_STR = navigator.userAgent || "";
  var IS_ANDROID_UA = /Android/i.test(UA_STR);
  var IS_IOS_UA = /iPhone|iPad|iPod/i.test(UA_STR) || (/Macintosh/i.test(UA_STR) && (navigator.maxTouchPoints || 0) > 1);
  /* 2026-12-27: 파일 공유 시트(Web Share files)는 모바일(iOS·iPadOS·Android)에서만. macOS·Windows 데스크톱 Safari 는 canShare(files)=true 여도 공유 시트 대신 <a download> 즉시 저장 */
  var IS_MOBILE_SHARE = IS_IOS_UA || IS_ANDROID_UA;

  /* 연습법 — 2026-12-25 사용자 확정(IMG_6789 원문 복구): 오타 '재'→'쟤'만 고치고 문구는 그대로 · 줄임말 서브 문구 없음 */
  var PRACTICE_PLANE = {
    one: { title: "원플레인 스윙어", main: "인투인(in‑to‑in) 몸의 회전이 나타나는 운동법 · 양팔에 공을 끼고 바디 연습", sub: "" },
    two: { title: "투플레인 스윙어", main: "등지고 1시로 던지는 투플레인 연습", sub: "" }
  };
  var PRACTICE_LABEL = { ok: "✔ 내 연습법 (O)", bad: "✖ 쟤 연습법 (X) · 하면 꼬이는 길" };
  var PRACTICE_COPY = {
    one: { ok: PRACTICE_PLANE.one.main, bad: PRACTICE_PLANE.two.main },
    two: { ok: PRACTICE_PLANE.two.main, bad: PRACTICE_PLANE.one.main }
  };
  var PRACTICE_RULE = "연습법 구분 원칙: 기준 방향을 정했다면 반대쪽 연습법은 섞지 말고, 한쪽의 레슨만 받아들이며 배워 나가십시오.";
  var MIXED_COLLIDE = "따로 쓰면 완벽 · 섞이면 충돌!";
  /* r20.3 (2026-12-30) — 02 교정 방법 주의점: [✕ 원플]/[✕ 투플] 크림슨 네모 배지 + 섞임·꼬임·충돌 배합 문구
     (프로님 승인 표 = 투플레인 기준 '✕ 원플' 을 피함 · 원플 카드에선 자동 반전 '✕ 투플') */
  var VER_MIX_BADGE = { one: "원플", two: "투플" };
  var VER_MIX_AVOID = {
    one: ["척추각·왼골반·스탠스", "손 두덩이 먼저·작은 아크", "오른어깨 바깥·낮은 탑", "구심력·왼발 차기", "Through(접어 감기)", "낮고 안쪽 피니시"],
    two: ["우측 기울임·좁은 스탠스", "헤드 먼저·넓은 아크", "오른귀 안쪽·높은 탑", "원심력·우→좌 체중 이동", "Twist(돌려 감기)", "높은 왼어깨 피니시"]
  };
  var VER_MIX_RESULT = ["정반대 셋업 섞임", "출발 타이밍 꼬임", "탑 위치·라인 충돌", "체중 이동·회전 꼬임", "정반대 릴리스 충돌", "마무리 궤도 섞임"];
  var VER_MIX_SUMMARY_A = "한 스윙에 원플·투플이 섞이면 ";
  var VER_MIX_SUMMARY_B = "타이밍이 꼬이고 방향이 충돌합니다.";
  var VER_MIX_SUMMARY = VER_MIX_SUMMARY_A + VER_MIX_SUMMARY_B;

  /* 6단계 원플 ↔ 투플 1:1 대조 — v4(2026-12-27) 정본 SWING_CANON_20261227.md 기준 리라이트 (한 줄 핵심 1포인트) */
  var VER_DIFF = [
    { one: "정면 일자 · 허리 숙임 깊게 · 넓게 · 왼발 오픈",
      two: "우측 기울임 · 왼골반 왼쪽 · 좁게 · 왼발 닫음",
      avoid: "척추각·왼골반·스탠스 폭 섞기 금지" },
    { one: "손 두덩이 먼저 · 작은 아크 · 헤드 약간 닫혀 보임(척추각 스퀘어)",
      two: "헤드 먼저 · 넓은 아크 · 헤드 지면과 일자(살짝 열림)",
      avoid: "출발 순서(손 두덩이↔헤드)·아크 크기 섞기 금지" },
    { one: "오른어깨보다 손 두덩이 등 뒤 · 탑 높이는 오른어깨 바깥선 기준(유연성 따라 위아래 자유 변형) · O:레이오프 ~ 타겟 평행 · X:크로스오버",
      two: "오른귀~오른어깨 사이 안쪽 · 탑 높이는 오른어깨선 위쪽~귀 쪽 기준(유연성 따라 위아래 자유 변형) · O:크로스오버 ~ 타겟 평행 · X:레이오프",
      avoid: "탑 위치·샤프트 라인 섞기 금지" },
    { one: "구심력 · 왼발 지면 차기 · 왼어깨 많이 열림",
      two: "원심력 · 우→좌 체중 이동 · 왼쪽 벽 · 덜 열림",
      avoid: "구심력↔원심력 · 왼발 차기↔우→좌 이동 섞기 금지" },
    { one: "인투인 · 손목을 왼손등 쪽으로 접어가는 릴리스||Through Release · 2가지 가능",
      two: "인아웃(1시) · 손목을 왼쪽으로 돌리는 릴리스||Twist Release · 열림→닫힘 필수",
      avoid: "손목을 왼손등 쪽으로 접어가는 릴리스 ↔ 손목을 왼쪽으로 돌리는 릴리스 섞기 금지 (투플은 Twist Release 필수)" },
    { one: "낮게 안쪽 감김 · 허리 곧게 · 시선 타겟으로 빠르게",
      two: "높게 왼어깨(귀) 위 · 우측 기울어짐 · 시선 공에 오래",
      avoid: "피니시 높이·시선 머묾 섞기 금지" }
  ];
  /* 6단계 3줄 상세 — CARD 02 사진 옆 빈칸: 동작 · 체크 · 주의 (2026-12-25 사용자 승인 구조)
     v4(2026-12-27): 정본(SWING_CANON_20261227.md) 기준 1:1 대조 리라이트 — kp = 동작 맨 앞 굵은 핵심 1포인트 */
  var VER_3L = [
    { one: { kp: "정면 일자 · 허리 숙임 깊게", act: "넓은 스탠스 · 왼발 오픈 (물레방아 회전)", chk: "정면에서 척추가 일자 · 양어깨 수평", cau: "우측으로 기울이거나 허리를 덜 숙이지 않기" },
      two: { kp: "우측 기울임 · 왼골반 왼쪽", act: "좁은 스탠스 · 왼발 닫음 · 오른발 살짝 오픈 (등지기)", chk: "척추가 우측으로 살짝 기울어 평면적", cau: "깊게 숙이거나 왼골반을 옮기지 않기" } },
    { one: { kp: "손 두덩이 먼저 · 작은 아크", act: "오른팔꿈치 위·뒤 접힘 · 왼겨드랑이 밀착", chk: "헤드 약간 닫혀 보임 = 척추각 스퀘어", cau: "스웨이 없이 제자리에서 · 헤드를 먼저 빼지 않기" },
      two: { kp: "헤드 먼저 · 넓은 아크", act: "팔꿈치 뻗음 · 우측 이동(스웨이) 허용", chk: "헤드 지면과 일자(수직) = 살짝 열림", cau: "손 두덩이부터 빼지 않기" } },
    { one: { kp: "오른어깨보다 손 두덩이가 등 뒤", act: "영상은 몸 가까이 · O:샤프트 레이오프 ~ 타겟 평행 · X:크로스오버", chk: "탑 높이는 오른어깨 바깥선 기준 · 유연성에 따라 위아래 자유 변형 (너무 높이면 투플레인) · 시각적 회전은 적어도 코일(장력)↑", cau: "과한 레이오프·크로스오버 없이 타겟 평행 범위 유지" },
      two: { kp: "오른귀~오른어깨 사이 안쪽", act: "오른팔꿈치 오른가슴 앞 · O:샤프트 크로스오버 ~ 타겟 평행 · X:레이오프", chk: "탑 높이는 오른어깨선 위쪽~귀 쪽 기준 · 유연성에 따라 위아래 자유 변형 (너무 낮추면 원플레인) · 등진 자세라 시각적 회전량이 더 큼", cau: "레이오프·아웃-인으로 깎아치지 않기" } },
    { one: { kp: "구심력 · 왼발 지면 차기", act: "오른발 뒤로 빼기 · 왼골반 뒤로", chk: "왼어깨·왼쪽이 훨씬 많이 열림", cau: "골반을 옆으로 밀지 않기 · 체중 이동 적게" },
      two: { kp: "원심력 · 우→좌 체중 이동", act: "왼골반 왼쪽 밀기 · 왼쪽 벽 · 오른 복숭아뼈", chk: "원플 대비 덜 열림 (등진 상태 유지)", cau: "제자리 회전만 하지 않기" } },
    { one: { kp: "손목을 왼손등 쪽으로 접어가는 릴리스", act: "인투인 궤도 · 왼손목 손등 경첩 · 2가지 가능(권장)", en: "Through Release · 왜곡 없는 릴리스", chk: "페이드(구분용 기본) · 가슴 앞 공 끼고 몸통 회전", cau: "손목 '고정' 아님 · 큰 훅 방지" },
      two: { kp: "손목을 왼쪽으로 돌리는 릴리스", act: "인아웃(1시) 궤도 · 1가지뿐", en: "Twist Release · 열림→닫힘 필수", chk: "드로우 · 왼어깨 높은 채 등지고 1시로 던지기", cau: "왼손등 접는 릴리스 쓰면 캐스팅·스쿠핑·우측 터짐" } },
    { one: { kp: "낮게 안쪽 감김 · 시선 타겟으로 빠르게", act: "허리는 곧게 · 타겟 쪽 빠르게 돌려야 좌회전 완성", chk: "손·클럽이 낮게 안쪽으로 감김", cau: "허리를 젖히거나 억지로 높이지 않기" },
      two: { kp: "높게 왼어깨(귀) 위 · 시선 공에 오래", act: "우측 기울어짐 · 왼쪽 뒤로 높게 · 등진 채 1시 던지기", chk: "손이 왼어깨(귀) 위로 높게", cau: "시선을 일찍 빼지 않기" } }
  ];
  /* 원전에서 직접 이름 붙인 정식 드릴 3종 (원플 2 · 투플 1) */
  var VER_DRILLS = {
    one: { name: "어깨면 검사 · 손의 내부 원 연습",
           body: "어깨에 클럽을 가로로 대고 백스윙처럼 몸통을 회전해, 어깨선 연장이 공~공 바깥 4피트(122cm) 구간을 향하는지 확인. 허리 높이 스윙에서 몸 회전에 맞춰 손이 안쪽 원호를 지나도록." },
    two: { name: "전완 회전 릴리스",
           body: "허리 높이(토 위)에서 천천히 내리며 오른 전완을 회전시켜, 임팩트에서 스퀘어 페이스를 확인하고 반대쪽 허리 높이까지." }
  };
  var STEP_BRIEF = VER_DIFF.map(function (r) { return { one: r.one, two: r.two }; });

  function resultPhotoIdentity(d) {
    if (d.kind === "pure-one") return "원플레인 스윙어";
    if (d.kind === "pure-two") return "투플레인 스윙어";
    return "혼합형 스윙어";
  }
  function resultPhotoPractice(d) {
    var side = d.kind === "pure-one" ? "one" : (d.kind === "pure-two" ? "two" : d.majority);
    var oth = side === "one" ? "two" : "one";
    return {
      side: side,
      okTitle: PRACTICE_PLANE[side].title, ok: PRACTICE_PLANE[side].main, okSub: PRACTICE_PLANE[side].sub,
      badTitle: PRACTICE_PLANE[oth].title, bad: PRACTICE_PLANE[oth].main, badSub: PRACTICE_PLANE[oth].sub
    };
  }
  function resultMixedSteps(d) {
    return (d.minority || []).slice().sort(function (a, b) { return a - b; });
  }

  /* 3단계 잠금 상태 라벨 — 6:0 최상위 완성형 / 5:1 충돌 주의 / 4:2·3:3 치명적 충돌 */
  function resultTier(d) {
    if (d.kind !== "mixed") return {
      key: "top",
      badge: "🏆 최상위 완성형 · 혼선 ZERO",
      line: "한 길로 정렬 완료 · 그대로 밀고 가십시오"
    };
    var m = (d.minority || []).length;
    if (m <= 1) return {
      key: "warn",
      badge: "⚠ 충돌 주의 · 딱 1곳 엇갈림",
      line: "여기 하나 때문에 계속 흔들립니다"
    };
    return {
      key: "danger",
      badge: "🚨 치명적 충돌 · 스윙 꼬임 경보",
      line: "이 상태론 백날 쳐도 연습할수록 꼬입니다"
    };
  }

  /* ── 이미지 로더 (2026-12-25 · iOS Safari 흰 빈칸 방지) ──
     onload + naturalWidth>0 확인 → img.decode() → 12×12 프로브로 실제 픽셀이 그려지는지 확인.
     실패하면 새 Image 로 최대 3회 재시도(캐시 우회 쿼리). 빈 Image 는 절대 캐시하지 않는다. */
  function loadDrawableImage(src, opts) {
    opts = opts || {};
    var tries = opts.tries || 3;
    var timeoutMs = opts.timeout || 6000;
    var useProbe = opts.probe !== false;
    return new Promise(function (resolve) {
      var attempt = 0;
      function next() {
        attempt++;
        var im = new Image();
        var done = false;
        var timer = setTimeout(function () { fail(); }, timeoutMs);
        function cleanup() { clearTimeout(timer); im.onload = null; im.onerror = null; }
        function fail() {
          if (done) return; done = true; cleanup();
          if (attempt < tries) setTimeout(next, 120);
          else resolve(null);
        }
        function ok() {
          if (done) return;
          if (!im.complete || !(im.naturalWidth > 0)) { fail(); return; }
          var p = null;
          try { if (typeof im.decode === "function") p = im.decode(); } catch (e) { p = null; }
          Promise.resolve(p).then(function () {
            if (done) return;
            if (im.complete && im.naturalWidth > 0 && (!useProbe || probeDrawable(im))) { done = true; cleanup(); resolve(im); }
            else fail();
          }, function () {
            /* decode() 거부돼도 실제 픽셀이 확인되면 사용 (iOS 캐시 예외) */
            if (done) return;
            if (im.complete && im.naturalWidth > 0 && (!useProbe || probeDrawable(im))) { done = true; cleanup(); resolve(im); }
            else fail();
          });
        }
        im.onload = ok;
        im.onerror = function () { fail(); };
        try { im.decoding = "sync"; } catch (e) {}
        var bust = !!opts.bust || attempt > 1;
        im.src = bust ? (src + (src.indexOf("?") >= 0 ? "&" : "?") + "cb=" + attempt + "_" + Date.now()) : src;
      }
      next();
    });
  }

  /* 12×12 로 축소해 실제로 불투명 픽셀이 그려지는지 확인 (iOS 캐시 이미지가 빈칸으로 그려지는 경우 걸러냄) */
  function probeDrawable(im) {
    try {
      if (!im || !im.complete || !(im.naturalWidth > 0)) return false;
      var pc = document.createElement("canvas");
      pc.width = 12; pc.height = 12;
      var px = pc.getContext("2d");
      if (!px) return true;
      px.drawImage(im, 0, 0, 12, 12);
      var d = px.getImageData(0, 0, 12, 12).data;
      var opaque = 0;
      for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 16) opaque++;
      return opaque >= 40;
    } catch (e) { return true; }
  }

  /* r20 — 카드 02 상단 '내 6단계 한 줄 띠'용: 단계별 내가 고른 방향 사진 6장(+혼합형은 양쪽 비교 사진) */
  function resultStepPick(d, i) {
    if (d.kind === "pure-one") return "one";
    if (d.kind === "pure-two") return "two";
    return (d.one && d.one.indexOf(i) >= 0) ? "one" : "two";
  }
  function stepPhotosNeeded(d) {
    var list = [], seen = {};
    function add(ix, side) {
      var k = ix + "_" + side;
      if (seen[k]) return; seen[k] = 1;
      list.push({ key: k, src: STEPS[ix][side].img });
    }
    if (!d) return list;
    if (d.kind === "mixed") {
      resultMixedSteps(d).forEach(function (ix) { add(ix, "one"); add(ix, "two"); });
    }
    for (var i = 0; i < 6; i++) add(i, resultStepPick(d, i));
    return list;
  }
  function baseMarksDrawable() {
    var b = resultMarkBase;
    return !!(b && b.cmp && b.cmp.complete && b.cmp.naturalWidth > 0 && probeDrawable(b.cmp)
      && b.one && b.one.complete && b.one.naturalWidth > 0
      && b.two && b.two.complete && b.two.naturalWidth > 0);
  }
  function stepImgDrawable(im) {
    return !!(im && im.complete && im.naturalWidth > 0 && probeDrawable(im));
  }
  function stepImgsReady(needStep) {
    for (var i = 0; i < needStep.length; i++) { if (!stepImgDrawable(resultStepImgs[needStep[i].key])) return false; }
    return true;
  }
  function sealImgDrawable(im) {
    return !!(im && im.complete && im.naturalWidth > 0 && probeDrawable(im));
  }
  function sealSideFor(d) {
    if (!d) return null;
    if (d.kind === "pure-one") return "one";
    if (d.kind === "pure-two") return "two";
    if (d.kind === "mixed") return "two";   /* r21.1c — 혼합형은 '빈 인증 슬롯' 실루엣용 (연한 회색) */
    return null;
  }
  function snapshotMarks(d) {
    var b = resultMarkBase || {};
    var ss = sealSideFor(d);
    return { one: b.one || null, two: b.two || null, cmp: b.cmp || null, steps: resultStepImgs, seal: ss ? (resultSealImgs[ss] || null) : null, wm: WM_WHITE || null };
  }

  /* 스플릿 사진 · 단계 사진 · 원형 마크를 모두 ‘실제로 그려지는 상태’로 보장한 뒤 cb(marks)
     · 호출은 직렬 체인으로 처리: 먼저 끝난 로딩(예: 초기 마크) 뒤에 이번 호출이 필요한 단계 사진을 이어서 로드 */
  var resultMarkSeq = Promise.resolve();
  function ensureResultMarks(cb, d, opts) {
    opts = opts || {};
    resultMarkSeq = resultMarkSeq.then(
      function () { return ensureResultMarksInner(d, opts); },
      function () { return ensureResultMarksInner(d, opts); }
    ).then(function (marks) { try { cb(marks); } catch (e) {} });
  }
  function ensureResultMarksInner(d, opts) {
    var needStep = stepPhotosNeeded(d);
    var needSeal = sealSideFor(d);
    var baseOk = !opts.fresh && baseMarksDrawable();
    var stepsOk = !opts.fresh && stepImgsReady(needStep);
    var sealOk = !needSeal || (!opts.fresh && sealImgDrawable(resultSealImgs[needSeal]));
    if (baseOk && stepsOk && sealOk) return Promise.resolve(snapshotMarks(d));
    var jobs = [];
    if (baseOk) {
      jobs.push(Promise.resolve(["base", resultMarkBase]));
    } else {
      jobs.push(Promise.all([
        loadDrawableImage("assets/mark_oneplane.png", { probe: false, bust: !!opts.fresh }),
        loadDrawableImage("assets/mark_twoplane.png", { probe: false, bust: !!opts.fresh }),
        loadDrawableImage("assets/compare_swing_original.jpg", { probe: true, bust: !!opts.fresh })
      ]).then(function (a) { return ["base", { one: a[0], two: a[1], cmp: a[2] }]; }));
    }
    needStep.forEach(function (sp) {
      if (!opts.fresh && stepImgDrawable(resultStepImgs[sp.key])) return;
      jobs.push(loadDrawableImage(sp.src, { probe: true, bust: !!opts.fresh }).then(function (im) { return ["step:" + sp.key, im]; }));
    });
    if (needSeal && !sealOk) {
      jobs.push(loadDrawableImage("assets/seal_pure_" + needSeal + ".png?v=20261230r2140", { probe: true, bust: !!opts.fresh }).then(function (im) { return ["seal:" + needSeal, im]; }));
    }
    if (!WM_WHITE) {
      jobs.push(loadDrawableImage("assets/logo_wordmark_white.png", { probe: true, timeout: 4000 }).then(function (im) { return ["wm", im]; }, function () { return ["wm", null]; }));
    }
    return Promise.all(jobs).then(function (res) {
      res.forEach(function (r) {
        if (r[0] === "base") {
          var b = r[1];
          if (b && b.cmp && b.cmp.complete && b.cmp.naturalWidth > 0 && probeDrawable(b.cmp)) {
            resultMarkBase = { one: (b.one && b.one.naturalWidth > 0) ? b.one : ((resultMarkBase && resultMarkBase.one) || null),
                              two: (b.two && b.two.naturalWidth > 0) ? b.two : ((resultMarkBase && resultMarkBase.two) || null),
                              cmp: b.cmp };
          }
        } else if (r[0].indexOf("step:") === 0) {
          if (r[1] && stepImgDrawable(r[1])) resultStepImgs[r[0].slice(5)] = r[1];
        } else if (r[0].indexOf("seal:") === 0) {
          if (r[1] && sealImgDrawable(r[1])) resultSealImgs[r[0].slice(5)] = r[1];
        } else if (r[0] === "wm") {
          if (r[1] && r[1].naturalWidth > 0 && r[1].complete) WM_WHITE = r[1];
        }
      });
      window.__resultMarksInfo = {
        cmpOk: !!(resultMarkBase && resultMarkBase.cmp && resultMarkBase.cmp.complete && resultMarkBase.cmp.naturalWidth > 0),
        oneOk: !!(resultMarkBase && resultMarkBase.one), twoOk: !!(resultMarkBase && resultMarkBase.two),
        stepsNeeded: needStep.map(function (x) { return x.key; }),
        stepsOk: needStep.filter(function (x) { return stepImgDrawable(resultStepImgs[x.key]); }).length,
        sealNeeded: needSeal || "", sealOk: !!(needSeal && sealImgDrawable(resultSealImgs[needSeal])),
        fresh: !!opts.fresh, at: Date.now()
      };
      return snapshotMarks(d);
    }, function () { return snapshotMarks(d); });
  }

  /* 카드 01 스플릿 사진 영역(636,176,384,319)에 실제 사진 픽셀이 있는지 픽셀 검사 — 하얀 빈칸이면 false */
  function spotPhotoStats(cv) {
    try {
      var c2 = cv.getContext("2d");
      if (!c2) return { ok: true, reason: "noctx" };
      var x0 = 636 + 20, y0 = 176 + 14, w = 384 - 40, h = 319 - 28;
      var d = c2.getImageData(x0, y0, w, h).data;
      var n = 0, sum = 0, sum2 = 0, green = 0;
      for (var i = 0; i < d.length; i += 4 * 11) {
        var r = d[i], g = d[i + 1], b = d[i + 2];
        var lum = 0.299 * r + 0.587 * g + 0.114 * b;
        sum += lum; sum2 += lum * lum; n++;
        if (g > r + 10 && g > b + 6) green++;
      }
      var mean = sum / n, std = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
      var greenFrac = green / n;
      return { ok: (greenFrac > 0.05 || std > 26), mean: Math.round(mean), std: Math.round(std * 10) / 10, greenFrac: Math.round(greenFrac * 1000) / 1000, n: n };
    } catch (e) { return { ok: true, error: String(e) }; }
  }

  /* 어두운 쪽 반 — 회색조 + 어둡게 (픽셀 직접 처리라 브라우저 필터 지원과 무관) */
  var dimImgCache = {};
  function getDimImage(img, w, h) {
    if (!img || !img.complete || !(img.naturalWidth > 0)) return null; /* 아직 안 그려지는 이미지로는 만들지 않음 */
    var key = w + "x" + h;
    if (dimImgCache[key]) return dimImgCache[key];
    var sc = 2;
    var oc = document.createElement("canvas");
    oc.width = w * sc; oc.height = h * sc;
    var x = oc.getContext("2d");
    if (!x) return null;
    try {
      x.drawImage(img, 0, 0, oc.width, oc.height);
      var id = x.getImageData(0, 0, oc.width, oc.height), p = id.data, i, opaqueN = 0;
      for (i = 0; i < p.length; i += 4) {
        if (p[i + 3] > 16) opaqueN++;
        var lum = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
        var v = lum * 0.50;
        p[i] = v * 0.93; p[i + 1] = v * 0.97; p[i + 2] = Math.min(255, v * 1.06);
      }
      if (opaqueN < 1000) return null; /* 빈칸으로 그려짐 → 캐시하지 않음 */
      x.putImageData(id, 0, 0);
    } catch (e) { return null; }
    dimImgCache[key] = oc;
    return oc;
  }

  /* 10초 요약 3줄 · 결과 화면 10-SECOND SUMMARY 와 같은 문구 */
  function resultPhotoSummary(d) {
    var conclusion, avoid, key;
    if (d.kind === "pure-one") {
      conclusion = "순수 원플레인 6/6 · 6단계 모두 몸통 회전이 이끄는 원플레인 조건";
      avoid = "4번 다운스윙만 투플레인(골반 옆 이동)으로 섞기 → 갇힘 · 훅";
      key = "몸통을 돌릴 때 힘이 실린다 · 클럽은 몸 왼쪽 인투인(in‑to‑in)으로 감겨 들어온다";
    } else if (d.kind === "pure-two") {
      conclusion = "순수 투플레인 6/6 · 6단계 모두 팔이 먼저 내려오는 투플레인 조건";
      avoid = "4번 다운스윙만 원플레인(제자리 회전)으로 섞기 → 슬라이스 · 뒤땅 · 탑볼";
      key = "왼발을 디디며 팔을 툭 떨어뜨릴 때 힘이 실린다 · 오른팔이 왼팔 위로 지나 1시로 던진다";
    } else {
      var names = d.minority.map(function (ix) { return STEPS[ix].n + "번 " + STEPS[ix].name; }).join(" · ");
      var minPl = PLANE[d.majority === "one" ? "two" : "one"];
      var majPl = PLANE[d.majority];
      var misses = missTokens(d);
      conclusion = "혼합형(원플 " + d.o + " · 투플 " + d.t + ") · " + names + "만 " + minPl + " 조건 → 보상동작 · 구질 흔들림 · 스윙 막힘";
      avoid = names + " " + minPl + " + 나머지 " + majPl + " → " + misses.join(" · ");
      key = mixedKeyText(d);
    }
    return [
      { k: "결론 1줄", v: conclusion },
      { k: "피할 조합 1가지", v: avoid },
      { k: "핵심 1가지", v: key }
    ];
  }

  /* 캔버스 폰트 선로딩용 문구 모음 (Pretendard 동적 서브셋은 글자 묶음별로 로드되므로 전부 미리 당겨 둔다) */
  function resultPhotoFontText() {
    var t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 !?.,:;()[]{}~+-×/%@·→★◆‘’'\"";
    t += " 원플레인 스윙어 투플레인 스윙어 혼합형 스윙어 순수 원플레인 순수 투플레인 혼합형 완벽 일치";
    t += " 어드레스 테이크백 백스윙 탑 다운스윙 임팩트 피니시";
    t += " 결론 1줄 피할 조합 1가지 핵심 1가지 내 6단계 선택 스탬프 진단 결과";
    t += " 10-SECOND SUMMARY 10초 요약 스윙분석 특집 결과 카드 내 스윙 타입 찾기표 SWING FUNDAMENTALS VOL. ONE PLANE TWO PLANE MIXED";
    t += " 8초 자가진단 @8tongolf 8TONGOLF 기획 · 분석 김윤택 프로 사진만 깔끔하게 저장 요약 사진 저장 교정 방법 저장 사진 저장하기 버튼이 막힌 인앱 앱에선 위 사진을 꾹 눌러 '사진에 추가'하세요.";
    t += " 숫자 색 = 내가 고른 조건 빨간 테두리 = 섞인 단계";
    /* v2 — 내 연습법 vs 쟤 연습법 · 스플릿 스포트라이트 · 교정 처방 카드 */
    t += " " + PRACTICE_COPY.one.ok + " " + PRACTICE_COPY.one.bad + " " + PRACTICE_COPY.two.ok + " " + PRACTICE_COPY.two.bad;
    t += " " + PRACTICE_RULE + " " + MIXED_COLLIDE;
    t += " 내 연습법 (O) 쟤 연습법 (X) 하면 꼬이는 길 섞지 마세요 이것만 대표 연습법 " + PRACTICE_PLANE.one.sub + " " + PRACTICE_PLANE.two.sub + " 원플레인 스윙어 투플레인 스윙어";
    t += " 동작 체크 주의";
    VER_3L.forEach(function (r) { t += " " + r.one.kp + " " + r.one.act + " " + (r.one.en || "") + " " + r.one.chk + " " + r.one.cau + " " + r.two.kp + " " + r.two.act + " " + (r.two.en || "") + " " + r.two.chk + " " + r.two.cau; });
    t += " 섞지 말아야 할 핵심 " + VER_DRILLS.one.name + " " + VER_DRILLS.one.body + " " + VER_DRILLS.two.name + " " + VER_DRILLS.two.body;
    VER_DIFF.forEach(function (r) { t += " " + relText(r.one) + " " + relText(r.two) + " " + r.avoid; });
    t += " 내 스윙 반대쪽 밝은 쪽이 내 스윙 같은 스윙, 정반대 조건 왼쪽 1번 원플레인 오른쪽 2번 투플레인";
    t += " 충돌 · 혼합 경고 원플 2 투플 4";
    t += " 🏆 최상위 완성형 · 혼선 ZERO 한 길로 정렬 완료 · 그대로 밀고 가십시오 ⚠ 충돌 주의 · 딱 1곳 엇갈림 여기 하나 때문에 계속 흔들립니다 🚨 치명적 충돌 · 스윙 꼬임 경보 이 상태론 백날 쳐도 연습할수록 꼬입니다";
    t += " 나만의 교정 처방 카드 CARD 02 / 02 PRESCRIPTION 이동 처방 교정 처방 옮길 방향 지금 선택 지금:";
    t += " 내가 할 대표 연습법 피해야 할 반대쪽 연습법 (꼬이는 길) STEP BY STEP 섞인 단계만 옮기기 양쪽 비교 → 이동 방향";
    t += " 내 6단계 한 줄 기준 내 선택한 방향 그대로 섞인 단계를 으로 6단계 모두 6/6 옮길 단계 없음 한 방향으로 이어져 있습니다";
    t += " 3:3 동률이면 기준 선택입니다 섞인 단계만 옮겨서 나머지 기준으로 맞춥니다";
    t += " 중 이미 함 순수 6/6 인증 근거 가장 빠른 길 우열이 아닌 기준 선택입니다 03 백스윙 탑 높이 낮은 탑 올리기 어려움 높은 탑 낮추기 어려움 인투인 릴리스라 왼쪽 회전이 많고 손이 낮게 빠지는 성향 인아웃으로 던져 회전이 덜 나오고 손이 높게 빠지는 성향 억지로 바꾸기 어렵고 가장 바꾸기 어려운 감각입니다 탑 높이를 우선 살려 나머지 3단계만 맞추면 가장 편하게 완성됩니다 쪽이 몸에 잘 붙습니다 06 피니시도 1순위 2순위 03 탑 도 일치 기준 안내 추천";
    t += " 모두에게 02 03 04 05 06 01 06 V S VS";
    STEP_BRIEF.forEach(function (b) { t += " " + relText(b.one) + " " + relText(b.two); });
    STEPS.forEach(function (st) {
      t += " " + st.name + " " + st.three + " " + st.q.replace(/<[^>]+>/g, " ");
      [ "one", "two" ].forEach(function (pl) {
        st[pl].pts.forEach(function (pt) { t += " " + relText(pt); });
        st.misses[pl].forEach(function (ms) { t += " " + ms; });
      });
      t += " " + st.mix.one + " " + st.mix.two;
    });
    try {
      [ "pure-one", "pure-two" ].forEach(function (k) {
        var dk = { kind: k, o: k === "pure-one" ? 6 : 0, t: k === "pure-two" ? 6 : 0 };
        resultPhotoSummary(dk).forEach(function (r) { t += " " + r.k + " " + r.v; });
      });
    } catch (e) {}
    return t;
  }

  /* 결과 카드 1 · 1080×1350 (4:5) — 매거진 커버 + 스플릿 스포트라이트 */
  function drawResultPhotoCard(d, marks) {
    var W = 1080, H = 1350, M = 60;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    if (!c) throw new Error("canvas 2d unavailable");
    var PAPER = "#FAF8F4", WHITE = "#FFFFFF", INK = "#14171A", RED = "#8F1216",
        QUIET = "#4A4F55", LINE = "#DCD6C8", SKY = "#89CADC", CREAM = "#FEFDE1",
        CREAM_LINE = "#DDD8A8", GOLD = "#D4A72C", GOLD_TXT = "#E3BD5B", SOFT_LINE = "#E9E3D6",
        GREEN = "#1B6B33", GREEN_TXT = "#17632F", GREEN_BG = "#F6F9E9", GREEN_LINE = "#A6C577",
        WRED = "#9E0B0F", XRED = "#B8141A", XTXT = "#8C4744", XBG = "#F0EDE9", XLINE = "#C8C0B6",
        YEL = "#FFE600", GOLDB = "#DFB454";
    var SANS = "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    var SERIF = "'Noto Serif KR', 'Nanum Myeongjo', serif";
    var DISP = "'Playfair Display', Georgia, serif";
    var CW = W - M * 2;
    var trace = [];
    var isMixed = d.kind === "mixed";
    var identity = resultPhotoIdentity(d);
    var practice = resultPhotoPractice(d);
    var mSteps = resultMixedSteps(d);
    var curSide = isMixed ? (d.majority === "one" ? "two" : "one") : practice.side;
    var tgtSide = practice.side;
    var FIGW = 384, FIGX = W - M - FIGW, FIGY = 176;
    var FIGH = Math.round(FIGW * 1142 / 1377);
    var CAPH = 28;
    var FOOT_H = 172, FOOT_TOP = H - FOOT_H, LIMIT = FOOT_TOP - 14;
    var tier = resultTier(d);
    var TCOL = tier.key === "danger" ? { main: "#9E0B0F", seam: "#B8141A", vig: "150,8,12", cap: "#9E0B0F" }
      : (tier.key === "warn" ? { main: "#B86E00", seam: "#C77700", vig: "150,92,0", cap: "#8A5200" }
      : { main: "#D4A72C", seam: "#D4A72C", vig: "0,0,0", cap: "#14171A" });

    function ls(px) { try { c.letterSpacing = px + "px"; } catch (e) {} }
    function rr(x, y, w, h, r) { rrect(c, x, y, w, h, r); }
    function wrap(text, maxW) {
      var out = [], cur = "", i, wi;
      var words = String(text).split(" ");
      for (wi = 0; wi < words.length; wi++) {
        var wd = words[wi];
        var test = cur ? (cur + " " + wd) : wd;
        if (c.measureText(test).width <= maxW) { cur = test; continue; }
        if (cur) { out.push(cur); cur = ""; }
        if (c.measureText(wd).width > maxW) {
          var ch = "";
          for (i = 0; i < wd.length; i++) {
            var nxt = ch + wd.charAt(i);
            if (c.measureText(nxt).width > maxW && ch) { out.push(ch); ch = wd.charAt(i); }
            else ch = nxt;
          }
          cur = ch;
        } else cur = wd;
      }
      if (cur) out.push(cur);
      return out;
    }
    function put(txt, x, y, font, color, align, maxW, tag) {
      c.font = font; c.fillStyle = color; c.textAlign = align || "left";
      var w = c.measureText(txt).width;
      c.fillText(txt, x, y);
      trace.push({ tag: tag || "", text: String(txt), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: Math.round(w * 10) / 10, align: align || "left", maxW: maxW || 0 });
      return w;
    }
    function wrapRuns(runs, maxW) {
      var tokens = [];
      runs.forEach(function (rn) {
        var parts = String(rn.t).split(/(\s+)/).filter(function (s) { return s.length; });
        parts.forEach(function (pt) { tokens.push({ t: pt, font: rn.font, color: rn.color }); });
      });
      var lines = [], line = [], lw = 0;
      function pushLine() { if (line.length) { lines.push({ toks: line, w: lw }); line = []; lw = 0; } }
      tokens.forEach(function (tk) {
        c.font = tk.font;
        var w = c.measureText(tk.t).width;
        var isSpace = /^\s+$/.test(tk.t);
        if (!isSpace && lw > 0 && lw + w > maxW) pushLine();
        if (isSpace && lw === 0) return;
        line.push({ t: tk.t, font: tk.font, color: tk.color, w: w });
        lw += w;
      });
      pushLine();
      return lines;
    }
    function checkDot(cx, cy, r, bg, fg) {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
      c.beginPath(); c.moveTo(cx - r * 0.46, cy + r * 0.04); c.lineTo(cx - r * 0.1, cy + r * 0.42); c.lineTo(cx + r * 0.5, cy - r * 0.36);
      c.strokeStyle = fg; c.lineWidth = Math.max(2, r * 0.3); c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
    }
    function xDot(cx, cy, r, bg, fg) {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
      c.strokeStyle = fg; c.lineWidth = Math.max(2, r * 0.32); c.lineCap = "round";
      c.beginPath(); c.moveTo(cx - r * 0.36, cy - r * 0.36); c.lineTo(cx + r * 0.36, cy + r * 0.36); c.stroke();
      c.beginPath(); c.moveTo(cx + r * 0.36, cy - r * 0.36); c.lineTo(cx - r * 0.36, cy + r * 0.36); c.stroke();
    }
    function arrowGlyph(cx, cy, len, color, lw) {
      c.strokeStyle = color; c.lineWidth = lw; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(cx - len / 2, cy); c.lineTo(cx + len / 2, cy);
      c.moveTo(cx + len / 2 - lw * 1.7, cy - lw * 1.6); c.lineTo(cx + len / 2, cy); c.lineTo(cx + len / 2 - lw * 1.7, cy + lw * 1.6);
      c.stroke();
    }
    function warnTri(cx, cy, s, triColor, markColor) {
      c.beginPath(); c.moveTo(cx, cy - s); c.lineTo(cx + s * 1.12, cy + s * 0.86); c.lineTo(cx - s * 1.12, cy + s * 0.86); c.closePath();
      c.fillStyle = triColor; c.fill();
      c.fillStyle = markColor; c.font = "900 " + Math.round(s * 1.45) + "px " + SANS; c.textAlign = "center";
      c.fillText("!", cx, cy + s * 0.68);
    }
    function spotMark(img, cx, cy, r, which) {
      c.save();
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.closePath();
      if (img) { c.save(); c.clip(); c.drawImage(img, cx - r, cy - r, r * 2, r * 2); c.restore(); }
      else {
        c.fillStyle = which === "one" ? SKY : "#FDE954"; c.fill();
        c.fillStyle = INK; c.font = "900 " + Math.round(r * 0.95) + "px " + DISP; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(which === "one" ? "1" : "2", cx, cy + r * 0.05); c.textBaseline = "alphabetic";
      }
      c.beginPath(); c.arc(cx, cy, r + 1.5, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
      c.beginPath(); c.arc(cx, cy, r + 4.5, 0, Math.PI * 2); c.strokeStyle = GOLD; c.lineWidth = 1.8; c.stroke();
      c.restore();
    }

    /* 스플릿 스포트라이트 피겨 — 왼쪽 원플레인 / 오른쪽 투플레인 (1377×1142 원본) */
    function drawSpotFigure(x, y, w, h, capH, d, marks) {
      var isM = d.kind === "mixed";
      var half = w / 2;
      var totalH = h + capH;
      var cmp = marks && marks.cmp ? marks.cmp : null;
      if (cmp && (!cmp.complete || !(cmp.naturalWidth > 0))) cmp = null; /* 로딩 전·빈 이미지로는 그리지 않는다 */
      var dimL = d.kind === "pure-two";
      var dimR = d.kind === "pure-one";
      var VIG = TCOL.vig, SEAM = TCOL.seam;

      c.save();
      rr(x, y, w, totalH, 12); c.clip();

      if (cmp) c.drawImage(cmp, 0, 0, cmp.naturalWidth || 1377, cmp.naturalHeight || 1142, x, y, w, h);
      else { c.fillStyle = "#232830"; c.fillRect(x, y, w, h); }

      function dimHalf(px, pw) {
        if (!cmp) return;
        c.save();
        c.beginPath(); c.rect(px, y, pw, h); c.clip();
        var dim = null;
        try { dim = getDimImage(cmp, w, h); } catch (e) { dim = null; }
        if (dim) {
          var sx = (px - x) * 2;
          c.drawImage(dim, sx, 0, pw * 2, dim.height, px, y, pw, h);
          c.fillStyle = "rgba(8,10,13,.30)"; c.fillRect(px, y, pw, h);
        } else {
          c.fillStyle = "rgba(8,10,13,.55)"; c.fillRect(px, y, pw, h);
        }
        c.restore();
      }
      if (dimL) dimHalf(x, half);
      if (dimR) dimHalf(x + half, half);

      /* 혼합형 — 불안한 경고 가장자리·모서리 압박 (5:1 앰버 / 4:2·3:3 크림슨) */
      if (isM) {
        var vg = tier.key === "danger" ? 0.55 : 0.5;
        c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
        var e1 = c.createLinearGradient(x, 0, x + 36, 0); e1.addColorStop(0, "rgba(" + VIG + "," + vg + ")"); e1.addColorStop(1, "rgba(" + VIG + ",0)");
        c.fillStyle = e1; c.fillRect(x, y, 36, h);
        var e2 = c.createLinearGradient(x + w, 0, x + w - 36, 0); e2.addColorStop(0, "rgba(" + VIG + "," + vg + ")"); e2.addColorStop(1, "rgba(" + VIG + ",0)");
        c.fillStyle = e2; c.fillRect(x + w - 36, y, 36, h);
        var e3 = c.createLinearGradient(0, y, 0, y + 30); e3.addColorStop(0, "rgba(40,3,4,.6)"); e3.addColorStop(1, "rgba(40,3,4,0)");
        c.fillStyle = e3; c.fillRect(x, y, w, 30);
        var e4 = c.createLinearGradient(0, y + h, 0, y + h - 34); e4.addColorStop(0, "rgba(40,3,4,.6)"); e4.addColorStop(1, "rgba(40,3,4,0)");
        c.fillStyle = e4; c.fillRect(x, y + h - 34, w, 34);
        var corners = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
        for (var ci = 0; ci < 4; ci++) {
          var pt = corners[ci];
          var rg = c.createRadialGradient(pt[0], pt[1], 4, pt[0], pt[1], 130);
          rg.addColorStop(0, "rgba(80,4,6,.6)"); rg.addColorStop(1, "rgba(80,4,6,0)");
          c.fillStyle = rg; c.fillRect(pt[0] - 130, pt[1] - 130, 260, 260);
        }
        c.restore();
      }

      /* 아래쪽 라벨용 그라디언트 */
      var gb = c.createLinearGradient(0, y + h - 84, 0, y + h);
      gb.addColorStop(0, "rgba(8,10,12,0)"); gb.addColorStop(1, "rgba(8,10,12,.68)");
      c.fillStyle = gb; c.fillRect(x, y + h - 84, w, 84);

      /* 단계 라벨 */
      c.save();
      c.shadowColor = "rgba(0,0,0,.8)"; c.shadowBlur = 6; c.shadowOffsetY = 1;
      put("원플레인", x + 14, y + h - 14, "900 21px " + SANS, dimL ? "rgba(255,255,255,.62)" : "#FFFFFF", "left", half - 22, "spot-lab");
      put("투플레인", x + w - 14, y + h - 14, "900 21px " + SANS, dimR ? "rgba(255,255,255,.62)" : "#FFFFFF", "right", half - 22, "spot-lab");
      c.restore();

      /* 프레임 · 심 */
      if (isM) {
        c.strokeStyle = SKY; c.lineWidth = 5; c.strokeRect(x + 2.5, y + 2.5, half - 2.5, h - 5);
        c.strokeStyle = GOLDB; c.lineWidth = 5; c.strokeRect(x + half + 2.5, y + 2.5, half - 5, h - 5);
        /* 경고 심 (앰버 / 크림슨) */
        c.fillStyle = SEAM; c.fillRect(x + half - 3, y, 6, h);
        c.fillStyle = "rgba(255,255,255,.92)"; c.fillRect(x + half - 4.8, y, 1.8, h); c.fillRect(x + half + 3, y, 1.8, h);
      } else if (d.kind === "pure-one") {
        c.strokeStyle = "rgba(20,23,26,.55)"; c.lineWidth = 2; c.strokeRect(x + half + 1, y + 1, half - 2, h - 2);
        c.strokeStyle = SKY; c.lineWidth = 5; c.strokeRect(x + 2.5, y + 2.5, half - 2.5, h - 5);
      } else if (d.kind === "pure-two") {
        c.strokeStyle = "rgba(20,23,26,.55)"; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, half - 1, h - 2);
        c.strokeStyle = GOLDB; c.lineWidth = 5; c.strokeRect(x + half + 2.5, y + 2.5, half - 5, h - 5);
      }

      /* 상단 배지 */
      function pillBadge(bx, by, txt, bg, fg, border, alignRight, icon, compact) {
        var fnt = "900 " + (compact ? 14 : 17) + "px " + SANS;
        c.font = fnt;
        var icW = icon ? (compact ? 12 : 20) : 0;
        var padL = compact ? 5 : 10, padR = compact ? 5 : 10;
        var pow = c.measureText(txt).width + icW + padL + padR;
        var px = alignRight ? bx - pow : bx;
        var hh = compact ? 22 : 28;
        c.fillStyle = bg; rr(px, by, pow, hh, hh / 2); c.fill();
        c.strokeStyle = border; c.lineWidth = 2; rr(px + 1, by + 1, pow - 2, hh - 2, (hh - 2) / 2); c.stroke();
        if (icon === "check") checkDot(px + padL + icW / 2, by + hh / 2, compact ? 5.6 : 7.5, fg, bg);
        if (icon === "warn") warnTri(px + padL + icW / 2, by + hh / 2, compact ? 5.6 : 7.5, fg, bg);
        put(txt, px + padL + icW, by + hh * 0.7, fnt, fg, "left", pow - icW - padL - 2, "spot-badge");
        return { x: px, w: pow };
      }
      var BY = y + 10, BYC = y + 8;
      if (d.kind === "pure-one") {
        pillBadge(x + 10, BYC, "내 스윙", SKY, INK, INK, false, "check", true);
        pillBadge(x + half + 10, BYC, "반대쪽", "rgba(20,23,26,.66)", "#DAD7D0", "rgba(255,255,255,.34)", false, null, true);
      } else if (d.kind === "pure-two") {
        pillBadge(x + 10, BYC, "반대쪽", "rgba(20,23,26,.66)", "#DAD7D0", "rgba(255,255,255,.34)", false, null, true);
        pillBadge(x + w - 5, BYC, "내 스윙", YEL, INK, INK, true, "check", true);
      } else {
        pillBadge(x + 10, BY, "원플 " + d.o, SKY, INK, INK, false, null);
        pillBadge(x + w - 10, BY, "투플 " + d.t, CREAM, INK, GOLDB, true, null);
        /* 잠금 3단계 경고 배지 — 심 위(가운데 높이)에 얹는다 */
        var wfnt = "900 15px " + SANS;
        c.font = wfnt;
        var wt = tier.badge;
        var wpw = Math.min(w - 20, c.measureText(wt).width + 24);
        var wpx = x + half - wpw / 2;
        var wby = Math.round(y + h * 0.42) - 15;
        c.fillStyle = SEAM; rr(wpx, wby, wpw, 30, 15); c.fill();
        c.strokeStyle = "#FFFFFF"; c.lineWidth = 2.2; rr(wpx + 1.1, wby + 1.1, wpw - 2.2, 27.8, 13.9); c.stroke();
        put(wt, x + half, wby + 20.5, wfnt, "#FFFFFF", "center", wpw - 14, "spot-warn");
      }

      /* 캡션 스트립 */
      c.fillStyle = isM ? TCOL.cap : INK;
      c.fillRect(x, y + h, w, capH);
      var capTxt = isM ? MIXED_COLLIDE : "같은 스윙, 정반대 조건 · 밝은 쪽이 내 스윙";
      var cfs = 16;
      c.font = "900 " + cfs + "px " + SANS;
      while (cfs > 10 && c.measureText(capTxt).width > w - 14) { cfs -= 1; c.font = "900 " + cfs + "px " + SANS; }
      put(capTxt, x + w / 2, y + h + 19, "900 " + cfs + "px " + SANS, "#FFFFFF", "center", w - 12, "spot-cap");

      c.restore();

      /* 바깥 테두리 */
      c.strokeStyle = isM ? SEAM : INK; c.lineWidth = isM ? 3 : 2;
      rr(x + (isM ? 1.5 : 1), y + (isM ? 1.5 : 1), w - (isM ? 3 : 2), totalH - (isM ? 3 : 2), 11); c.stroke();
      return y + totalH;
    }

    function paint(k, xg) {
      trace = [];
      var i, ri, si;
      var sf = k;

      /* 0 · 배경 */
      c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
      c.textBaseline = "alphabetic"; ls(0);

      /* 1 · 마스트헤드 — 크림슨 레드 + 중앙 흰 워드마크만 + 골드 2px 하단선 (2026-12-26 빨간 배너) */
      c.fillStyle = RED; c.fillRect(0, 0, W, 82);
      var mastWm = (marks && marks.wm) || WM_WHITE;
      var mastWw = (mastWm && mastWm.naturalWidth > 0 && mastWm.naturalHeight > 0) ? 30 * (mastWm.naturalWidth / mastWm.naturalHeight) : 0;
      var bw = wmDraw(c, mastWm, (W - mastWw) / 2, 41, 30);
      if (bw > 0) { trace.push({ tag: "mast-brand", text: "8TONGOLF", x: Math.round((W - bw) / 2), y: 41, w: Math.round(bw * 10) / 10, align: "center", maxW: 0, img: true }); }
      else { put("8TONGOLF", W / 2, 54, "900 38px " + SANS, "#FFFFFF", "center", 0, "mast-brand"); }
      c.fillStyle = GOLD; c.fillRect(0, 82, W, 2);

      /* 2 · 서브바 + 골드 헤어라인 */
      put("스윙분석 특집 · 결과 카드", M, 112, "800 21px " + SANS, INK, "left", 0, "sub-l");
      c.fillStyle = GOLD; c.fillRect(M, 121, CW, 3);
      c.fillStyle = "rgba(20,23,26,.16)"; c.fillRect(0, 124, W, 1);

      /* 3 · RESULT 필 + 카드 번호 */
      ls(2); c.font = "900 19px " + SANS;
      var pillTxt = "RESULT · 진단 결과";
      var pillW = c.measureText(pillTxt).width + 34;
      c.fillStyle = RED; rr(M, 134, pillW, 34, 4); c.fill();
      put(pillTxt, M + 17, 157, "900 19px " + SANS, "#FFFFFF", "left", pillW - 20, "pill"); ls(0);

      /* 4 · 히어로 — 왼쪽 타이틀 / 오른쪽 스플릿 스포트라이트 */
      var dkPureSeal = (d.kind === "pure-one" || d.kind === "pure-two" || d.kind === "mixed"); /* r21.1c — 혼합형도 같은 씰 칸 */
      /* r21.1 (IMG_7226) — 150 → 196(+30.7%) · 사진 존에 수직 중앙 정렬 · 사진과 12px 간격 유지(겹침 0) */
      var dkSealSize = Math.round(156 * Math.min(1, CW / 992)), dkSealX = FIGX - 12 - dkSealSize, dkSealY = Math.round(FIGY + (FIGH - dkSealSize) / 2); /* r21.2c — 196→156 (-20%) · 사진과 12px 간격 유지 */
      var leftW = dkPureSeal ? (dkSealX - M - 14) : (FIGX - M - 24);
      var titleKo = d.kind === "pure-one" ? "순수 원플레인" : (d.kind === "pure-two" ? "순수 투플레인" : "혼합형");
      var scoreTxt = isMixed ? "(원플 " + d.o + " · 투플 " + d.t + ")" : "(6/6)";
      var enTitle = d.kind === "pure-one" ? "ONE PLANE SWING" : (d.kind === "pure-two" ? "TWO PLANE SWING" : "MIXED SWING");
      var badgeTxt = isMixed ? ("◆ 혼합형 · 원플 " + d.o + " · 투플 " + d.t) : "★ 완벽 일치 · 6/6";

      var ts = 84, ss = 36, tw0 = 0, sw0 = 0;
      while (ts > 44) {
        c.font = "900 " + ts + "px " + SERIF; tw0 = c.measureText(titleKo).width;
        c.font = "900 " + ss + "px " + SANS; sw0 = c.measureText(scoreTxt).width;
        if (tw0 + 12 + sw0 <= leftW) break;
        ts -= 4; ss = Math.max(24, Math.round(ts * 0.44));
      }
      put(titleKo, M, 278, "900 " + ts + "px " + SERIF, INK, "left", leftW, "hero-title");
      var dkScoreX = Math.min(tw0 + 12, Math.max(0, leftW - sw0 - 4)); put(scoreTxt, M + dkScoreX, 278, "900 " + ss + "px " + SANS, INK, "left", leftW - dkScoreX, "hero-score");

      ls(1); var dkMfs = 19; var dkMTxt = enTitle + " · 원플 " + d.o + " · 투플 " + d.t; c.font = "800 " + dkMfs + "px " + SANS;
      while (dkMfs > 12 && c.measureText(dkMTxt).width > leftW) { dkMfs -= 1; c.font = "800 " + dkMfs + "px " + SANS; }
      put(dkMTxt, M, 309, "800 " + dkMfs + "px " + SANS, QUIET, "left", leftW, "hero-meta"); ls(0);

      /* 4c · 3단계 잠금 상태 배지 (6:0 골드 / 5:1 앰버 / 4:2·3:3 크림슨) + 한 줄 */
      ls(1); var dkBfs = 20; c.font = "900 " + dkBfs + "px " + SANS;
      while (dkBfs > 13 && c.measureText(tier.badge).width + 44 > leftW) { dkBfs -= 1; c.font = "900 " + dkBfs + "px " + SANS; }
      var badgeW = Math.min(leftW, c.measureText(tier.badge).width + 44), badgeY = 320, badgeH = 38;
      var bg = c.createLinearGradient(M, 0, M + badgeW, 0);
      if (tier.key === "danger") { bg.addColorStop(0, "#C4161C"); bg.addColorStop(0.55, "#9E0B0F"); bg.addColorStop(1, "#7C0609"); }
      else if (tier.key === "warn") { bg.addColorStop(0, "#FFD98A"); bg.addColorStop(0.5, "#E8A21C"); bg.addColorStop(1, "#C4830A"); }
      else { bg.addColorStop(0, "#F3DC92"); bg.addColorStop(0.52, "#D9AE38"); bg.addColorStop(1, "#BE8F1B"); }
      c.fillStyle = bg; rr(M, badgeY, badgeW, badgeH, badgeH / 2); c.fill();
      c.strokeStyle = tier.key === "danger" ? "#5E0508" : (tier.key === "warn" ? "#A36A00" : "#B08517"); c.lineWidth = 2; rr(M, badgeY, badgeW, badgeH, badgeH / 2); c.stroke();
      put(tier.badge, M + 22, badgeY + 26.5, "900 " + dkBfs + "px " + SANS, tier.key === "danger" ? "#FFFFFF" : "#1A1408", "left", badgeW - 16, "tier-badge"); ls(0);
      put(tier.line, M, badgeY + badgeH + 24, "900 21px " + SANS, tier.key === "danger" ? "#9E0B0F" : (tier.key === "warn" ? "#9A5A00" : INK), "left", leftW, "tier-line");

      /* 4d · 공식 원형 엠블럼 + 정체성 배지 */
      var mkR = 18, mkCy = badgeY + badgeH + 24 + 14 + mkR;
      if (!isMixed) {
        spotMark(marks ? marks[practice.side] : null, M + mkR, mkCy, mkR, practice.side);
      } else {
        spotMark(marks ? marks.one : null, M + mkR, mkCy, mkR, "one");
        spotMark(marks ? marks.two : null, M + mkR + 24, mkCy, mkR, "two");
      }
      var idX = M + (isMixed ? 24 + mkR * 2 + 10 : mkR * 2 + 12);
      c.font = "900 20px " + SANS;
      var idW = c.measureText(identity).width + 36;
      var idY = mkCy - 17;
      c.fillStyle = INK; rr(idX, idY, idW, 34, 17); c.fill();
      put(identity, idX + idW / 2, idY + 24, "900 20px " + SANS, CREAM, "center", idW - 14, "identity");

      if (isMixed) {
        var barW = 300, barH = 10, barX = M, barY = mkCy + mkR + 14;
        var wOne = Math.round(barW * d.o / 6);
        c.fillStyle = CREAM; rr(barX, barY, barW, barH, 5); c.fill();
        c.save(); rr(barX, barY, barW, barH, 5); c.clip();
        c.fillStyle = SKY; c.fillRect(barX, barY, wOne, barH);
        c.restore();
        c.strokeStyle = INK; c.lineWidth = 1.6; rr(barX, barY, barW, barH, 5); c.stroke();
        c.fillStyle = INK; c.fillRect(barX + wOne - 1, barY - 2, 2, barH + 4);
        put("원플 " + d.o, barX, barY + 28, "800 16px " + SANS, QUIET, "left", 120, "ratio-l");
        put("투플 " + d.t, barX + barW, barY + 28, "800 16px " + SANS, QUIET, "right", 120, "ratio-r");
        /* r21.1c — 혼합형: 순수 씰과 1:1 같은 좌표에 '빈 인증 슬롯' 실루엣 + 점선 리본 */
        try {
          var pendTxt = (window.__8tg21Lang === "en") ? "PENDING · " : "인증 대기 · ";
          var pendTail = Math.min(d.o, d.t) >= 3
            ? ((window.__8tg21Lang === "en") ? "SPLIT 3:3" : "방향 선택 전")
            : (Math.min(d.o, d.t) === 2 ? ((window.__8tg21Lang === "en") ? "2 STEPS LEFT" : "2단계 남음")
                                        : ((window.__8tg21Lang === "en") ? "1 STEP LEFT" : "1단계 남음"));
          var ghostTxt = (String(pendTxt).indexOf("PENDING") === 0) ? ("PENDING · " + (String(pendTail))) : (pendTxt + pendTail);
          var ghostSeal = marks ? marks.seal : null;
          var ghostArt = null;
          if (window.__8tg21SealGhostArt && ghostSeal && ghostSeal.complete && ghostSeal.naturalWidth > 0) {
            ghostArt = window.__8tg21SealGhostArt(c, { img: ghostSeal, x: dkSealX, y: dkSealY, size: dkSealSize, kind: d.kind,
              text: (window.__8tg21Lang === "en") ? ("PENDING · " + pendTail) : ("인증 대기 · " + pendTail),
              font: "900 " + Math.round(22 * (dkSealSize / 196)) + "px " + SANS });
          }
          window.__resultSealInfo = { kind: d.kind, drawn: false, pending: true, x: dkSealX, y: dkSealY, w: dkSealSize, h: dkSealSize, ribbon: ghostArt ? ghostArt.ribbon : null };
        } catch (eG) { window.__resultSealInfo = { kind: d.kind, drawn: false, pending: true, error: String(eG) }; }
        window.__resultSealTagInfo = { kind: d.kind, drawn: false, reason: "mixed" }; /* 미니 인증 태그도 혼합형엔 절대 안 그림 */
      } else {
                /* 2026-12-25 순수 6/6: 공식 8TONGOLF 럭셔리 인증 씰 — 좌측 빈 공간(412,302,200,200) · 혼합형에는 절대 그리지 않음 */
        var sealImg = (d.kind === "pure-one" || d.kind === "pure-two") && marks ? marks.seal : null;
        if (sealImg && sealImg.complete && sealImg.naturalWidth > 0) {
          try {
            /* r21.1 (IMG_7226) — 글로우 + 스파클 8 + 프리미엄 리본 배지 '순수 6/6 인증' */
            var sealArt = null;
            if (window.__8tg21SealArt) {
              sealArt = window.__8tg21SealArt(c, { img: sealImg, x: dkSealX, y: dkSealY, size: dkSealSize, kind: d.kind,
                text: "순수 6/6 인증", font: "900 " + Math.round(22 * (dkSealSize / 196)) + "px " + SANS });
            } else {
              c.drawImage(sealImg, dkSealX, dkSealY, dkSealSize, dkSealSize);
            }
            window.__resultSealInfo = { kind: d.kind, drawn: true, x: dkSealX, y: dkSealY, w: dkSealSize, h: dkSealSize, glow: false, sparks: 0, ribbon: sealArt ? sealArt.ribbon : null };
          } catch (e) { window.__resultSealInfo = { kind: d.kind, drawn: false, error: String(e) }; }
          /* r21.1 — 예전 미니 알약 태그는 프리미엄 리본 배지(__8tg21SealArt)로 대체 · 좌표 기록만 유지 */
          try {
            var tagTxt = "순수 6/6 인증";
            var tagFs = 15, tagH = 25, tagPadX = 13;
            c.font = "900 " + tagFs + "px " + SANS;
            var tagW = Math.ceil(c.measureText(tagTxt).width) + tagPadX * 2;
            var tagCx = dkSealX + dkSealSize / 2, tagX = Math.round(tagCx - tagW / 2), tagY = dkSealY + dkSealSize + 2; /* 씰(dkSealX..) 바로 아래 · 구분선 위 */
            var tagBg = d.kind === "pure-one" ? "#1E5F72" : "#B8A054";
            var tagFg = d.kind === "pure-one" ? "#F8E094" : "#221D10";
            if (!window.__8tg21SealArt) {
              c.save();
              c.shadowColor = "rgba(20,23,26,.22)"; c.shadowBlur = 4; c.shadowOffsetY = 1.5;
              c.fillStyle = tagBg; rr(tagX, tagY, tagW, tagH, tagH / 2); c.fill();
              c.restore();
              c.strokeStyle = tagFg; c.lineWidth = 1.6; rr(tagX + 0.8, tagY + 0.8, tagW - 1.6, tagH - 1.6, (tagH - 1.6) / 2); c.stroke();
              put(tagTxt, tagCx, tagY + 17.4, "900 " + tagFs + "px " + SANS, tagFg, "center", tagW - 8, "seal-tag");
            }
            window.__resultSealTagInfo = { kind: d.kind, drawn: true, text: tagTxt, x: tagX, y: tagY, w: tagW, h: tagH, cx: tagCx, bg: tagBg, fg: tagFg, sealDrawBottom: dkSealY + dkSealSize, dividerY: FIGY + FIGH + CAPH + 12 };
          } catch (e2) { window.__resultSealTagInfo = { kind: d.kind, drawn: false, error: String(e2) }; }
        } else {
          window.__resultSealInfo = { kind: d.kind, drawn: false, reason: "no-seal-img" };
          window.__resultSealTagInfo = { kind: d.kind, drawn: false, reason: "no-seal-img" };
        }
        /* 2026-12-26 순수 6/6 — 100% 게이지 (온라인 결과 rid-bar와 1:1 동일 · pure-one 파랑 / pure-two 골드) */
        var pgW = 300, pgH = 10, pgX = M, pgY = mkCy + mkR + 14;
        c.fillStyle = CREAM; rr(pgX, pgY, pgW, pgH, 5); c.fill();
        c.save(); rr(pgX, pgY, pgW, pgH, 5); c.clip();
        c.fillStyle = d.kind === "pure-two" ? GOLD : SKY; c.fillRect(pgX, pgY, pgW, pgH);
        c.restore();
        c.strokeStyle = INK; c.lineWidth = 1.6; rr(pgX, pgY, pgW, pgH, 5); c.stroke();
        put("원플 " + d.o, pgX, pgY + 28, "800 16px " + SANS, QUIET, "left", 120, "ratio-l");
        put("투플 " + d.t, pgX + pgW, pgY + 28, "800 16px " + SANS, QUIET, "right", 120, "ratio-r");
      }

      var figBottom = drawSpotFigure(FIGX, FIGY, FIGW, FIGH, CAPH, d, marks);

      /* 5 · 구분선 */
      var divY = figBottom + 12;
      c.fillStyle = INK; c.fillRect(M, divY, CW, 3);

      /* 6 · 01~06 스탬프 */
      var stHeadY = divY + 24;
      put("내 6단계 선택 · STAMP 01~06", M, stHeadY, "900 20px " + SANS, INK, "left", 0, "stamp-h");
      put(isMixed ? "빨간 테두리 = 섞인 단계" : "숫자 · 색 = 내가 고른 조건", W - M, stHeadY, "700 17px " + SANS, QUIET, "right", 0, "stamp-sub");
      var stY = stHeadY + 10 + xg, stH = 96, stGap = 8, stW = (CW - stGap * 5) / 6;
      var mixSet = {};
      if (isMixed) d.minority.forEach(function (ix) { mixSet[ix] = 1; });
      for (i = 0; i < 6; i++) {
        var sx = M + i * (stW + stGap), isOne = state[i] === "one", isMix = !!mixSet[i];
        c.fillStyle = isOne ? SKY : CREAM;
        rr(sx, stY, stW, stH, 10); c.fill();
        var bLw = isMix ? 4 : 1.6;
        c.strokeStyle = isMix ? RED : (isOne ? "rgba(20,23,26,.30)" : CREAM_LINE);
        c.lineWidth = bLw;
        rr(sx + bLw / 2, stY + bLw / 2, stW - bLw, stH - bLw, 9); c.stroke();
        put(pad2(i + 1), sx + 12, stY + 27, "900 19px " + DISP, INK, "left", 0, "stamp-num");
        var bcx = sx + stW - 20, bcy = stY + 20;
        c.beginPath(); c.arc(bcx, bcy, 10, 0, Math.PI * 2); c.fillStyle = RED; c.fill();
        if (isMix) {
          c.fillStyle = "#FFFFFF"; c.font = "900 15px " + SANS; c.textAlign = "center";
          c.fillText("!", bcx, bcy + 5);
        } else {
          c.beginPath(); c.moveTo(bcx - 4.6, bcy + 0.4); c.lineTo(bcx - 1.4, bcy + 3.8); c.lineTo(bcx + 4.8, bcy - 3.2);
          c.strokeStyle = "#FFFFFF"; c.lineWidth = 2.4; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
        }
        put(isOne ? "원" : "투", sx + stW / 2, stY + 67, "900 33px " + SANS, INK, "center", stW - 12, "stamp-val");
        put(SHORT_LABELS[i], sx + stW / 2, stY + 87, "800 16px " + SANS, INK, "center", stW - 10, "stamp-lab");
      }
      var stampsBottom = stY + stH;

      /* 7 · 10-SECOND SUMMARY 카드 */
      var rows = resultPhotoSummary(d);
      var sumTop = stampsBottom + 14 + xg, padX = 20;
      var chipW = 162, chipH = 30;
      var valX = M + padX + chipW + 14, valMaxW = CW - padX * 2 - chipW - 14;
      var valFs = Math.round(21 * sf), valLH = Math.round(27 * sf);
      var valFont = "800 " + valFs + "px " + SANS;
      var rowPad = Math.round(7 * sf), sumHeadH = Math.round(40 * sf);
      c.font = valFont;
      var wrapped = rows.map(function (r) { return wrap(r.v, valMaxW); });
      var rowHs = wrapped.map(function (ln) { return Math.max(chipH, ln.length * valLH) + rowPad * 2; });
      var rowsH = 0; for (ri = 0; ri < rowHs.length; ri++) rowsH += rowHs[ri];
      var sumH = sumHeadH + rowsH + 6;

      c.fillStyle = WHITE; rr(M, sumTop, CW, sumH, 14); c.fill();
      c.strokeStyle = LINE; c.lineWidth = 1.6; rr(M + 0.8, sumTop + 0.8, CW - 1.6, sumH - 1.6, 14); c.stroke();
      c.save(); rr(M, sumTop, CW, sumH, 14); c.clip();
      c.fillStyle = RED; c.fillRect(M, sumTop, CW, 6);
      c.restore();
      ls(1.2); put("10-SECOND SUMMARY · 10초 요약", M + padX, sumTop + Math.round(31 * sf), "900 " + Math.round(19 * sf) + "px " + SANS, RED, "left", CW - padX * 2, "sum-h"); ls(0);

      var ry = sumTop + sumHeadH;
      for (ri = 0; ri < rows.length; ri++) {
        var rh = rowHs[ri];
        if (ri > 0) { c.fillStyle = SOFT_LINE; c.fillRect(M + padX, ry, CW - padX * 2, 1.2); }
        var chipY = ry + (rh - chipH) / 2;
        c.fillStyle = CREAM; rr(M + padX, chipY, chipW, chipH, 4); c.fill();
        c.strokeStyle = CREAM_LINE; c.lineWidth = 1.5; rr(M + padX + 0.75, chipY + 0.75, chipW - 1.5, chipH - 1.5, 4); c.stroke();
        put(rows[ri].k, M + padX + chipW / 2, chipY + 20.5, "900 16px " + SANS, INK, "center", chipW - 12, "sum-k");
        var linesArr = wrapped[ri];
        var blockH = linesArr.length * valLH;
        var blockTop = ry + (rh - blockH) / 2;
        for (var li = 0; li < linesArr.length; li++) put(linesArr[li], valX, blockTop + Math.round(valFs * 0.94) + li * valLH, valFont, INK, "left", valMaxW, "sum-v");
        ry += rh;
      }
      var sumBottom = sumTop + sumH;

      /* 8 · 02 내 연습법 vs 쟤 연습법 (섞지 마세요) */
      var pTop = sumBottom + 12 + xg;
      var pPadX = 20;
      var headH = Math.round(40 * sf);
      var panelsTop = pTop + 6 + headH + 8;
      var panelGap = 12;
      var panelW = (CW - pPadX * 2 - panelGap) / 2;
      var oX = M + pPadX, xX = oX + panelW + panelGap;
      var pPadX2 = 14, pPadY = 9;
      var lblFs = Math.round(20 * sf), bodyFs = Math.round(20 * sf), bodyLH = Math.round(25 * sf);
      var headFs = Math.round(23 * sf);
      c.font = "800 " + bodyFs + "px " + SANS;
      var oLines = wrap(practice.ok, panelW - pPadX2 * 2 - 6);
      var xLines = wrap(practice.bad, panelW - pPadX2 * 2 - 6);
      var nb = Math.max(oLines.length, xLines.length);
      var lblH = Math.round(26 * sf);
      var subFs = Math.max(11, Math.round(14 * sf)), subLH = Math.round(subFs * 1.25) + 4;
      var hasPSub = !!(practice.okSub || practice.badSub);
      var panelH = pPadY + lblH + nb * bodyLH + (hasPSub ? subLH : 0) + pPadY;
      var moveH = isMixed ? Math.round(38 * sf) : 0;
      var remFs = Math.round(17.5 * sf), remLH = Math.round(22 * sf);
      var remPadX = 14, remPadY = Math.round(9 * sf);
      var ruleBold = "900 " + remFs + "px " + SANS, ruleReg = "700 " + remFs + "px " + SANS;
      var ruleTail = PRACTICE_RULE.replace("연습법 구분 원칙: ", "");
      var ruleRuns = [
        { t: "연습법 구분 원칙: ", font: ruleBold, color: RED },
        { t: ruleTail, font: ruleReg, color: INK }
      ];
      var remW = CW - pPadX * 2 - remPadX * 2 - 8;
      var remLines = wrapRuns(ruleRuns, remW);
      var remH = remPadY * 2 + remLines.length * remLH;
      var pBlockH = 6 + headH + 8 + panelH + (isMixed ? 8 + moveH : 0) + 8 + remH + 10;

      c.fillStyle = WHITE; rr(M, pTop, CW, pBlockH, 14); c.fill();
      c.strokeStyle = LINE; c.lineWidth = 1.6; rr(M + 0.8, pTop + 0.8, CW - 1.6, pBlockH - 1.6, 14); c.stroke();
      c.save(); rr(M, pTop, CW, pBlockH, 14); c.clip();
      c.fillStyle = GOLD; c.fillRect(M, pTop, CW, 6);
      c.restore();

      /* 헤더 */
      put("02", M + pPadX, pTop + 6 + headH - 12, "900 24px " + DISP, RED, "left", 0, "pr-h-num");
      put("내 연습법 vs 쟤 연습법", M + pPadX + 36, pTop + 6 + headH - 13, "900 " + headFs + "px " + SANS, INK, "left", CW - pPadX * 2 - 36 - 140, "pr-h");
      c.font = "900 " + Math.round(17 * sf) + "px " + SANS;
      var chipT = "섞지 마세요";
      var chipW2 = c.measureText(chipT).width + 26, chipH2 = Math.round(28 * sf);
      var chipX = M + CW - pPadX - chipW2, chipY = pTop + 6 + (headH - chipH2) / 2 + 1;
      c.fillStyle = RED; rr(chipX, chipY, chipW2, chipH2, 5); c.fill();
      put(chipT, chipX + chipW2 / 2, chipY + chipH2 * 0.72, "900 " + Math.round(17 * sf) + "px " + SANS, "#FFFFFF", "center", chipW2 - 10, "pr-chip");
      c.fillStyle = SOFT_LINE; c.fillRect(M + pPadX, pTop + 6 + headH, CW - pPadX * 2, 1.2);

      /* O / X 패널 */
      function panel(px, isOk, title, title2, lines, subTxt) {
        var bg = isOk ? GREEN_BG : XBG, br = isOk ? GOLD : XLINE, lc = isOk ? GREEN_TXT : XTXT, tc = isOk ? INK : "#6E6963";
        c.fillStyle = bg; rr(px, panelsTop, panelW, panelH, 10); c.fill();
        c.strokeStyle = br; c.lineWidth = isOk ? 2.4 : 2;
        rr(px + (isOk ? 1.2 : 1), panelsTop + (isOk ? 1.2 : 1), panelW - (isOk ? 2.4 : 2), panelH - (isOk ? 2.4 : 2), 10); c.stroke();
        c.fillStyle = isOk ? GREEN : XRED; rr(px, panelsTop + 10, 5, panelH - 20, 2.5); c.fill();
        var cx0 = px + pPadX2 + 4, cy0 = panelsTop + pPadY + lblH - 7;
        if (isOk) checkDot(cx0 + 10, cy0 - 6, 9.5, GREEN, "#FFFFFF");
        else xDot(cx0 + 10, cy0 - 6, 9.5, XRED, "#FFFFFF");
        var lf = "900 " + lblFs + "px " + SANS;
        put(title, cx0 + 26, cy0, lf, lc, "left", 0, "pr-panel-l");
        if (title2) {
          c.font = lf;
          var w1 = c.measureText(title).width;
          var t2fs = Math.round(14.5 * sf), t2maxW = panelW - (cx0 - px) - 26 - w1 - 16;
          c.font = "800 " + t2fs + "px " + SANS;
          var w2 = c.measureText(title2).width;
          while (t2fs > 10 && w2 > t2maxW) { t2fs -= 1; c.font = "800 " + t2fs + "px " + SANS; w2 = c.measureText(title2).width; }
          put(title2, cx0 + 26 + w1 + 8, cy0, "800 " + t2fs + "px " + SANS, isOk ? GREEN : XRED, "left", t2maxW, "pr-panel-s");
        }
        var bf = "800 " + bodyFs + "px " + SANS;
        var bY0 = panelsTop + pPadY + lblH + Math.round(bodyFs * 0.92);
        for (var li2 = 0; li2 < lines.length; li2++) {
          put(lines[li2], px + pPadX2 + 6, bY0 + li2 * bodyLH, bf, tc, "left", panelW - pPadX2 * 2 - 6, "pr-panel-b");
        }
        if (subTxt) put(subTxt, px + pPadX2 + 6, panelsTop + pPadY + lblH + nb * bodyLH + Math.round(subFs * 0.9) + 1, "700 " + subFs + "px " + SANS, isOk ? "#5E7A46" : "#8A7A6E", "left", panelW - pPadX2 * 2 - 6, "pr-panel-sub");
      }
      panel(oX, true, practice.okTitle, PRACTICE_LABEL.ok, oLines, practice.okSub);
      panel(xX, false, practice.badTitle, PRACTICE_LABEL.bad, xLines, practice.badSub);

      /* VS 원 */
      var vsCx = oX + panelW + panelGap / 2, vsCy = panelsTop + panelH / 2;
      c.beginPath(); c.arc(vsCx, vsCy, 17, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 2.5; c.stroke();
      put("VS", vsCx, vsCy + 5.5, "italic 900 15px " + DISP, CREAM, "center", 30, "pr-vs");

      /* 혼합형 — 이동 방향 스트립 */
      var mvTop = panelsTop + panelH + 8;
      if (isMixed) {
        c.fillStyle = INK; rr(M + pPadX, mvTop, CW - pPadX * 2, moveH, 8); c.fill();
        var mFs = Math.round(17 * sf);
        var curPl = PLANE[curSide], tgtPl = PLANE[tgtSide];
        var c1t = "지금: " + curPl, c2t = "옮길 방향: " + tgtPl;
        c.font = "900 " + mFs + "px " + SANS;
        var c1w = c.measureText(c1t).width + 22, c2w = c.measureText(c2t).width + 22;
        var chipH3 = Math.round(26 * sf), chipY3 = mvTop + (moveH - chipH3) / 2;
        var x1 = M + pPadX + 10;
        c.fillStyle = curSide === "one" ? SKY : CREAM; rr(x1, chipY3, c1w, chipH3, 4); c.fill();
        put(c1t, x1 + 11, mvTop + moveH / 2 + 6, "900 " + mFs + "px " + SANS, INK, "left", c1w - 14, "pr-move-cur");
        var stepTxt = mSteps.map(function (ix) { return pad2(STEPS[ix].n) + " " + STEPS[ix].name; }).join(" · ");
        var x2 = x1 + c1w + 14;
        var x3 = M + CW - pPadX - 10 - c2w;
        var arrowZone = 46;
        var stepMaxW = x3 - arrowZone - x2;
        var sFs = Math.round(17.5 * sf);
        c.font = "900 " + sFs + "px " + SANS;
        while (sFs > 11 && c.measureText(stepTxt).width > stepMaxW) { sFs -= 1; c.font = "900 " + sFs + "px " + SANS; }
        put(stepTxt, x2, mvTop + moveH / 2 + 6, "900 " + sFs + "px " + SANS, CREAM, "left", stepMaxW, "pr-move-steps");
        arrowGlyph(x2 + stepMaxW + arrowZone / 2, mvTop + moveH / 2, 26, GOLD_TXT, 3.2);
        var gb2 = c.createLinearGradient(x3, 0, x3 + c2w, 0);
        gb2.addColorStop(0, "#F3DC92"); gb2.addColorStop(0.52, "#D9AE38"); gb2.addColorStop(1, "#BE8F1B");
        c.fillStyle = gb2; rr(x3, chipY3, c2w, chipH3, 4); c.fill();
        put(c2t, x3 + 11, mvTop + moveH / 2 + 6, "900 " + mFs + "px " + SANS, "#1A1408", "left", c2w - 14, "pr-move-tgt");
      }

      /* 연습법 구분 원칙 박스 */
      var remTop = (isMixed ? mvTop + moveH : panelsTop + panelH) + 8;
      c.fillStyle = CREAM; rr(M + pPadX, remTop, CW - pPadX * 2, remH, 8); c.fill();
      c.strokeStyle = CREAM_LINE; c.lineWidth = 1.6; rr(M + pPadX + 0.8, remTop + 0.8, CW - pPadX * 2 - 1.6, remH - 1.6, 8); c.stroke();
      c.fillStyle = GOLD; rr(M + pPadX, remTop + 8, 5, remH - 16, 2.5); c.fill();
      for (var rli = 0; rli < remLines.length; rli++) {
        var ln = remLines[rli];
        var lx = M + pPadX + remPadX + 8;
        var ly = remTop + remPadY + Math.round(remFs * 0.95) + 2 + rli * remLH;
        var lineTxt = "";
        for (var ti = 0; ti < ln.toks.length; ti++) {
          var tk = ln.toks[ti];
          c.font = tk.font; c.fillStyle = tk.color; c.textAlign = "left";
          c.fillText(tk.t, lx, ly);
          lx += tk.w; lineTxt += tk.t;
        }
        trace.push({ tag: "rule", text: lineTxt, x: M + pPadX + remPadX + 8, y: ly, w: Math.round(ln.w * 10) / 10, align: "left", maxW: remW + 2 });
      }
      return remTop + remH + 10;
    }

    var bottom0 = paint(1, 0);
    var k = 1;
    while (bottom0 > LIMIT && k > 0.76) {
      k = Math.round((k - 0.03) * 100) / 100;
      bottom0 = paint(k, 0);
    }
    var slack = LIMIT - bottom0;
    var xg = Math.max(0, Math.min(30, slack / 3));
    var bottom = paint(k, xg);

    /* 9 · 풋터 (다크 차콜 + 레드·골드 헤어라인 + 실제 QR) */
    c.fillStyle = INK; c.fillRect(0, FOOT_TOP, W, FOOT_H);
    c.fillStyle = RED; c.fillRect(0, FOOT_TOP, W, 4);
    c.fillStyle = GOLD; c.fillRect(0, FOOT_TOP + 4, W, 2);

    var qm = QR_MATRICES.share;
    var qn = qm.length, qmod = 3, qpad = 8;
    var qbox = qn * qmod + qpad * 2;
    var qx = W - M - qbox, qy = FOOT_TOP + 16;
    c.fillStyle = WHITE; rr(qx, qy, qbox, qbox, 8); c.fill();
    c.fillStyle = "#14171A";
    for (var qyy = 0; qyy < qn; qyy++) {
      var qrow = qm[qyy];
      for (var qxx = 0; qxx < qn; qxx++) {
        if (qrow.charAt(qxx) === "1") c.fillRect(qx + qpad + qxx * qmod, qy + qpad + qyy * qmod, qmod, qmod);
      }
    }
    put("8초 자가진단", qx + qbox / 2, FOOT_TOP + 154, "800 15px " + SANS, GOLD_TXT, "center", qbox + 20, "foot-qr-cap");

    var leftMaxW = qx - M - 22;
    /* 2026-12-25 · 하단 푸터도 공식 정본 순백 벡터 워드마크(8TONGOLF) + 깔끔한 @8tongolf 핸들 (옛 이탤릭 텍스트 대체 · 로드 실패 시 기존 텍스트 폴백) */
    var fwm = wmDraw(c, (marks && marks.wm) || WM_WHITE, M, FOOT_TOP + 42, 42);
    if (fwm > 0) {
      trace.push({ tag: "foot-brand", text: "8TONGOLF", x: M, y: FOOT_TOP + 42, w: Math.round(fwm * 10) / 10, align: "left", maxW: 0, img: true });
      put("기획 · 분석 김윤택 프로 · @8tongolf", M, FOOT_TOP + 98, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    } else {
      put("8TONGOLF · 기획 · 분석 김윤택 프로 · @8tongolf", M, FOOT_TOP + 90, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    }
    /* 2026-12-25 — 프로님만 확대해서 보는 초소형 빌드 각인 (맨 왼쪽 아래 구석 · 평소엔 안 보임) */
    window.__resultBuildTagInfo = { card: 1, text: CARD_BUILD_TAG, drawn: false };

    window.__resultPhotoCardInfo = { card: 1, w: W, h: H, kind: d.kind, o: d.o, t: d.t, identity: identity, xg: xg, k: k, bottom: bottom, footerTop: FOOT_TOP, trace: trace, buildTag: CARD_BUILD_TAG };
    return cv;
  }

  /* 결과 카드 2 · 1080×1350 (4:5) — 나만의 교정 처방 카드 (섞인 단계 From → To 이동표) */
  function drawResultPhotoCard2(d, marks) {
    var W = 1080, H = 1350, M = 60;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    if (!c) throw new Error("canvas 2d unavailable");
    var PAPER = "#FAF8F4", WHITE = "#FFFFFF", INK = "#14171A", RED = "#8F1216",
        QUIET = "#4A4F55", LINE = "#DCD6C8", SKY = "#89CADC", CREAM = "#FEFDE1",
        CREAM_LINE = "#DDD8A8", GOLD = "#D4A72C", GOLD_TXT = "#E3BD5B", SOFT_LINE = "#E9E3D6",
        GREEN = "#1B6B33", GREEN_TXT = "#17632F", GREEN_BG = "#F6F9E9",
        XRED = "#B8141A", XTXT = "#8C4744", XBG = "#F0EDE9", XLINE = "#C8C0B6", GOLDB = "#DFB454";
    var SANS = "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    var SERIF = "'Noto Serif KR', 'Nanum Myeongjo', serif";
    var DISP = "'Playfair Display', Georgia, serif";
    var CW = W - M * 2;
    var trace = [];
    var photoTrace = [];
    /* r4 (2026-12-28) — 웹 .oxseg 와 같은 O/X 배지 줄 분리용: ' · ' 로 나눠 O:/X: 세그먼트를 배지로 (캔버스) */
    function oxSplitSegs(txt) {
      var out = [];
      String(txt == null ? "" : txt).split(" · ").forEach(function (seg) {
        var mm = /^([OX]):(.*)$/.exec(seg);
        if (mm) out.push({ badge: mm[1], text: mm[2] });
        else if (out.length && !out[out.length - 1].badge) out[out.length - 1].text += " · " + seg;
        else out.push({ badge: null, text: seg });
      });
      return out;
    }
    function drawOxBadge(badge, cx, cy, r) {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fillStyle = badge === "O" ? "#1B6B33" : "#8F1216"; c.fill();
      c.font = "900 " + Math.round(r * 1.36) + "px " + SANS;
      c.fillStyle = "#FFFFFF"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(badge, cx, cy + Math.round(r * 0.06));
      c.textBaseline = "alphabetic"; c.textAlign = "left";
    }
    var isMixed = d.kind === "mixed";
    var mSteps = resultMixedSteps(d);
    var practice = resultPhotoPractice(d);
    var identity = resultPhotoIdentity(d);
    var curSide = isMixed ? (d.majority === "one" ? "two" : "one") : practice.side;
    var tgtSide = practice.side;
    var FOOT_H = 172, FOOT_TOP = H - FOOT_H, LIMIT = FOOT_TOP - 14;

    function ls(px) { try { c.letterSpacing = px + "px"; } catch (e) {} }
    function rr(x, y, w, h, r) { rrect(c, x, y, w, h, r); }
    function wrap(text, maxW) {
      var out = [], cur = "", i, wi;
      var words = String(text).split(" ");
      for (wi = 0; wi < words.length; wi++) {
        var wd = words[wi];
        var test = cur ? (cur + " " + wd) : wd;
        if (c.measureText(test).width <= maxW) { cur = test; continue; }
        if (cur) { out.push(cur); cur = ""; }
        if (c.measureText(wd).width > maxW) {
          var ch = "";
          for (i = 0; i < wd.length; i++) {
            var nxt = ch + wd.charAt(i);
            if (c.measureText(nxt).width > maxW && ch) { out.push(ch); ch = wd.charAt(i); }
            else ch = nxt;
          }
          cur = ch;
        } else cur = wd;
      }
      if (cur) out.push(cur);
      return out;
    }
    function put(txt, x, y, font, color, align, maxW, tag) {
      c.font = font; c.fillStyle = color; c.textAlign = align || "left";
      var w = c.measureText(txt).width;
      c.fillText(txt, x, y);
      trace.push({ tag: tag || "", text: String(txt), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: Math.round(w * 10) / 10, align: align || "left", maxW: maxW || 0 });
      return w;
    }
    function wrapRuns(runs, maxW) {
      var tokens = [];
      runs.forEach(function (rn) {
        var parts = String(rn.t).split(/(\s+)/).filter(function (s) { return s.length; });
        parts.forEach(function (pt) { tokens.push({ t: pt, font: rn.font, color: rn.color }); });
      });
      var lines = [], line = [], lw = 0;
      function pushLine() { if (line.length) { lines.push({ toks: line, w: lw }); line = []; lw = 0; } }
      tokens.forEach(function (tk) {
        c.font = tk.font;
        var w = c.measureText(tk.t).width;
        var isSpace = /^\s+$/.test(tk.t);
        if (!isSpace && lw > 0 && lw + w > maxW) pushLine();
        if (isSpace && lw === 0) return;
        line.push({ t: tk.t, font: tk.font, color: tk.color, w: w });
        lw += w;
      });
      pushLine();
      return lines;
    }
    function checkDot(cx, cy, r, bg, fg) {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
      c.beginPath(); c.moveTo(cx - r * 0.46, cy + r * 0.04); c.lineTo(cx - r * 0.1, cy + r * 0.42); c.lineTo(cx + r * 0.5, cy - r * 0.36);
      c.strokeStyle = fg; c.lineWidth = Math.max(2, r * 0.3); c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
    }
    function xDot(cx, cy, r, bg, fg) {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
      c.strokeStyle = fg; c.lineWidth = Math.max(2, r * 0.32); c.lineCap = "round";
      c.beginPath(); c.moveTo(cx - r * 0.36, cy - r * 0.36); c.lineTo(cx + r * 0.36, cy + r * 0.36); c.stroke();
      c.beginPath(); c.moveTo(cx + r * 0.36, cy - r * 0.36); c.lineTo(cx - r * 0.36, cy + r * 0.36); c.stroke();
    }
    function arrowGlyph(cx, cy, len, color, lw) {
      c.strokeStyle = color; c.lineWidth = lw; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(cx - len / 2, cy); c.lineTo(cx + len / 2, cy);
      c.moveTo(cx + len / 2 - lw * 1.7, cy - lw * 1.6); c.lineTo(cx + len / 2, cy); c.lineTo(cx + len / 2 - lw * 1.7, cy + lw * 1.6);
      c.stroke();
    }

    function paint(k, xg, padEx) {
      trace = []; photoTrace = [];
      var mixRows = [];
      window.__r203Mix = { summary: VER_MIX_SUMMARY, rows: mixRows };
      window.__r203Summary = null;
      var i, ri;
      var sf = k;
      c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
      c.textBaseline = "alphabetic"; ls(0);

      /* 1 · 리본 — 크림슨 레드 + 좌측 '8TONGOLF · 나만의 교정 처방 카드' + 골드 2px 하단선 (2026-12-26 빨간 배너) */
      c.fillStyle = RED; c.fillRect(0, 0, W, 82);
      var mastWm = (marks && marks.wm) || WM_WHITE;
      var bw = wmDraw(c, mastWm, M, 43, 30);
      if (bw > 0) { trace.push({ tag: "mast-brand", text: "8TONGOLF", x: M, y: 43, w: Math.round(bw * 10) / 10, align: "left", maxW: 0, img: true }); }
      else { put("8TONGOLF", M, 54, "900 38px " + SANS, "#FEFDE1", "left", 0, "mast-brand"); bw = c.measureText("8TONGOLF").width; }
      c.fillStyle = "rgba(254,253,225,.6)"; c.beginPath(); c.arc(M + bw + 18, 43, 3.2, 0, Math.PI * 2); c.fill();
      put("나만의 교정 처방 카드", M + bw + 34, 52, "800 25px " + SANS, "#FEFDE1", "left", W - M - (M + bw + 34), "mast-title");
      c.fillStyle = GOLD; c.fillRect(0, 82, W, 2);

      /* 2 · 서브바 */
      put(identity + " · 원플 " + d.o + " · 투플 " + d.t, M, 102, "800 21px " + SANS, INK, "left", 0, "sub-l");
      ls(2); put("ONE PLANE vs. TWO PLANE", W - M, 102, "800 18px " + SANS, QUIET, "right", 0, "sub-r"); ls(0);
      c.fillStyle = GOLD; c.fillRect(M, 110, CW, 3);
      c.fillStyle = "rgba(20,23,26,.16)"; c.fillRect(0, 113, W, 1);

      /* 3 · PRESCRIPTION 필 */
      ls(2); c.font = "900 19px " + SANS;
      var pillTxt = isMixed ? "PRESCRIPTION · 이동 처방" : "PRESCRIPTION · 교정 처방";
      var pillW = c.measureText(pillTxt).width + 34;
      c.fillStyle = RED; rr(M, 122, pillW, 34, 4); c.fill();
      put(pillTxt, M + 17, 145, "900 19px " + SANS, "#FFFFFF", "left", pillW - 20, "pill"); ls(0);

      /* 4 · 타이틀 + 부제 */
      var majPl = PLANE[practice.side];
      var tier2 = resultTier(d);
      var titleTxt = isMixed ? ("섞인 " + mSteps.length + "단계를 " + majPl + "으로") : ("6단계 모두 " + majPl);
      var ts = 56;
      c.font = "900 " + ts + "px " + SERIF;
      while (ts > 40 && c.measureText(titleTxt).width > CW) { ts -= 4; c.font = "900 " + ts + "px " + SERIF; }
      put(titleTxt, M, 217, "900 " + ts + "px " + SERIF, INK, "left", CW, "hero-title");
      /* 3단계 잠금 배지 (필 오른쪽) */
      c.font = "900 18px " + SANS;
      var tbTxt = tier2.badge;
      var tbW = c.measureText(tbTxt).width + 36, tbH = 34;
      var tbX = W - M - tbW, tbY = 122;
      c.fillStyle = tier2.key === "danger" ? "#9E0B0F" : (tier2.key === "warn" ? "#E8A21C" : "#D9AE38");
      rr(tbX, tbY, tbW, tbH, tbH / 2); c.fill();
      c.strokeStyle = tier2.key === "danger" ? "#5E0508" : (tier2.key === "warn" ? "#A36A00" : "#B08517"); c.lineWidth = 2; rr(tbX + 1, tbY + 1, tbW - 2, tbH - 2, (tbH - 2) / 2); c.stroke();
      put(tbTxt, tbX + 18, tbY + 23.5, "900 18px " + SANS, tier2.key === "danger" ? "#FFFFFF" : "#1A1408", "left", tbW - 22, "tier-badge");
      var subTxt = tier2.line;
      if (isMixed && d.o === 3 && d.t === 3) subTxt += " · 3:3 동률은 03 탑 높이(1순위) 기준 " + PLANE[d.majority] + " 추천";
      var subFs = 21;
      c.font = "900 " + subFs + "px " + SANS;
      while (subFs > 14 && c.measureText(subTxt).width > CW) { subFs -= 1; c.font = "900 " + subFs + "px " + SANS; }
      put(subTxt, M, 247, "900 " + subFs + "px " + SANS, tier2.key === "danger" ? "#9E0B0F" : (tier2.key === "warn" ? "#9A5A00" : INK), "left", CW, "tier-line");

      /* 5 · 방향 배너 */
      var bnY = 252, bnH = 50;
      c.fillStyle = WHITE; rr(M, bnY, CW, bnH, 10); c.fill();
      c.strokeStyle = INK; c.lineWidth = 2; rr(M + 1, bnY + 1, CW - 2, bnH - 2, 10); c.stroke();
      if (isMixed) {
        var curPl = PLANE[curSide], tgtPl = PLANE[tgtSide];
        var bFs = 21;
        var t1 = "지금: " + curPl, t2 = "옮길 방향: " + tgtPl;
        c.font = "900 " + bFs + "px " + SANS;
        var w1 = c.measureText(t1).width + 30, w2 = c.measureText(t2).width + 30;
        var bx1 = M + 14, bx2 = M + CW - 14 - w2;
        c.fillStyle = curSide === "one" ? SKY : CREAM; rr(bx1, bnY + 9, w1, 32, 5); c.fill();
        c.strokeStyle = INK; c.lineWidth = 1.6; rr(bx1 + 0.8, bnY + 9.8, w1 - 1.6, 30.4, 5); c.stroke();
        put(t1, bx1 + 15, bnY + 31, "900 " + bFs + "px " + SANS, INK, "left", w1 - 20, "dir-cur");
        var stepTxt = mSteps.map(function (ix2) { return pad2(STEPS[ix2].n) + " " + STEPS[ix2].name; }).join(" · ");
        var acx = bx2 - 24;
        var sXb = bx1 + w1 + 18, sMaxW = acx - 16 - sXb;
        var sFs = 20;
        c.font = "900 " + sFs + "px " + SANS;
        while (sFs > 11 && c.measureText(stepTxt).width > sMaxW) { sFs -= 1; c.font = "900 " + sFs + "px " + SANS; }
        put(stepTxt, sXb, bnY + 31, "900 " + sFs + "px " + SANS, INK, "left", sMaxW, "dir-steps");
        arrowGlyph(acx, bnY + 25, 24, RED, 3.4);
        var gb3 = c.createLinearGradient(bx2, 0, bx2 + w2, 0);
        gb3.addColorStop(0, "#F3DC92"); gb3.addColorStop(0.52, "#D9AE38"); gb3.addColorStop(1, "#BE8F1B");
        c.fillStyle = gb3; rr(bx2, bnY + 9, w2, 32, 5); c.fill();
        put(t2, bx2 + 15, bnY + 31, "900 " + bFs + "px " + SANS, "#1A1408", "left", w2 - 20, "dir-tgt");
      } else {
        var bFs2 = 21, othPl = PLANE[practice.side === "one" ? "two" : "one"];
        var q1 = "내 스윙: " + majPl + " 6/6";
        var wq = (c.font = "900 " + bFs2 + "px " + SANS, c.measureText(q1).width + 30);
        var gb4 = c.createLinearGradient(M + 14, 0, M + 14 + wq, 0);
        gb4.addColorStop(0, "#F3DC92"); gb4.addColorStop(0.52, "#D9AE38"); gb4.addColorStop(1, "#BE8F1B");
        c.fillStyle = gb4; rr(M + 14, bnY + 9, wq, 32, 5); c.fill();
        put(q1, M + 29, bnY + 31, "900 " + bFs2 + "px " + SANS, "#1A1408", "left", wq - 20, "dir-cur");
        /* r20.3 — 상단 요약 1줄 (혼합 경고): 한 스윙에 원플·투플이 섞이면 타이밍이 꼬이고 방향이 충돌합니다. */
        var dnoteFs = 20, dnoteMaxW = CW - 28 - wq - 16;
        var dnoteCombW = function (fs) {
          c.font = "800 " + fs + "px " + SANS; var da = c.measureText(VER_MIX_SUMMARY_A).width;
          c.font = "900 " + fs + "px " + SANS; return da + c.measureText(VER_MIX_SUMMARY_B).width;
        };
        while (dnoteFs > 12 && dnoteCombW(dnoteFs) > dnoteMaxW) dnoteFs -= 1;
        var dnoteX = M + 14 + wq + 16, dnoteY = bnY + 31;
        var dnoteW1 = put(VER_MIX_SUMMARY_A, dnoteX, dnoteY, "800 " + dnoteFs + "px " + SANS, INK, "left", dnoteMaxW, "dir-note");
        put(VER_MIX_SUMMARY_B, dnoteX + dnoteW1, dnoteY, "900 " + dnoteFs + "px " + SANS, RED, "left", dnoteMaxW - dnoteW1, "dir-note");
      }

      /* 5b · 혼합형 상단 근거 박스 — 요약 바 바로 아래 (2026-12-25 #107580·#107592·#107608)
         4:2·5:1 → 1줄 · 3:3 → 03 탑(1순위)/06 피니시(2순위) 기준을 2~3문장으로 풀어 2~4줄 */
      var reasonBottom = bnY + bnH;
      /* r20.3 — 혼합형 상단 요약 1줄 (방향 배너 바로 아래 · 근거 박스 위) */
      if (isMixed) {
        var mSumFs = Math.round(19 * sf), mSumMaxW = CW - 28;
        var mSumCombW = function (fs) {
          c.font = "800 " + fs + "px " + SANS; var sa = c.measureText(VER_MIX_SUMMARY_A).width;
          c.font = "900 " + fs + "px " + SANS; return sa + c.measureText(VER_MIX_SUMMARY_B).width;
        };
        while (mSumFs > 12 && mSumCombW(mSumFs) > mSumMaxW) mSumFs -= 1;
        var mSumY = reasonBottom + 4, mSumH = Math.round(mSumFs * 1.32) + 7;
        c.fillStyle = "rgba(143,18,22,.07)"; rr(M, mSumY, CW, mSumH, 8); c.fill();
        c.fillStyle = RED; rr(M, mSumY, 5, mSumH, 2.5); c.fill();
        var mSumBase = mSumY + Math.round(mSumH / 2 + mSumFs * 0.36), mSumX = M + 16;
        var mSumW1 = put(VER_MIX_SUMMARY_A, mSumX, mSumBase, "800 " + mSumFs + "px " + SANS, INK, "left", mSumMaxW, "c2-mix-summary");
        put(VER_MIX_SUMMARY_B, mSumX + mSumW1, mSumBase, "900 " + mSumFs + "px " + SANS, RED, "left", mSumMaxW - mSumW1, "c2-mix-summary");
        window.__r203Summary = { text: VER_MIX_SUMMARY, fs: mSumFs, h: mSumH, y: mSumY, band: { x: M, y: mSumY, w: CW, h: mSumH } };
        reasonBottom = mSumY + mSumH;
      }
      window.__resultCard02Reason = { drawn: false, kind: d.kind };
      if (isMixed) {
        var rTie = d.o === 3 && d.t === 3;
        var rParas = rTie ? mixedTieReasonLines(d) : [mixedReasonLine(d)];
        var rBoxX = M, rBoxW = CW, rBoxTop = reasonBottom + 6;
        var rPadX = 18, rPadY = rTie ? 8 : 10;
        var rMaxW = rBoxW - rPadX * 2 - 2;
        function wrapReason(fs) {
          var fnt = "800 " + fs + "px " + SANS; c.font = fnt;
          var out = [];
          rParas.forEach(function (para) {
            var words = String(para).split(" ");
            var line = "";
            for (var wi2 = 0; wi2 < words.length; wi2++) {
              var cand = line ? (line + " " + words[wi2]) : words[wi2];
              if (c.measureText(cand).width <= rMaxW || !line) line = cand;
              else { out.push(line); line = words[wi2]; }
            }
            if (line) out.push(line);
          });
          return out;
        }
        var rFs = rTie ? 15 : 17;
        var rLines = wrapReason(rFs);
        if (rTie) {
          /* 3:3은 2~3줄(경우에 따라 4줄)로 컴팩트하게 · 넘침 0 우선 */
          while (rLines.length > 4 && rFs > 12) { rFs -= 1; rLines = wrapReason(rFs); }
        } else {
          while (rLines.length > 2 && rFs > 13) { rFs -= 1; rLines = wrapReason(rFs); }
        }
        var rLH = Math.round(rFs * (rTie ? 1.42 : 1.5));
        var rBoxH = rPadY * 2 + (rLines.length - 1) * rLH + Math.round(rFs * 1.16);
        c.fillStyle = "#FBF7E9"; rr(rBoxX, rBoxTop, rBoxW, rBoxH, 10); c.fill();
        c.strokeStyle = "#DDD8A8"; c.lineWidth = 1.6; rr(rBoxX + 0.8, rBoxTop + 0.8, rBoxW - 1.6, rBoxH - 1.6, 10); c.stroke();
        c.fillStyle = GOLD; rr(rBoxX, rBoxTop + 8, 5, rBoxH - 16, 2.5); c.fill();
        for (var rli = 0; rli < rLines.length; rli++) {
          put(rLines[rli], rBoxX + rPadX, rBoxTop + rPadY + Math.round(rFs * 0.9) + rli * rLH, "800 " + rFs + "px " + SANS, INK, "left", rMaxW, "dir-reason");
        }
        reasonBottom = rBoxTop + rBoxH;
        window.__resultCard02Reason = { drawn: true, kind: d.kind, tie: rTie, lines: rLines, fullText: rLines.join(" "), box: { x: rBoxX, y: rBoxTop, w: rBoxW, h: rBoxH }, fs: rFs, lh: rLH, target: PLANE[d.majority] };
      }

      /* 6 · 섹션 헤더 */
      /* 5c · r20 — 내 6단계 한 방향 한 줄 띠: 01~06 썸네일 6장을 한 줄로 정렬
         (순수 = 고른 방향 6장 컬러 · 혼합 = 내가 고른 6장 컬러 + 섞인 단계만 작은 크림슨 테두리) */
      var stripTop = reasonBottom + 6;
      var stripH = 84, tileW = Math.round(stripH * 0.8);
      var tileGap = (CW - tileW * 6) / 5;
      var stripPicks = [];
      for (var si = 0; si < 6; si++) {
        var sPl = resultStepPick(d, si);
        stripPicks.push(sPl);
        var sImg = marks && marks.steps ? marks.steps[si + "_" + sPl] : null;
        var sX = Math.round(M + si * (tileW + tileGap));
        var sMix = isMixed && mSteps.indexOf(si) >= 0;
        drawPhotoTile(sImg, sX, stripTop, tileW, stripH, 8, "strip_" + pad2(si + 1) + "_" + sPl);
        if (sMix) {
          c.strokeStyle = RED; c.lineWidth = 3.2;
          rr(sX + 1.6, stripTop + 1.6, tileW - 3.2, stripH - 3.2, 7); c.stroke();
        }
        var chipW = 26, chipH = 18;
        c.fillStyle = sMix ? RED : (sPl === "one" ? SKY : CREAM);
        rr(sX + 5, stripTop + stripH - chipH - 5, chipW, chipH, 4); c.fill();
        if (!sMix) {
          c.strokeStyle = sPl === "one" ? "rgba(20,23,26,.4)" : CREAM_LINE; c.lineWidth = 1.2;
          rr(sX + 5.6, stripTop + stripH - chipH - 4.4, chipW - 1.2, chipH - 1.2, 4); c.stroke();
        }
        put(pad2(si + 1), sX + 5 + chipW / 2, stripTop + stripH - 5 - Math.round(chipH * 0.26), "900 13px " + DISP, sMix ? "#FFFFFF" : INK, "center", chipW - 2, "c2-strip-n");
      }
      var stripBottom = stripTop + stripH;
      window.__r20Strip = { top: stripTop, h: stripH, bottom: stripBottom, tileW: tileW, gap: Math.round(tileGap * 10) / 10, picks: stripPicks, mixed: isMixed ? mSteps.slice() : [] };

      /* 6 · 섹션 헤더 */
      var secY = stripBottom + 12;
      put(isMixed ? "STEP BY STEP · 섞인 단계만 옮기기" : ("STEP BY STEP · " + (practice.side === "one" ? "원플 vs 피해야 할 투플" : "투플 vs 피해야 할 원플")), M, secY, "900 20px " + SANS, INK, "left", 0, "c2-sec-h");
      put(isMixed ? "왼쪽 = 지금 선택 · 오른쪽 = 옮길 방향" : "내 스윙(유지) vs 피해야 할 반대쪽", W - M, secY, "700 17px " + SANS, QUIET, "right", 0, "c2-sec-sub");
      c.fillStyle = INK; c.fillRect(M, secY + 6, CW, 3);
      var rowsBottom = secY + 14;

      /* 실제 동작 사진 타일 — 4:5 cover-fit + 둥근 모서리 (사진이 없으면 빈 흰칸 대신 어두운 플레이스홀더) */
      function drawPhotoTile(img, px, py, pw, ph, r, metaTag) {
        c.save();
        rr(px, py, pw, ph, r); c.clip();
        var ok = !!(img && img.complete && img.naturalWidth > 0);
        if (ok) {
          var iw = img.naturalWidth, ih = img.naturalHeight;
          var sc = Math.max(pw / iw, ph / ih);
          var sw = pw / sc, sh = ph / sc;
          var sx = (iw - sw) / 2, sy = (ih - sh) / 2;
          c.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);
        } else {
          c.fillStyle = "#2A2F35"; c.fillRect(px, py, pw, ph);
          c.fillStyle = "rgba(255,255,255,.5)"; c.font = "800 12px " + SANS; c.textAlign = "center";
          c.fillText("사진", px + pw / 2, py + ph / 2 + 4);
        }
        c.restore();
        c.strokeStyle = "rgba(20,23,26,.55)"; c.lineWidth = 1.5;
        rr(px + 0.75, py + 0.75, pw - 1.5, ph - 1.5, r); c.stroke();
        photoTrace.push({ tag: metaTag, ok: ok, x: Math.round(px), y: Math.round(py), w: Math.round(pw), h: Math.round(ph) });
      }

      /* 단계 샐 — 사진 오른쪽에 3줄 상세(동작 · 체크 · 주의)를 라벨 필과 함께 그린다 */
      function drawStepCell(px, py, pw, ph, side, tagTxt, blocks, fs2, lh, blkGap, labFs, pillW, pillH, photoImg, photoH, photoTag) {
        var bg = side === "one" ? "#EAF5F9" : "#FCFBE6";
        var br = side === "one" ? "#7DBAD0" : "#D3CA80";
        c.fillStyle = bg; rr(px, py, pw, ph, 8); c.fill();
        c.strokeStyle = br; c.lineWidth = 1.8; rr(px + 0.9, py + 0.9, pw - 1.8, ph - 1.8, 8); c.stroke();
        var pl = PLANE[side];
        var plFs = Math.round(19 * sf);
        c.font = "900 " + plFs + "px " + SANS;
        var plW = c.measureText(pl).width;
        put(pl, px + 12, py + 24, "900 " + plFs + "px " + SANS, INK, "left", 0, "c2-cell-pl");
        var tFs = 13;
        c.font = "900 " + tFs + "px " + SANS;
        var tW = c.measureText(tagTxt).width + 16;
        var tx = px + 12 + plW + 8;
        var isTarget = tagTxt === "옮길 방향";
        c.fillStyle = isTarget ? "#D9AE38" : INK; rr(tx, py + 8, tW, 20, 10); c.fill();
        put(tagTxt, tx + tW / 2, py + 22.5, "900 " + tFs + "px " + SANS, isTarget ? "#1A1408" : CREAM, "center", tW - 8, "c2-cell-tag");
        /* 실제 동작 사진 (지금 선택 → 옮길 방향) + 그 오른쪽에 3줄 상세 (동작 · 체크 · 주의) */
        var imgW = Math.round(photoH * 0.8);
        drawPhotoTile(photoImg, px + 12, py + 32, imgW, photoH, 6, photoTag);
        var textX = px + 12 + imgW + 10;
        var tX = textX + pillW + 6;
        var tW2 = px + pw - 12 - tX;
        var y = py + 32;
        var labFont = "900 " + labFs + "px " + SANS, bodyFont = "700 " + fs2 + "px " + SANS;
        for (var bi = 0; bi < blocks.length; bi++) {
          var b = blocks[bi];
          var byy = y + Math.round((lh - pillH) / 2);
          c.fillStyle = b.bg; rr(textX, byy, pillW, pillH, 4); c.fill();
          put(b.lab, textX + pillW / 2, byy + Math.round(pillH * 0.5 + labFs * 0.36), labFont, "#FFFFFF", "center", pillW - 2, "c2-3l-k");
          c.font = bodyFont;
          for (var li3 = 0; li3 < b.runs.length; li3++) {
            var ln3 = b.runs[li3];
            var toks3 = ln3.toks || ln3;
            var ly3 = y + Math.round(fs2 * 0.98) + li3 * lh, lx3 = tX, ltxt3 = "";
            if (ln3.badge) {
              /* r4: [O] 초록 / [X] 빨강 배지 — 웹 .oxb 와 같은 색(#1B6B33 / #8F1216) + 새 줄 */
              var br3 = Math.max(4.5, Math.round(fs2 * 0.5));
              drawOxBadge(ln3.badge, tX + br3 + 1, ly3 - Math.round(fs2 * 0.34), br3);
              lx3 = tX + br3 * 2 + 5;
              ltxt3 = ln3.badge + " ";
            } else if (ln3.indent) {
              lx3 = tX + ln3.indent;   /* 배지 줄의 둘째 줄 — 글자 시작점에 맞춰 들여쓰기 */
            }
            for (var ti3 = 0; ti3 < toks3.length; ti3++) {
              var tk3 = toks3[ti3];
              c.font = tk3.font; c.fillStyle = tk3.color; c.textAlign = "left";
              c.fillText(tk3.t, lx3, ly3);
              lx3 += c.measureText(tk3.t).width; ltxt3 += tk3.t;
            }
            trace.push({ tag: "c2-cell-b", text: ltxt3, x: Math.round(tX * 10) / 10, y: Math.round(ly3 * 10) / 10, w: Math.round((lx3 - tX) * 10) / 10, align: "left", maxW: tW2 });
          }
          y += b.runs.length * lh + blkGap;
        }
      }

      /* r20.3 — 02 교정 방법 주의점: [✕ 원플/투플] 크림슨 배지 + 동작 + 결과(섞임·꼬임·충돌) */
      function mixLineMetrics(stepIdx, badSide, maxW) {
        var bt = "✕ " + VER_MIX_BADGE[badSide], attr = VER_MIX_AVOID[badSide][stepIdx], res = VER_MIX_RESULT[stepIdx];
        var badgeFs = Math.max(13, Math.round(17 * sf));
        var attrFs = Math.max(14, Math.round(19.5 * sf));
        var resFs = Math.max(13, Math.round(18.5 * sf));
        function combW(bFs, aFs, rFs) {
          c.font = "900 " + bFs + "px " + SANS; var bw = c.measureText(bt).width + 12;
          c.font = "800 " + aFs + "px " + SANS; var aw = c.measureText(attr).width;
          c.font = "900 " + rFs + "px " + SANS; var rw = c.measureText(res).width + 16;
          return bw + 8 + aw + 24 + rw;
        }
        var tw = combW(badgeFs, attrFs, resFs);
        while (tw > maxW && attrFs > 14) { attrFs -= 1; if (resFs > 13) resFs -= 1; tw = combW(badgeFs, attrFs, resFs); }
        return { badgeFs: badgeFs, attrFs: attrFs, resFs: resFs, h: Math.max(badgeFs + 8, Math.round(attrFs * 1.15), resFs + 8), w: tw, maxW: maxW, fit: tw <= maxW };
      }
      function drawMixLine(x, yTop, m, stepIdx, badSide) {
        var bt = "✕ " + VER_MIX_BADGE[badSide], attr = VER_MIX_AVOID[badSide][stepIdx], res = VER_MIX_RESULT[stepIdx];
        var badgeH = m.badgeFs + 8, by = yTop + Math.round((m.h - badgeH) / 2), cy2 = yTop + Math.round(m.h / 2);
        c.font = "900 " + m.badgeFs + "px " + SANS;
        var bw = c.measureText(bt).width + 12;
        c.fillStyle = RED; rr(x, by, bw, badgeH, 4); c.fill();
        put(bt, x + 6, cy2 + Math.round(m.badgeFs * 0.36), "900 " + m.badgeFs + "px " + SANS, "#FEFDE1", "left", bw - 12, "c2-mix-badge");
        c.font = "800 " + m.attrFs + "px " + SANS;
        var aw = c.measureText(attr).width, attrX = x + bw + 8;
        put(attr, attrX, cy2 + Math.round(m.attrFs * 0.36), "800 " + m.attrFs + "px " + SANS, INK, "left", m.maxW - (bw + 8), "c2-mix-attr");
        arrowGlyph(attrX + aw + 12, cy2, 13, RED, 2.6);
        var chipX = attrX + aw + 24;
        c.font = "900 " + m.resFs + "px " + SANS;
        var rw = c.measureText(res).width + 16, chipH = m.resFs + 8, chipY = yTop + Math.round((m.h - chipH) / 2);
        c.fillStyle = "rgba(143,18,22,.10)"; rr(chipX, chipY, rw, chipH, 5); c.fill();
        c.strokeStyle = "rgba(143,18,22,.38)"; c.lineWidth = 1.3; rr(chipX + 0.65, chipY + 0.65, rw - 1.3, chipH - 1.3, 5); c.stroke();
        put(res, chipX + 8, cy2 + Math.round(m.resFs * 0.36), "900 " + m.resFs + "px " + SANS, RED, "left", rw - 16, "c2-mix-result");
        mixRows.push({ step: stepIdx + 1, side: badSide, badge: bt, attr: attr, result: res, w: Math.round(m.w * 10) / 10, maxW: m.maxW, fit: m.fit, h: m.h, y: yTop, right: Math.round((chipX + rw) * 10) / 10, limit: Math.round((x + m.maxW) * 10) / 10 });
        return m.w;
      }
      if (isMixed) {
        var rowX = M, rowW = CW, padR = 16, cellGap = 44;
        var cellW = (CW - padR * 2 - cellGap) / 2;
        var nStep = mSteps.length;
        /* 3줄 상세(동작 · 체크 · 주의)에 맞춘 단계별 타이포: 1개는 크게 · 2개는 중간 · 3개는 컴팩트 */
        var bFs = Math.round((nStep <= 1 ? 20 : (nStep === 2 ? 19 : 14.5)) * sf);
        var bLH = Math.round((nStep <= 1 ? 25 : (nStep === 2 ? 23 : 18)) * sf);
        var blkGap = Math.max(2, Math.round((nStep <= 1 ? 7 : (nStep === 2 ? 5 : 3)) * sf));
        var labFs = Math.max(9, Math.round((nStep <= 1 ? 13.5 : (nStep === 2 ? 12.5 : 10)) * sf));
        /* 섞인 단계 수에 맞춰 사진 높이 스케일: 1개는 크게 · 3개까지 깔끔하게 축소 */
        var photoBase = nStep <= 1 ? 168 : (nStep === 2 ? 130 : 78);
        var photoH = Math.max(40, Math.round(photoBase * sf));
        var photoW = Math.round(photoH * 0.8);
        var textMaxW = Math.max(120, cellW - 24 - photoW - 10);
        /* 라벨 필 폭: 동작 · 체크 · 주의 중 가장 넓은 글자 + 좌우 여백 */
        c.font = "900 " + labFs + "px " + SANS;
        var pillW = Math.max(24, Math.round(Math.max(c.measureText("동작").width, c.measureText("체크").width, c.measureText("주의").width)) + 10);
        var pillH = Math.round(labFs * 1.62);
        var bodyMaxW = Math.max(80, textMaxW - pillW - 6);
        function mkBlocks(v3) {
          var fB = "900 " + bFs + "px " + SANS, fR = "700 " + bFs + "px " + SANS;
          var enFs2 = Math.max(8, Math.round(bFs * 0.66)), fE = "700 " + enFs2 + "px " + SANS, ENC = "#5C6873";
          var kp = v3.kp || "";
          var badgeW = Math.round(bFs * 1.06) + 6;
          var actLines = [], firstPlain = true;
          /* r4: 웹 STEP BY STEP 처럼 O:/X: 세그먼트는 초록 [O] / 빨강 [X] 배지 + 새 줄로 분리 (연속 평문은 한 줄로 합쳐 wrap) */
          var actSegs = [], curP = null;
          String(v3.act).split(" · ").forEach(function (seg) {
            var mm0 = /^([OX]):(.*)$/.exec(seg);
            if (mm0) { curP = null; actSegs.push({ k: mm0[1], t: mm0[2] }); }
            else if (curP) { curP.t += " · " + seg; }
            else { curP = { k: null, t: seg }; actSegs.push(curP); }
          });
          actSegs.forEach(function (sg) {
            if (sg.k) {
              firstPlain = false;
              var colB = sg.k === "O" ? "#1B6B33" : "#8F1216";
              c.font = fR;
              wrap(sg.t, Math.max(40, bodyMaxW - badgeW)).forEach(function (lt, lti) {
                var arrB = [{ t: lt, font: fR, color: colB }];
                if (lti === 0) arrB.badge = sg.k; else arrB.indent = badgeW;
                actLines.push(arrB);
              });
            } else {
              var runs = [];
              if (firstPlain && kp) { runs.push({ t: kp, font: fB, color: INK }); runs.push({ t: " · " + sg.t, font: fR, color: INK }); }
              else runs.push({ t: sg.t, font: fR, color: INK });
              firstPlain = false;
              c.font = fR;
              wrapRuns(runs, bodyMaxW).forEach(function (lnA) {
                var tkA = lnA.toks.slice();
                while (tkA.length && /^\s+$/.test(tkA[tkA.length - 1].t)) tkA.pop();
                actLines.push(tkA);
              });
            }
          });
          if (v3.en) {
            c.font = fE;
            wrap(v3.en, bodyMaxW).forEach(function (lnEn) { actLines.push([{ t: lnEn, font: fE, color: ENC }]); });
          }
          c.font = fR;
          return [
            { lab: "동작", bg: INK, fg: INK, runs: actLines },
            { lab: "체크", bg: "#1B6B33", fg: INK, runs: wrap(v3.chk, bodyMaxW).map(function (t) { return [{ t: t, font: fR, color: INK }]; }) },
            { lab: "주의", bg: "#9E0B0F", fg: INK, runs: wrap(v3.cau, bodyMaxW).map(function (t) { return [{ t: t, font: fR, color: INK }]; }) }
          ];
        }
        function blocksH(bs) { var n = 0; for (var bi2 = 0; bi2 < bs.length; bi2++) n += bs[bi2].runs.length; return n * bLH + (bs.length - 1) * blkGap; }
        var rY = secY + 14 + xg;
        for (var mi = 0; mi < mSteps.length; mi++) {
          var ix = mSteps[mi], s = STEPS[ix];
          var bCur = mkBlocks(VER_3L[ix][curSide]), bTgt = mkBlocks(VER_3L[ix][tgtSide]);
          var nl = Math.max(blocksH(bCur), blocksH(bTgt));
          var cellH = 32 + Math.max(photoH, nl + 8) + 10;
          /* r20.3 — [✕ 투플/원플] 배지 + 동작 + 결과(섞임·꼬임·충돌) · badSide = 지금(섞인) 쪽 */
          var mxM = mixLineMetrics(ix, curSide, rowW - padR * 2 - 4);
          var avH = mxM.h;
          var rowH = 6 + 30 + 6 + cellH + 4 + avH + 4 + padEx;
          c.fillStyle = WHITE; rr(rowX, rY, rowW, rowH, 12); c.fill();
          c.strokeStyle = LINE; c.lineWidth = 1.6; rr(rowX + 0.8, rY + 0.8, rowW - 1.6, rowH - 1.6, 12); c.stroke();
          var rOff = Math.round(padEx / 2);
          c.fillStyle = RED; rr(rowX + 14, rY + 5 + rOff, 36, 28, 6); c.fill();
          put(pad2(s.n), rowX + 32, rY + 26 + rOff, "900 20px " + DISP, "#FFFFFF", "center", 32, "c2-num");
          put(s.name, rowX + 60, rY + 27 + rOff, "900 23px " + SANS, INK, "left", 240, "c2-name");
          var mFs = 16;
          var ct1 = "지금: " + curPl, ct2 = "옮길 방향: " + tgtPl;
          c.font = "900 " + mFs + "px " + SANS;
          var cw1 = c.measureText(ct1).width + 18, cw2 = c.measureText(ct2).width + 18;
          var cy2 = rY + 7 + rOff;
          var cx2 = rowX + rowW - 14 - cw2;
          var gb5 = c.createLinearGradient(cx2, 0, cx2 + cw2, 0);
          gb5.addColorStop(0, "#F3DC92"); gb5.addColorStop(0.52, "#D9AE38"); gb5.addColorStop(1, "#BE8F1B");
          c.fillStyle = gb5; rr(cx2, cy2, cw2, 26, 4); c.fill();
          put(ct2, cx2 + 9, cy2 + 18, "900 " + mFs + "px " + SANS, "#1A1408", "left", cw2 - 12, "c2-chip-tgt");
          arrowGlyph(cx2 - 16, cy2 + 13, 18, RED, 2.6);
          var cx1 = cx2 - 32 - cw1;
          c.fillStyle = curSide === "one" ? SKY : CREAM; rr(cx1, cy2, cw1, 26, 4); c.fill();
          c.strokeStyle = INK; c.lineWidth = 1.4; rr(cx1 + 0.7, cy2 + 0.7, cw1 - 1.4, 24.6, 4); c.stroke();
          put(ct1, cx1 + 9, cy2 + 18, "900 " + mFs + "px " + SANS, INK, "left", cw1 - 12, "c2-chip-cur");
          var bodyY = rY + 6 + 30 + 6 + Math.round(padEx / 2);
          var imgCur = marks && marks.steps ? marks.steps[ix + "_" + curSide] : null;
          var imgTgt = marks && marks.steps ? marks.steps[ix + "_" + tgtSide] : null;
          drawStepCell(rowX + padR, bodyY, cellW, cellH, curSide, "지금 선택", bCur, bFs, bLH, blkGap, labFs, pillW, pillH, imgCur, photoH, pad2(s.n) + "_" + curSide);
          drawStepCell(rowX + padR + cellW + cellGap, bodyY, cellW, cellH, tgtSide, "옮길 방향", bTgt, bFs, bLH, blkGap, labFs, pillW, pillH, imgTgt, photoH, pad2(s.n) + "_" + tgtSide);
          var acx2 = rowX + padR + cellW + cellGap / 2, acy2 = bodyY + cellH / 2;
          c.beginPath(); c.arc(acx2, acy2, 17, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill();
          arrowGlyph(acx2, acy2, 18, "#FFFFFF", 3.2);
          var avY0 = bodyY + cellH + 4 + Math.round(padEx / 2);
          drawMixLine(rowX + padR, avY0, mxM, ix, curSide);
          rY += rowH + 6 + xg;
        }
        rowsBottom = mSteps.length ? rY - (6 + xg) : secY + 14;
      } else {
        /* r20 — 순수 6행: 핵심 텍스트 확대(20→24 · +20%) · 피해야 할 반대쪽 확대(16.5→19) · 줄간격·여백 정돈 */
        var pFs2 = Math.round(24 * sf), pLH = Math.round(31 * sf);
        var avFs2 = Math.round(19 * sf), avLH2 = Math.round(25 * sf);
        var rowPadT = Math.round(4 * sf), rowPadB = Math.round(4 * sf), rowGap = Math.round(4 * sf);
        /* 순수 6:6 6줄 표 — 모든 열 고정 X좌표로 칼 정렬 (번호 · 단계명 · 배지 · 본문/보조줄 시작점 동일) */
        var P_NAME_X = M + 56;
        var P_NAME_W = 168;                       /* 가장 긴 '임팩트·팔로스루' 기준 고정 폭(글씨 확대에 맞춰 +8) */
        var P_BADGE_X = P_NAME_X + P_NAME_W + 8;
        var P_BADGE_W = 84;                        /* '원플레인/투플레인' 배지 고정 폭 */
        var P_TEXT_X = P_BADGE_X + P_BADGE_W + 12;
        var P_TEXT_W = CW - (P_TEXT_X - M) - 16;
        window.__r20Sizes = { family: "pure", pFs: pFs2, pLH: pLH, avFs: avFs2, avLH: avLH2 };
        var py = secY + 14 + xg;
        for (var pi = 0; pi < 6; pi++) {
          var ps = STEPS[pi], side = practice.side;
          var sbSplit = relSplit(STEP_BRIEF[pi][side]);
          var enFsP = Math.max(11, Math.round(pFs2 * 0.62)), enLHP = Math.round(enFsP * 1.34);
          c.font = "700 " + pFs2 + "px " + SANS;
          var bl = [], blBadgeW = Math.round(pFs2 * 1.06) + 6;
          /* r4: 순수 카드도 STEP 03 의 O:/X: 를 웹처럼 초록 [O] / 빨강 [X] 배지 + 새 줄로 분리 */
          oxSplitSegs(sbSplit[0]).forEach(function (sg) {
            if (sg.badge) {
              c.font = "900 " + pFs2 + "px " + SANS;
              wrap(sg.text, Math.max(60, P_TEXT_W - blBadgeW)).forEach(function (lt, lti) { bl.push({ badge: lti === 0 ? sg.badge : null, indent: lti === 0 ? 0 : blBadgeW, t: lt }); });
              c.font = "700 " + pFs2 + "px " + SANS;
            } else {
              wrap(sg.text, P_TEXT_W).forEach(function (lt) { bl.push({ badge: null, t: lt }); });
            }
          });
          var blEn = [];
          if (sbSplit[1]) { c.font = "700 " + enFsP + "px " + SANS; blEn = wrap(sbSplit[1], P_TEXT_W); }
          /* r20.3 — [✕ 반대쪽] 배지 + 동작 + 결과 · 순수 카드는 내 스윙의 반대쪽을 자동 반전 표시 */
          var badSideP = side === "one" ? "two" : "one";
          var mxP = mixLineMetrics(pi, badSideP, P_TEXT_W);
          var briefH = bl.length * pLH;
          var enBlockH = blEn.length ? Math.round(enFsP * 0.82) + (blEn.length - 1) * enLHP + 4 : 0;
          var avBlockH = mxP.h;
          var avTop = py + rowPadT + briefH + enBlockH + (blEn.length ? 5 : 3);
          var rh = rowPadT + briefH + enBlockH + (blEn.length ? 5 : 3) + avBlockH + rowPadB + padEx;
          var pOff = Math.round(padEx / 2);
          var baseY = py + rowPadT + pOff + Math.round(pFs2 * 0.82);
          c.fillStyle = WHITE; rr(M, py, CW, rh, 10); c.fill();
          c.strokeStyle = LINE; c.lineWidth = 1.6; rr(M + 0.8, py + 0.8, CW - 1.6, rh - 1.6, 10); c.stroke();
          c.fillStyle = RED; rr(M + 12, py + 5 + pOff, 36, 30, 5); c.fill();
          put(pad2(ps.n), M + 30, py + 26 + pOff, "900 20px " + DISP, "#FFFFFF", "center", 32, "c2-num");
          var nameFs = 23;
          c.font = "900 " + nameFs + "px " + SANS;
          while (nameFs > 11 && c.measureText(ps.name).width > P_NAME_W) { nameFs -= 1; c.font = "900 " + nameFs + "px " + SANS; }
          put(ps.name, P_NAME_X, baseY, "900 " + nameFs + "px " + SANS, INK, "left", P_NAME_W, "c2-name");
          var ptxt = PLANE[side];
          c.fillStyle = side === "one" ? SKY : CREAM; rr(P_BADGE_X, py + 6 + pOff, P_BADGE_W, 26, 4); c.fill();
          c.strokeStyle = side === "one" ? "rgba(20,23,26,.45)" : CREAM_LINE; c.lineWidth = 1.4; rr(P_BADGE_X + 0.7, py + 6.7 + pOff, P_BADGE_W - 1.4, 24.6, 4); c.stroke();
          var pbadgeFs = 16; c.font = "900 " + pbadgeFs + "px " + SANS;
          while (pbadgeFs > 10 && c.measureText(ptxt).width > P_BADGE_W - 12) { pbadgeFs -= 1; c.font = "900 " + pbadgeFs + "px " + SANS; }
          put(ptxt, P_BADGE_X + P_BADGE_W / 2, py + 24 + pOff, "900 " + pbadgeFs + "px " + SANS, INK, "center", P_BADGE_W - 10, "c2-plane");
          for (var bi2 = 0; bi2 < bl.length; bi2++) {
            var lnP = bl[bi2];
            var lyP = baseY + bi2 * pLH;
            if (lnP.badge) {
              var brP = Math.max(5, Math.round(pFs2 * 0.48));
              drawOxBadge(lnP.badge, P_TEXT_X + brP + 1, lyP - Math.round(pFs2 * 0.34), brP);
              put(lnP.t, P_TEXT_X + brP * 2 + 6, lyP, "900 " + pFs2 + "px " + SANS, lnP.badge === "O" ? "#1B6B33" : "#8F1216", "left", P_TEXT_W - blBadgeW, "c2-brief");
            } else if (lnP.indent) {
              put(lnP.t, P_TEXT_X + lnP.indent, lyP, "700 " + pFs2 + "px " + SANS, INK, "left", P_TEXT_W - lnP.indent, "c2-brief");
            } else {
              put(lnP.t, P_TEXT_X, lyP, "700 " + pFs2 + "px " + SANS, INK, "left", P_TEXT_W, "c2-brief");
            }
          }
          for (var bi3 = 0; bi3 < blEn.length; bi3++) put(blEn[bi3], P_TEXT_X, py + rowPadT + pOff + briefH + Math.round(enFsP * 0.82) + bi3 * enLHP, "700 " + enFsP + "px " + SANS, "#5C6873", "left", P_TEXT_W, "c2-brief-en");
          drawMixLine(P_TEXT_X, avTop, mxP, pi, badSideP);
          py += rh + rowGap + xg;
        }
        rowsBottom = py - (rowGap + xg);
      }

      /* 7 · 연습법 구분 원칙 박스 */
      var remFs = Math.round(17.5 * sf), remLH = Math.round(20 * sf);
      var remPadX = 14, remPadY = Math.round(5 * sf);
      var ruleBold = "900 " + remFs + "px " + SANS, ruleReg = "700 " + remFs + "px " + SANS;
      var ruleTail = PRACTICE_RULE.replace("연습법 구분 원칙: ", "");
      var ruleRuns = [
        { t: "연습법 구분 원칙: ", font: ruleBold, color: RED },
        { t: ruleTail, font: ruleReg, color: INK }
      ];
      var remW = CW - 28 - remPadX * 2 - 8;
      var remLines = wrapRuns(ruleRuns, remW);
      var remH = remPadY * 2 + remLines.length * remLH;
      var remTop = rowsBottom + 6 + xg;
      c.fillStyle = CREAM; rr(M + 14, remTop, CW - 28, remH, 8); c.fill();
      c.strokeStyle = CREAM_LINE; c.lineWidth = 1.6; rr(M + 14.8, remTop + 0.8, CW - 29.6, remH - 1.6, 8); c.stroke();
      c.fillStyle = GOLD; rr(M + 14, remTop + 8, 5, remH - 16, 2.5); c.fill();
      for (var rli = 0; rli < remLines.length; rli++) {
        var ln = remLines[rli];
        var lx = M + 14 + remPadX + 8;
        var ly = remTop + remPadY + Math.round(remFs * 0.95) + 2 + rli * remLH;
        var lineTxt = "";
        for (var ti = 0; ti < ln.toks.length; ti++) {
          var tk = ln.toks[ti];
          c.font = tk.font; c.fillStyle = tk.color; c.textAlign = "left";
          c.fillText(tk.t, lx, ly);
          lx += tk.w; lineTxt += tk.t;
        }
        trace.push({ tag: "rule", text: lineTxt, x: M + 14 + remPadX + 8, y: ly, w: Math.round(ln.w * 10) / 10, align: "left", maxW: remW + 2 });
      }

      /* 8 · 하단 듀얼 박스 — 원플레인 스윙어 / 투플레인 스윙어 연습법 (내 연습법 O · 피해야 할 연습법 X) */
      var dualTop = remTop + remH + 6 + xg;
      var dualGap = 12, dualW = (CW - dualGap) / 2;
      var dFs = Math.round(20 * sf), dLH = Math.round(24 * sf);
      c.font = "800 " + dFs + "px " + SANS;
      var okLines = wrap(practice.ok, dualW - 30);
      var badLines = wrap(practice.bad, dualW - 30);
      var dnl = Math.max(okLines.length, badLines.length);
      var dSubFs = Math.max(11, Math.round(14 * sf)), dSubLH = Math.round(dSubFs * 1.3) + 4;
      var hasDSub = !!(practice.okSub || practice.badSub);
      var dualH = 6 + 22 + dnl * dLH + (hasDSub ? dSubLH : 0) + 6 + padEx;

      function drawDual(px, py2, pw, ph, isOk, title, tag, lines, subTxt) {
        c.fillStyle = isOk ? GREEN_BG : XBG; rr(px, py2, pw, ph, 12); c.fill();
        c.strokeStyle = isOk ? GOLD : XLINE; c.lineWidth = isOk ? 2.6 : 2;
        rr(px + (isOk ? 1.3 : 1), py2 + (isOk ? 1.3 : 1), pw - (isOk ? 2.6 : 2), ph - (isOk ? 2.6 : 2), 12); c.stroke();
        var icW = 26, lfs = 19, tfs = Math.max(11, Math.round(14 * sf));
        c.font = "900 " + lfs + "px " + SANS; var tjw = c.measureText(title).width;
        c.font = "800 " + tfs + "px " + SANS; var tgw = c.measureText(tag).width;
        while (lfs > 12 && tjw + 8 + tgw > pw - 32 - icW) {
          lfs -= 1; if (tfs > 10) tfs -= 1;
          c.font = "900 " + lfs + "px " + SANS; tjw = c.measureText(title).width;
          c.font = "800 " + tfs + "px " + SANS; tgw = c.measureText(tag).width;
        }
        if (isOk) checkDot(px + 16 + 10, py2 + 6 + 11, 9, GREEN, "#FFFFFF");
        else xDot(px + 16 + 10, py2 + 6 + 11, 9, XRED, "#FFFFFF");
        put(title, px + 16 + icW, py2 + 6 + 17, "900 " + lfs + "px " + SANS, isOk ? GREEN_TXT : XTXT, "left", pw - 32 - icW, "c2-dual-l");
        put(tag, px + 16 + icW + tjw + 8, py2 + 6 + 16, "800 " + tfs + "px " + SANS, isOk ? GREEN : XRED, "left", pw - 32 - icW - tjw - 12, "c2-dual-tag");
        var bf2 = "800 " + dFs + "px " + SANS;
        var bY0 = py2 + 6 + 22 + Math.round(dFs * 0.86);
        for (var i3 = 0; i3 < lines.length; i3++) put(lines[i3], px + 16, bY0 + i3 * dLH, bf2, isOk ? INK : "#5E5A55", "left", pw - 30, "c2-dual-b");
        if (subTxt) put(subTxt, px + 16, py2 + 6 + 22 + dnl * dLH + Math.round(dSubFs * 0.9) + 2, "700 " + dSubFs + "px " + SANS, isOk ? "#5E7A46" : "#8A7A6E", "left", pw - 30, "c2-dual-sub");
      }
      drawDual(M, dualTop, dualW, dualH, true, practice.okTitle, PRACTICE_LABEL.ok, okLines, practice.okSub);
      drawDual(M + dualW + dualGap, dualTop, dualW, dualH, false, practice.badTitle, PRACTICE_LABEL.bad, badLines, practice.badSub);
      return dualTop + dualH;
    }

    var bottom0 = paint(1, 0, 0);
    var k = 1;
    /* 2026-12-28 r2 — 3단계 혼합(3:3) CARD 02 가 k 하한 0.73 에서도 LIMIT(1164)를 넘던 결함 수정: 하한 0.60 */
    while (bottom0 > LIMIT && k > 0.60) {
      k = Math.round((k - 0.03) * 100) / 100;
      bottom0 = paint(k, 0, 0);
    }
    /* 여유가 있으면 글자를 살짝 키우고 간격을 늘려 카드를 꽉 채운다 */
    while (k < 1.14) {
      var nk = Math.round((k + 0.02) * 100) / 100;
      var bk = paint(nk, 0, 0);
      if (bk > LIMIT) break;
      k = nk; bottom0 = bk;
    }
    var slack = LIMIT - bottom0;
    var xgDiv = isMixed ? (mSteps.length + 2) : 8;
    var xg = Math.max(0, Math.min(56, slack / xgDiv));
    var afterXg = paint(k, xg, 0);
    var remain = LIMIT - afterXg;
    var padEx = 0;
    if (remain > 24) padEx = Math.round(Math.min(54, remain / (isMixed ? mSteps.length + 1 : 7)));
    var bottom = paint(k, xg, padEx);

    /* 9 · 풋터 — @8tongolf · 기획 · 분석 김윤택 프로 + QR (2줄) */
    c.fillStyle = INK; c.fillRect(0, FOOT_TOP, W, FOOT_H);
    c.fillStyle = RED; c.fillRect(0, FOOT_TOP, W, 4);
    c.fillStyle = GOLD; c.fillRect(0, FOOT_TOP + 4, W, 2);

    var qm = QR_MATRICES.share;
    var qn = qm.length, qmod = 3, qpad = 8;
    var qbox = qn * qmod + qpad * 2;
    var qx = W - M - qbox, qy = FOOT_TOP + 16;
    c.fillStyle = WHITE; rr(qx, qy, qbox, qbox, 8); c.fill();
    c.fillStyle = "#14171A";
    for (var qyy = 0; qyy < qn; qyy++) {
      var qrow = qm[qyy];
      for (var qxx = 0; qxx < qn; qxx++) {
        if (qrow.charAt(qxx) === "1") c.fillRect(qx + qpad + qxx * qmod, qy + qpad + qyy * qmod, qmod, qmod);
      }
    }
    put("8초 자가진단", qx + qbox / 2, FOOT_TOP + 154, "800 15px " + SANS, GOLD_TXT, "center", qbox + 20, "foot-qr-cap");

    var leftMaxW = qx - M - 22;
    /* 2026-12-25 · 하단 푸터도 공식 정본 순백 벡터 워드마크(8TONGOLF) + 깔끔한 @8tongolf 핸들 (옛 이탤릭 텍스트 대체 · 로드 실패 시 기존 텍스트 폴백) */
    var fwm = wmDraw(c, (marks && marks.wm) || WM_WHITE, M, FOOT_TOP + 42, 42);
    if (fwm > 0) {
      trace.push({ tag: "foot-brand", text: "8TONGOLF", x: M, y: FOOT_TOP + 42, w: Math.round(fwm * 10) / 10, align: "left", maxW: 0, img: true });
      put("기획 · 분석 김윤택 프로 · @8tongolf", M, FOOT_TOP + 98, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    } else {
      put("8TONGOLF · 기획 · 분석 김윤택 프로 · @8tongolf", M, FOOT_TOP + 90, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    }
    /* 2026-12-25 — 프로님만 확대해서 보는 초소형 빌드 각인 (맨 왼쪽 아래 구석 · 평소엔 안 보임) */
    window.__resultBuildTagInfo = { card: 2, text: CARD_BUILD_TAG, drawn: false };

    window.__resultPhotoCard2Info = { card: 2, w: W, h: H, kind: d.kind, o: d.o, t: d.t, identity: identity, xg: xg, k: k, padEx: padEx, bottom: bottom, footerTop: FOOT_TOP, trace: trace, photos: photoTrace, buildTag: CARD_BUILD_TAG, strip: window.__r20Strip || null, sizes: window.__r20Sizes || null, mix: window.__r203Mix || null, summaryBand: window.__r203Summary || null };
    return cv;
  }

  var sealImpressionCode = "";
  function paintResultPhotoThumb(d) {
    var im1 = $("resultPhotoThumb"), im2 = $("resultPhotoThumb2");
    var col1 = $("resultPhotoCol1"), col2 = $("resultPhotoCol2");
    if (im1 && resultPhotoDataUrl) {
      if (im1.getAttribute("src") !== resultPhotoDataUrl) im1.src = resultPhotoDataUrl;
      im1.hidden = false;
      if (col1) col1.classList.remove("is-loading");
      /* GA4 · pure_seal_impression: 순수 6/6 마블 왁스 씰이 들어간 결과 카드 01 미리보기가 실제로 그려진 순간 (결과 코드당 1회) */
      if ((d.kind === "pure-one" || d.kind === "pure-two") && sealImpressionCode !== codeOf()) {
        sealImpressionCode = codeOf();
        gaEv("pure_seal_impression", { plane: d.kind === "pure-one" ? "one" : "two" });
      }
    }
    if (im2 && resultPhoto2DataUrl) {
      if (im2.getAttribute("src") !== resultPhoto2DataUrl) im2.src = resultPhoto2DataUrl;
      im2.hidden = false;
      if (col2) col2.classList.remove("is-loading");
    }
    /* r17 — 상단 저장 영역(#r17SaveArea) 결과 사진 미리보기 썸네일 2장 동기화 */
    var pv1 = $("r17Thumb1"), pv2 = $("r17Thumb2");
    if (pv1 && resultPhotoDataUrl) {
      if (pv1.getAttribute("src") !== resultPhotoDataUrl) pv1.src = resultPhotoDataUrl;
      pv1.hidden = false;
      var ph1 = $("r17ThumbPh1"); if (ph1) ph1.hidden = true;
    }
    if (pv2 && resultPhoto2DataUrl) {
      if (pv2.getAttribute("src") !== resultPhoto2DataUrl) pv2.src = resultPhoto2DataUrl;
      pv2.hidden = false;
      var ph2 = $("r17ThumbPh2"); if (ph2) ph2.hidden = true;
    }
    var one = $("resultPhotoMarkOne"), two = $("resultPhotoMarkTwo");
    var showOne = d.kind === "pure-one" || d.kind === "mixed";
    var showTwo = d.kind === "pure-two" || d.kind === "mixed";
    if (one) one.hidden = !showOne;
    if (two) two.hidden = !showTwo;
    var idEl = $("resultPhotoIdentity");
    if (idEl) idEl.textContent = resultPhotoIdentity(d);
    var b1 = $("resultPhotoSaveBtn"), b2 = $("resultPhotoSaveBtn2");
    if (b1) b1.setAttribute("aria-label", resultPhotoIdentity(d) + " 요약 사진(카드 01)을 사진 앨범에 저장");
    if (b2) b2.setAttribute("aria-label", resultPhotoIdentity(d) + " 교정 방법(카드 02)을 사진 앨범에 저장");
    /* 저장 모달이 이미 열려 있으면 최신 카드로 자동 갱신 */
    var modal = $("resultPhotoModal");
    if (modal && !modal.hidden && $("rpPreview")) {
      var fresh = rpModalWhich === 2 ? resultPhoto2DataUrl : resultPhotoDataUrl;
      if (fresh && $("rpPreview").getAttribute("src") !== fresh) {
        $("rpPreview").setAttribute("src", fresh);
        rpModalDataUrl = fresh;
        try { rpModalShareFile = dataUrlToPngFile(fresh, rpModalFileName); } catch (e) { rpModalShareFile = null; }
      }
    }
  }

  /* 카드 01·02 그리기 — 사진이 빈칸으로 그려지면 캐시 비우고 새 Image(캐시 우회)로 최대 3회 재시도 */
  function buildResultPhotoCards(d, cb, opts) {
    opts = opts || {};
    var codeAt = codeOf();
    var attempt = 0;
    var MAX = opts.maxAttempts || 3;
    function go(fresh) {
      attempt++;
      ensureResultMarks(function (marks) {
        withCardFonts(function () {
          if (codeOf() !== codeAt) return;
          var cv1 = null, cv2 = null;
          try { cv1 = drawResultPhotoCard(d, marks); } catch (e) { cv1 = null; }
          if (!cv1) { try { cv1 = drawResultPhotoCard(d, null); } catch (e) { cv1 = null; } }
          try { cv2 = drawResultPhotoCard2(d, marks); } catch (e) { cv2 = null; }
          if (!cv2) { try { cv2 = drawResultPhotoCard2(d, null); } catch (e) { cv2 = null; } }
          var stats = cv1 ? spotPhotoStats(cv1) : { ok: false };
          window.__resultPhotoBuild = { attempt: attempt, fresh: !!fresh, photoOk: !!stats.ok, stats: stats, at: Date.now() };
          if (!stats.ok && attempt < MAX) {
            /* 빈칸으로 그려졌다 → 캐시 비우고 새 Image 로 재시도 */
            resultMarkBase = null; dimImgCache = {};
            setTimeout(function () { go(true); }, 220);
            return;
          }
          var url1 = "", url2 = "";
          try { if (cv1) url1 = cv1.toDataURL("image/png"); } catch (e) { url1 = ""; }
          try { if (cv2) url2 = cv2.toDataURL("image/png"); } catch (e) { url2 = ""; }
          cb({ url1: url1, url2: url2, photoOk: !!stats.ok, attempt: attempt, stats: stats });
        });
      }, d, { fresh: !!fresh });
    }
    go(!!opts.fresh);
  }

  /* 2026-12-25 60fps 최적화: 번개·개봉 연출이 끝난 뒤로 카드 생성을 지연 → 연출 중 메인스레드 점유 0 */
  var RESULT_PHOTO_DELAY_MS = 1150;      /* 순수: 클라이맥스(0.8s) 직후 ~1.15s */
  var RESULT_PHOTO_DELAY_MIXED_MS = 1750; /* 혼합: 번개 0.86s 가 끝난 뒤(0.8 + 0.86 + 여유) */
  var resultPhotoTimer = 0;
  function prepResultPhotoCard(d) {
    var codeAt = codeOf();
    if (resultPhotoDataUrl && resultPhoto2DataUrl && resultPhotoForCode === codeAt) { paintResultPhotoThumb(d); return; }
    var col1 = $("resultPhotoCol1"), col2 = $("resultPhotoCol2");
    if (col1) col1.classList.add("is-loading");
    if (col2) col2.classList.add("is-loading");
    if ($("resultPhotoThumb")) $("resultPhotoThumb").hidden = true;
    if ($("resultPhotoThumb2")) $("resultPhotoThumb2").hidden = true;
    if ($("resultPhotoThumbPh")) { $("resultPhotoThumbPh").hidden = false; $("resultPhotoThumbPh").textContent = "카드 만드는 중…"; }
    if ($("resultPhotoThumbPh2")) { $("resultPhotoThumbPh2").hidden = false; $("resultPhotoThumbPh2").textContent = "카드 만드는 중…"; }
    if ($("r17Thumb1")) $("r17Thumb1").hidden = true;
    if ($("r17Thumb2")) $("r17Thumb2").hidden = true;
    if ($("r17ThumbPh1")) $("r17ThumbPh1").hidden = false;
    if ($("r17ThumbPh2")) $("r17ThumbPh2").hidden = false;
    var run = function () {
      resultPhotoTimer = 0;
      buildResultPhotoCards(d, function (r) {
        if (codeOf() !== codeAt) return;
        if (r.url1) resultPhotoDataUrl = r.url1;
        if (r.url2) resultPhoto2DataUrl = r.url2;
        resultPhotoForCode = codeAt;
        resultPhotoOk = !!r.photoOk;
        paintResultPhotoThumb(d);
      });
    };
    if (resultPhotoTimer) { clearTimeout(resultPhotoTimer); resultPhotoTimer = 0; }
    var delay = (REDUCE_MOTION || window.__restoredNoFx) ? 0 : (d && d.kind === "mixed" ? RESULT_PHOTO_DELAY_MIXED_MS : RESULT_PHOTO_DELAY_MS);
    if (delay > 0) resultPhotoTimer = setTimeout(run, delay);
    else run();
  }

  function canShareResultPhoto(file) {
    if (!IS_MOBILE_SHARE) return false;   /* 2026-12-27: PC(맥·윈도우)에서는 공유 시트 금지 → <a download> 저장 */
    try { return !!(navigator.canShare && navigator.share && file && navigator.canShare({ files: [file] })); }
    catch (e) { return false; }
  }

  /* ───────── r4 (2026-12-28) 통합 저장 헬퍼 — 갤럭시(Android Chrome·Samsung Internet·인앱) · 아이폰 공용 ─────────
     · 모든 저장 버튼(내 스윙 카드 저장 · STEP BY STEP 아래 저장 · 하단 고정 저장 바 · 개별 사진 저장 등)이 이 헬퍼를 탄다.
     · Blob URL + DOM 부착 <a download> → click → revokeObjectURL 60초 지연.
     · 안드로이드·아이폰 인앱(인스타·카톡·틱톡·네이버·페북): 자동 다운로드가 OS에 막히므로
       깨끗한 1080×1350 PNG 미리보기 모달 + '길게 눌러 사진 저장' + (안드로이드) 'Chrome으로 열기'(intent://) 를 띄운다.
     · 2장 저장: Android Chrome 은 두 번째 자동 다운로드가 차단돼 CARD 02(교정법)만 사라지는 버그가 있어
       CARD 01 저장 후 850ms 간격으로 CARD 02 를 시도하고, 개별 버튼 모달(① 요약 ② 교정법)을 함께 띄운다. */
  var SAVE_REVOKE_MS = 60000;
  var SAVE_PAIR_GAP_MS = 850;
  function canNativeDownload() { try { return "download" in document.createElement("a"); } catch (e) { return false; } }
  /* r5 (2026-12-28) — 인앱(인스타·카톡)에서 ‘🌐 Chrome으로 열기’·‘🔗 현재 링크 복사’가 결과 코드(?r=)를 그대로 들고 가도록
     Chrome 이 열리면 6단계를 다시 하지 않고 바로 결과 화면(저장 버튼 있음)이 뜬다. */
  function resultCodeForLinks() {
    var c = "";
    try { c = codeOf(); } catch (e) { c = ""; }
    if (!/^[12]{6}$/.test(c)) { try { var m = /[?&]r=([12]{6})(?:&|$)/.exec(location.search || ""); if (m) c = m[1]; } catch (e2) {} }
    return /^[12]{6}$/.test(c) ? c : "";
  }
  function resultShareUrl() {
    var c = resultCodeForLinks();
    return "https://8tongolf.com/check/" + (c ? "?r=" + c : "");
  }
  function chromeIntentUrl() {
    try {
      var web = resultShareUrl();
      var bare = web.replace(/^https?:\/\//, "");
      return "intent://" + bare + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(web) + ";end";
    } catch (e) { return "intent://8tongolf.com/check/#Intent;scheme=https;package=com.android.chrome;end"; }
  }
  /* r11 (2026-12-29) — 공유 시트 헬퍼: 파일 공유가 가능할 때만 즉시 navigator.share 호출 (사용자 제스처 안에서 동기) */
  function canShareFiles(files) {
    try { return !!(navigator.share && navigator.canShare && files && files.length && navigator.canShare({ files: files })); } catch (e) { return false; }
  }
  function shareFilesNow(files, title, onDone, onFail) {
    if (!canShareFiles(files)) return false;
    try {
      var p = navigator.share({ files: files, title: title || "8TONGOLF 결과 카드" });
      if (p && p.then) {
        /* r17 — 취소(AbortError)·실패 모두 onFail → 파일앱 대신 결과 화면 안 깔끔한 미리보기 모달 */
        p.then(function () { try { if (onDone) onDone(); } catch (e1) {} },
               function (err) { try { if (onFail) onFail(err); } catch (e2) {} });
      } else { try { if (onDone) onDone(); } catch (e3) {} }
      return true;
    } catch (e) { return false; }
  }
  /* r11 — 인앱에서 저장 버튼 폴백: 경고박스·링크 복사 없이 공유 시트(파일 지원 시) → 안 되면 ‘사진을 꾹 눌러 저장하세요’ 안내 */
  function inAppSaveGuide() {
    var items = (rpModalItems && rpModalItems.length) ? rpModalItems : [];
    var files = [];
    try { items.forEach(function (it) { files.push(dataUrlToPngFile(it.url, it.name)); }); } catch (e) { files = []; }
    if (files.length && shareFilesNow(files, "8TONGOLF 결과 카드")) return;
    toast(IS_ANDROID_UA ? "사진을 꾹 눌러 저장 · 안 되면 우측 상단 ⋮ → 다른 브라우저로 열기" : "사진을 꾹 눌러 저장하세요");
  }
  /* r20 — 공유 시트 실패·거부·미지원 착지:
     갤럭시 = 개별 저장 버튼 모달(① 요약 ② 교정법) + (일반 브라우저) Blob 다운로드 폴백 + (인앱) ⋮ → 다른 브라우저 안내
     아이폰 = 기존 깔끔한 미리보기 모달(길게 눌러 사진함에 저장) */
  function resultPhotoShareFail(url1, d, which, url2) {
    var isPair = which === "both";
    if (IS_ANDROID_UA) {
      openResultPhotoModal(url1, d, which, url2 || null, { clean: false });
      if (IN_APP) {
        toast("사진을 꾹 눌러 저장 · 안 되면 우측 상단 ⋮ → 다른 브라우저로 열기");
        return;
      }
      if (isPair && url2) { downloadResultPhotoPair(url1, url2, d); return; }
      var okD = triggerDownload(url1, which === 2 ? RESULT_PHOTO_NAME2 : RESULT_PHOTO_NAME);
      if (!okD) toast("저장이 막혔습니다 · 위 사진을 길게 눌러 ‘사진에 저장’ 하세요");
      return;
    }
    openResultPhotoModal(url1, d, which, url2 || null, { clean: true });
  }
  function dataUrlToBlob(dataUrl) {
    var bin = atob(String(dataUrl).split(",")[1] || "");
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: "image/png" });
  }
  /* Blob URL + DOM 부착 <a download> 클릭 · revoke 60초 지연 · 실패 시 data URL 직접 */
  function triggerDownload(dataUrl, fname) {
    var a = null, url = null, isBlob = false;
    try {
      if (!canNativeDownload()) return false;
      try { url = URL.createObjectURL(dataUrlToBlob(dataUrl)); isBlob = true; } catch (e1) { url = null; }
      a = document.createElement("a");
      a.href = url || dataUrl;
      a.download = fname; a.rel = "noopener"; a.style.display = "none";
      document.body.appendChild(a);
      try { a.click(); } catch (e2) { a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window })); }
      setTimeout(function () {
        try { if (a && a.parentNode) a.parentNode.removeChild(a); } catch (e) {}
        try { if (isBlob && url) URL.revokeObjectURL(url); } catch (e) {}
      }, SAVE_REVOKE_MS);
      return true;
    } catch (e) {
      try { if (a && a.parentNode) a.parentNode.removeChild(a); } catch (e4) {}
      try { if (isBlob && url) URL.revokeObjectURL(url); } catch (e5) {}
      return false;
    }
  }
  function downloadDataUrlAsFile(dataUrl, fname) { return triggerDownload(dataUrl, fname); }

  /* 저장 미리보기 모달 — r11: 인앱은 경고 박스 없이 [원본 사진 + ‘사진을 꾹 눌러 저장하세요’ 1줄 + ‘4쪽 PDF 바로 열기’ 1버튼]만,
     일반 브라우저(다운로드 불가/실패 폴백)는 사진 저장 버튼·개별 버튼 + 안내. */
  function openResultPhotoModal(dataUrl, d, which, dataUrl2, opts) {
    var modal = $("resultPhotoModal");
    if (!modal) return;
    var items = [];
    if (which === "both" && dataUrl2) {
      items = [{ url: dataUrl, name: RESULT_PHOTO_NAME, which: 1 }, { url: dataUrl2, name: RESULT_PHOTO_NAME2, which: 2 }];
      rpModalWhich = 0; rpModalFileName = RESULT_PHOTO_NAME;
      if ($("rpHeading")) $("rpHeading").textContent = resultPhotoIdentity(d) + " · 결과 카드 01 + 교정 처방 카드 02 · 1080×1350";
    } else {
      var w = which === 2 ? 2 : 1;
      items = [{ url: dataUrl, name: w === 2 ? RESULT_PHOTO_NAME2 : RESULT_PHOTO_NAME, which: w }];
      rpModalWhich = w; rpModalFileName = items[0].name;
      if ($("rpHeading")) $("rpHeading").textContent = resultPhotoIdentity(d) + " · " + (w === 2 ? "교정 처방 카드 02" : "결과 카드 01") + " · 1080×1350";
    }
    rpModalItems = items;
    rpModalDataUrl = dataUrl;
    rpModalShareFile = null;
    try { rpModalShareFile = dataUrlToPngFile(dataUrl, items[0].name); } catch (e) { rpModalShareFile = null; }
    if ($("rpPreview")) $("rpPreview").src = items[0].url;
    var im2 = $("rpPreview2");
    if (im2) { if (items[1]) { im2.src = items[1].url; im2.hidden = false; } else { im2.hidden = true; } }
    var pair = $("rpPairBtns");
    if (pair) pair.hidden = items.length < 2;
    if ($("rpSaveBtn")) $("rpSaveBtn").textContent = items.length > 1 ? "📥 사진 2장 저장하기" : "📥 사진 저장하기";
    var saveBtn = $("rpSaveBtn"), lpNote = $("rpLongPressNote"), guide = $("rpGuide"), pdfOpen = $("rpPdfOpen");
    /* r17 — 인앱 + iOS/모바일 공유 시트 취소·실패·미지원 폴백 모두 ‘깔끔한 미리보기 모달’(사진 2장 + 꾹 눌러 사진함에 저장 1줄 + 4쪽 PDF 바로 보기) */
    var CLEAN = IN_APP || !!(opts && opts.clean);
    if (CLEAN) {
      /* 깔끔한 폴백: 원본 사진 2장 + ‘사진을 꾹 눌러 사진함에 저장’ 1줄 + ‘4쪽 PDF 바로 보기’ 1버튼 (경고 박스·링크 복사 없음) */
      if (saveBtn) { saveBtn.hidden = true; saveBtn.style.display = "none"; }
      if (pair) { pair.hidden = true; pair.style.display = "none"; }
      if (guide) { guide.hidden = true; guide.style.display = "none"; }
      if (lpNote) { lpNote.hidden = false; lpNote.textContent = (IN_APP && IS_ANDROID_UA) ? "👆 사진을 꾹 눌러 저장 · 안 되면 우측 상단 ⋮ → 다른 브라우저로 열기" : "👆 사진을 꾹 눌러 사진함에 저장"; }
      if (pdfOpen) { pdfOpen.setAttribute("href", "https://8tongolf.com/pdf.html"); pdfOpen.hidden = false; pdfOpen.style.display = ""; }
      modal.classList.add("r11-clean");
      modal.classList.toggle("r11-single", items.length < 2);
    } else {
      modal.classList.remove("r11-clean", "r11-single");
      if (saveBtn) { saveBtn.hidden = false; saveBtn.style.display = ""; }
      if (pair) { pair.style.display = ""; }
      if (guide) {
        guide.hidden = false; guide.style.display = "";
        guide.textContent = IS_ANDROID_UA
          ? "사진을 길게 눌러 ‘사진에 저장’ 하거나 아래 버튼으로 저장하세요. 인스타·카톡 안에서는 우측 상단 ⋮ → 다른 브라우저로 열기."
          : (items.length > 1
            ? "두 번째 사진(교정법)이 저장되지 않았으면 ‘② 교정 방법 저장’을 누르거나, 사진을 길게 눌러 ‘사진에 저장’을 누르세요."
            : "위 사진을 길게 눌러 ‘사진에 저장’을 누르거나, 아래 버튼으로 저장하세요.");
      }
      if (lpNote) lpNote.hidden = true;
      if (pdfOpen) pdfOpen.hidden = true;
    }
    modal.hidden = false;
  }

  /* 모달 안 개별 저장 버튼(① 요약 · ② 교정법) — 사용자 클릭 1회 = 다운로드 1회 (다중 다운로드 차단 없음) */
  function saveModalItem(idx) {
    if (IN_APP) { inAppSaveGuide(); return; }
    var items = rpModalItems || [];
    var it = items[idx];
    if (!it) { toast("저장할 사진이 없습니다. 다시 눌러 주십시오."); return; }
    if (triggerDownload(it.url, it.name)) {
      toast((idx === 0 && items.length > 1 ? "① 요약 사진" : (idx === 1 ? "② 교정법 사진" : "사진")) + " 저장 완료! · 안 보이면 길게 눌러 저장하세요");
      try { gaEv("result_image_download", { variant: it.which === 2 ? "4x5_card2" : "4x5_card1", via: "modal_item" }); } catch (e) {}
    } else {
      toast("저장이 막혔습니다 · 위 사진을 길게 눌러 ‘사진에 저장’ 하세요");
    }
  }

  function modalDownloadItems(items) {
    if (IN_APP) { inAppSaveGuide(); return; }
    if (items.length > 1 && canNativeDownload()) {
      var ok1 = triggerDownload(items[0].url, items[0].name);
      toast("① 요약 저장 → ② 교정법 저장 중…");
      setTimeout(function () {
        var ok2 = triggerDownload(items[1].url, items[1].name);
        setTimeout(function () {
          if (ok1 && ok2) toast("2장 저장 완료! · 안 보이면 위 사진을 길게 눌러 저장하세요");
          else toast("저장이 막혔습니다 · 위 사진을 길게 눌러 ‘사진에 저장’ 하세요");
        }, 600);
      }, SAVE_PAIR_GAP_MS);
      return;
    }
    var ok = items[0] ? triggerDownload(items[0].url, items[0].name) : false;
    if (ok) {
      toast(IN_APP ? "저장을 시도했습니다 · 안 보이면 위 사진을 길게 눌러 ‘사진에 저장’ 하세요" : "저장 완료! · 안 보이면 위 사진을 길게 눌러 저장하세요");
      try { gaEv("result_image_download", { variant: (items[0] && items[0].which === 2) ? "4x5_card2" : "4x5_card1", via: "modal" }); } catch (e) {}
    } else {
      toast("저장이 막혔습니다 · 위 사진을 길게 눌러 ‘사진에 저장’ 하세요");
    }
  }

  /* 저장 모달의 [📥 사진 저장하기] — iOS 공유 시트(이미지 저장) 우선, 아니면 다운로드 */
  function saveFromResultPhotoModal() {
    if (IN_APP) { inAppSaveGuide(); return; }   /* r5: 인앱 WebView 에서는 다운로드가 막혀 거짓 ‘저장 완료’ 대신 Chrome 열기·링크 복사 */
    var items = (rpModalItems && rpModalItems.length) ? rpModalItems : ((rpModalDataUrl && rpModalDataUrl.indexOf("data:image") === 0) ? [{ url: rpModalDataUrl, name: rpModalFileName || RESULT_PHOTO_NAME, which: rpModalWhich || 1 }] : []);
    if (!items.length) { toast("저장할 사진이 없습니다. 다시 눌러 주십시오."); return; }
    if (IS_MOBILE_SHARE && navigator.share && navigator.canShare) {
      var files = [];
      try { items.forEach(function (it) { files.push(dataUrlToPngFile(it.url, it.name)); }); } catch (e) { files = []; }
      var canS = false;
      try { canS = files.length === items.length && navigator.canShare({ files: files }); } catch (e2) { canS = false; }
      if (canS) {
        try {
          var p = navigator.share({ files: files, title: "8TONGOLF 결과 카드" });
          if (p && p.then) {
            p.then(function () { try { gaEv("result_image_share", { which: rpModalWhich || "both" }); } catch (e) {} },
              function (err) {
                if (err && err.name === "AbortError") return;
                modalDownloadItems(items);   /* NotAllowedError 등 → 즉시 다운로드 폴백 */
              });
          }
          return;
        } catch (e3) { /* 아래 다운로드 폴백 */ }
      }
    }
    modalDownloadItems(items);
  }

  /* 단건 저장 — r11: 인앱은 공유 시트(즉시) → 미지원/거절 시 깔끔한 미리보기 모달(경고박스 0) / 일반 브라우저는 <a download> 즉시 저장 + ‘저장됨’ 피드백 */
  function deliverResultPhoto(dataUrl, d, which) {
    var w = which === 2 ? 2 : 1;
    var fname = w === 2 ? RESULT_PHOTO_NAME2 : RESULT_PHOTO_NAME;
    if (!dataUrl || dataUrl.indexOf("data:image") !== 0) { toast("카드를 만들지 못했습니다. 다시 눌러 주십시오."); return; }
    /* r17 — 인앱 + iOS/Android: 공유 시트(사진 PNG 1장)만 사용 → ‘사진함에 저장’. <a download> 로 파일앱(미리보기)에 던지지 않는다 */
    if (IN_APP || IS_MOBILE_SHARE) {
      var fOne = null;
      try { fOne = dataUrlToPngFile(dataUrl, fname); } catch (e0) { fOne = null; }
      if (fOne && shareFilesNow([fOne], "8TONGOLF 결과 카드",
          function () { try { gaEv("result_image_share", { which: w }); } catch (e1) {} flashSaved(lastSaveBtn); },
          function () { resultPhotoShareFail(dataUrl, d, w, null); })) return;
      resultPhotoShareFail(dataUrl, d, w, null);
      return;
    }
    if (!canNativeDownload()) { openResultPhotoModal(dataUrl, d, w); return; }
    if (triggerDownload(dataUrl, fname)) {
      flashSaved(lastSaveBtn);
      toast("저장됨! · 안 보이면 ‘저장 옵션 더보기’에서 길게 눌러 저장하세요");
      try { gaEv("result_image_download", { page: "check", type: resultTypeKey(d), variant: w === 2 ? "4x5_card2" : "4x5_card1" }); } catch (e) {}
    } else {
      openResultPhotoModal(dataUrl, d, w);
    }
  }

  function saveResultPhotoCard(which) {
    which = which === 2 ? 2 : 1;
    if (!allAnswered()) return;
    var d = diagnose();
    var codeAt = codeOf();
    try { gaEv("result_image_save", { page: "check", type: resultTypeKey(d), variant: which === 2 ? "4x5_card2" : "4x5_card1", in_app: IN_APP ? 1 : 0 }); } catch (e) {}
    var cached = which === 2 ? resultPhoto2DataUrl : resultPhotoDataUrl;
    if (cached && resultPhotoForCode === codeAt && resultPhotoOk) { deliverResultPhoto(cached, d, which); return; }
    buildResultPhotoCards(d, function (r) {
      if (codeOf() !== codeAt) return;
      if (r.url1) resultPhotoDataUrl = r.url1;
      if (r.url2) resultPhoto2DataUrl = r.url2;
      resultPhotoForCode = codeAt;
      resultPhotoOk = !!r.photoOk;
      paintResultPhotoThumb(d);
      var url = which === 2 ? r.url2 : r.url1;
      if (!url) { toast("카드를 만들지 못했습니다. 다시 눌러 주십시오."); return; }
      deliverResultPhoto(url, d, which);
    });
  }

  /* 2장 저장 공용 — r11
     · 인앱: 공유 시트 파일 2장(즉시) → 미지원/거절 시 깔끔한 미리보기 모달(사진 2장 + ‘사진을 꾹 눌러 저장하세요’ + ‘4쪽 PDF 바로 열기’)
     · 일반 브라우저(사파리·크롬·PC): PNG 2장 순차 다운로드(850ms 간격) + ‘저장됨’ 피드백 */
  function deliverResultPhotoPair(url1, url2, d) {
    if (!url1 || !url2) { toast("카드를 만들지 못했습니다. 다시 눌러 주십시오."); return; }
    /* r17 — 인앱 + iOS/Android: 사진 PNG 2장만 navigator.share({ files }) → iOS 공유 시트 ‘이미지 2장 저장’ → 사진함(앨범).
       절대 <a download> 로 파일앱(미리보기)에 던지지 않는다. 취소·실패·미지원이면 결과 화면 안 깔끔한 미리보기 모달. 데스크톱만 <a download>. */
    if (IN_APP || IS_MOBILE_SHARE) {
      var f1 = null, f2 = null;
      try { f1 = dataUrlToPngFile(url1, RESULT_PHOTO_NAME); f2 = dataUrlToPngFile(url2, RESULT_PHOTO_NAME2); } catch (e) { f1 = null; f2 = null; }
      if (f1 && f2 && shareFilesNow([f1, f2], "8TONGOLF 스윙 진단 결과 카드",
          function () { try { gaEv("result_image_share", { which: "both" }); } catch (e1) {} flashSaved(lastSaveBtn); toast("공유 시트에서 ‘이미지 저장’을 누르면 사진함에 저장됩니다"); },
          function () { resultPhotoShareFail(url1, d, "both", url2); })) return;
      resultPhotoShareFail(url1, d, "both", url2);
      return;
    }
    if (!canNativeDownload()) { openResultPhotoModal(url1, d, "both", url2); return; }
    downloadResultPhotoPair(url1, url2, d);
  }

  function downloadResultPhotoPair(url1, url2, d) {
    /* 2026-12-28 r4 — 갤럭시 Chrome 'CARD 01 만 저장되고 CARD 02(교정법) 누락' 수정: 같은 틱에 a.click() 두 번 금지 · CARD 01 → 850ms 뒤 CARD 02
       r11 — 일반 브라우저는 다운로드 성공 시 ‘저장됨’ 버튼 피드백만 (Android 자동 모달 제거 · 실패 시에만 미리보기 모달) */
    toast("1/2 요약 저장 → 2/2 교정법 저장 중…");
    var ok1 = triggerDownload(url1, RESULT_PHOTO_NAME);
    setTimeout(function () {
      var ok2 = triggerDownload(url2, RESULT_PHOTO_NAME2);
      setTimeout(function () {
        if (!ok1 || !ok2) {
          toast("저장이 막혔습니다 · 미리보기에서 사진을 길게 눌러 저장하세요");
          openResultPhotoModal(url1, d, "both", url2);
          return;
        }
        flashSaved(lastSaveBtn);
        toast("2장 저장 완료!");
      }, 700);
    }, SAVE_PAIR_GAP_MS);
    try { gaEv("result_image_download", { page: "check", type: resultTypeKey(d), variant: "4x5_both" }); } catch (e) {}
  }

  function saveBothResultPhotoCards() {
    if (!allAnswered()) return;
    var d = diagnose();
    var codeAt = codeOf();
    try { gaEv("result_card_save_both", { page: "check", type: resultTypeKey(d), in_app: IN_APP ? 1 : 0 }); } catch (e) {}
    var cached1 = resultPhotoDataUrl, cached2 = resultPhoto2DataUrl;
    if (cached1 && cached2 && resultPhotoForCode === codeAt && resultPhotoOk) { deliverResultPhotoPair(cached1, cached2, d); return; }
    buildResultPhotoCards(d, function (r) {
      if (codeOf() !== codeAt) return;
      if (r.url1) resultPhotoDataUrl = r.url1;
      if (r.url2) resultPhoto2DataUrl = r.url2;
      resultPhotoForCode = codeAt;
      resultPhotoOk = !!r.photoOk;
      paintResultPhotoThumb(d);
      deliverResultPhotoPair(r.url1 || resultPhotoDataUrl, r.url2 || resultPhoto2DataUrl, d);
    });
  }

  /* ═════════ r11 (2026-12-29) · r17 — 저장 버튼 ‘저장됨’ 피드백 · 사진 저장(공유 시트/다운로드)과 PDF 저장(4쪽 PDF)은 완전히 분리 ═════════ */
  var lastSaveBtn = null;
  (function () {
    try {
      document.addEventListener("click", function (ev) {
        try {
          var t = ev.target && ev.target.closest ? ev.target.closest("#r17SavePhotosBtn,#r17SavePdfBtn,#resMainSaveBtn,#uxmCtaSave,#resAfterSbsSaveBtn,#resultPhotoSaveBothBtn,#resultPhotoSaveBtn,#resultPhotoSaveBtn2,#resultPhotoThumbBtn,#resultPhotoThumbBtn2,#resPdfBtn,#resultSaveJump") : null;
          /* 사용자가 실제로 누른 버튼만 기억 (프로그램 click() 은 isTrusted=false → 덮어쓰지 않음) */
          if (t && ev.isTrusted) lastSaveBtn = t;
        } catch (e) {}
      }, true);
    } catch (e) {}
  })();
  function flashSaved(btn) {
    try {
      if (!btn || !btn.querySelector) return;
      var k = btn.querySelector(".r9-k, .ras-k");
      if (!btn.__r11Saved) btn.__r11Saved = { k: k, prev: k ? k.textContent : null, html: btn.innerHTML };
      if (k) k.textContent = "✓ 저장됨"; else btn.textContent = "✓ 저장됨";
      if (btn.__r11Timer) clearTimeout(btn.__r11Timer);
      btn.__r11Timer = setTimeout(function () {
        try {
          if (btn.__r11Saved && btn.__r11Saved.k) btn.__r11Saved.k.textContent = btn.__r11Saved.prev;
          else if (btn.__r11Saved) btn.innerHTML = btn.__r11Saved.html;
        } catch (e2) {}
        btn.__r11Saved = null;
      }, 2600);
    } catch (e) {}
  }
  var pdfShareFile = null, pdfShareLoading = null;
  function pdfAssetUrl() {
    var a = document.getElementById("resPdfBtn") || document.getElementById("r17SavePdfBtn");
    return (a && a.getAttribute("href")) || "assets/8tongolf-swing-guide-4p.pdf?v=20261228r7";
  }
  /* 인앱 공유 시트에 PDF 파일을 넣기 위해 미리 받아 둔다 (클릭 순간 동기 share 가능하도록) */
  function prefetchPdfShareFile() {
    if (pdfShareFile || pdfShareLoading) return;
    try {
      pdfShareLoading = fetch(pdfAssetUrl(), { cache: "force-cache" }).then(function (r) {
        if (!r.ok) throw new Error("pdf " + r.status);
        return r.blob();
      }).then(function (b) {
        try { pdfShareFile = new File([b], RESULT_PDF_NAME, { type: "application/pdf" }); } catch (e) { pdfShareFile = null; }
      }).catch(function () { pdfShareLoading = null; });
    } catch (e) { pdfShareLoading = null; }
  }
  /* PDF 다운로드 — 실제 <a download data-loc> 클릭(문서 위임 GA 리스너가 pdf_download 전송) */
  function triggerPdfDownload(loc) {
    try {
      var a = document.createElement("a");
      a.href = pdfAssetUrl();
      a.setAttribute("download", RESULT_PDF_NAME);
      a.setAttribute("data-loc", loc || "result_top");
      a.rel = "noopener"; a.style.display = "none";
      document.body.appendChild(a);
      try { a.click(); } catch (e2) { a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window })); }
      setTimeout(function () { try { if (a.parentNode) a.parentNode.removeChild(a); } catch (e) {} }, 1200);
      return true;
    } catch (e) { return false; }
  }
  /* r17 — PDF만 저장: iOS/Android·인앱은 4쪽 안내 페이지(pdf.html) 같은 탭 열기 / 데스크톱만 PDF 직접 다운로드 */
  function savePdfOnly(btn) {
    var b = btn || lastSaveBtn || document.getElementById("resPdfBtn");
    var loc = (b && b.getAttribute && b.getAttribute("data-loc")) || "result";
    if (IN_APP || IS_MOBILE_SHARE) {
      try { gaEv("pdf_download", { page: "check", loc: loc }); } catch (e1) {}
      try { gaEv("pdf_save", { page: "check", loc: loc }); } catch (e1) {} /* r21 (#20) */
      try { location.href = "https://8tongolf.com/pdf.html"; } catch (e) { toast("4쪽 PDF를 열 수 없습니다"); }
      flashSaved(b);
      return;
    }
    if (triggerPdfDownload(loc)) flashSaved(b);
    else toast("4쪽 PDF를 저장하지 못했습니다");
  }
  window.__8tSavePdfOnly = function (btn) { try { savePdfOnly(btn || document.getElementById("resPdfBtn")); } catch (e) {} };
  window.__8tSavePhotosAll = function (btn) { try { saveBothResultPhotoCards(); } catch (e) {} };
  window.__8tFlashSaved = flashSaved;

  function bindResultPhotoCard() {
    /* r17 — 상단 저장 영역: 📸 결과 사진 저장(사진함 전용) / 📄 4쪽 PDF 저장(PDF 전용) */
    if ($("r17SavePhotosBtn")) $("r17SavePhotosBtn").addEventListener("click", function () { saveBothResultPhotoCards(); });
    if ($("r17SavePdfBtn")) $("r17SavePdfBtn").addEventListener("click", function (ev) {
      try { ev.preventDefault(); } catch (e) {}
      try { ev.stopPropagation(); } catch (e0) {}
      savePdfOnly(this);
    });
    if ($("resultPhotoSaveBtn")) $("resultPhotoSaveBtn").addEventListener("click", function () { saveResultPhotoCard(1); });
    if ($("resultPhotoThumbBtn")) $("resultPhotoThumbBtn").addEventListener("click", function () { saveResultPhotoCard(1); });
    if ($("resultPhotoSaveBtn2")) $("resultPhotoSaveBtn2").addEventListener("click", function () { saveResultPhotoCard(2); });
    if ($("resultPhotoThumbBtn2")) $("resultPhotoThumbBtn2").addEventListener("click", function () { saveResultPhotoCard(2); });
    if ($("resultPhotoSaveBothBtn")) $("resultPhotoSaveBothBtn").addEventListener("click", saveBothResultPhotoCards);
    /* 상단 저장 안내 필 → 결과 사진 카드로 부드럽게 이동 + 기존 골드 펄스 */
    if ($("resultSaveJump")) $("resultSaveJump").addEventListener("click", function () {
      /* 2026-12-27: 사진 바로 아래 단일 저장 버튼 → 결과 사진 2장(요약·교정법) 바로 저장
         r4(2026-12-28): 저장과 함께 저장 영역(#resActions)으로 부드럽게 이동 → 바로 밑 STEP BY STEP 비교 카드가 보인다 */
      try { gaEv("result_save_jump_click", { page: "check" }); } catch (e) {}
      var b = $("resMainSaveBtn");
      if (b) b.click();
      var area = $("resActions");
      if (area) {
        try { area.scrollIntoView({ behavior: REDUCE_MOTION ? "auto" : "smooth", block: "center" }); } catch (e) { try { area.scrollIntoView(); } catch (e2) {} }
      }
    });
    if ($("rpCloseBtn")) $("rpCloseBtn").addEventListener("click", function () { $("resultPhotoModal").hidden = true; });
    if ($("resultPhotoModal")) $("resultPhotoModal").addEventListener("click", function (ev) { if (ev.target === $("resultPhotoModal")) $("resultPhotoModal").hidden = true; });
    if ($("rpSaveBtn")) $("rpSaveBtn").addEventListener("click", saveFromResultPhotoModal);
    if ($("rpSave1")) $("rpSave1").addEventListener("click", function () { saveModalItem(0); });
    if ($("rpSave2")) $("rpSave2").addEventListener("click", function () { saveModalItem(1); });
  }
  bindResultPhotoCard();
  ensureResultMarks(function () {}, null);

  /* 11·3) 배경형 라운드 사각형 헬퍼 */
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function drawCrestPill(c, d, x, y, SANS) {
    var text = d.kind === "mixed" ? ("혼합 감지 · 원플 " + d.o + " · 투플 " + d.t) : "완벽 일치 · 6/6";
    c.font = "900 40px " + SANS;
    var tw = c.measureText(text).width;
    var w = tw + 64, h = 72;
    c.fillStyle = d.kind === "mixed" ? "#8F1216" : "#D4A72C";
    rrect(c, x, y, w, h, 36); c.fill();
    c.strokeStyle = d.kind === "mixed" ? "#8F1216" : "#B8891C"; c.lineWidth = 3; c.stroke();
    c.fillStyle = d.kind === "mixed" ? "#FFFFFF" : "#14171A";
    c.textAlign = "left"; c.textBaseline = "middle";
    c.fillText(text, x + 32, y + h / 2 + 2);
    c.textBaseline = "alphabetic";
    return w;
  }

  /* 3) 인스타그램 스토리 1080×1920 PNG 카드 · Bright Light Editorial (IMG_6614 감성) + 실제 QR */
  /* 3) 인스타그램 스토리 1080×1920 PNG 카드 · 2026-12-26 블랙세트 (매트 블랙 마스트·푸터 + 빨강 4px/골드 2px 이중 선 + QR) */
  function drawStoryCard(d) {
    var W = 1080, H = 1920, M = 60;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    if (!c) throw new Error("canvas 2d unavailable");
    var PAPER = "#FAF8F4", WHITE = "#FFFFFF", INK = "#14171A", RED = "#8F1216",
        QUIET = "#4A4F55", LINE = "#DCD6C8", SKY = "#89CADC", CREAM = "#FEFDE1",
        CREAM_LINE = "#DDD8A8", GOLD = "#D4A72C", GOLD_TXT = "#E3BD5B", SOFT_LINE = "#E9E3D6",
        GREEN = "#1B6B33", GREEN_TXT = "#17632F", GREEN_BG = "#F6F9E9", XRED = "#B8141A", XTXT = "#8C4744", XBG = "#F0EDE9", XLINE = "#C8C0B6";
    var SANS = "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif", SERIF = "'Noto Serif KR', 'Nanum Myeongjo', serif", DISP = "'Playfair Display', Georgia, serif";
    var CW = W - M * 2;
    var i;
    var isMixed = d.kind === "mixed";
    var tier = resultTier(d);
    var trace = [];
    var FOOT_H = 232;
    function ls(px) { try { c.letterSpacing = px + "px"; } catch (e) {} }
    function rr(x, y, w, h, r) { rrect(c, x, y, w, h, r); }
    function wrap(text, maxW) {
      var out = [], cur = "", i, wi;
      var words = String(text).split(" ");
      for (wi = 0; wi < words.length; wi++) {
        var wd = words[wi];
        var test = cur ? (cur + " " + wd) : wd;
        if (c.measureText(test).width <= maxW) { cur = test; continue; }
        if (cur) { out.push(cur); cur = ""; }
        if (c.measureText(wd).width > maxW) {
          var ch = "";
          for (i = 0; i < wd.length; i++) {
            var nxt = ch + wd.charAt(i);
            if (c.measureText(nxt).width > maxW && ch) { out.push(ch); ch = wd.charAt(i); }
            else ch = nxt;
          }
          cur = ch;
        } else cur = wd;
      }
      if (cur) out.push(cur);
      return out;
    }
    function put(txt, x, y, font, color, align, maxW, tag) {
      c.font = font; c.fillStyle = color; c.textAlign = align || "left";
      var w = c.measureText(txt).width;
      c.fillText(txt, x, y);
      trace.push({ tag: tag || "", text: String(txt), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: Math.round(w * 10) / 10, align: align || "left", maxW: maxW || 0 });
      return w;
    }
    function wrapRuns(runs, maxW) {
      var tokens = [];
      runs.forEach(function (rn) {
        var parts = String(rn.t).split(/(\s+)/).filter(function (s) { return s.length; });
        parts.forEach(function (pt) { tokens.push({ t: pt, font: rn.font, color: rn.color }); });
      });
      var lines = [], line = [], lw = 0;
      function pushLine() { if (line.length) { lines.push({ toks: line, w: lw }); line = []; lw = 0; } }
      tokens.forEach(function (tk) {
        c.font = tk.font;
        var w = c.measureText(tk.t).width;
        var isSpace = /^\s+$/.test(tk.t);
        if (!isSpace && lw > 0 && lw + w > maxW) pushLine();
        if (isSpace && lw === 0) return;
        line.push({ t: tk.t, font: tk.font, color: tk.color, w: w });
        lw += w;
      });
      pushLine();
      return lines;
    }
    function checkDot(cx, cy, r, bg, fg) {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
      c.beginPath(); c.moveTo(cx - r * 0.46, cy + r * 0.04); c.lineTo(cx - r * 0.1, cy + r * 0.42); c.lineTo(cx + r * 0.5, cy - r * 0.36);
      c.strokeStyle = fg; c.lineWidth = Math.max(2, r * 0.3); c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
    }
    function xDot(cx, cy, r, bg, fg) {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
      c.strokeStyle = fg; c.lineWidth = Math.max(2, r * 0.32); c.lineCap = "round";
      c.beginPath(); c.moveTo(cx - r * 0.36, cy - r * 0.36); c.lineTo(cx + r * 0.36, cy + r * 0.36); c.stroke();
      c.beginPath(); c.moveTo(cx + r * 0.36, cy - r * 0.36); c.lineTo(cx - r * 0.36, cy + r * 0.36); c.stroke();
    }
    function tierBadge(x, y, h, fs) {
      ls(1); c.font = "900 " + fs + "px " + SANS;
      var txt = tier.badge;
      while (fs > 13 && c.measureText(txt).width + 54 > CW) { fs -= 1; c.font = "900 " + fs + "px " + SANS; }
      var w = Math.min(CW, c.measureText(txt).width + 54);
      var bg = c.createLinearGradient(x, 0, x + w, 0);
      if (tier.key === "danger") { bg.addColorStop(0, "#C4161C"); bg.addColorStop(0.55, "#9E0B0F"); bg.addColorStop(1, "#7C0609"); }
      else if (tier.key === "warn") { bg.addColorStop(0, "#FFD98A"); bg.addColorStop(0.5, "#E8A21C"); bg.addColorStop(1, "#C4830A"); }
      else { bg.addColorStop(0, "#F3DC92"); bg.addColorStop(0.52, "#D9AE38"); bg.addColorStop(1, "#BE8F1B"); }
      c.fillStyle = bg; rr(x, y, w, h, h / 2); c.fill();
      c.strokeStyle = tier.key === "danger" ? "#5E0508" : (tier.key === "warn" ? "#A36A00" : "#B08517"); c.lineWidth = 2; rr(x, y, w, h, h / 2); c.stroke();
      put(txt, x + 27, y + Math.round(h * 0.68), "900 " + fs + "px " + SANS, tier.key === "danger" ? "#FFFFFF" : "#1A1408", "left", w - 18, "tier-badge"); ls(0);
      return w;
    }

    function paint(xg) {
      trace = [];
      c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
      c.textBaseline = "alphabetic"; ls(0);

      /* 상단 마스트 — 크림슨 레드 + 좌측 '8TONGOLF · 내 스윙 타입 찾기표' + 골드 2px 하단선 (2026-12-26 빨간 배너) */
      c.fillStyle = RED; c.fillRect(0, 0, W, 82);
      var bw = wmDraw(c, WM_WHITE, M, 43, 30);
      if (bw > 0) trace.push({ tag: "mast-brand", text: "8TONGOLF", x: M, y: 43, w: Math.round(bw * 10) / 10, align: "left", maxW: 0, img: true });
      else { put("8TONGOLF", M, 54, "900 38px " + SANS, "#FEFDE1", "left", 0, "mast-brand"); bw = c.measureText("8TONGOLF").width; }
      c.fillStyle = "rgba(254,253,225,.6)"; c.beginPath(); c.arc(M + bw + 18, 43, 3.2, 0, Math.PI * 2); c.fill();
      put("내 스윙 타입 찾기표", M + bw + 34, 52, "800 25px " + SANS, "#FEFDE1", "left", W - M - (M + bw + 34), "mast-title");
      c.fillStyle = GOLD; c.fillRect(0, 82, W, 2);

      /* RESULT 필 */
      ls(2.5); c.font = "900 21px " + SANS;
      var pillTxt = "RESULT · 진단 결과";
      var pillW = c.measureText(pillTxt).width + 48, py = 124, ph = 42;
      c.fillStyle = RED; rr(M, py, pillW, ph, 4); c.fill();
      put(pillTxt, M + 24, py + 29, "900 21px " + SANS, "#FFFFFF", "left", pillW - 24, "pill");
      ls(0);

      /* 타이틀 */
      var titleText = d.kind === "pure-one" ? "순수 원플레인 스윙" : (d.kind === "pure-two" ? "순수 투플레인 스윙" : "혼합형 스윙");
      var ts = fitFontSize(c, titleText, "900", 104, SERIF, CW);
      c.font = "900 " + ts + "px " + SERIF;
      var tm = c.measureText(titleText);
      var tAsc = tm.actualBoundingBoxAscent || ts * 0.82, tDesc = tm.actualBoundingBoxDescent || ts * 0.16;
      var titleTop = py + ph + 24;
      var titleBase = titleTop + tAsc;
      put(titleText, M - 2, titleBase, "900 " + ts + "px " + SERIF, INK, "left", CW + 4, "hero-title");
      var titleBottom = titleBase + tDesc;

      var enTitle = d.kind === "pure-one" ? "ONE PLANE SWING" : (d.kind === "pure-two" ? "TWO PLANE SWING" : "MIXED SWING");
      var metaTxt = enTitle + "  ·  원플 " + d.o + " · 투플 " + d.t;
      ls(1); var mfs = 23; c.font = "800 " + mfs + "px " + SANS;
      while (mfs > 14 && c.measureText(metaTxt).width > CW) { mfs -= 1; c.font = "800 " + mfs + "px " + SANS; }
      var metaBase = titleBottom + 40;
      put(metaTxt, M, metaBase, "800 " + mfs + "px " + SANS, QUIET, "left", CW, "hero-meta"); ls(0);

      var badgeY = metaBase + 18, badgeH = 46;
      tierBadge(M, badgeY, badgeH, 23);
      var cursor = badgeY + badgeH;

      /* 10-SECOND SUMMARY · 화이트 카드 + 크림슨 상단 바 */
      var rows = resultPhotoSummary(d);
      var cardX = M, cardW = CW, cardTop = cursor + 24 + xg, padX = 24;
      var chipW = 162, chipH = 32;
      var valX = cardX + padX + chipW + 16, valMaxW = cardX + cardW - padX - valX;
      c.font = "800 22px " + SANS;
      var valLineH = 29, rowPad = 9;
      var wrapped = [];
      for (i = 0; i < rows.length; i++) wrapped.push(wrap(rows[i].v, valMaxW));
      var rowsH = 0, rowHs = [];
      for (i = 0; i < wrapped.length; i++) {
        var rh0 = Math.max(chipH, wrapped[i].length * valLineH) + rowPad * 2;
        rowHs.push(rh0); rowsH += rh0;
      }
      var headH = 44;
      var cardH = headH + rowsH + 6;

      c.fillStyle = WHITE; rr(cardX, cardTop, cardW, cardH, 14); c.fill();
      c.strokeStyle = LINE; c.lineWidth = 1.6; rr(cardX + 0.8, cardTop + 0.8, cardW - 1.6, cardH - 1.6, 14); c.stroke();
      c.save(); rr(cardX, cardTop, cardW, cardH, 14); c.clip();
      c.fillStyle = RED; c.fillRect(cardX, cardTop, cardW, 6);
      c.restore();

      ls(1.2); put("10-SECOND SUMMARY · 10초 요약", cardX + padX, cardTop + 32, "900 19px " + SANS, RED, "left", cardW - padX * 2, "sum-h"); ls(0);

      var rowTop = cardTop + headH;
      for (i = 0; i < rows.length; i++) {
        if (i > 0) { c.fillStyle = SOFT_LINE; c.fillRect(cardX + padX, rowTop, cardW - padX * 2, 1.2); }
        var chipY = rowTop + (rowHs[i] - chipH) / 2;
        c.fillStyle = CREAM; rr(cardX + padX, chipY, chipW, chipH, 4); c.fill();
        c.strokeStyle = CREAM_LINE; c.lineWidth = 1.5; rr(cardX + padX + 0.75, chipY + 0.75, chipW - 1.5, chipH - 1.5, 4); c.stroke();
        put(rows[i].k, cardX + padX + chipW / 2, chipY + 21.5, "900 16px " + SANS, INK, "center", chipW - 10, "sum-k");
        var linesArr = wrapped[i];
        var blockH = linesArr.length * valLineH;
        var blockTop = rowTop + (rowHs[i] - blockH) / 2;
        for (var li = 0; li < linesArr.length; li++) put(linesArr[li], valX, blockTop + 24 + li * valLineH, "800 22px " + SANS, INK, "left", valMaxW, "sum-v");
        rowTop += rowHs[i];
      }
      cursor = cardTop + cardH;

      /* 점수 페어 */
      var pairY = cursor + 18 + xg, pairH = 108, pairGap = 20, pairW = (cardW - pairGap) / 2;
      function scoreBox(x, bg, border, label, n) {
        c.fillStyle = bg; rr(x, pairY, pairW, pairH, 12); c.fill();
        c.strokeStyle = border; c.lineWidth = 1.6; rr(x + 0.8, pairY + 0.8, pairW - 1.6, pairH - 1.6, 12); c.stroke();
        put(label, x + 28, pairY + pairH / 2 + 11, "900 31px " + SANS, INK, "left", pairW - 130, "pair-l");
        var nf = 90;
        c.font = "900 " + nf + "px " + DISP;
        var nm = c.measureText(String(n));
        var na = nm.actualBoundingBoxAscent || nf * 0.72, nd = nm.actualBoundingBoxDescent || nf * 0.02;
        while (na + nd > pairH - 20 && nf > 48) {
          nf -= 4; c.font = "900 " + nf + "px " + DISP;
          nm = c.measureText(String(n)); na = nm.actualBoundingBoxAscent || nf * 0.72; nd = nm.actualBoundingBoxDescent || nf * 0.02;
        }
        var cy = pairY + pairH / 2;
        put(String(n), x + pairW - 30, cy + (na - nd) / 2, "900 " + nf + "px " + DISP, INK, "right", 120, "pair-n");
      }
      scoreBox(cardX, SKY, "rgba(20,23,26,.30)", "원플레인", d.o);
      scoreBox(cardX + pairW + pairGap, CREAM, CREAM_LINE, "투플레인", d.t);

      /* 6단계 스탬프 타일 (CARD 01 과 동일 규격) */
      var stHeadY = pairY + pairH + 22 + xg;
      put("내 6단계 선택 · STAMP 01~06", M, stHeadY, "900 20px " + SANS, INK, "left", 0, "stamp-h");
      put(isMixed ? "빨간 테두리 = 섞인 단계" : "숫자 · 색 = 내가 고른 조건", W - M, stHeadY, "700 17px " + SANS, QUIET, "right", 0, "stamp-sub");
      var stY = stHeadY + 12, stH = 104, stGap = 8, stW = (CW - stGap * 5) / 6;
      var mixSet = {};
      if (isMixed) d.minority.forEach(function (ix) { mixSet[ix] = 1; });
      for (i = 0; i < 6; i++) {
        var sx = M + i * (stW + stGap), isOne = state[i] === "one", isMix = !!mixSet[i];
        c.fillStyle = isOne ? SKY : CREAM;
        rr(sx, stY, stW, stH, 10); c.fill();
        var bLw = isMix ? 4 : 1.6;
        c.strokeStyle = isMix ? RED : (isOne ? "rgba(20,23,26,.30)" : CREAM_LINE);
        c.lineWidth = bLw;
        rr(sx + bLw / 2, stY + bLw / 2, stW - bLw, stH - bLw, 9); c.stroke();
        put(pad2(i + 1), sx + 12, stY + 29, "900 19px " + DISP, INK, "left", 0, "stamp-num");
        var bcx = sx + stW - 20, bcy = stY + 21;
        c.beginPath(); c.arc(bcx, bcy, 10, 0, Math.PI * 2); c.fillStyle = RED; c.fill();
        if (isMix) {
          c.fillStyle = "#FFFFFF"; c.font = "900 15px " + SANS; c.textAlign = "center";
          c.fillText("!", bcx, bcy + 5);
          trace.push({ tag: "stamp-bang", text: "!", x: bcx, y: bcy + 5, w: 8, align: "center", maxW: 0 });
        } else {
          c.beginPath(); c.moveTo(bcx - 4.6, bcy + 0.4); c.lineTo(bcx - 1.4, bcy + 3.8); c.lineTo(bcx + 4.8, bcy - 3.2);
          c.strokeStyle = "#FFFFFF"; c.lineWidth = 2.4; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
        }
        put(isOne ? "원" : "투", sx + stW / 2, stY + 73, "900 34px " + SANS, INK, "center", stW - 12, "stamp-val");
        put(SHORT_LABELS[i], sx + stW / 2, stY + 93, "800 16px " + SANS, INK, "center", stW - 10, "stamp-lab");
      }
      cursor = stY + stH;

      /* 에디토리얼 요약 문단 */
      var para;
      if (d.kind === "pure-one") para = "힘은 몸통 회전에서 나옵니다. ‘몸통을 적극적으로 돌려라’가 기준이고, 클럽은 몸 왼쪽 인투인(in‑to‑in) 방향으로 감겨 들어갑니다. 6단계 모두 원플레인 조건으로 이어져 있습니다.";
      else if (d.kind === "pure-two") para = "힘은 왼발을 딛는 것과 팔이 내려오는 데서 나옵니다. ‘팔을 위로 크게 들어라’가 조건이고, 오른팔이 왼팔 위로 교차하며 클럽을 던집니다. 6단계 모두 투플레인 조건으로 이어져 있습니다.";
      else {
        var majP = PLANE[d.majority], minP = PLANE[d.majority === "one" ? "two" : "one"];
        var minNamesP = d.minority.map(function (ix) { return STEPS[ix].n + "번 " + STEPS[ix].name; }).join(" · ");
        para = "나머지 " + (6 - d.minority.length) + "단계는 " + majP + " 조건인데, " + minNamesP + " 단계만 " + minP + " 조건입니다. 우열이 아니라, 기준이 섞이면 보상동작이 나오고 공의 구질이 흔들리며 스윙이 막히는 감각으로 이어집니다.";
      }
      var paraY = cursor + 24 + xg;
      c.font = "600 26px " + SANS;
      var paraLines = wrap(para, CW);
      var paraLH = 44;
      for (i = 0; i < paraLines.length; i++) put(paraLines[i], M, paraY + 26 + i * paraLH, "600 26px " + SANS, INK, "left", CW, "para");
      var paraBottom = paraY + paraLines.length * paraLH + 2;

      /* 02 내 연습법 vs 쟤 연습법 (CARD 01 과 동일 규격) */
      var practice = resultPhotoPractice(d);
      var pTop = paraBottom + 18 + xg, pPadX = 20;
      var headH2 = 40;
      var panelsTop = pTop + 6 + headH2 + 8;
      var panelGap = 12;
      var panelW = (CW - pPadX * 2 - panelGap) / 2;
      var oX = M + pPadX, xX = oX + panelW + panelGap;
      var pPadX2 = 14, pPadY = 9;
      var lblFs = 20, bodyFs = 20, bodyLH = 25;
      c.font = "800 " + bodyFs + "px " + SANS;
      var oLines = wrap(practice.ok, panelW - pPadX2 * 2 - 6);
      var xLines = wrap(practice.bad, panelW - pPadX2 * 2 - 6);
      var nb = Math.max(oLines.length, xLines.length);
      var lblH = 26;
      var hasPSub = !!(practice.okSub || practice.badSub);
      var subFs = 14, subLH = subFs * 1.25 + 4;
      var panelH = pPadY + lblH + nb * bodyLH + (hasPSub ? subLH : 0) + pPadY;
      var remFs = 17.5, remLH = 22;
      var remPadX = 14, remPadY = 9;
      var ruleBold = "900 " + remFs + "px " + SANS, ruleReg = "700 " + remFs + "px " + SANS;
      var ruleTail = PRACTICE_RULE.replace("연습법 구분 원칙: ", "");
      var ruleRuns = [
        { t: "연습법 구분 원칙: ", font: ruleBold, color: RED },
        { t: ruleTail, font: ruleReg, color: INK }
      ];
      var remW = CW - pPadX * 2 - remPadX * 2 - 8;
      var remLines = wrapRuns(ruleRuns, remW);
      var remH = remPadY * 2 + remLines.length * remLH;
      var pBlockH = 6 + headH2 + 8 + panelH + 8 + remH + 10;

      c.fillStyle = WHITE; rr(M, pTop, CW, pBlockH, 14); c.fill();
      c.strokeStyle = LINE; c.lineWidth = 1.6; rr(M + 0.8, pTop + 0.8, CW - 1.6, pBlockH - 1.6, 14); c.stroke();
      c.save(); rr(M, pTop, CW, pBlockH, 14); c.clip();
      c.fillStyle = GOLD; c.fillRect(M, pTop, CW, 6);
      c.restore();

      put("02", M + pPadX, pTop + 6 + headH2 - 12, "900 24px " + DISP, RED, "left", 0, "pr-h-num");
      put("내 연습법 vs 쟤 연습법", M + pPadX + 36, pTop + 6 + headH2 - 13, "900 23px " + SANS, INK, "left", CW - pPadX * 2 - 36 - 140, "pr-h");
      c.font = "900 17px " + SANS;
      var chipT = "섞지 마세요";
      var chipW2 = c.measureText(chipT).width + 26, chipH2 = 28;
      var chipX = M + CW - pPadX - chipW2, chipY = pTop + 6 + (headH2 - chipH2) / 2 + 1;
      c.fillStyle = RED; rr(chipX, chipY, chipW2, chipH2, 5); c.fill();
      put(chipT, chipX + chipW2 / 2, chipY + chipH2 * 0.72, "900 17px " + SANS, "#FFFFFF", "center", chipW2 - 10, "pr-chip");
      c.fillStyle = SOFT_LINE; c.fillRect(M + pPadX, pTop + 6 + headH2, CW - pPadX * 2, 1.2);

      function panel(px, isOk, title, title2, lines, subTxt) {
        var bg = isOk ? GREEN_BG : XBG, br = isOk ? GOLD : XLINE, lc = isOk ? GREEN_TXT : XTXT, tc = isOk ? INK : "#6E6963";
        c.fillStyle = bg; rr(px, panelsTop, panelW, panelH, 10); c.fill();
        c.strokeStyle = br; c.lineWidth = isOk ? 2.4 : 2;
        rr(px + (isOk ? 1.2 : 1), panelsTop + (isOk ? 1.2 : 1), panelW - (isOk ? 2.4 : 2), panelH - (isOk ? 2.4 : 2), 10); c.stroke();
        c.fillStyle = isOk ? GREEN : XRED; rr(px, panelsTop + 10, 5, panelH - 20, 2.5); c.fill();
        var cx0 = px + pPadX2 + 4, cy0 = panelsTop + pPadY + lblH - 7;
        if (isOk) checkDot(cx0 + 10, cy0 - 6, 9.5, GREEN, "#FFFFFF");
        else xDot(cx0 + 10, cy0 - 6, 9.5, XRED, "#FFFFFF");
        var lf = "900 " + lblFs + "px " + SANS;
        put(title, cx0 + 26, cy0, lf, lc, "left", 0, "pr-panel-l");
        if (title2) {
          c.font = lf;
          var w1 = c.measureText(title).width;
          var t2fs = 14.5, t2maxW = panelW - (cx0 - px) - 26 - w1 - 16;
          c.font = "800 " + t2fs + "px " + SANS;
          var w2 = c.measureText(title2).width;
          while (t2fs > 10 && w2 > t2maxW) { t2fs -= 1; c.font = "800 " + t2fs + "px " + SANS; w2 = c.measureText(title2).width; }
          put(title2, cx0 + 26 + w1 + 8, cy0, "800 " + t2fs + "px " + SANS, isOk ? GREEN : XRED, "left", t2maxW, "pr-panel-s");
        }
        var bf = "800 " + bodyFs + "px " + SANS;
        var bY0 = panelsTop + pPadY + lblH + Math.round(bodyFs * 0.92);
        for (var li2 = 0; li2 < lines.length; li2++) {
          put(lines[li2], px + pPadX2 + 6, bY0 + li2 * bodyLH, bf, tc, "left", panelW - pPadX2 * 2 - 6, "pr-panel-b");
        }
        if (subTxt) put(subTxt, px + pPadX2 + 6, panelsTop + pPadY + lblH + nb * bodyLH + Math.round(subFs * 0.9) + 1, "700 " + subFs + "px " + SANS, isOk ? "#5E7A46" : "#8A7A6E", "left", panelW - pPadX2 * 2 - 6, "pr-panel-sub");
      }
      panel(oX, true, practice.okTitle, PRACTICE_LABEL.ok, oLines, practice.okSub);
      panel(xX, false, practice.badTitle, PRACTICE_LABEL.bad, xLines, practice.badSub);

      var vsCx = oX + panelW + panelGap / 2, vsCy = panelsTop + panelH / 2;
      c.beginPath(); c.arc(vsCx, vsCy, 17, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 2.5; c.stroke();
      put("VS", vsCx, vsCy + 5.5, "italic 900 15px " + DISP, CREAM, "center", 30, "pr-vs");

      var remTop = panelsTop + panelH + 8;
      c.fillStyle = CREAM; rr(M + pPadX, remTop, CW - pPadX * 2, remH, 8); c.fill();
      c.strokeStyle = CREAM_LINE; c.lineWidth = 1.6; rr(M + pPadX + 0.8, remTop + 0.8, CW - pPadX * 2 - 1.6, remH - 1.6, 8); c.stroke();
      c.fillStyle = GOLD; rr(M + pPadX, remTop + 8, 5, remH - 16, 2.5); c.fill();
      for (var rli = 0; rli < remLines.length; rli++) {
        var ln = remLines[rli];
        var lx = M + pPadX + remPadX + 8;
        var ly = remTop + remPadY + Math.round(remFs * 0.95) + 2 + rli * remLH;
        var lineTxt = "";
        for (var ti = 0; ti < ln.toks.length; ti++) {
          var tk = ln.toks[ti];
          c.font = tk.font; c.fillStyle = tk.color; c.textAlign = "left";
          c.fillText(tk.t, lx, ly);
          lx += tk.w; lineTxt += tk.t;
        }
        trace.push({ tag: "rule", text: lineTxt, x: M + pPadX + remPadX + 8, y: ly, w: Math.round(ln.w * 10) / 10, align: "left", maxW: remW + 2 });
      }
      return remTop + remH + 10;
    }

    var bottom0 = paint(0);
    var xg = Math.max(0, Math.min(64, (H - FOOT_H - 30 - bottom0) / 6));
    var bottom = paint(xg);

    /* 풋터 — 매트 블랙 + 빨강 4px / 골드 2px 이중 선 + 흰 워드마크 + QR */
    var footTop = H - FOOT_H;
    c.fillStyle = INK; c.fillRect(0, footTop, W, FOOT_H);
    c.fillStyle = RED; c.fillRect(0, footTop, W, 4);
    c.fillStyle = GOLD; c.fillRect(0, footTop + 4, W, 2);

    var qm = QR_MATRICES.share;
    var qn = qm.length, qmod = 4, qpad = 16;
    var qbox = qn * qmod + qpad * 2;
    var qx = W - M - qbox, qy = footTop + 24;
    c.fillStyle = WHITE; rr(qx, qy, qbox, qbox, 10); c.fill();
    c.fillStyle = "#14171A";
    for (var qyy = 0; qyy < qn; qyy++) {
      var qrow = qm[qyy];
      for (var qxx = 0; qxx < qn; qxx++) {
        if (qrow.charAt(qxx) === "1") c.fillRect(qx + qpad + qxx * qmod, qy + qpad + qyy * qmod, qmod, qmod);
      }
    }
    put("8초 자가진단", qx + qbox / 2, qy + qbox + 28, "800 16px " + SANS, GOLD_TXT, "center", qbox + 30, "foot-qr-cap");

    var leftMaxW = qx - M - 28;
    var fwm = wmDraw(c, WM_WHITE, M, footTop + 46, 42);
    if (fwm > 0) {
      trace.push({ tag: "foot-brand", text: "8TONGOLF", x: M, y: footTop + 46, w: Math.round(fwm * 10) / 10, align: "left", maxW: 0, img: true });
      put("기획 · 분석 김윤택 프로 · @8tongolf", M, footTop + 92, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    } else {
      put("8TONGOLF · 기획 · 분석 김윤택 프로 · @8tongolf", M, footTop + 88, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    }
    ls(2); put("ONE PLANE SWING SPECIALIST", M, footTop + 126, "800 13px " + SANS, GOLD, "left", leftMaxW, "foot-tag"); ls(0);
    put("8tongolf.com/check/", M, footTop + 172, "800 26px " + SANS, "#FEFDE1", "left", leftMaxW, "foot-url");

    window.__storyCardInfo = { w: W, h: H, kind: d.kind, o: d.o, t: d.t, xg: xg, bottom: bottom, footTop: footTop, trace: trace };
    return cv;
  }

  /* 11) 연습장 1장 요약 · 휴대폰 배경용 세로 PNG (1080×1920) */
  /* 11) 연습장 1장 요약 · 휴대폰 배경용 세로 PNG (1080×1920) · 2026-12-26 블랙세트 */
  function drawWallCard(d) {
    var W = 1080, H = 1920, M = 60;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    if (!c) throw new Error("canvas 2d unavailable");
    var PAPER = "#FAF8F4", WHITE = "#FFFFFF", INK = "#14171A", RED = "#8F1216",
        QUIET = "#4A4F55", LINE = "#DCD6C8", SKY = "#89CADC", CREAM = "#FEFDE1",
        CREAM_LINE = "#DDD8A8", GOLD = "#D4A72C", GOLD_TXT = "#E3BD5B", SOFT_LINE = "#E9E3D6";
    var SANS = "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif", SERIF = "'Noto Serif KR', 'Nanum Myeongjo', serif", DISP = "'Playfair Display', Georgia, serif";
    var CW = W - M * 2;
    var i;
    var isMixed = d.kind === "mixed";
    var tier = resultTier(d);
    var trace = [];
    var FOOT_H = 172, FOOT_TOP = H - FOOT_H;
    function ls(px) { try { c.letterSpacing = px + "px"; } catch (e) {} }
    function rr(x, y, w, h, r) { rrect(c, x, y, w, h, r); }
    function put(txt, x, y, font, color, align, maxW, tag) {
      c.font = font; c.fillStyle = color; c.textAlign = align || "left";
      var w = c.measureText(txt).width;
      c.fillText(txt, x, y);
      trace.push({ tag: tag || "", text: String(txt), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: Math.round(w * 10) / 10, align: align || "left", maxW: maxW || 0 });
      return w;
    }

    c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    c.textBaseline = "alphabetic"; ls(0);

    /* 상단 마스트 — 크림슨 레드 + 좌측 '8TONGOLF · 내 스윙 타입 찾기표' + 골드 2px 하단선 (2026-12-26 빨간 배너) */
    c.fillStyle = RED; c.fillRect(0, 0, W, 82);
    var bw = wmDraw(c, WM_WHITE, M, 43, 30);
    if (bw > 0) trace.push({ tag: "mast-brand", text: "8TONGOLF", x: M, y: 43, w: Math.round(bw * 10) / 10, align: "left", maxW: 0, img: true });
    else { put("8TONGOLF", M, 54, "900 38px " + SANS, "#FEFDE1", "left", 0, "mast-brand"); bw = c.measureText("8TONGOLF").width; }
    c.fillStyle = "rgba(254,253,225,.6)"; c.beginPath(); c.arc(M + bw + 18, 43, 3.2, 0, Math.PI * 2); c.fill();
    put("내 스윙 타입 찾기표", M + bw + 34, 52, "800 25px " + SANS, "#FEFDE1", "left", W - M - (M + bw + 34), "mast-title");
    c.fillStyle = GOLD; c.fillRect(0, 82, W, 2);

    ls(4); put("8TONGOLF  ·  SWING TEXTBOOK VOL. 01", W / 2, 190, "900 26px " + SANS, INK, "center", CW, "top-brand"); ls(0);
    put("MY SWING TYPE", W / 2, 282, "italic 700 34px " + DISP, RED, "center", CW, "kicker");

    var l1 = d.kind === "mixed" ? "혼합형" : "순수";
    var l2 = d.kind === "pure-one" ? "원플레인" : (d.kind === "pure-two" ? "투플레인" : ("원플 " + d.o + " · 투플 " + d.t));
    put(l1, W / 2, 392, "600 58px " + SERIF, "rgba(20,23,26,.82)", "center", CW, "l1");
    var fs2 = fitFontSize(c, l2, "700", 132, SERIF, CW - 40);
    put(l2, W / 2, 566, "700 " + fs2 + "px " + SERIF, INK, "center", CW, "l2");

    /* 3단계 잠금 배지 (가운데 정렬) */
    ls(1); var bfs = 24; c.font = "900 " + bfs + "px " + SANS;
    while (bfs > 14 && c.measureText(tier.badge).width + 56 > CW) { bfs -= 1; c.font = "900 " + bfs + "px " + SANS; }
    var badgeW = Math.min(CW, c.measureText(tier.badge).width + 56), badgeH = 48, badgeY = 604, badgeX = Math.round((W - badgeW) / 2);
    var bg = c.createLinearGradient(badgeX, 0, badgeX + badgeW, 0);
    if (tier.key === "danger") { bg.addColorStop(0, "#C4161C"); bg.addColorStop(0.55, "#9E0B0F"); bg.addColorStop(1, "#7C0609"); }
    else if (tier.key === "warn") { bg.addColorStop(0, "#FFD98A"); bg.addColorStop(0.5, "#E8A21C"); bg.addColorStop(1, "#C4830A"); }
    else { bg.addColorStop(0, "#F3DC92"); bg.addColorStop(0.52, "#D9AE38"); bg.addColorStop(1, "#BE8F1B"); }
    c.fillStyle = bg; rr(badgeX, badgeY, badgeW, badgeH, badgeH / 2); c.fill();
    c.strokeStyle = tier.key === "danger" ? "#5E0508" : (tier.key === "warn" ? "#A36A00" : "#B08517"); c.lineWidth = 2; rr(badgeX, badgeY, badgeW, badgeH, badgeH / 2); c.stroke();
    put(tier.badge, badgeX + 28, badgeY + Math.round(badgeH * 0.68), "900 " + bfs + "px " + SANS, tier.key === "danger" ? "#FFFFFF" : "#1A1408", "left", badgeW - 18, "tier-badge"); ls(0);
    var tlFs = 26; c.font = "900 " + tlFs + "px " + SANS;
    while (tlFs > 15 && c.measureText(tier.line).width > CW - 20) { tlFs -= 1; c.font = "900 " + tlFs + "px " + SANS; }
    put(tier.line, W / 2, badgeY + badgeH + 34, "900 " + tlFs + "px " + SANS, tier.key === "danger" ? "#9E0B0F" : (tier.key === "warn" ? "#9A5A00" : INK), "center", CW, "tier-line");

    /* 6단계 타일 */
    var cw = 840, cx = (W - cw) / 2, cy = 700, chh = 118, cg = 14;
    var mixSet = {};
    if (isMixed) d.minority.forEach(function (ix) { mixSet[ix] = 1; });
    for (i = 0; i < 6; i++) {
      var y = cy + i * (chh + cg);
      var isOne = state[i] === "one", isMix = !!mixSet[i];
      c.fillStyle = isOne ? SKY : CREAM; rr(cx, y, cw, chh, 14); c.fill();
      var bLw = isMix ? 4 : 1.6;
      c.strokeStyle = isMix ? RED : (isOne ? "rgba(20,23,26,.30)" : CREAM_LINE);
      c.lineWidth = bLw; rr(cx + bLw / 2, y + bLw / 2, cw - bLw, chh - bLw, 13); c.stroke();
      put(pad2(i + 1), cx + 26, y + 38, "900 26px " + DISP, INK, "left", 0, "row-num");
      put(SHORT_LABELS[i], cx + 90, y + 76, "900 46px " + SANS, INK, "left", cw - 260, "row-label");
      put(isOne ? "원플" : "투플", cx + cw - 30, y + 74, "900 40px " + SANS, INK, "right", 230, "row-val");
      var bcx = cx + cw - 30, bcy = y + 28;
      c.beginPath(); c.arc(bcx, bcy, 12, 0, Math.PI * 2); c.fillStyle = RED; c.fill();
      if (isMix) { c.fillStyle = "#FFFFFF"; c.font = "900 17px " + SANS; c.textAlign = "center"; c.fillText("!", bcx, bcy + 6); }
      else {
        c.beginPath(); c.moveTo(bcx - 5.4, bcy + 0.6); c.lineTo(bcx - 1.6, bcy + 4.4); c.lineTo(bcx + 5.6, bcy - 3.6);
        c.strokeStyle = "#FFFFFF"; c.lineWidth = 2.6; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
      }
    }

    /* 안내 + 주소 */
    var hFs = 26; c.font = "700 " + hFs + "px " + SANS;
    while (hFs > 16 && c.measureText("연습장에서 1장 요약 · 정면·다운더라인 영상과 함께 보십시오").width > CW + 40) { hFs -= 1; c.font = "700 " + hFs + "px " + SANS; }
    put("연습장에서 1장 요약 · 정면·다운더라인 영상과 함께 보십시오", W / 2, 1552, "700 " + hFs + "px " + SANS, QUIET, "center", CW + 40, "hint");
    put("8초 자가진단 · 8tongolf.com/check/", W / 2, 1612, "900 28px " + SANS, RED, "center", CW, "url-line");

    /* 풋터 — 매트 블랙 + 빨강 4px / 골드 2px 이중 선 + 흰 워드마크 + QR */
    c.fillStyle = INK; c.fillRect(0, FOOT_TOP, W, FOOT_H);
    c.fillStyle = RED; c.fillRect(0, FOOT_TOP, W, 4);
    c.fillStyle = GOLD; c.fillRect(0, FOOT_TOP + 4, W, 2);
    var qm = QR_MATRICES.share;
    var qn = qm.length, qmod = 3, qpad = 8;
    var qbox = qn * qmod + qpad * 2;
    var qx = W - M - qbox, qy = FOOT_TOP + 16;
    c.fillStyle = WHITE; rr(qx, qy, qbox, qbox, 8); c.fill();
    c.fillStyle = "#14171A";
    for (var qyy = 0; qyy < qn; qyy++) {
      var qrow = qm[qyy];
      for (var qxx = 0; qxx < qn; qxx++) {
        if (qrow.charAt(qxx) === "1") c.fillRect(qx + qpad + qxx * qmod, qy + qpad + qyy * qmod, qmod, qmod);
      }
    }
    put("8초 자가진단", qx + qbox / 2, FOOT_TOP + 154, "800 15px " + SANS, GOLD_TXT, "center", qbox + 24, "foot-qr-cap");
    var leftMaxW = qx - M - 22;
    var fwm = wmDraw(c, WM_WHITE, M, FOOT_TOP + 46, 42);
    if (fwm > 0) {
      trace.push({ tag: "foot-brand", text: "8TONGOLF", x: M, y: FOOT_TOP + 46, w: Math.round(fwm * 10) / 10, align: "left", maxW: 0, img: true });
      put("기획 · 분석 김윤택 프로 · @8tongolf", M, FOOT_TOP + 102, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    } else {
      put("8TONGOLF · 기획 · 분석 김윤택 프로 · @8tongolf", M, FOOT_TOP + 92, "700 22px " + SANS, "#B9C0C7", "left", leftMaxW, "foot-credit");
    }
    put("ONE PLANE SWING SPECIALIST", M, FOOT_TOP + 140, "800 13px " + SANS, GOLD, "left", leftMaxW, "foot-tag");

    window.__wallCardInfo = { w: W, h: H, kind: d.kind, o: d.o, t: d.t, trace: trace };
    return cv;
  }

  function saveAuxCard(kind) {
    if (!allAnswered()) return;
    var d = diagnose();
    gaEv("result_card_save", { page: "check", type: resultTypeKey(d), variant: kind });
    withWordmark(function () { withCardFonts(function () {
      try {
        var cv = kind === "story" ? drawStoryCard(d) : drawWallCard(d);
        var url = cv.toDataURL("image/png");
        if (kind === "story") openCardSheet(url, { heading: "스토리용 세로 카드 · 1080×1920 PNG", filename: "8TONGOLF_" + resultFileSlug(d) + "_스토리.png", w: 1080, h: 1920 });
        else openCardSheet(url, { heading: "연습장 1장 요약 · 1080×1920 PNG", filename: "8TONGOLF_" + resultFileSlug(d) + "_연습장1장.png", w: 1080, h: 1920 });
      } catch (e) { toast("카드를 만들지 못했습니다. 다시 눌러 주십시오."); }
    }); });
  }
  if ($("saveStoryBtn")) $("saveStoryBtn").addEventListener("click", function () { saveAuxCard("story"); });
  if ($("saveWallBtn")) $("saveWallBtn").addEventListener("click", function () { saveAuxCard("wall"); });

  $("cardShareBtn").addEventListener("click", function () {
    if (!cardShareFile || !navigator.share) return;
    try {
      var p = navigator.share({ files: [cardShareFile], title: "8TONGOLF 내 스윙 타입 결과", text: "내 스윙 타입 결과 카드" });
      if (p && p.catch) p.catch(function (err) {
        if (err && err.name === "AbortError") return;
        toast("공유가 안 되면 이미지를 길게 눌러 ‘사진에 저장’ 하십시오.");
      });
    } catch (e) { toast("공유가 안 되면 이미지를 길게 눌러 ‘사진에 저장’ 하십시오."); }
  });

  $("cardCloseBtn").addEventListener("click", function () { $("cardModal").hidden = true; });
  $("cardModal").addEventListener("click", function (ev) { if (ev.target === $("cardModal")) $("cardModal").hidden = true; });

  /* 13) 선택 사항: 소리·진동 (기본 OFF · localStorage 저장 · iOS는 try/catch로 안전하게)
     카드팩 개봉 리빌: 6:0 = 가벼운 승리 소리 + 짧은 진동 1회 / 5:1 = 가벼운 주의음 / 4:2·3:3 = 묵직한 이중 경고음 + 이중 진동 */
  var soundOn = lsGet("8tg_fx_sound", "0") === "1";
  function playFxSound(kind, tierKey) {
    if (!soundOn) return;
    var tier = tierKey || (kind === "mixed" ? "danger" : "top");
    try {
      if (navigator.vibrate) navigator.vibrate(tier === "top" ? [18] : (tier === "warn" ? [22] : [60, 50, 80]));
    } catch (e) {}
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = new AC();
      if (ac.state === "suspended" && ac.resume) { try { ac.resume(); } catch (e) {} }
      var t0 = ac.currentTime;
      function tone(freq, t, dur, type, vol) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = type || "sine";
        o.frequency.setValueAtTime(freq, t0 + t);
        g.gain.setValueAtTime(0.0001, t0 + t);
        g.gain.exponentialRampToValueAtTime(vol, t0 + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + dur);
        o.connect(g); g.connect(ac.destination);
        o.start(t0 + t); o.stop(t0 + t + dur + 0.03);
      }
      if (tier === "top") {
        tone(523.25, 0, 0.26, "sine", 0.12);
        tone(659.25, 0.1, 0.28, "sine", 0.12);
        tone(783.99, 0.2, 0.4, "sine", 0.12);
      } else if (tier === "warn") {
        tone(392, 0, 0.16, "triangle", 0.1);
        tone(330, 0.13, 0.24, "triangle", 0.12);
      } else {
        tone(120, 0, 0.22, "triangle", 0.16);
        tone(70, 0.16, 0.3, "sine", 0.2);
        tone(120, 0.5, 0.22, "triangle", 0.14);
        tone(62, 0.66, 0.4, "sine", 0.2);
      }
      setTimeout(function () { try { ac.close(); } catch (e) {} }, 1600);
    } catch (e) {}
  }
  window.__playResultSound = function (kind, tierKey) { try { playFxSound(kind, tierKey); } catch (e) {} };
  function updateFxToggle() {
    var b = $("fxToggle"); if (!b) return;
    b.setAttribute("aria-pressed", soundOn ? "true" : "false");
    b.textContent = soundOn ? T("소리·진동 ON", "Sound·vibe ON") : T("소리·진동 OFF", "Sound·vibe OFF");
  }
  if ($("fxToggle")) $("fxToggle").addEventListener("click", function () {
    soundOn = !soundOn;
    lsSet("8tg_fx_sound", soundOn ? "1" : "0");
    updateFxToggle();
    if (soundOn) { try { playFxSound("pure-one"); } catch (e) {} }
    toast(soundOn ? "소리·진동을 켰습니다." : "소리·진동을 껐습니다.");
  });
  updateFxToggle();

  /* 9) 촬영 각도 ? 모달 */
  if ($("angleHelpBtn")) $("angleHelpBtn").addEventListener("click", function () { $("angleModal").hidden = false; });
  if ($("angleModalClose")) $("angleModalClose").addEventListener("click", function () { $("angleModal").hidden = true; });
  if ($("angleModal")) $("angleModal").addEventListener("click", function (ev) { if (ev.target === $("angleModal")) $("angleModal").hidden = true; });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      if ($("angleModal") && !$("angleModal").hidden) $("angleModal").hidden = true;
      if ($("cardModal") && !$("cardModal").hidden) $("cardModal").hidden = true;
      if ($("resultPhotoModal") && !$("resultPhotoModal").hidden) $("resultPhotoModal").hidden = true;
    }
  });

  /* ════════════════ Phase 5~9 (2026-12-23) · 24 UPGRADES ════════════════
     #16~#35, #37~#40 · 44개 pts 문구·사진 원문 무수정 */
  var LANG = lsGet("8tg_lang", "ko") === "en" ? "en" : "ko";
  var DARK = lsGet("8tg_dark", "0") === "1";
  var LARGE = lsGet("8tg_large", "0") === "1";
  var THUMB = lsGet("8tg_thumb", "0") === "1";
  var VIEW_MODE = "compact"; /* 결과 화면은 항상 핵심만 보기로 시작 */
  var STUDIO_REF = (function () { try { return paramOf("ref") === "studio"; } catch (e) { return false; } })();
  var PRELOADED = false;
  var lastD = null, lastCtx = null;
  var RESUME_KEY = "8tg_resume";

  var QR_URLS = {
    studio: "https://8tongolf.com/go/check?ref=studio",
    share: "https://8tongolf.com/check/"
  };
  var QR_MATRICES = {
    studio: [
      "11111110001010101111101111111",
      "10000010101000110100101000001",
      "10111010000010111001101011101",
      "10111010111011111110001011101",
      "10111010010000001111101011101",
      "10000010110110111100101000001",
      "11111110101010101010101111111",
      "00000000011100000001100000000",
      "11111011110101111101010101010",
      "01000101101011001011011110001",
      "10100111101000011110100000000",
      "11100100000010111000101101010",
      "00100111011011101101000001100",
      "00111101100001000111111110001",
      "11111110000111110010101101100",
      "01111001110100101011101100010",
      "10100011100100010101000001100",
      "10000001110011001011111110101",
      "10110111000001111000101010100",
      "10000000100011011001010110010",
      "10111111001010110100111110111",
      "00000000101000001010100011111",
      "11111110100110010111101011100",
      "10000010011100100001100010010",
      "10111010101100011100111110111",
      "10111010110011101110100101111",
      "10111010111001111111111111110",
      "10000010100011001000100010010",
      "11111110111010101110011001100"
    ],
    share: [
      "1111111010011110001111111",
      "1000001001100010001000001",
      "1011101000101110001011101",
      "1011101000001101101011101",
      "1011101001010110001011101",
      "1000001000101110101000001",
      "1111111010101010101111111",
      "0000000010110101100000000",
      "1101101001111011101000001",
      "0010000011001111010111110",
      "0000101000110001001011001",
      "1001100001100010011011111",
      "0011001011001010101000001",
      "1010010110011011100110010",
      "1111001100000011010011111",
      "1011000110011001010101101",
      "1010111001101100111110110",
      "0000000011100000100010110",
      "1111111001010010101010001",
      "1000001000111101100010010",
      "1011101010101011111110000",
      "1011101010110111011000011",
      "1011101001010010010011111",
      "1000001010010000000110111",
      "1111111010111000110001001"
    ]
  };

  function T(ko, en) { return LANG === "en" ? en : ko; }

  function qrSvg(key, label) {
    var m = QR_MATRICES[key]; if (!m) return "";
    var n = m.length, d = "";
    for (var y = 0; y < n; y++) {
      var row = m[y];
      for (var x = 0; x < n; x++) { if (row.charAt(x) === "1") d += "M" + x + " " + y + "h1v1h-1z"; }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 ' + (n + 6) + ' ' + (n + 6) + '" shape-rendering="crispEdges" role="img" aria-label="' + esc(label || "QR 코드") + '" data-url="' + QR_URLS[key] + '" data-qr="' + key + '">'
      + '<rect x="-3" y="-3" width="' + (n + 6) + '" height="' + (n + 6) + '" fill="#FFFFFF"/>'
      + '<path d="' + d + '" fill="#14171A"/></svg>';
  }

  /* #25 KR|EN · UI 크롬만 전환 (STEP 문구·사진은 해당 없음) */
  function applyLang() {
    try { document.documentElement.lang = LANG === "en" ? "en" : "ko"; } catch (e) {}
    var els = document.querySelectorAll("[data-en]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.hasAttribute("data-ko")) el.setAttribute("data-ko", el.innerHTML);
      var want = LANG === "en" ? el.getAttribute("data-en") : el.getAttribute("data-ko");
      if (el.innerHTML !== want) el.innerHTML = want;
    }
    var phs = document.querySelectorAll("[data-en-ph]");
    for (var j = 0; j < phs.length; j++) {
      var p = phs[j];
      if (!p.hasAttribute("data-ko-ph")) p.setAttribute("data-ko-ph", p.getAttribute("placeholder") || "");
      p.setAttribute("placeholder", LANG === "en" ? p.getAttribute("data-en-ph") : p.getAttribute("data-ko-ph"));
    }
    var lb = $("langToggle");
    if (lb) { lb.textContent = LANG === "en" ? "EN | KR" : "KR | EN"; lb.setAttribute("aria-pressed", LANG === "en" ? "true" : "false"); }
    updateModeUI();
    updateLocalHistory();
    updateFxToggle();
    updateToolbarLabels();
  }

  function updateToolbarLabels() {
    var dt = $("darkToggle");
    if (dt) dt.textContent = DARK ? T("☀️ 주간", "☀️ Day") : T("🌙 야간", "🌙 Night");
    var tt = $("textSizeToggle");
    if (tt) tt.textContent = LARGE ? T("글자 크게", "Large") : T("보통 | 크게", "Text");
    var th = $("thumbToggle");
    if (th) th.textContent = THUMB ? T("👍 한손 ON", "👍 Thumb ON") : T("👍 한손", "👍 Thumb");
  }

  /* #27 야간 모드 · #40 큰 글자 */
  function applyDark() {
    document.documentElement.classList.toggle("dark", DARK);
    var b = $("darkToggle");
    if (b) b.setAttribute("aria-pressed", DARK ? "true" : "false");
    updateToolbarLabels();
  }
  function applyLarge() {
    document.documentElement.classList.toggle("large-text", LARGE);
    var b = $("textSizeToggle");
    if (b) b.setAttribute("aria-pressed", LARGE ? "true" : "false");
    updateToolbarLabels();
  }

  /* #39 오프라인 배지 */
  function syncOnline() {
    var el = $("offlineBadge"); if (!el) return;
    var on = (typeof navigator.onLine === "boolean") ? navigator.onLine : true;
    el.classList.toggle("on", on); el.classList.toggle("off", !on);
    el.textContent = on ? T("● 온라인", "● Online") : T("○ 오프라인 · 저장 화면 유지", "○ Offline · cached");
  }

  /* #31 핵심만 보기 / 전체 보기 + 더보기 드로어 */
  function setViewMode(mode, opts) {
    VIEW_MODE = mode === "all" ? "all" : "compact";
    var drawer = $("resMoreDrawer"), open = $("moreOpenBtn"), cb = $("viewCompactBtn"), ab = $("viewAllBtn");
    if (drawer) drawer.hidden = VIEW_MODE !== "all";
    if (open) { open.hidden = VIEW_MODE === "all"; open.setAttribute("aria-expanded", VIEW_MODE === "all" ? "true" : "false"); }
    if (cb) cb.setAttribute("aria-pressed", VIEW_MODE === "compact" ? "true" : "false");
    if (ab) ab.setAttribute("aria-pressed", VIEW_MODE === "all" ? "true" : "false");
    var ct = $("viewCompactBtn2"); if (ct) ct.setAttribute("aria-pressed", VIEW_MODE === "compact" ? "true" : "false");
    if (opts && opts.scrollToDrawer && drawer) {
      try { setTimeout(function () { drawer.scrollIntoView({ block: "start", behavior: REDUCE_MOTION ? "auto" : "smooth" }); }, 30); } catch (e) {}
      var ph = $("resMoreHead") || drawer;
      setTimeout(function () {
        ph.classList.remove("jump-pulse");
        void ph.offsetWidth;
        ph.classList.add("jump-pulse");
        setTimeout(function () { ph.classList.remove("jump-pulse"); }, 950);
      }, REDUCE_MOTION ? 80 : 420);
    }
    if (opts && opts.scrollToToggle) {
      var vt = $("viewModeToggle") || cb;
      if (vt) { try { vt.scrollIntoView({ block: "center", behavior: REDUCE_MOTION ? "auto" : "smooth" }); } catch (e) {} }
    }
    if (opts && opts.ga) gaEv("view_mode_toggle", { mode: VIEW_MODE });
  }

  /* 전체 도구 헤더 미니 필 → 해당 카드로 바로 이동 + 0.8초 골드 하이라이트 */
  function jumpToTool(key) {
    var ids = { day: "chkBox", fav: "favCard", memo: "memoBox", foursome: "foursomeBox", report: "resReportBox", history: "historyTimeline" };
    var el = $(ids[key] || "");
    if (!el) return;
    if (VIEW_MODE !== "all") setViewMode("all");
    if (el.tagName === "DETAILS" && !el.open) {
      el.open = true;
      try { el.dispatchEvent(new Event("toggle")); } catch (e) {}
    }
    setTimeout(function () {
      try { el.scrollIntoView({ behavior: REDUCE_MOTION ? "auto" : "smooth", block: "center" }); } catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
      el.classList.remove("jump-pulse");
      void el.offsetWidth;
      el.classList.add("jump-pulse");
      setTimeout(function () { el.classList.remove("jump-pulse"); }, 950);
    }, 40);
    gaEv("tool_jump", { tool: key });
  }

  /* #21 자동 저장 · 이어하기 */
  function saveResume() {
    if (viewingFriend) return;
    var any = false, all = true;
    for (var i = 0; i < 6; i++) { if (state[i]) any = true; else all = false; }
    if (!any || all) { try { localStorage.removeItem(RESUME_KEY); } catch (e) {} return; }
    var next = 0; for (var j = 0; j < 6; j++) { if (!state[j]) { next = j; break; } }
    lsSet(RESUME_KEY, JSON.stringify({ state: state.slice(), confidence: confidence.slice(), cur: next, ts: Date.now() }));
  }
  function loadResume() {
    try {
      var o = JSON.parse(lsGet(RESUME_KEY, "null"));
      if (!o || !o.state || o.state.length !== 6) return null;
      var any = false, all = true;
      for (var i = 0; i < 6; i++) { if (o.state[i] === "one" || o.state[i] === "two") any = true; else all = false; }
      if (!any || all) return null;
      return o;
    } catch (e) { return null; }
  }
  function clearResume() { try { localStorage.removeItem(RESUME_KEY); } catch (e) {} }
  function showResumeBanner() {
    var bn = $("resumeBanner"); if (!bn) return;
    var r = loadResume();
    if (!r || !scrIntro || scrIntro.hidden) { bn.hidden = true; return; }
    var next = 0; for (var j = 0; j < 6; j++) { if (!r.state[j]) { next = j; break; } }
    var b = $("resumeBtn"); if (b) b.textContent = T((next + 1) + "단계부터 이어하기", "Resume from step " + (next + 1));
    var tx = $("resumeText"); if (tx) tx.textContent = T("멈춘 " + (next + 1) + "단계부터 이어서 할 수 있습니다.", "Pick up from step " + (next + 1) + ".");
    bn.hidden = false;
  }
  function resumeTest() {
    var r = loadResume(); if (!r) return;
    var next = 0; for (var j = 0; j < 6; j++) { if (!r.state[j]) { next = j; break; } }
    state = r.state.slice();
    confidence = (r.confidence && r.confidence.length === 6) ? r.confidence.slice() : [null, null, null, null, null, null];
    cur = next; fromResult = false; lock = false; sessionRecorded = false; viewingFriend = false;
    var bn = $("resumeBanner"); if (bn) bn.hidden = true;
    setUrlCode("");
    renderStep();
    show("step");
    gaEv("resume_continue", { step: next + 1 });
  }

  /* #35 이미지 프리로드 (1단계가 열리면 2~6단계를 조용히 미리 받음) */
  function preloadStepImages() {
    if (PRELOADED) return; PRELOADED = true;
    try {
      STEPS.forEach(function (s, i) {
        if (i === 0) return;
        ["one", "two"].forEach(function (pl) {
          var o = s[pl];
          if (o && o.img) { var a = new Image(); a.src = o.img; }
          if (o && o.altImg) { var b = new Image(); b.src = o.altImg; }
        });
        if (s.extra) { var c = new Image(); c.src = s.extra.one; var e = new Image(); e.src = s.extra.two; }
      });
    } catch (e) {}
  }

  /* #33 사진 확대 라이트박스 */
  function openLightbox(card) {
    if (!card) return;
    var box = card.querySelector(".card-shot"), src = "";
    if (box) {
      var front = box.querySelector("img.shot-front"), side = box.querySelector("img.shot-side"), first = box.querySelector("img");
      if (front && box.classList.contains("show-front")) src = front.getAttribute("src");
      else if (side) src = side.getAttribute("src");
      else if (first) src = first.getAttribute("src");
    }
    if (!src) return;
    var im = $("lightboxImg"); if (!im) return;
    im.src = src;
    im.alt = (STEPS[cur] ? STEPS[cur].name : "단계") + " 사진 크게 보기";
    var cap = $("lightboxCap"), s = STEPS[cur];
    if (cap && s) cap.textContent = T(s.n + "번 " + s.name + " · 사진 크게 보기 · 바깥을 누르면 닫힙니다", "Step " + s.n + " · " + s.name + " · tap outside to close");
    $("lightboxModal").hidden = false;
    gaEv("photo_zoom", { step: s ? s.n : 0 });
  }
  var storyModalPaused = false;
  var lbZoomed = false, lbLastCard = null;
  function closeLightbox() {
    var m = $("lightboxModal"); if (m) m.hidden = true;
    lbZoomed = false;
    if (story.active && storyModalPaused) { storyModalPaused = false; storySetPaused(false); } /* r21.2b — 모달 닫으면 게이지 재개 */
  }
  /* r21.2b/d — '🔍 크게 보기' → 현재 STEP 실제 사진 4장(1번·2번 × 옆면·정면) 2×2 동시 비교 · 열려 있는 동안 게이지 자동 일시정지
     · 탭하면 그 1장 크게 보기(다시 탭 = 4장 비교로 복귀) */
  function openCompare(card) {
    var s = STEPS[cur], host = $("stepCards");
    lbLastCard = card || lbLastCard;
    function srcOf(k, which) {
      var c = host ? host.querySelector('.card[data-plane="' + k + '"]') : null;
      var b = c ? c.querySelector(".card-shot") : null;
      if (b) {
        var im = b.querySelector(which === "front" ? "img.shot-front" : "img.shot-side") || b.querySelector("img");
        if (im && im.getAttribute("src")) return im.getAttribute("src");
      }
      var o = s ? s[k] : null;
      return o ? (which === "front" ? (o.altImg || o.img) : o.img) : "";
    }
    var grid = $("lightboxCompare"), single = $("lightboxImg");
    var ia = $("lightboxImgA"), ib = $("lightboxImgB"), ic = $("lightboxImgC"), id = $("lightboxImgD");
    if (!grid || !ia || !ib) return;
    ia.src = srcOf("one", "side"); ib.src = srcOf("two", "side");
    if (ic) ic.src = srcOf("one", "front"); if (id) id.src = srcOf("two", "front");
    if (single) single.hidden = true;
    grid.hidden = false;
    lbZoomed = false;
    var ttl = $("lightboxTitle");
    if (ttl && s) ttl.textContent = "STEP " + ("0" + s.n).slice(-2) + " " + s.name + " · 1번·2번 4장 비교";
    var cap = $("lightboxCap");
    if (cap && s) cap.textContent = T("윗줄 옆면 · 아랫줄 정면 · 사진을 누르면 1장 크게 · 크게 보는 동안 진행 게이지는 일시정지됩니다", "Top: side · Bottom: front · tap a photo to enlarge · progress pauses while comparing");
    if (story.active && !storyPausedNow()) { storyModalPaused = true; storySetPaused(true); }
    /* r21.2e — 모달 상단 슬림 게이지: STEP 진행 핍 + ⏸ 일시정지 표시 + 컬러 스윕 1회 (시각 연출 전용 · 자동 넘김 0) */
    try {
      var gs = $("lightboxGaugeStep"), gp = $("lightboxGaugePips"), gg = $("lightboxGauge"), gpa = $("lightboxGaugePause");
      if (gs && s) gs.textContent = "STEP " + ("0" + s.n).slice(-2) + " / 06 · " + s.name;
      if (gp) {
        var ph = "";
        for (var gi = 0; gi < 6; gi++) {
          var gcls = "lbg-pip" + ((state[gi] === "one" || state[gi] === "two") ? (" done " + state[gi]) : "") + (gi === cur ? " now" : "");
          ph += '<i class="' + gcls + '"></i>';
        }
        gp.innerHTML = ph;
      }
      if (gg) { gg.classList.remove("is-sweep"); void gg.offsetWidth; gg.classList.add("is-sweep"); }
      if (gpa) gpa.textContent = T("⏸ 일시정지", "⏸ Paused");
    } catch (e0) {}
    $("lightboxModal").hidden = false;
    gaEv("photo_zoom", { step: s ? s.n : 0, kind: "compare4" });
  }
  function lbZoomInto(fig) {
    var im = fig ? fig.querySelector("img") : null; var single = $("lightboxImg"), grid = $("lightboxCompare");
    if (!im || !single || !im.getAttribute("src")) return;
    single.src = im.getAttribute("src");
    single.alt = im.getAttribute("alt") || "";
    single.hidden = false; if (grid) grid.hidden = true;
    lbZoomed = true;
    var ttag = fig.querySelector(".lb2-tag");
    var ttl = $("lightboxTitle");
    if (ttl) ttl.textContent = (ttag ? ttag.innerText.replace(/\s+/g, " ").trim() : "") + (T(" · 크게 보기", " · enlarged"));
    var cap = $("lightboxCap");
    if (cap) cap.textContent = T("사진을 다시 누르면 4장 비교로 · 바깥을 누르면 닫힙니다", "Tap the photo again for the 4-photo compare · tap outside to close");
  }
  /* Hero 반반 비교 사진 클릭 → 크게 보기 */
  function openCompareLightbox() {
    var im = $("lightboxImg"); if (!im) return;
    var gcmp = $("lightboxCompare"); if (gcmp) gcmp.hidden = true; im.hidden = false;
    im.src = "assets/compare_swing_original.jpg";
    im.alt = "원플레인 · 투플레인 비교 사진 크게 보기";
    var cap = $("lightboxCap");
    if (cap) cap.textContent = T("원플레인 · 투플레인 비교 사진 · 바깥을 누르면 닫힙니다", "One plane · Two plane comparison · tap outside to close");
    $("lightboxModal").hidden = false;
    gaEv("photo_zoom", { step: 0 });
  }

  /* #26 결과 점수표 단계 비교 모달 (양쪽 사진 나란히 · 내 선택 강조 · 이전/다음) */
  var stageCmpIdx = 0;
  function stagePickLabel() { return viewingFriend ? T("친구 선택", "Friend's pick") : T("내 선택", "Your pick"); }
  function stageCardHtml(idx, key) {
    var s = STEPS[idx], o = s[key], on = state[idx] === key;
    var lab = key === "one" ? T("원플레인", "One plane") : T("투플레인", "Two plane");
    return '<div class="sc-cmp-side ' + key + (on ? " picked" : " dim") + '" data-side="' + key + '">'
      + '<div class="sc-cmp-head"><span class="sc-cmp-lab">' + lab + '</span>'
      + (on ? '<span class="sc-cmp-mine">' + stagePickLabel() + ' ✓</span>' : '')
      + '</div>'
      + '<div class="sc-cmp-shot"><img src="' + o.img + '" alt="' + lab + ' ' + esc(s.name) + ' ' + T("실제 동작 사진", "step photo") + '"></div>'
      + '<p class="sc-cmp-diff">' + oxHtml(VER_DIFF[idx][key]) + '</p>'
      + '</div>';
  }
  function renderStageCompare(idx) {
    var s = STEPS[idx], pl = state[idx];
    $("stageModalTitle").textContent = pad2(s.n) + " · " + s.name;
    $("stageCmpGrid").innerHTML = stageCardHtml(idx, "one") + stageCardHtml(idx, "two");
    $("stageCmpCue").textContent = T(stagePickLabel() + " " + PLANE[pl] + " · 3초 구분: " + s.three, stagePickLabel() + " " + PLANE[pl] + " · Quick cue: " + s.three);
    var avoidEl = $("stageCmpAvoid");
    if (avoidEl) avoidEl.innerHTML = '<b>섞지 말아야 할 핵심</b> · ' + esc(VER_DIFF[idx].avoid);
    $("stageModalPts").innerHTML = s[pl].pts.map(function (p) { return rowItHtml("sp-it", p); }).join("");
    $("stageCmpCount").textContent = pad2(idx + 1) + " / 06";
  }
  function openStageModal(idx) {
    if (isNaN(idx) || idx < 0 || idx > 5 || !state[idx]) return;
    stageCmpIdx = idx;
    renderStageCompare(idx);
    $("stageModal").hidden = false;
    gaEv("stage_popup", { step: STEPS[idx].n, plane: state[idx] });
  }
  function stepStageCmp(delta) {
    var n = ((stageCmpIdx + delta) % 6 + 6) % 6;
    if (!state[n]) return;
    stageCmpIdx = n;
    renderStageCompare(n);
  }
  function closeStageModal() { var m = $("stageModal"); if (m) m.hidden = true; }

  /* #22 별표 문장 */
  function favsAll() { try { var o = JSON.parse(lsGet("8tg_favs", "{}")); return (o && typeof o === "object") ? o : {}; } catch (e) { return {}; } }
  function favsForCode(code) {
    var a = favsAll(), v = a[code];
    if (!v || !v.length) return [];
    var out = [];
    for (var i = 0; i < v.length; i++) { var n = Number(v[i]); if (n >= 0 && n < 6 && out.indexOf(n) === -1) out.push(n); }
    return out;
  }
  function renderFavs() {
    var host = $("resFavs"); if (!host) return;
    var code = lastCode || codeOf();
    var favs = favsForCode(code);
    var rows = "";
    for (var i = 0; i < 6; i++) {
      var s = STEPS[i], pl = state[i]; if (!pl) continue;
      var txt = (s[pl].pts && s[pl].pts[0]) ? relMain(s[pl].pts[0]) : "";
      var on = favs.indexOf(i) !== -1;
      rows += '<button type="button" class="fav-row" data-fav="' + i + '" aria-pressed="' + (on ? "true" : "false") + '">'
        + '<span class="fav-star" aria-hidden="true">' + (on ? "★" : "☆") + '</span>'
        + '<span class="fav-stage">' + pad2(i + 1) + ' ' + SHORT_LABELS[i] + '</span>'
        + '<span class="fav-txt">' + esc(txt) + '</span></button>';
    }
    host.innerHTML = '<div class="tool-card fav-card" id="favCard"><div class="tool-head"><span class="boxhd" data-en="STAR">별표 문장</span><span data-en="Star 1-2 key lines to keep">기억할 핵심 문장 1~2개에 ★</span></div>'
      + '<p class="tool-note" data-en="Shown again next time.">다음 진단 때 다시 표시</p>'
      + '<div class="fav-list">' + rows + '</div></div>';
    applyLang();
  }

  /* #23 1줄 레슨 메모 */
  function getMemo() { try { var o = JSON.parse(lsGet("8tg_memo", "null")); return (o && typeof o.text === "string") ? o : null; } catch (e) { return null; } }
  function renderMemo() {
    var host = $("resMemoBox"); if (!host) return;
    var memo = getMemo();
    host.innerHTML = '<div class="tool-card" id="memoBox"><div class="tool-head"><span class="boxhd" data-en="MEMO">레슨 메모</span><span data-en="Private memo">1줄 개인 메모</span></div>'
      + '<div class="memo-row"><input type="text" id="memoInput" maxlength="120" data-en-ph="e.g. 7-iron felt great today" placeholder="예: 오늘 7번 아이언 느낌 좋았음" value="' + esc(memo ? memo.text : "") + '"><button type="button" id="memoSaveBtn" data-en="Save">저장</button></div>'
      + '<p class="tool-note" id="memoHint" data-en="Shown again on your next check.">다음 진단 때 결과 화면에 다시 보여 줍니다.</p></div>';
    applyLang();
  }
  function renderMemoRecall() {
    var rc = $("memoRecall"); if (!rc) return;
    var memo = getMemo();
    if (memo && memo.text) {
      rc.innerHTML = '<span class="mr-k" data-en="MEMO">📝 레슨 메모</span><span>' + esc(memo.text) + '</span>';
      rc.hidden = false;
    } else { rc.hidden = true; rc.innerHTML = ""; }
  }
  function saveMemo(silent) {
    var inp = $("memoInput"); if (!inp) return;
    var txt = (inp.value || "").replace(/\s+/g, " ").trim().slice(0, 120);
    lsSet("8tg_memo", JSON.stringify({ text: txt, ts: Date.now(), code: lastCode || codeOf() }));
    renderMemoRecall();
    if (!silent) {
      toast(T(txt ? "레슨 메모를 저장했습니다." : "메모를 비웠습니다.", txt ? "Lesson memo saved." : "Memo cleared."));
      gaEv("lesson_memo_save", { len: txt.length });
    }
  }

  /* #37 최근 진단 5회 미니 타임라인 */
  function renderHistory() {
    var host = $("resHistory"); if (!host) return;
    var hist = [];
    try { hist = JSON.parse(lsGet("8tg_history", "[]")) || []; } catch (e) { hist = []; }
    var last5 = hist.slice(-5);
    if (!last5.length) {
      host.innerHTML = '<div class="tool-card" id="historyTimeline"><div class="tool-head"><span class="boxhd" data-en="HISTORY">최근 진단</span><span data-en="Last 5 on this device">이 기기 최근 5회</span></div><p class="tool-note" data-en="No records yet.">아직 기록이 없습니다.</p></div>';
      applyLang(); return;
    }
    var rows = "";
    last5.slice().reverse().forEach(function (h) {
      var d = new Date(h.ts || Date.now());
      var date = pad2(d.getMonth() + 1) + "." + pad2(d.getDate());
      var o = Number(h.o) || 0, t = Number(h.t) || 0;
      var score = h.kind === "pure-one" ? "순수 원플 6/6" : (h.kind === "pure-two" ? "순수 투플 6/6" : "원플 " + o + " · 투플 " + t);
      rows += '<div class="ht-row"><span class="ht-date">' + date + '</span>'
        + '<span class="ht-bar"><i class="one" style="width:' + (o * 100 / 6).toFixed(1) + '%"></i><i class="two" style="width:' + (t * 100 / 6).toFixed(1) + '%"></i></span>'
        + '<span class="ht-score">' + esc(score) + '</span></div>';
    });
    host.innerHTML = '<div class="tool-card" id="historyTimeline"><div class="tool-head"><span class="boxhd" data-en="HISTORY">최근 진단</span><span data-en="Last 5 on this device">이 기기 최근 5회</span></div><div class="ht-list">' + rows + '</div></div>';
    applyLang();
  }

  /* #17 4인 비교표 */
  function parseFoursomeCodes(str) {
    var toks = String(str || "").toUpperCase().split(/[\s,;\/]+/);
    var out = [];
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i].replace(/^8TG-?/, "");
      if (/^[12]{6}$/.test(t) && out.indexOf(t) === -1) out.push(t);
    }
    return out;
  }
  function renderFoursome() {
    var inp = $("foursomeInput"), out = $("foursomeOut"); if (!out) return;
    var codes = parseFoursomeCodes(inp ? inp.value : "");
    if (codes.length < 2) { toast(T("코드를 2개 이상 넣어 주십시오 · 예: 8TG-111111 8TG-221112", "Enter 2+ codes · e.g. 8TG-111111 8TG-221112")); return; }
    codes = codes.slice(0, 4);
    var n = codes.length;
    function verdictOf(c) {
      var o = 0; for (var i = 0; i < 6; i++) if (c.charAt(i) === "1") o++;
      var t = 6 - o;
      if (t === 0) return "순수 원플";
      if (o === 0) return "순수 투플";
      return "원플" + o + "·투플" + t;
    }
    var html = '<div class="fs-table" style="--n:' + n + '"><span class="fh h0">단계</span>';
    codes.forEach(function (c, i) { html += '<span class="fh">참가자 ' + (i + 1) + '<br>' + c + '</span>'; });
    for (var s = 0; s < 6; s++) {
      html += '<span class="fs-st">' + (s + 1) + '. ' + SHORT_LABELS[s] + '</span>';
      codes.forEach(function (c) { var pl = c.charAt(s) === "1" ? "one" : "two"; html += '<span class="fs-c ' + pl + '">' + (pl === "one" ? "원" : "투") + '</span>'; });
    }
    html += '<span class="fs-st" style="min-height:30px">결과</span>';
    codes.forEach(function (c) { var v = verdictOf(c); html += '<span class="fs-v' + (v.indexOf("·") === -1 ? " pure" : "") + '">' + esc(v) + '</span>'; });
    html += '</div>';
    out.innerHTML = html;
    gaEv("foursome_compare", { n: codes.length });
  }

  function missTokens(d) {
    var out = [];
    d.minority.forEach(function (ix) {
      STEPS[ix].misses[state[ix]].forEach(function (m) {
        m.split(" · ").forEach(function (t) { t = t.trim(); if (t && out.indexOf(t) === -1) out.push(t); });
      });
    });
    return out;
  }

  /* #20 10초 요약 카드 */
  function quickSummaryHtml(d) {
    var conclusion, avoid, key;
    if (d.kind === "pure-one") {
      conclusion = T("순수 원플레인 6/6 · 6단계 모두 몸통 회전이 이끄는 원플레인 조건", "Pure One-plane 6/6 · all six steps follow the one-plane body turn");
      avoid = T("4번 다운스윙만 투플레인(골반 옆 이동)으로 섞기 → 갇힘 · 훅", "Step 4 only switched to two-plane (hip slide) → stuck · hook");
      key = T("몸통을 돌릴 때 힘이 실린다 · 클럽은 몸 왼쪽 인투인(in‑to‑in)으로 감겨 들어온다", "Power from the body turn · club exits in‑to‑in on the left");
    } else if (d.kind === "pure-two") {
      conclusion = T("순수 투플레인 6/6 · 6단계 모두 팔이 먼저 내려오는 투플레인 조건", "Pure Two-plane 6/6 · all six steps follow the two-plane arm drop");
      avoid = T("4번 다운스윙만 원플레인(제자리 회전)으로 섞기 → 슬라이스 · 뒤땅 · 탑볼", "Step 4 only switched to one-plane → slice · fat · thin");
      key = T("왼발을 디디며 팔을 툭 떨어뜨릴 때 힘이 실린다 · 오른팔이 왼팔 위로 지나 1시로 던진다", "Power from the lead-foot plant & arm drop · throw to 1 o'clock");
    } else {
      var names = d.minority.map(function (ix) { return STEPS[ix].n + "번 " + STEPS[ix].name; }).join(" · ");
      var minPl = PLANE[d.majority === "one" ? "two" : "one"];
      var majPl = PLANE[d.majority];
      var misses = missTokens(d);
      conclusion = T("혼합형(원플 " + d.o + " · 투플 " + d.t + ") · " + names + "만 " + minPl + " 조건 → 보상동작 · 구질 흔들림 · 스윙 막힘", "Mixed (" + d.o + " one · " + d.t + " two) · only " + names + " is " + minPl + " → compensation moves · stray ball flight · stuck swing");
      avoid = T(names + " " + minPl + " + 나머지 " + majPl + " → " + misses.join(" · "), names + " " + minPl + " + rest " + majPl + " → " + misses.join(" · "));
      key = T(mixedKeyText(d), mixedKeyTextEn(d));
    }
    /* 2026-12-27: ' · ' 양쪽에 비분리 공백 → 줄 앞 중점·고아 단어 방지 */
    function qsv(x) { return esc(String(x)).replace(/ · /g, "\u00A0·\u00A0"); }
    return '<div class="qs-h">10-SECOND SUMMARY · ' + T("10초 요약", "10-SECOND SUMMARY") + '</div>'
      + '<div class="qs-row"><span class="qs-k" data-en="Verdict">결론 1줄</span><span class="qs-v">' + qsv(conclusion) + '</span></div>'
      + '<div class="qs-row"><span class="qs-k" data-en="Avoid combo">피할 조합 1가지</span><span class="qs-v">' + qsv(avoid) + '</span></div>'
      + '<div class="qs-row"><span class="qs-k" data-en="Key takeaway">핵심 1가지</span><span class="qs-v">' + qsv(key) + '</span></div>';
  }
  function mixWarnHtml(d) {
    if (d.kind !== "mixed") return "";
    var majPl = PLANE[d.majority], minPl = PLANE[d.majority === "one" ? "two" : "one"];
    var stages = d.minority.map(function (ix) { return STEPS[ix].n + "번 " + STEPS[ix].name + "(" + PLANE[state[ix]] + ")"; }).join(" + ");
    var misses = missTokens(d);
    var note = T(stages + "만 " + minPl + "입니다. 나머지 " + (6 - d.minority.length) + "단계 " + majPl + " 기준과 섞여 보상동작 · 구질 흔들림 · 스윙 막힘 → " + misses.join(" · ") + " 주의",
      "Only " + stages + " is " + minPl + ". Mixed with the rest " + majPl + " → compensation moves · stray ball flight · stuck swing · watch " + misses.join(" · "));
    return '<span class="mwc-k" data-en="TOP MISMATCH">헷갈림 1순위</span><span class="mwc-t">' + esc(note) + '</span>';
  }

  /* #28 1장 리포트 (인쇄) · #30 .ics 재진단 일정 */
  function buildPrintReport() {
    var d = diagnose();
    var host = $("printReport"); if (!host) return;
    var now = new Date();
    var dateS = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
    var title = d.kind === "pure-one" ? "순수 원플레인" : (d.kind === "pure-two" ? "순수 투플레인" : "혼합형");
    var rows = "";
    for (var i = 0; i < 6; i++) {
      var s = STEPS[i], pl = state[i];
      rows += '<tr><td>' + (i + 1) + '</td><td>' + esc(s.name) + '</td><td class="' + pl + '">' + PLANE[pl] + (confidence[i] === "unsure" ? " (애매)" : "") + '</td><td>' + esc(s.three) + '</td></tr>';
    }
    var mixLine = "";
    if (d.kind === "mixed") mixLine = '<p><b>섞인 단계:</b> ' + esc(d.minority.map(function (ix) { return STEPS[ix].n + "번 " + STEPS[ix].name + "(" + PLANE[state[ix]] + ")"; }).join(", ")) + '</p>';
    var drill = drillFor(d);
    host.innerHTML = '<div class="pr-head"><span class="pr-brand">8TONGOLF</span><span class="pr-sub">내 스윙 타입 찾기표 · 6단계 자가 진단 1장 리포트 · ' + dateS + '</span></div>'
      + '<h1 class="pr-title">' + esc(title) + ' <span class="pr-chip">원플레인 ' + d.o + ' · 투플레인 ' + d.t + '</span></h1>'
      + '<div class="pr-rows"><p><b>상담 코드:</b> ' + esc("8TG-" + (lastCode || codeOf())) + '</p>' + mixLine
      + '<p><b>오늘의 1가지 드릴:</b> ' + esc(drill.title) + ' · ' + esc(drill.body) + '</p></div>'
      + '<table class="pr-tbl"><thead><tr><th>단계</th><th>이름</th><th>내 선택</th><th>3초 구분</th></tr></thead><tbody>' + rows + '</tbody></table>'
      + '<div class="pr-foot"><span>기획·분석 김윤택 프로 · 8TONGOLF (@8tongolf)</span><span>8tongolf.com/check/</span></div>';
  }
  function buildIcsText() {
    var d = diagnose();
    var start = new Date(); start.setDate(start.getDate() + 14); start.setHours(10, 0, 0, 0);
    var end = new Date(start.getTime() + 30 * 60000);
    function z(dt) { return dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"; }
    var code = lastCode || codeOf();
    var desc = "2주 뒤 내 스윙 타입 재진단 · 이전 결과: " + verdictLabel(d) + " · " + SITE_URL + "?r=" + code;
    desc = desc.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//8TONGOLF//Swing Check//KO", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:8tg-recheck-" + code + "-" + Date.now() + "@8tongolf",
      "DTSTAMP:" + z(new Date()), "DTSTART:" + z(start), "DTEND:" + z(end),
      "SUMMARY:8TONGOLF 스윙 재진단", "DESCRIPTION:" + desc, "URL:" + SITE_URL + "?r=" + code,
      "BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", "DESCRIPTION:8TONGOLF 스윙 재진단", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"];
    return lines.join("\r\n") + "\r\n";
  }
  function downloadIcs() {
    try {
      var ics = buildIcsText();
      var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "8TONGOLF_스윙재진단.ics";
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 1500);
      toast(T("2주 뒤 재진단 일정 파일(.ics)을 만들었습니다.", "2-week re-check .ics file created."));
      gaEv("ics_download", { code: lastCode || codeOf() });
    } catch (e) { toast(T("일정 파일을 만들지 못했습니다.", "Could not create the calendar file.")); }
  }

  /* #32 스튜디오 모드 배너 */
  function setupStudio() {
    if (!STUDIO_REF) return;
    var a = $("studioBanner"), b = $("studioBannerRes");
    if (a) a.hidden = false;
    if (b) b.hidden = false;
  }

  /* 2026-12-26 Card 01 정합 — 02 내 연습법 vs 쟤 연습법 (웹 결과 스플릿 카드) */
  /* 2026-12-27 IMG_7004 구조 — 지금(내 선택) → 옮길 방향 (섞인 단계 · 뭘 바꿔야 하는지) */
  function directionBarHtml(d) {
    if (d.kind === "mixed") {
      var maj = PLANE[d.majority];
      var min = PLANE[d.majority === "one" ? "two" : "one"];
      var idxd = (d.minority || []).slice().sort(function (a, b) { return a - b; });
      var steps = idxd.map(function (ix) { return ("0" + STEPS[ix].n).slice(-2) + " " + STEPS[ix].name; }).join(" · ");
      return '<div class="dir-bar" id="resDirBar" aria-label="섞인 단계와 옮길 방향">'
        + '<span class="dir-seg dir-now"><b>지금</b>' + esc(min + " " + steps).replace(/ · /g, "\u00A0·\u00A0") + '</span>'
        + '<span class="dir-arrow" aria-hidden="true">→</span>'
        + '<span class="dir-seg dir-to"><b>옮길 방향</b> ' + esc(maj) + '</span></div>';
    }
    var pl = PLANE[d.kind === "pure-one" ? "one" : "two"];
    return '<div class="dir-bar" id="resDirBar" aria-label="지금 선택과 유지 방향">'
      + '<span class="dir-seg dir-now"><b>지금</b>' + esc("6단계 모두 " + pl) + '</span>'
      + '<span class="dir-arrow" aria-hidden="true">→</span>'
      + '<span class="dir-seg dir-to"><b>유지 방향</b> ' + esc(pl) + '</span></div>';
  }
  function practiceSplitHtml(d, withDir) {
    var p = resultPhotoPractice(d);
    var ruleLabel = "연습법 구분 원칙: ";
    var ruleTail = PRACTICE_RULE.indexOf(ruleLabel) === 0 ? PRACTICE_RULE.slice(ruleLabel.length) : PRACTICE_RULE;
    var okSub = "✓ 내 연습법 (O)";
    var badSub = "✖ 쟤 연습법 (X) · 하면 꼬이는 길";
    return '<div class="practice-card">'
      + '<div class="pr-head"><span class="pr-num" aria-hidden="true">02</span><span class="pr-title" data-en="My practice vs Their practice">내 연습법 vs 쟤 연습법</span><span class="pr-chip" data-en="Do not mix">섞지 마세요</span></div>'
      + '<div class="pr-panels">'
      + '<div class="pr-panel ok"><div class="pr-pt"><span class="pr-ico" aria-hidden="true">✓</span><span>' + esc(p.okTitle) + '</span><span class="pr-sub">' + okSub + '</span></div><p class="pr-body">' + esc(p.ok) + '</p></div>'
      + '<div class="pr-panel bad"><div class="pr-pt"><span class="pr-ico" aria-hidden="true">✕</span><span>' + esc(p.badTitle) + '</span><span class="pr-sub">' + badSub + '</span></div><p class="pr-body">' + esc(p.bad) + '</p></div>'
      + '<span class="pr-vs" aria-hidden="true">VS</span>'
      + '</div>'
      + (withDir ? directionBarHtml(d) : '')
      + '<p class="pr-rule"><b data-en="Practice rule: ">연습법 구분 원칙: </b>' + esc(ruleTail) + '</p>'
      + '</div>';
  }
  /* 2026-12-28 r4 — STEP BY STEP 비교 카드(혼합형·순수형 공통 동일 포맷) + 사진 끝난 직후 '내 스윙 카드 저장' 버튼.
     · 혼합형: 섞인 단계마다 [지금 선택] → [옮길 방향] (지금: X → 옮길 방향: Y)
     · 순수 원플(111111): 01~06 전 단계 [내 스윙 · 유지](원플) vs [피해야 할 반대쪽](투플)
     · 순수 투플(222222): 01~06 전 단계 [내 스윙 · 유지](투플) vs [피해야 할 반대쪽](원플)
     데이터는 저장 카드 CARD 02 와 같은 STEPS 사진 · VER_3L(동작/체크/주의) · VER_DIFF.avoid 를 그대로 쓴다. */
  function stepByStepHtml(d) {
    var isPure = d.kind !== "mixed";
    var mSteps = isPure ? [0, 1, 2, 3, 4, 5] : resultMixedSteps(d);
    if (!mSteps.length) return "";
    var curSide, tgtSide;
    if (isPure) {
      curSide = d.kind === "pure-one" ? "one" : "two";
      tgtSide = curSide === "one" ? "two" : "one";
    } else {
      curSide = d.majority === "one" ? "two" : "one";
      tgtSide = d.majority;
    }
    function plName(side) { return T(PLANE[side], side === "one" ? "One-plane" : "Two-plane"); }
    var curPl = plName(curSide), tgtPl = plName(tgtSide);
    var L = isPure ? {
      act: T("동작", "Action"), chk: T("체크", "Check"), cau: T("주의", "Caution"),
      curTag: T("내 스윙 · 유지", "My swing · Keep"), tgtTag: T("피해야 할 반대쪽", "Avoid the opposite"),
      now: T("내 스윙: ", "My swing: "), to: T("피해야 할 반대쪽: ", "Avoid: "),
      avoid: T("내 스윙 기준과 섞으면 꼬이는 반대쪽", "Opposite side that breaks when mixed")
    } : {
      act: T("동작", "Action"), chk: T("체크", "Check"), cau: T("주의", "Caution"),
      curTag: T("지금 선택", "Current"), tgtTag: T("옮길 방향", "Target"),
      now: T("지금: ", "Now: "), to: T("옮길 방향: ", "Target: "),
      avoid: T("섞지 말아야 할 핵심", "Key to avoid")
    };
    function rowHtml(cls, lab, txt, kp, en) {
      var inner = (kp ? '<b class="sbs-kp">' + esc(kp) + '</b> · ' : '') + oxHtml(txt) + (en ? '<span class="rel-en">' + esc(en) + '</span>' : '');
      return '<div class="sbs-row"><span class="sbs-lab ' + cls + '">' + esc(lab) + '</span><span class="sbs-tx">' + inner + '</span></div>';
    }
    function cellHtml(ix, side, isCur) {
      var s = STEPS[ix], v3 = VER_3L[ix][side], pl = plName(side);
      var img = side === "one" ? s.one.img : s.two.img;
      var alt = T(s.name + " " + PLANE[side] + " 실제 동작 사진", s.name + " " + pl + " step photo");
      return '<div class="sbs-cell ' + (side === "one" ? "is-one" : "is-two") + (isCur ? " is-cur" : " is-tgt") + ((isPure && !isCur) ? " is-avoid" : "") + '">'
        + '<div class="sbs-cellh"><span class="sbs-plane">' + esc(pl) + '</span><span class="sbs-tag ' + (isCur ? "tag-cur" : "tag-tgt") + '">' + esc(isCur ? L.curTag : L.tgtTag) + '</span></div>'
        + '<img class="sbs-ph" src="' + esc(img) + '" alt="' + esc(alt) + '" width="720" height="900" decoding="async">'
        + '<div class="sbs-rows">' + rowHtml("lab-act", L.act, v3.act, v3.kp, v3.en) + rowHtml("lab-chk", L.chk, v3.chk) + rowHtml("lab-cau", L.cau, v3.cau) + '</div>'
        + '</div>';
    }
    var cards = mSteps.map(function (ix) {
      var s = STEPS[ix], av = VER_DIFF[ix].avoid;
      return '<article class="sbs-card" data-step="' + pad2(s.n) + '">'
        + '<div class="sbs-ch">'
        +   '<span class="sbs-num" aria-hidden="true">' + pad2(s.n) + '</span>'
        +   '<h4 class="sbs-name">' + esc(s.name) + '</h4>'
        +   '<span class="sbs-chips">'
        +     '<span class="sbs-chip sbs-now ' + (curSide === "one" ? "is-one" : "is-two") + '">' + esc(L.now + curPl) + '</span>'
        +     '<span class="sbs-marr" aria-hidden="true">→</span>'
        +     '<span class="sbs-chip sbs-to' + (isPure ? " is-avoid" : "") + '">' + esc(L.to + tgtPl) + '</span>'
        +   '</span>'
        + '</div>'
        + '<div class="sbs-cells">'
        +   cellHtml(ix, curSide, true)
        +   '<div class="sbs-arrow" aria-hidden="true"><span>→</span></div>'
        +   cellHtml(ix, tgtSide, false)
        + '</div>'
        + '<p class="sbs-avoid"><b>' + esc(L.avoid) + '</b> · ' + esc(av) + '</p>'
        + '</article>';
    }).join("");
    var head = isPure
      ? (curSide === "one" ? T("원플 vs 피해야 할 투플", "One plane vs Two plane to avoid") : T("투플 vs 피해야 할 원플", "Two plane vs One plane to avoid"))
      : T("섞인 단계만 옮기기", "Move only the mixed steps");
    var sub = isPure
      ? T("왼쪽 = 내 스윙(유지) · 오른쪽 = 피해야 할 반대쪽", "Left = my swing (keep) · Right = avoid the opposite")
      : T("왼쪽 = 지금 선택 · 오른쪽 = 옮길 방향", "Left = current · Right = target");
    var afterBtn = '<button type="button" class="ras ras-main sbs-save" id="resAfterSbsSaveBtn" aria-label="' + esc(T("결과 사진 2장 저장 (요약·교정법)", "Save 2 result photos (summary · fix)")) + '">'
      + '<span class="ras-k">' + esc(T("내 스윙 카드 저장", "Save my swing cards")) + '</span>'
      + '<span class="ras-s">' + esc(T("요약 사진 + 교정 처방 · 2장", "Summary + Fix card · 2 photos")) + '</span></button>';
    return '<section class="sbs" id="resStepByStep" aria-label="STEP BY STEP · ' + esc(head) + '">'
      + '<div class="sbs-head"><h3 class="sbs-h">STEP BY STEP · ' + esc(head) + '</h3><span class="sbs-sub">' + esc(sub) + '</span></div>'
      + cards + '</section>' + afterBtn;
  }
  /* Card 01 타이틀·메타 한 줄 맞춤 — 넘치면 폰트만 줄여 좌측 컬럼에 정확히 맞춘다 */
  function fitResultHeroText() {
    function fit(el, minFs) {
      if (!el) return;
      el.style.fontSize = "";
      var cs = window.getComputedStyle(el);
      var fs = parseFloat(cs.fontSize) || 20;
      var g = 0;
      while (g++ < 60 && fs > minFs && el.scrollWidth > el.clientWidth + 1) { fs -= 0.5; el.style.fontSize = fs + "px"; }
    }
    fit($("resTitle"), 14);
    fit($("resMeta"), 8);
    if (!window.__fitHeroBound) {
      window.__fitHeroBound = true;
      var tm = null;
      window.addEventListener("resize", function () { clearTimeout(tm); tm = setTimeout(fitResultHeroText, 120); });
    }
  }

  /* 결과 화면 확장 렌더 (요약·경고칩·별표·메모·기록·QR 등) */
  function renderResultExtras(d, ctx) {
    lastD = d; lastCtx = ctx || {};
    var chip = $("mixWarnChip");
    if (chip) { var h = mixWarnHtml(d); chip.innerHTML = h; chip.hidden = !h; }
    var qs = $("quickSummary");
    if (qs) { qs.innerHTML = quickSummaryHtml(d); qs.hidden = false; }
    var ps = $("practiceSplit");
    if (ps) ps.innerHTML = practiceSplitHtml(d);
    /* 2026-12-27 ③ 섞인 단계 → 옮길 방향 + 내 연습법 vs 쟤 연습법 (모바일: STAMP 아래 · 10초 요약 위) */
    /* 2026-12-28 r4: STEP BY STEP 비교 카드는 저장 영역(#resActions) 바로 밑(#resStepByStepWrap)으로 이동 — 혼합형·순수형 공통.
       #resKeyBlock 에는 02 내 연습법 vs 쟤 연습법만 남긴다 (혼합형·순수형 바로 STAMP 아래). */
    var kb = $("resKeyBlock");
    var sbsHtml = stepByStepHtml(d);
    if (kb) {
      if (d.kind === "mixed") {
        /* r11(2026-12-29) — 원위치 복구: 혼합형은 STAMP 01~06 바로 아래에 STEP BY STEP · 섞인 단계만 옮기기 → 그 아래 02 내 연습법 vs 쟤 연습법
           (r4 4a1fee37 에서 저장 영역 밑으로 내려갔던 것을 STAMP 아래로 되돌림 · 좌우 규칙·문구는 기존 그대로) */
        kb.innerHTML = sbsHtml + practiceSplitHtml(d, false);
      } else {
        kb.innerHTML = '<div class="key-cap"><span class="kc-k">연습 방향 · 뭘 이어가야 하는지</span><span class="kc-s">지금 → 유지 방향</span></div>' + practiceSplitHtml(d, true);
      }
      kb.setAttribute("data-kind", d.kind);
      kb.hidden = false;
      var asbKb = $("resAfterSbsSaveBtn");
      if (asbKb) asbKb.addEventListener("click", function () { var b = $("resultPhotoSaveBothBtn"); if (b) b.click(); });
    }
    /* 2026-12-28 r4 — STEP BY STEP 비교 카드(사진 + 동작·체크·주의 3가지) + 사진 끝난 직후 '내 스윙 카드 저장' 버튼
       r11 — 순수형만 이 자리(저장 영역 아래). 혼합형은 위 #resKeyBlock(STAMP 01~06 바로 아래)에 표시 */
    var sbsWrap = $("resStepByStepWrap");
    if (sbsWrap) {
      if (d.kind === "mixed") {
        sbsWrap.innerHTML = "";
        sbsWrap.hidden = true;
        sbsWrap.removeAttribute("data-kind");
      } else {
        sbsWrap.innerHTML = sbsHtml;
        sbsWrap.setAttribute("data-kind", d.kind);
        sbsWrap.hidden = false;
        var asb = $("resAfterSbsSaveBtn");
        if (asb) asb.addEventListener("click", function () { var b = $("resultPhotoSaveBothBtn"); if (b) b.click(); });
      }
    }
    fitResultHeroText();
    setViewMode(VIEW_MODE);
    renderFavs();
    renderMemo();
    renderMemoRecall();
    renderHistory();
    var sh = $("qrShareBox"); if (sh) sh.innerHTML = qrSvg("share", "8TONGOLF 스윙 타입 찾기표 추천 QR");
    var qb = $("qrBox"); if (qb) qb.innerHTML = qrSvg("studio", "8TONGOLF 연습장·레슨실 QR");
    setupStudio();
    applyLang();
    syncOnline();
  }

  function bindPhase59() {
    /* 초기 상태 */
    applyDark(); applyLarge();
    document.body.classList.toggle("thumb-mode", THUMB);
    var tb = $("thumbToggle"); if (tb) tb.setAttribute("aria-pressed", THUMB ? "true" : "false");
    setViewMode(VIEW_MODE);
    setupStudio();
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    applyLang();

    /* #25 언어 */
    if ($("langToggle")) $("langToggle").addEventListener("click", function () {
      LANG = LANG === "en" ? "ko" : "en";
      lsSet("8tg_lang", LANG);
      applyLang();
      if (!scrStep.hidden) renderStep();
      if (!scrResult.hidden && lastD) renderResultExtras(lastD, lastCtx);
      toast(LANG === "en" ? "UI language: English (step photos & 44 Korean lines stay as-is)" : "화면 언어: 한국어");
      gaEv("lang_toggle", { lang: LANG });
    });
    /* #40 큰 글자 */
    if ($("textSizeToggle")) $("textSizeToggle").addEventListener("click", function () {
      LARGE = !LARGE; lsSet("8tg_large", LARGE ? "1" : "0");
      applyLarge();
      toast(LARGE ? T("글자를 크게 키웠습니다.", "Large text ON.") : T("글자를 보통 크기로 돌렸습니다.", "Text size back to normal."));
      gaEv("text_size_toggle", { large: LARGE });
    });
    /* #27 야간 */
    if ($("darkToggle")) $("darkToggle").addEventListener("click", function () {
      DARK = !DARK; lsSet("8tg_dark", DARK ? "1" : "0");
      applyDark();
      toast(DARK ? T("Range Night 야간 모드를 켰습니다.", "Range Night ON.") : T("주간 모드로 돌아왔습니다.", "Day mode ON."));
      gaEv("dark_mode_toggle", { dark: DARK });
    });
    /* #34 홈 화면 추가 */
    if ($("pwaBtn")) $("pwaBtn").addEventListener("click", function () { $("pwaModal").hidden = false; });
    if ($("pwaModalClose")) $("pwaModalClose").addEventListener("click", function () { $("pwaModal").hidden = true; });
    if ($("pwaModal")) $("pwaModal").addEventListener("click", function (ev) { if (ev.target === $("pwaModal")) $("pwaModal").hidden = true; });
    /* #19 연습장 QR */
    if ($("qrOpenBtn")) $("qrOpenBtn").addEventListener("click", function () {
      var qb = $("qrBox"); if (qb && !qb.innerHTML) qb.innerHTML = qrSvg("studio", "8TONGOLF 연습장·레슨실 QR");
      $("qrModal").hidden = false;
      gaEv("qr_modal_open", {});
    });
    if ($("qrModalClose")) $("qrModalClose").addEventListener("click", function () { $("qrModal").hidden = true; });
    if ($("qrModal")) $("qrModal").addEventListener("click", function (ev) { if (ev.target === $("qrModal")) $("qrModal").hidden = true; });
    /* #26 단계 팝업 · #33 라이트박스 — 도장은 #resStamps(hero 아래)로 이동해 #screen-result 위임으로 받는다 */
    if ($("screen-result")) $("screen-result").addEventListener("click", function (ev) {
      var sc = ev.target && ev.target.closest ? ev.target.closest(".score-strip .sc[data-stage]") : null;
      if (!sc) return;
      openStageModal(parseInt(sc.getAttribute("data-stage"), 10));
    });
    if ($("stageModalClose")) $("stageModalClose").addEventListener("click", closeStageModal);
    if ($("stageModal")) $("stageModal").addEventListener("click", function (ev) { if (ev.target === $("stageModal")) closeStageModal(); });
    if ($("stagePrevBtn")) $("stagePrevBtn").addEventListener("click", function () { stepStageCmp(-1); });
    if ($("stageNextBtn")) $("stageNextBtn").addEventListener("click", function () { stepStageCmp(1); });
    (function () {
      var scg = $("stageCmpGrid"), tx = null, ty = null;
      if (!scg) return;
      scg.addEventListener("touchstart", function (ev) { if (ev.touches && ev.touches.length) { tx = ev.touches[0].clientX; ty = ev.touches[0].clientY; } }, { passive: true });
      scg.addEventListener("touchend", function (ev) {
        if (tx === null || !ev.changedTouches || !ev.changedTouches.length) return;
        var dx = ev.changedTouches[0].clientX - tx, dy = ev.changedTouches[0].clientY - ty;
        tx = null; ty = null;
        if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy)) return;
        stepStageCmp(dx < 0 ? 1 : -1);
      }, { passive: true });
    })();
    if ($("lightboxClose")) $("lightboxClose").addEventListener("click", closeLightbox);
    if ($("lightboxModal")) $("lightboxModal").addEventListener("click", function (ev) {
      if (ev.target === $("lightboxModal")) { closeLightbox(); return; }
      if (ev.target === $("lightboxImg")) { if (lbZoomed && lbLastCard) { lbZoomed = false; openCompare(lbLastCard); } else closeLightbox(); }
    });
    if ($("lightboxCompare")) $("lightboxCompare").addEventListener("click", function (ev) {
      var f = ev.target && ev.target.closest ? ev.target.closest(".lb2-f") : null;
      if (f) { ev.preventDefault(); lbZoomInto(f); }
    });
    if ($("lightboxCompare")) $("lightboxCompare").addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      var f = ev.target && ev.target.closest ? ev.target.closest(".lb2-f") : null;
      if (f) { ev.preventDefault(); lbZoomInto(f); }
    });
    document.addEventListener("keydown", function (ev) {
      var sm = $("stageModal");
      if (sm && !sm.hidden && (ev.key === "ArrowLeft" || ev.key === "ArrowRight")) { ev.preventDefault(); stepStageCmp(ev.key === "ArrowRight" ? 1 : -1); return; }
      if (ev.key !== "Escape") return;
      ["qrModal", "pwaModal", "stageModal"].forEach(function (id) { var m = $(id); if (m && !m.hidden) m.hidden = true; });
      if ($("lightboxModal") && !$("lightboxModal").hidden) closeLightbox();
    });
    /* #31 보기 모드 */
    if ($("viewCompactBtn")) $("viewCompactBtn").addEventListener("click", function () { setViewMode("compact", { ga: true, scrollToToggle: true }); toast(T("핵심만 보기로 접었습니다", "Collapsed · Essentials view")); });
    if ($("viewAllBtn")) $("viewAllBtn").addEventListener("click", function () { setViewMode("all", { ga: true, scrollToDrawer: true }); });
    if ($("viewCompactBtn2")) $("viewCompactBtn2").addEventListener("click", function () { setViewMode("compact", { ga: true, scrollToToggle: true }); toast(T("핵심만 보기로 접었습니다", "Collapsed · Essentials view")); });
    if ($("moreOpenBtn")) $("moreOpenBtn").addEventListener("click", function () { setViewMode("all", { ga: true, scrollToDrawer: true }); });
    if ($("moreCloseBtn")) $("moreCloseBtn").addEventListener("click", function () {
      setViewMode("compact", { ga: true });
      try { $("viewModeToggle").scrollIntoView({ block: "center" }); } catch (e) {}
    });
    if ($("resMoreHead")) $("resMoreHead").addEventListener("click", function (ev) {
      var jb = ev.target && ev.target.closest ? ev.target.closest(".jump-pill[data-jump]") : null;
      if (!jb) return;
      jumpToTool(jb.getAttribute("data-jump"));
    });
    /* #21 이어하기 */
    if ($("resumeBtn")) $("resumeBtn").addEventListener("click", resumeTest);
    if ($("resumeFreshBtn")) $("resumeFreshBtn").addEventListener("click", function () {
      clearResume(); var bn = $("resumeBanner"); if (bn) bn.hidden = true;
      if ($("startBtn")) $("startBtn").click();
    });
    /* #24 한손 모드 */
    if ($("thumbToggle")) $("thumbToggle").addEventListener("click", function () {
      THUMB = !THUMB; lsSet("8tg_thumb", THUMB ? "1" : "0");
      document.body.classList.toggle("thumb-mode", THUMB);
      this.setAttribute("aria-pressed", THUMB ? "true" : "false");
      updateToolbarLabels();
      toast(THUMB ? T("한손 모드를 켰습니다. 하단 버튼으로 이전·선택을 누르십시오.", "Thumb mode ON.") : T("한손 모드를 껐습니다.", "Thumb mode OFF."));
      gaEv("thumb_mode_toggle", { on: THUMB });
    });
    if ($("thumbPrev")) $("thumbPrev").addEventListener("click", function () { var b = $("backBtn"); if (b) b.click(); });
    ["thumbOptA", "thumbOptB"].forEach(function (id) {
      var b = $(id); if (!b) return;
      b.addEventListener("click", function () {
        if (lock) return;
        var pl = b.getAttribute("data-plane");
        var card = document.querySelector('#stepCards .card[data-plane="' + pl + '"]');
        if (card) card.click();
      });
    });
    /* #16 인스타 DM·스레드 한 줄 복사 */
    if ($("igDmCopyBtn")) $("igDmCopyBtn").addEventListener("click", function () {
      if (!allAnswered()) return;
      var d = diagnose(), head;
      if (d.kind === "pure-one") head = "나는 순수 원플 6/6 나옴! 너는 원플이야 투플이야?";
      else if (d.kind === "pure-two") head = "나는 순수 투플 6/6 나옴! 너는 원플이야 투플이야?";
      else head = "나는 혼합형(원플 " + d.o + "·투플 " + d.t + ") 나옴! 너는 원플이야 투플이야?";
      copyText(head + "\n" + SITE_URL + "?r=" + (lastCode || codeOf()), T("인스타 DM·스레드용 한 줄 문구를 복사했습니다.", "Copied the 1-line DM/Threads message."));
      gaEv("ig_dm_copy", { kind: d.kind });
    });
    /* #22 별표 */
    if ($("resFavs")) $("resFavs").addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest(".fav-row") : null;
      if (!b) return;
      var idx = parseInt(b.getAttribute("data-fav"), 10); if (isNaN(idx)) return;
      var code = lastCode || codeOf();
      var all = favsAll(), curF = favsForCode(code);
      var pos = curF.indexOf(idx);
      if (pos !== -1) curF.splice(pos, 1);
      else if (curF.length >= 2) { toast(T("별표는 2개까지 가능합니다. 하나를 먼저 해제하십시오.", "You can star up to 2.")); return; }
      else curF.push(idx);
      all[code] = curF; lsSet("8tg_favs", JSON.stringify(all));
      renderFavs();
      gaEv("favorite_bullet", { step: idx + 1, on: pos === -1 });
    });
    /* #23 메모 */
    if ($("resMemoBox")) {
      $("resMemoBox").addEventListener("click", function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest("#memoSaveBtn") : null;
        if (b) saveMemo(false);
      });
      $("resMemoBox").addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && ev.target && ev.target.id === "memoInput") { ev.preventDefault(); saveMemo(false); }
      });
    }
    /* #17 4인 비교 */
    if ($("foursomeBtn")) $("foursomeBtn").addEventListener("click", renderFoursome);
    /* #28 인쇄 · #30 .ics */
    if ($("printBtn")) $("printBtn").addEventListener("click", function () {
      try { buildPrintReport(); gaEv("report_print", { kind: diagnose().kind }); } catch (e) {}
      try { window.print(); } catch (e) {}
    });
    if ($("icsBtn")) $("icsBtn").addEventListener("click", downloadIcs);
    /* #38 추천 문구 복사 */
    if ($("recCopyBtn")) $("recCopyBtn").addEventListener("click", function () {
      var blurb = "8초 만에 내 스윙이 원플레인인지 투플레인인지 알려주는 8초 자가진단 해보세요 → " + SITE_URL;
      copyText(blurb, T("추천 문구를 복사했습니다. 단체방에 붙여넣으십시오.", "Recommendation copied. Paste it in your group chat."));
      gaEv("recommend_copy", {});
    });
    /* #29 첫 화면 3장 미리보기 */
    var psTrack = $("psTrack");
    if (psTrack) {
      var psDots = document.querySelectorAll("#psDots .ps-dot");
      function setDot(i) {
        for (var k = 0; k < psDots.length; k++) psDots[k].setAttribute("aria-current", k === i ? "true" : "false");
      }
      for (var di = 0; di < psDots.length; di++) {
        (function (i) {
          psDots[i].addEventListener("click", function () {
            try { psTrack.scrollTo({ left: psTrack.clientWidth * i, behavior: REDUCE_MOTION ? "auto" : "smooth" }); } catch (e) { psTrack.scrollLeft = psTrack.clientWidth * i; }
            setDot(i);
          });
        })(di);
      }
      var cards = psTrack.querySelectorAll(".ps-card");
      for (var ci = 0; ci < cards.length; ci++) {
        (function (i) {
          cards[i].addEventListener("click", function () {
            var next = (i + 1) % cards.length;
            try { psTrack.scrollTo({ left: psTrack.clientWidth * next, behavior: REDUCE_MOTION ? "auto" : "smooth" }); } catch (e) { psTrack.scrollLeft = psTrack.clientWidth * next; }
            setDot(next);
          });
        })(ci);
      }
      psTrack.addEventListener("scroll", function () {
        if (!psTrack.clientWidth) return;
        var i = Math.round(psTrack.scrollLeft / psTrack.clientWidth);
        if (i < 0) i = 0; if (i > 2) i = 2;
        setDot(i);
      }, { passive: true });
      setDot(0);
    }
  }

  /* ── 진단 상태 영구 저장 (2026-12-25 · 8tongolf_check_saved_state_v1) ──
     답을 누르거나 화면이 바뀔 때마다 step·답·화면을 저장 → 다시 열면 그 화면 그대로 복원.
     ‘처음으로’(resHomeBtn)는 저장을 지우고 인트로로 되돌린다. */
  function clearSavedState() { try { localStorage.removeItem(SAVED_STATE_KEY); } catch (e) {} }
  function currentScreenName() {
    if (scrResult && !scrResult.hidden) return "result";
    if (scrStep && !scrStep.hidden) return "step";
    return "intro";
  }
  function saveState() {
    try {
      if (!window.__bootDone) return;
      if (viewingFriend) return;
      var scr = currentScreenName();
      if (scr === "intro") { clearSavedState(); return; }
      var filled = 0;
      for (var i = 0; i < 6; i++) { if (state[i] === "one" || state[i] === "two") filled++; }
      /* r21.2 ① — 선택 전 STEP 01 도 현재 단계·모드 자동 저장 (인스타 인앱 튕김 방어) */
      if (scr === "result" && filled < 6) return;
      var payload = {
        v: 1, screen: scr,
        state: state.slice(),
        confidence: confidence.slice(),
        cur: cur,
        stepSwap: stepSwap.slice(),
        testMode: testMode,
        ts: Date.now()
      };
      lsSet(SAVED_STATE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }
  var SAVED_STATE_TTL_MS = 30 * 60 * 1000; /* 2026-12-25 사용자 지시: 30분 만료 — 잠깐 나갔다 온 것만 이어하기 */
  function loadSavedState() {
    try {
      var o = JSON.parse(lsGet(SAVED_STATE_KEY, "null"));
      if (!o || o.v !== 1) return null;
      /* 30분이 지났거나 ts 가 없으면 저장값 삭제 후 인트로부터 새로 시작 */
      if (typeof o.ts !== "number" || (Date.now() - o.ts) > SAVED_STATE_TTL_MS) {
        try { if (o.screen === "step" || o.screen === "result") window.__gaTtlExpired = { screen: o.screen, step: (typeof o.cur === "number" && o.cur >= 0 && o.cur <= 5) ? o.cur + 1 : 1 }; } catch (e) {}
        clearSavedState(); return null;
      }
      if (!o.state || o.state.length !== 6) return null;
      if (o.screen !== "step" && o.screen !== "result") return null;
      var filled = 0;
      for (var i = 0; i < 6; i++) {
        var v = o.state[i];
        if (v === "one" || v === "two") filled++;
        else if (v === null || v === undefined) o.state[i] = null;
        else return null;
      }
      if (o.screen === "result" && filled < 6) return null;
      /* r21.2 ① — STEP 01(선택 0개) 저장도 복원 허용 */
      if (o.screen === "step" && filled === 6) o.screen = "result";
      return o;
    } catch (e) { return null; }
  }
  function savedCodeOf(o) {
    try { return (o.state || []).map(function (v) { return v === "one" ? "1" : "2"; }).join(""); } catch (e) { return ""; }
  }
  function applySavedState(o) {
    state = o.state.slice();
    confidence = (o.confidence && o.confidence.length === 6) ? o.confidence.slice() : [null, null, null, null, null, null];
    if (o.stepSwap && o.stepSwap.length === 6) stepSwap = o.stepSwap.slice();
    if (o.testMode === "blind" || o.testMode === "photo" || o.testMode === "study") {
      testMode = o.testMode;
      try { updateModeUI(); } catch (e) {}
    }
    fromResult = false; lock = false; viewingFriend = false;
  }
  function restoreSavedStep(o) {
    applySavedState(o);
    var c0 = (typeof o.cur === "number" && o.cur >= 0 && o.cur <= 5) ? o.cur : 0;
    if (!state[c0]) { for (var j = 0; j < 6; j++) { if (!state[j]) { c0 = j; break; } } }
    cur = c0;
    renderStep();
    show("step");
    window.__restoredState = "step";
    gaEv("ttl_restore_hit", { screen: "step", step: cur + 1 });
  }
  function restoreSavedResult(o) {
    applySavedState(o);
    cur = 5; sessionRecorded = true; /* 복원은 기록·사운드·번개 없이 조용히 */
    window.__restoredNoFx = true;
    var d = diagnose();
    lastCode = codeOf();
    try { setUrlCode(lastCode); } catch (e) {}
    clearResume();
    renderResult(d, { prev: null, friendView: false, restored: true });
    show("result");
    window.__restoredState = "result";
    window.__restoredNoFx = true;
    gaEv("ttl_restore_hit", { screen: "result", step: 6, type: resultTypeKey(d) });
  }

  /* ── boot: 저장 상태 복원 + shared result deep-link (?r=121121) + 친구 코드 (?f=) + ?reset=1 ── */
  function boot() {
    bindPhase59();
    var fq = paramOf("f");
    if (fq && /^[12]{6}$/.test(fq)) friendCode = fq;
    if (paramOf("reset") === "1") {
      clearSavedState(); clearResume(); clearProgress();
      try {
        var rp = new URLSearchParams(window.location.search || "");
        rp.delete("reset");
        var qs0 = rp.toString();
        window.history.replaceState(null, "", window.location.pathname + (qs0 ? "?" + qs0 : ""));
      } catch (e) {}
    }
    var m = /[?&]r=([12]{6})(?:&|$)/.exec(window.location.search || "");
    var saved = loadSavedState();
    if (!saved && window.__gaTtlExpired) {
      try { gaEv("ttl_expired_reset", { screen: window.__gaTtlExpired.screen, step: window.__gaTtlExpired.step }); } catch (e) {}
      window.__gaTtlExpired = null;
    }
    /* r21 (#1) — /check/?start=1 : 중복 인트로를 건너뛰고 바로 STEP 01 시작 (공유 결과 ?r= 가 있으면 그쪽 우선) */
    if (!m && paramOf("start") === "1") {
      clearResume(); clearSavedState(); clearProgress();
      state = [null, null, null, null, null, null];
      confidence = [null, null, null, null, null, null];
      cur = 0; fromResult = false; lock = false; sessionRecorded = false;
      viewingFriend = false;
      newShuffle();
      setUrlCode("");
      renderStep();
      show("step");
      gaEv("diag_start", { page: "check", from: "start1" });
      window.__bootDone = true;
      return;
    }
    if (saved && saved.screen === "result") {
      var ownCode = savedCodeOf(saved);
      if (!m || m[1] === ownCode) {
        restoreSavedResult(saved);
        window.__bootDone = true;
        return;
      }
      /* URL 의 r= 가 다른 사람 코드면 그 친구 결과를 먼저 보여 준다 */
    }
    if (m) {
      state = m[1].split("").map(function (c) { return c === "1" ? "one" : "two"; });
      var lrOwn = null;
      try { lrOwn = JSON.parse(lsGet("8tg_last_result", "null")); } catch (e) { lrOwn = null; }
      if (lrOwn && lrOwn.code === m[1]) {
        /* 내 최근 결과 링크를 다시 연 경우 — 친구 결과가 아니라 내 결과로 조용히 복원 */
        confidence = [null, null, null, null, null, null];
        friendCode = null; viewingFriend = false;
        cur = 5; lastCode = m[1]; sessionRecorded = true;
        window.__restoredNoFx = true;
        var dOwn = diagnose();
        clearResume();
        renderResult(dOwn, { prev: null, friendView: false, restored: true });
        show("result");
        window.__restoredState = "result";
        window.__bootDone = true;
        return;
      }
      friendCode = m[1];
      viewingFriend = true;
      showResult({ friendView: true });
      window.__bootDone = true;
      return;
    }
    if (saved && saved.screen === "step") {
      restoreSavedStep(saved);
      window.__bootDone = true;
      return;
    }
    show("intro");
    window.__bootDone = true;
  }
  /* ── GA4 · check_step_dropoff (2026-12-25): pagehide / visibilitychange(hidden) 시점에 진단 미완료면 현재 단계(1~6) 전송 ── */
  var dropoffLastAt = 0, dropoffLastStep = 0;
  function sendStepDropoff() {
    try {
      if (viewingFriend) return;
      if (allAnswered()) return;
      if (scrResult && !scrResult.hidden) return;
      var any = false;
      for (var di = 0; di < 6; di++) { if (state[di] === "one" || state[di] === "two") any = true; }
      if (!any) return; /* 인트로에서 시작도 안 한 방문은 이탈 단계가 없음 */
      var dstep = (cur >= 0 && cur <= 5) ? (cur + 1) : 1;
      var dnow = Date.now();
      if (dstep === dropoffLastStep && (dnow - dropoffLastAt) < 1500) return;
      dropoffLastStep = dstep; dropoffLastAt = dnow;
      gaEv("check_step_dropoff", { step: dstep });
    } catch (e) {}
  }
  window.addEventListener("pagehide", sendStepDropoff);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sendStepDropoff(); });

  /* ══════════════════════════════════════════════════════════════════
     r21.0 (2026-12-30)
     #6 미완료 1~5단계 초슬림 이어하기 바 (선택 진행 상태 localStorage 8tg_progress_v1 · 30일)
     #2 결과 화면 카톡 상담 버튼 → 인사 문장 자동 클립보드 복사 + 토스트 + 오픈채팅 이동
     ══════════════════════════════════════════════════════════════════ */
  var PROGRESS_KEY = "8tg_progress_v1", PROGRESS_TTL_MS = 30 * 24 * 60 * 60 * 1000;
  function progressFilled(st) { var f = 0; for (var i = 0; i < 6; i++) { if (st[i] === "one" || st[i] === "two") f++; } return f; }
  function saveProgress() {
    try {
      if (viewingFriend) return;
      var f = progressFilled(state);
      if (f < 1 || f > 5) { try { localStorage.removeItem(PROGRESS_KEY); } catch (e) {} return; }
      var nx = 0; for (var j = 0; j < 6; j++) { if (state[j] !== "one" && state[j] !== "two") { nx = j; break; } }
      lsSet(PROGRESS_KEY, JSON.stringify({ v: 1, state: state.slice(), confidence: confidence.slice(), cur: nx, testMode: testMode, ts: Date.now() }));
    } catch (e) {}
  }
  function loadProgress() {
    try {
      var o = JSON.parse(lsGet(PROGRESS_KEY, "null"));
      if (!o || o.v !== 1 || !o.state || o.state.length !== 6) return null;
      if (typeof o.ts !== "number" || (Date.now() - o.ts) > PROGRESS_TTL_MS) return null;
      var f = progressFilled(o.state);
      if (f < 1 || f > 5) return null;
      return o;
    } catch (e) { return null; }
  }
  function clearProgress() { try { localStorage.removeItem(PROGRESS_KEY); } catch (e) {} }
  function progressNext(o) { for (var j = 0; j < 6; j++) { if (o.state[j] !== "one" && o.state[j] !== "two") return j; } return 0; }
  function updateProgressBar() {
    var bar = $("progressResumeBar"); if (!bar) return;
    var o = loadProgress();
    if (!o || !scrIntro || scrIntro.hidden) { bar.hidden = true; return; }
    var nx = progressNext(o) + 1;
    var tx = $("progressResumeText");
    if (tx) tx.textContent = T("STEP " + pad2(nx) + "부터 이어하기", "Resume from STEP " + pad2(nx));
    bar.setAttribute("aria-label", T("STEP " + pad2(nx) + "부터 이어하기 · 이어서 진단 계속하기", "Resume from step " + nx + " of 6"));
    bar.hidden = false;
    var rb = $("resumeBanner"); if (rb) rb.hidden = true; /* r21 — 초슬림 바가 이어하기를 대신한다 */
  }
  function resumeFromProgress() {
    var o = loadProgress(); if (!o) return;
    state = o.state.slice();
    confidence = (o.confidence && o.confidence.length === 6) ? o.confidence.slice() : [null, null, null, null, null, null];
    if (o.testMode === "blind" || o.testMode === "photo" || o.testMode === "study") { testMode = o.testMode; try { updateModeUI(); } catch (e) {} }
    var nx = progressNext(o);
    cur = nx; fromResult = false; lock = false; sessionRecorded = false; viewingFriend = false;
    var bn = $("resumeBanner"); if (bn) bn.hidden = true;
    setUrlCode("");
    renderStep();
    show("step");
    gaEv("diag_start", { page: "check", from: "progress_bar", step: nx + 1 });
  }
  if ($("progressResumeBar")) $("progressResumeBar").addEventListener("click", resumeFromProgress);

  boot();
})();


/* 터치 리플·스파크 + 결과 컨페티 (순수 CSS/JS · OS 모션 설정과 무관하게 상시 ON) */
(function () {
  "use strict";
  var SPARK_COLORS = ["#89CADC", "#89CADC", "#8F1216", "#14171A", "#89CADC", "#14171A"];
  var layer = document.createElement("div");
  layer.id = "fxLayer";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);

  function ripple(x, y, el) {
    var r = el.getBoundingClientRect();
    var d = Math.max(120, Math.min(340, Math.max(r.width, r.height) * 0.95));
    var e = document.createElement("span");
    var cls = "fx-ripple";
    if (el.className && String(el.className).indexOf("yt") > -1) cls += " red";
    e.className = cls;
    e.style.left = x + "px";
    e.style.top = y + "px";
    e.style.width = d + "px";
    e.style.height = d + "px";
    layer.appendChild(e);
    setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 720);
  }

  function sparks(x, y, n) {
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.5;
      var dist = 34 + Math.random() * 62;
      var size = 6 + Math.round(Math.random() * 5);
      var e = document.createElement("span");
      e.className = "fx-spark";
      e.style.left = x + "px";
      e.style.top = y + "px";
      e.style.width = size + "px";
      e.style.height = size + "px";
      e.style.background = SPARK_COLORS[i % SPARK_COLORS.length];
      e.style.setProperty("--dx", (Math.cos(a) * dist).toFixed(1) + "px");
      e.style.setProperty("--dy", (Math.sin(a) * dist - 14).toFixed(1) + "px");
      e.style.setProperty("--rot", Math.round((Math.random() - 0.5) * 420) + "deg");
      layer.appendChild(e);
      setTimeout(function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; }(e), 720);
    }
  }

  function clearPressing() {
    var els = document.querySelectorAll(".card.pressing");
    for (var i = 0; i < els.length; i++) els[i].classList.remove("pressing");
  }

  document.addEventListener("pointerdown", function (ev) {
    if (ev.button !== undefined && ev.button !== 0) return;
    var t = ev.target && ev.target.closest ? ev.target.closest("a,button,.card") : null;
    if (!t || t.disabled) return;
    var x = ev.clientX, y = ev.clientY;
    if (!x && !y) { var r = t.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    ripple(x, y, t);
    sparks(x, y, 7);
    if (t.classList.contains("card")) t.classList.add("pressing");
  }, { passive: true, capture: true });
  document.addEventListener("pointerup", clearPressing, { passive: true, capture: true });
  document.addEventListener("pointercancel", clearPressing, { passive: true, capture: true });

  /* 결과 공개 축하 컨페티 · 약 1.5초 뒤 깔끔히 사라짐 */
  window.__fxConfetti = function () {
    var W = window.innerWidth, H = window.innerHeight;
    var cv = document.createElement("canvas");
    cv.id = "confettiCanvas";
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + "px";
    cv.style.height = H + "px";
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);
    var colors = ["#89CADC", "#89CADC", "#8F1216", "#14171A", "#89CADC", "#8F1216"];
    var parts = [];
    var ox = W / 2, oy = H * 0.44;
    for (var i = 0; i < 110; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 3 + Math.random() * 12;
      parts.push({
        x: ox + (Math.random() - 0.5) * 60, y: oy + (Math.random() - 0.5) * 40,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 4.5,
        w: 5 + Math.random() * 7, h: 8 + Math.random() * 9,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
        col: colors[i % colors.length], life: 0.9 + Math.random() * 0.5
      });
    }
    var t0 = performance.now();
    var dur = 1500;
    function frame(now) {
      var t = (now - t0) / 1000;
      var fade = Math.max(0, 1 - Math.max(0, (t - dur / 1000 + 0.45)) / 0.45);
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.vy += 0.32;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > H + 20) continue;
        ctx.save();
        ctx.globalAlpha = Math.min(1, fade * p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (now - t0 < dur) { requestAnimationFrame(frame); }
      else { ctx.clearRect(0, 0, W, H); if (cv.parentNode) cv.parentNode.removeChild(cv); }
    }
    requestAnimationFrame(frame);
  };
  if (window.__wantConfetti) { window.__wantConfetti = false; window.__fxConfetti(); }
})();


/* 결과 화면 '카드팩 개봉' 리빌 모션 (2026-12-25) + 2026-12-23 원본 이펙트 복원 (둘 다 레이어)
   · 0~0.55초: 01→06 스탬프 110ms 간격 순차 팝 → 0.8초 클라이맥스
   · 6:0 순수: 카드팩 컨페티 + 배지 광택 스윕 + 승리쪽 하이라이트 호흡
              + 원본 골드 크레스트(#fxCrest · '완벽 일치 · 6/6') + 원본 3연발 스파클 컨페티(#celebCanvas · 2.8초)
   · 5:1: 앰버 펄스 링 + 가벼운 경고 넛지 + 원본 혼합 번개(#mixFxOverlay .fx-bolt · .fx-mspark · .fx-flash) + fx-mix · fx-shake
   · 4:2·3:3: 크림슨 비네트 플래시 + 미세 화면 흔들림 + 빨간 ! 맥박 + 충돌선 펄스
              + 원본 혼합 번개(#mixFxOverlay .fx-bolt · .fx-mspark · .fx-flash) + fx-mix · fx-shake
   · 1.2초: 📥 01 결과 카드 저장 골드 실크 스윕
   · prefers-reduced-motion: 애니메이션 없이 최종 상태만(순수 크레스트는 정적 표시) · 소리·진동은 기존 토글 ON일 때만 */
(function () {
  "use strict";
  var GOLD = "#DFB454", SKY = "#89CADC", CREAM = "#FEFDE1", IVORY = "#FFF8DC";
  var GOLD_LA = "#D4A72C", WHITE = "#FFFFFF"; /* 2026-12-23 원본 playPure 팔레트 */
  var timers = [], rafs = [];
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var STAMP_GAP = 110;   /* 01→06 스탬프 간격 ms */
  var CLIMAX_MS = 800;   /* 0.8초 개봉 직후 티어 클라이맥스 */
  var CTA_MS = 1200;     /* 1.2초 저장 버튼 실크 스윕 */

  function $(id) { return document.getElementById(id); }
  function addTimer(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function addRaf(fn) { var id = requestAnimationFrame(fn); rafs.push(id); return id; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function reduced() { return !!(mq && mq.matches); }

  function clearAll() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    for (var j = 0; j < rafs.length; j++) cancelAnimationFrame(rafs[j]);
    timers = []; rafs = [];
    var cv = $("packConfettiCanvas"); if (cv && cv.parentNode) cv.parentNode.removeChild(cv);
    var cv0 = $("celebCanvas"); if (cv0 && cv0.parentNode) cv0.parentNode.removeChild(cv0);
    var vg = $("packVignette"); if (vg && vg.parentNode) vg.parentNode.removeChild(vg);
    var ov = $("mixFxOverlay"); if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    var cr = $("fxCrest"); if (cr && cr.parentNode) cr.parentNode.removeChild(cr);
    var sr = $("screen-result");
    if (sr) sr.classList.remove("pack-open", "fx-pack-top", "fx-pack-warn", "fx-pack-danger", "fx-pack-shake", "fx-pure", "fx-pure-one", "fx-pure-two", "fx-mix", "fx-shake");
    var tb = $("tierBanner"); if (tb) tb.classList.remove("pack-pending", "pack-reveal");
    var bd = $("tierBadge"); if (bd) bd.classList.remove("fx-badge-sheen");
    var sf = $("resSpotFig"); if (sf) sf.classList.remove("fx-breathe");
    var stamps = document.querySelectorAll("#screen-result .score-strip .sc");
    for (var s = 0; s < stamps.length; s++) { stamps[s].classList.remove("pack-stamp"); stamps[s].style.removeProperty("--pack-delay"); }
    var btn = $("resultPhotoSaveBtn"); if (btn) btn.classList.remove("fx-cta-sheen");
    var btn17 = $("r17SavePhotosBtn"); if (btn17) btn17.classList.remove("fx-cta-sheen");
    var rt = $("resTitle"); if (rt) rt.classList.remove("fx-pop");
  }

  function playSound(kind, tier) {
    try { if (typeof window.__playResultSound === "function") window.__playResultSound(kind, tier); } catch (e) {}
  }

  /* ── 2026-12-23 원본 · 골드 크레스트 배지 — 결과가 순수일 때만 (reduced-motion에서도 정적으로 표시) ── */
  function setCrest(kind) {
    var rt = $("resTitle");
    if (!rt) return;
    var old = $("fxCrest");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (kind !== "pure-one" && kind !== "pure-two") return;
    var b = document.createElement("div");
    b.id = "fxCrest";
    b.className = "fx-crest " + (kind === "pure-one" ? "one" : "two");
    b.innerHTML = '<span class="fx-crest-star" aria-hidden="true">★</span><span>완벽 일치 · 6/6</span>';
    if (rt.insertAdjacentElement) rt.insertAdjacentElement("afterend", b);
    else if (rt.parentNode) rt.parentNode.insertBefore(b, rt.nextSibling);
  }

  /* ── 2026-12-23 원본 · 순수 결과: 골드·스카이·크림 리본 + 스파클 컨페티 (3연발 · 약 2.8초 · #celebCanvas) ── */
  function playPure(kind) {
    var W = window.innerWidth, H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cv = document.createElement("canvas");
    cv.id = "celebCanvas";
    cv.width = Math.max(1, Math.round(W * dpr));
    cv.height = Math.max(1, Math.round(H * dpr));
    cv.style.width = W + "px"; cv.style.height = H + "px";
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d");
    if (!ctx) { if (cv.parentNode) cv.parentNode.removeChild(cv); return; }
    ctx.scale(dpr, dpr);

    var pal = kind === "pure-one"
      ? [SKY, SKY, GOLD_LA, GOLD_LA, CREAM, WHITE]
      : [GOLD_LA, GOLD_LA, CREAM, CREAM, WHITE, SKY];
    var parts = [];

    function burst(x, y, n, a0, a1, spMin, spMax, spread, delay) {
      for (var i = 0; i < n; i++) {
        var ang = a0 + (a1 - a0) * Math.random();
        var sp = spMin + Math.random() * (spMax - spMin);
        var spark = Math.random() < 0.34;
        parts.push({
          x: x + (Math.random() - 0.5) * spread,
          y: y + (Math.random() - 0.5) * spread * 0.5,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          w: spark ? 3.2 + Math.random() * 2.6 : 5 + Math.random() * 5.5,
          h: spark ? 3.2 + Math.random() * 2.6 : 10 + Math.random() * 9,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 9.5,
          sway: Math.random() * Math.PI * 2,
          swayAmp: 18 + Math.random() * 42,
          spark: spark,
          col: pal[i % pal.length],
          delay: delay,
          life: 2.1 + Math.random() * 0.6
        });
      }
    }

    /* 1차: 타이틀 위 중앙 폭발 / 2·3차: 좌우 사이드 캐논 */
    burst(W * 0.5, H * 0.23, 62, -Math.PI * 0.96, -Math.PI * 0.04, 230, 640, 76, 0);
    burst(W * 0.5, H * 0.2, 16, -Math.PI, Math.PI, 90, 220, 30, 0.05);
    burst(-8, H * 0.66, 28, -Math.PI * 0.36, -Math.PI * 0.14, 520, 900, 10, 0.3);
    burst(W + 8, H * 0.66, 28, -Math.PI * 0.86, -Math.PI * 0.64, 520, 900, 10, 0.56);

    var DUR = 2800;
    var t0 = performance.now();
    var last = t0;
    var done = false;

    function frame(now) {
      if (done) return;
      var t = now - t0;
      var dt = Math.min(0.034, Math.max(0, (now - last) / 1000));
      last = now;
      ctx.clearRect(0, 0, W, H);
      var fade = Math.min(1, Math.max(0, (DUR - t) / 460));
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var age = t / 1000 - p.delay;
        if (age < 0 || age > p.life) continue;
        var hDrag = Math.pow(0.15, dt);
        var vDrag = Math.pow(0.42, dt);
        p.vx *= hDrag;
        p.vy = p.vy * vDrag + 640 * dt;
        p.x += (p.vx + Math.cos(p.sway + age * 5.2) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        var a = fade * Math.min(1, age / 0.06) * Math.min(1, Math.max(0, (p.life - age) / 0.55));
        if (a <= 0) continue;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        if (p.spark) {
          var gl = p.w * (0.78 + 0.3 * Math.sin(age * 9 + p.sway));
          ctx.rotate(p.rot * 0.35);
          ctx.fillStyle = p.col;
          ctx.shadowColor = p.col;
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.moveTo(0, -gl * 2.1); ctx.lineTo(gl * 0.42, -gl * 0.42);
          ctx.lineTo(gl * 2.1, 0); ctx.lineTo(gl * 0.42, gl * 0.42);
          ctx.lineTo(0, gl * 2.1); ctx.lineTo(-gl * 0.42, gl * 0.42);
          ctx.lineTo(-gl * 2.1, 0); ctx.lineTo(-gl * 0.42, -gl * 0.42);
          ctx.closePath(); ctx.fill();
        } else {
          var flip = Math.cos(p.rot * 1.6 + p.sway);
          ctx.rotate(p.rot * 0.32);
          ctx.scale(Math.max(0.22, Math.abs(flip)), 1);
          ctx.fillStyle = p.col;
          ctx.shadowColor = p.col === WHITE ? "rgba(212,167,44,.85)" : "rgba(212,167,44,.55)";
          ctx.shadowBlur = 6;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.shadowBlur = 0;
          ctx.fillStyle = "rgba(255,255,255,.55)";
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w * 0.34, p.h);
        }
        ctx.restore();
      }
      if (t < DUR) addRaf(frame);
      else { done = true; ctx.clearRect(0, 0, W, H); if (cv.parentNode) cv.parentNode.removeChild(cv); }
    }
    addRaf(frame);
  }

  /* ── 2026-12-23 원본 · 혼합 결과: 번개 줄기 3연속 + 스톰 스트로브 + 붉은 경고 (#mixFxOverlay) ── */
  function jagPoints(x0, y0, x1, y1, segs, jit) {
    var dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var pts = [[x0, y0]];
    for (var i = 1; i < segs; i++) {
      var t = i / segs;
      var off = (Math.random() - 0.5) * 2 * jit * Math.sin(Math.PI * t);
      pts.push([x0 + dx * t + nx * off, y0 + dy * t + ny * off]);
    }
    pts.push([x1, y1]);
    return pts;
  }
  function ptsToD(pts) {
    var out = "";
    for (var i = 0; i < pts.length; i++) out += (i ? "L" : "M") + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
    return out;
  }
  function branchD(pts, frac, len, sign) {
    var i0 = Math.max(1, Math.round(pts.length * frac));
    var p0 = pts[i0] || pts[pts.length - 2];
    var p1 = pts[i0 + 1] || pts[pts.length - 1];
    var base = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + sign * rnd(0.42, 0.95);
    var ex = p0[0] + Math.cos(base) * len, ey = p0[1] + Math.sin(base) * len;
    return ptsToD(jagPoints(p0[0], p0[1], ex, ey, 4, len * 0.2));
  }
  function boltMarkup(spec) {
    var main = jagPoints(spec.x0, spec.y0, spec.x1, spec.y1, spec.segs, spec.jit);
    var d = ptsToD(main);
    var d2 = d + " " + branchD(main, 0.34, spec.branch, 1) + " " + branchD(main, 0.58, spec.branch * 0.72, -1);
    /* 2026-12-25 60fps: feGaussianBlur 필터 제거 → 다중 반투명 벡터 스트로크 레이어로 동일한 발광(블러 0개) */
    return '<g class="fx-bolt">'
      + '<path d="' + d2 + '" fill="none" stroke="#8F1216" stroke-width="26" stroke-linejoin="miter" stroke-linecap="round" opacity=".22"/>'
      + '<path d="' + d2 + '" fill="none" stroke="#D94848" stroke-width="15" stroke-linejoin="miter" stroke-linecap="round" opacity=".45"/>'
      + '<path d="' + d2 + '" fill="none" stroke="#FACC15" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round" opacity=".95"/>'
      + '<path d="' + d2 + '" fill="none" stroke="#FFF9DB" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'
      + '</g>';
  }
  function pulseEnv(t, pulses) {
    var env = 0;
    for (var i = 0; i < pulses.length; i++) {
      var s = pulses[i][0], e = pulses[i][1];
      if (t >= s && t <= e) {
        var p = (t - s) / (e - s);
        /* 날렵하게: 8% 만에 번쩍 → 42% 까지 유지 → 빠르게 사라짐 */
        var v = p < 0.08 ? p / 0.08 : (p < 0.42 ? 1 : Math.max(0, (1 - p) / 0.58));
        if (v > env) env = v;
      }
    }
    return env;
  }

  function playMixed() {
    var W = Math.max(1, window.innerWidth), H = Math.max(1, window.innerHeight);
    var ov = document.createElement("div");
    ov.id = "mixFxOverlay";
    ov.setAttribute("aria-hidden", "true");

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cv = document.createElement("canvas");
    cv.className = "fx-mspark";
    cv.width = Math.max(1, Math.round(W * dpr));
    cv.height = Math.max(1, Math.round(H * dpr));
    cv.style.width = W + "px"; cv.style.height = H + "px";
    ov.appendChild(cv);

    var specs = [
      { x0: 334, y0: -24, x1: 122, y1: 556, segs: 11, jit: 40, branch: 96 },
      { x0: 46, y0: -18, x1: 270, y1: 436, segs: 10, jit: 34, branch: 84 },
      { x0: 404, y0: 92, x1: 196, y1: 620, segs: 12, jit: 42, branch: 104 }
    ];
    var wrap = document.createElement("div");
    wrap.innerHTML = '<div class="fx-flash"></div>'
      + '<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'
      + specs.map(boltMarkup).join("") + ""
      + '</svg>';
    while (wrap.firstChild) ov.appendChild(wrap.firstChild);
    document.body.appendChild(ov);

    var flash = ov.querySelector(".fx-flash");
    var boltEls = ov.querySelectorAll(".fx-bolt");
    /* 2026-12-25: 번개 애니메이션을 더 날렵하게 (짧은 번쩍 → 빠른 소멸) */
    var schedule = [
      [[0.0, 0.16], [0.19, 0.34]],
      [[0.14, 0.30], [0.33, 0.48]],
      [[0.31, 0.47], [0.50, 0.66]]
    ];

    /* 낙하 불꽃 스파크 */
    var cctx = cv.getContext("2d");
    if (!cctx) return;
    cctx.scale(dpr, dpr);
    var sxk = W / 390, syk = H / 844;
    var sparks = [];
    for (var i = 0; i < 34; i++) {
      var src = specs[i % 3];
      sparks.push({
        x: (src.x0 + (src.x1 - src.x0) * rnd(0.05, 0.72)) * sxk,
        y: (src.y0 + (src.y1 - src.y0) * rnd(0.05, 0.6)) * syk,
        vx: rnd(-80, 80), vy: rnd(70, 280),
        len: rnd(7, 20), w: rnd(1.2, 2.6),
        col: i % 3 === 0 ? "#FACC15" : (i % 3 === 1 ? "#FFF8D6" : "#D94848"),
        delay: rnd(0.02, 0.62), life: rnd(0.28, 0.6)
      });
    }

    var T0 = performance.now();
    var last = T0;
    var DUR = 0.86;
    var done = false;
    function frame(now) {
      if (done) return;
      var t = (now - T0) / 1000;
      var dt = Math.min(0.034, Math.max(0, (now - last) / 1000));
      last = now;
      var maxEnv = 0;
      for (var b = 0; b < boltEls.length; b++) {
        var env = pulseEnv(t, schedule[b]);
        boltEls[b].style.opacity = env.toFixed(3);
        if (env > maxEnv) maxEnv = env;
      }
      flash.style.opacity = ((t < 0.78 ? maxEnv : 0) * 0.92).toFixed(3);
      cctx.clearRect(0, 0, W, H);
      for (var s = 0; s < sparks.length; s++) {
        var sp = sparks[s];
        var age = t - sp.delay;
        if (age < 0 || age > sp.life) continue;
        sp.vy += 520 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        var a = Math.min(1, age / 0.05) * Math.max(0, 1 - age / sp.life);
        cctx.globalAlpha = a * 0.9;
        cctx.strokeStyle = sp.col;
        cctx.lineWidth = sp.w;
        cctx.lineCap = "round";
        cctx.beginPath();
        cctx.moveTo(sp.x, sp.y);
        cctx.lineTo(sp.x - sp.vx * 0.02, sp.y - sp.vy * 0.02 - sp.len * 0.25);
        cctx.stroke();
      }
      cctx.globalAlpha = 1;
      if (t < DUR) addRaf(frame);
      else { done = true; if (ov.parentNode) ov.parentNode.removeChild(ov); }
    }
    addRaf(frame);
  }

  /* ── 2026-12-25 카드팩 · 6:0 순수: 가벼운 캔버스 컨페티 (골드 + 스카이/아이보리) ── */
  function playTopConfetti(kind) {
    var W = window.innerWidth || 390, H = window.innerHeight || 844;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cv = document.createElement("canvas");
    cv.id = "packConfettiCanvas";
    cv.width = Math.max(1, Math.round(W * dpr));
    cv.height = Math.max(1, Math.round(H * dpr));
    cv.style.width = W + "px"; cv.style.height = H + "px";
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d");
    if (!ctx) { if (cv.parentNode) cv.parentNode.removeChild(cv); return; }
    ctx.scale(dpr, dpr);
    var pal = kind === "pure-one"
      ? [SKY, SKY, GOLD, GOLD, CREAM, IVORY]
      : [GOLD, GOLD, CREAM, IVORY, SKY, GOLD];
    var parts = [];
    var ox = W * 0.5, oy = H * 0.4;
    for (var i = 0; i < 96; i++) {
      var ang = -Math.PI * rnd(0.1, 0.9);
      var sp = rnd(240, 720);
      parts.push({
        x: ox + rnd(-40, 40), y: oy + rnd(-24, 18),
        vx: Math.cos(ang) * sp * rnd(0.6, 1.1), vy: Math.sin(ang) * sp * rnd(0.85, 1.15) - 60,
        w: rnd(4.5, 9), h: rnd(7, 15),
        rot: rnd(0, Math.PI * 2), vr: rnd(-6.5, 6.5),
        sway: rnd(0, Math.PI * 2), swayAmp: rnd(8, 22),
        col: pal[i % pal.length], life: rnd(1.0, 1.5)
      });
    }
    var DUR = 1500, T0 = performance.now(), last = T0, done = false;
    function frame(now) {
      if (done) return;
      var t = now - T0, dt = Math.min(0.034, Math.max(0, (now - last) / 1000));
      last = now;
      ctx.clearRect(0, 0, W, H);
      var fade = Math.max(0, Math.min(1, (DUR - t) / 380));
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i], age = t / 1000;
        if (age > p.life) continue;
        p.vx *= Math.pow(0.2, dt);
        p.vy = p.vy * Math.pow(0.5, dt) + 420 * dt;
        p.x += (p.vx + Math.cos(p.sway + age * 6) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        var a = fade * Math.min(1, age / 0.05) * Math.min(1, Math.max(0, (p.life - age) / 0.4));
        if (a <= 0 || p.y > H + 30) continue;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(Math.max(0.25, Math.abs(Math.cos(p.rot * 1.4 + p.sway))), 1);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (t < DUR) addRaf(frame);
      else { done = true; ctx.clearRect(0, 0, W, H); if (cv.parentNode) cv.parentNode.removeChild(cv); }
    }
    addRaf(frame);
  }

  /* ── 4:2·3:3 치명적 충돌: 크림슨 비네트 플래시 ── */
  function playVignette() {
    var old = $("packVignette"); if (old && old.parentNode) old.parentNode.removeChild(old);
    var vg = document.createElement("div");
    vg.id = "packVignette";
    vg.setAttribute("aria-hidden", "true");
    document.body.appendChild(vg);
    addTimer(function () { if (vg.parentNode) vg.parentNode.removeChild(vg); }, 700);
  }

  function ctaSheen() {
    var b = $("r17SavePhotosBtn") || $("resultPhotoSaveBtn"); if (!b) return;
    b.classList.remove("fx-cta-sheen");
    void b.offsetWidth;
    b.classList.add("fx-cta-sheen");
    addTimer(function () { b.classList.remove("fx-cta-sheen"); }, 1250);
  }

  function climax(kind, tier, meta) {
    /* r17 (2026-12-29) — 번개·축하 복원: 혼합형=번개(playMixed), 순수형=컨페티(playPure·playTopConfetti)+크레스트(setCrest),
       4:2·3:3=비네트(playVignette). reduced-motion 에서도 핵심 연출(번개·축하·도장)은 재생하고 화면 떨림(shake)만 생략한다. */
    var sr = $("screen-result");
    var tb = $("tierBanner");
    if (tb) { tb.classList.remove("pack-pending"); tb.classList.add("pack-reveal"); }
    if (sr) sr.classList.add("fx-pack-" + tier);
    if (meta.sound !== false) playSound(kind, tier);
    var rt = $("resTitle");
    if (tier === "top") {
      var bd = $("tierBadge");
      var sf = $("resSpotFig");
      if (sr) sr.classList.add("fx-pure", kind === "pure-one" ? "fx-pure-one" : "fx-pure-two");
      if (rt) rt.classList.add("fx-pop");
      if (bd) { bd.classList.remove("fx-badge-sheen"); void bd.offsetWidth; bd.classList.add("fx-badge-sheen"); }
      if (sf) sf.classList.add("fx-breathe");
      playTopConfetti(kind);   /* 카드팩 컨페티 */
      setCrest(kind);          /* ★ 완벽 일치 · 6/6 */
      playPure(kind);          /* 3연발 스파클 컨페티 (#celebCanvas) */
    } else if (tier === "warn") {
      /* 5:1 — 혼합 번개 + 앰버 펄스(아래 mixed 공통) */
    } else {
      if (kind !== "mixed") { if (sr) { sr.classList.remove("fx-pack-shake"); void sr.offsetWidth; sr.classList.add("fx-pack-shake"); } }
      playVignette();          /* 4:2·3:3 크림슨 비네트 플래시 */
    }
    if (kind === "mixed") {
      if (sr) {
        sr.classList.remove("fx-mix", "fx-shake");
        void sr.offsetWidth;
        sr.classList.add("fx-mix");
        if (!reduced()) sr.classList.add("fx-shake");   /* r17: reduced-motion 에서는 떨림만 생략 */
      }
      playMixed();             /* 번개 3연속 + 스톰 스트로브 (#mixFxOverlay .fx-bolt · .fx-mspark · .fx-flash) */
      addTimer(function () { if (sr) sr.classList.remove("fx-mix", "fx-shake"); }, 2700);
    }
    addTimer(function () {
      if (sr) sr.classList.remove("fx-pure", "fx-pure-one", "fx-pure-two", "fx-pack-shake", "fx-pack-top", "fx-pack-warn", "fx-pack-danger");
      if (rt) rt.classList.remove("fx-pop");
      var bd2 = $("tierBadge"); if (bd2) bd2.classList.remove("fx-badge-sheen");
      var sf2 = $("resSpotFig"); if (sf2) sf2.classList.remove("fx-breathe");
    }, 3600);
  }

  window.__fxResult = function (kind, meta) {
    meta = meta || {};
    var tier = meta.tier || (kind === "mixed" ? "danger" : "top");
    try { clearAll(); } catch (e) {}
    try { void document.body.offsetWidth; } catch (e) {}
    /* r17 — prefers-reduced-motion 에서도 도장(pack-stamp)·번개·축하 연출은 재생 (조기 return 제거 · 떨림만 climax 에서 생략) */
    var stamps = document.querySelectorAll("#screen-result .score-strip .sc");
    for (var i = 0; i < stamps.length; i++) {
      stamps[i].style.setProperty("--pack-delay", (i * STAMP_GAP) + "ms");
      stamps[i].classList.add("pack-stamp");
    }
    var sr = $("screen-result");
    if (sr) sr.classList.add("pack-open");
    var tb = $("tierBanner");
    if (tb) tb.classList.add("pack-pending");
    addTimer(function () { climax(kind, tier, meta); }, CLIMAX_MS);
    addTimer(function () { ctaSheen(); }, CTA_MS);
  };

  if (window.__wantResultFx) {
    var pending = window.__wantResultFx;
    window.__wantResultFx = null;
    try {
      if (typeof pending === "string") window.__fxResult(pending, { tier: pending === "mixed" ? "danger" : "top" });
      else if (pending && pending.kind) window.__fxResult(pending.kind, pending.meta || {});
    } catch (e) {}
  }
})();


(function(){
  function ev(name, params){
    try { if (typeof window.__8tEv === 'function') window.__8tEv(name, params); else if (typeof gtag === 'function') gtag('event', name, params || {}); } catch(e){}
  }
  document.addEventListener('click', function(e){
    var el = e.target.closest('a,button');
    if(!el) return;
    if(el.id === 'startBtn'){ ev('check_start', { page: 'check' }); return; }
    var href = el.getAttribute('href') || '';
    if(!href) return;
    var recCoach = el.getAttribute('data-rec-coach');
    if(recCoach) ev('rec_video_click', { page: 'check', type: el.getAttribute('data-rec-type') || '', coach: recCoach, ep: el.getAttribute('data-rec-ep') || '' });
    if(href.indexOf('8tongolf-swing-guide-4p.pdf') > -1 || href.indexOf('8tongolf-bio/pdf.html') > -1) ev('pdf_download', { page: 'check', loc: el.getAttribute('data-loc') || 'top' });
    else if(href.indexOf('open.kakao.com') > -1) ev('lesson_kakao', { page: 'check', loc: el.id || el.getAttribute('data-loc') || (el.classList.contains('sb-kakao') ? 'banner' : el.classList.contains('cta-btn') ? 'cta' : 'inline') });
    else if(href.indexOf('youtube.com') > -1) ev('youtube', { page: 'check' });
    else if(href.indexOf('instagram.com') > -1) ev('social_instagram', { page: 'check' });
    /* r21 (#20) UTM 유입별 전환 추적 — kakao_cta_click · pdf_save (utm_source 는 __8tEv 가 자동 병합) */
    if(href.indexOf('open.kakao.com') > -1) ev('kakao_cta_click', { page: 'check', loc: el.id || el.getAttribute('data-loc') || (el.classList.contains('sb-kakao') ? 'banner' : el.classList.contains('cta-btn') ? 'cta' : 'inline') });
    if(href.indexOf('.pdf') > -1 || href.indexOf('pdf.html') > -1) ev('pdf_save', { page: 'check', loc: el.getAttribute('data-loc') || el.id || 'top' });
  }, {passive:true});
  var resEl = document.getElementById('screen-result');
  if(resEl && window.MutationObserver){
    var fired = false;
    new MutationObserver(function(){
      if(!resEl.hidden && !fired){
        fired = true;
        var titleEl = document.getElementById('resTitle');
        ev('check_complete', { page: 'check', result_title: titleEl ? titleEl.textContent.trim().slice(0,60) : '' });
      } else if(resEl.hidden){
        fired = false;
      }
    }).observe(resEl, { attributes: true, attributeFilter: ['hidden'] });
  }
})();


(function(){
  function applyBlurBg(){
    document.querySelectorAll('.cards .card-shot').forEach(function(box){
      var img = box.querySelector('img');
      if(img && img.getAttribute('src')){
        box.style.setProperty('--shot-bg', 'url("' + (img.src || img.getAttribute('src')) + '")');
      }
    });
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', applyBlurBg);
  } else {
    applyBlurBg();
  }
  new MutationObserver(applyBlurBg).observe(document.documentElement, {childList:true, subtree:true});
})();


(function(){
  var picked = {};
  function syncMixedNote(){
    var mn = document.getElementById('mixedNote');
    var rt = document.getElementById('resTitle');
    var rb = document.getElementById('resBody');
    if(!mn) return;
    var titleNow = ((rt && rt.textContent) || '');
    var isMixed = titleNow.indexOf('혼합') !== -1;
    mn.style.display = isMixed ? 'block' : 'none';
  }
  function getResultSummary(){
    var rt = document.getElementById('resTitle');
    var title = rt ? rt.textContent.replace(/\s+/g, ' ').trim() : '';
    var code = '';
    try {
      var hash = (location.hash || '').replace(/^#/, '');
      if(hash && /^[12]{6}$/.test(hash)) code = hash;
    } catch(e){}
    if(!code){
      var sels = Array.from(document.querySelectorAll('#selList .sel-row, #selList button, #selList li'));
      var digits = sels.map(function(el){
        var t = el.textContent || '';
        if(t.indexOf('1번') !== -1 || t.indexOf('원플레인') !== -1) return '1';
        if(t.indexOf('2번') !== -1 || t.indexOf('투플레인') !== -1) return '2';
        return '';
      }).filter(Boolean);
      if(digits.length === 6) code = digits.join('');
    }
    return { title: title, code: code };
  }
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('#confuseChips .c-chip');
    if(b){
      var k = b.getAttribute('data-st');
      picked[k] = !picked[k];
      var isMix = b.getAttribute('data-is-mix') === '1';
      if(picked[k]){
        b.style.background = '#14171A';
        b.style.color = '#FEFDE1';
        b.style.borderColor = '#14171A';
      } else if(isMix){
        b.style.background = '#FEFDE1';
        b.style.color = '#14171A';
        b.style.borderColor = '#8F1216';
      } else {
        b.style.background = '#FFFFFF';
        b.style.color = '#14171A';
        b.style.borderColor = '#DCD6C8';
      }
      var qb = document.getElementById('lessonQuickBtn');
      var qh = document.getElementById('lessonQuickHint');
      var sel = Object.keys(picked).filter(function(x){ return picked[x]; });
      if(qb){
        var ql = document.getElementById('lessonQuickLabel');
        var qtxt = sel.length
          ? '선택한 ' + sel.length + '개 단계로 1:1 레슨 바로 문의'
          : '1:1 레슨 카카오톡 오픈채팅 바로 문의';
        if (ql) { ql.textContent = qtxt; } else { qb.textContent = qtxt; }
      }
      if(qh){
        qh.textContent = sel.length
          ? '선택됨: ' + sel.join(', ') + ' · 카톡이 열리면 채팅창 꾹 눌러 ‘붙여넣기’ → 내 진단 결과 그대로 전송됩니다'
          : '카톡이 열리면 채팅창 꾹 눌러 ‘붙여넣기’ → 내 진단 결과 그대로 전송됩니다';
      }
      return;
    }
    var ka = e.target && e.target.closest && e.target.closest('a[href*="open.kakao.com"]');
    if(ka){
      var kaMsg = '';
      try {
        var rs = getResultSummary();
        if (!rs || !rs.code) return;
        var conf = Object.keys(picked).filter(function(k){ return picked[k]; });
        var label = rs.code ? ('8TG-' + rs.code + ' · ' + rs.title) : rs.title;
        var pat = '';
        (function(code){
          var runs=[], i=0;
          while(i<code.length){ var j=i; while(j+1<code.length && code.charAt(j+1)===code.charAt(i)) j++;
            runs.push((i===j ? (i+1)+'번' : (((j-i+1)===2) ? (i+1)+'·'+(j+1)+'번' : (i+1)+'~'+(j+1)+'번')) + (code.charAt(i)==='1' ? ' 원플' : ' 투플')); i=j+1; }
          pat = (runs.length===1 && /^[12]{6}$/.test(code)) ? ('6단계 모두 ' + (code.charAt(0)==='1' ? '원플' : '투플')) : runs.join(', ');
        })(rs.code);
        var oCnt = (rs.code.match(/1/g) || []).length, tCnt = 6 - oCnt;
        var tName = oCnt === 6 ? '순수 원플레인' : (oCnt === 0 ? '순수 투플레인' : '혼합형');
        /* r21 (#2) 결과 화면 카톡 상담 버튼 → [타입 · 원플 X/투플 Y] 인사 문장 자동 복사 */
        kaMsg = '안녕하세요, 방금 8초 진단에서 [' + tName + ' · 원플 ' + oCnt + '/투플 ' + tCnt + '] 나왔어요!';
      } catch(err){}
      try { e.preventDefault(); } catch (errP) {}
      if (kaMsg) {
        /* iOS 인앱 브라우저 대비: 동기 폴백 복사 먼저 → 비동기 Clipboard API 병렬 → 180ms 뒤 이동 */
        try {
          var kta = document.createElement('textarea');
          kta.value = kaMsg; kta.setAttribute('readonly', '');
          kta.style.position = 'fixed'; kta.style.top = '0'; kta.style.left = '-9999px'; kta.style.opacity = '0';
          document.body.appendChild(kta);
          try { kta.focus(); kta.select(); kta.setSelectionRange(0, 99999); document.execCommand('copy'); } catch (errC) {}
          document.body.removeChild(kta);
        } catch (errT) {}
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(kaMsg).catch(function(){}); } catch (errN) {}
        try {
          var kt = document.getElementById('toast');
          if (kt) {
            kt.textContent = '결과 문장 복사됨 · 카톡에 붙여넣기!';
            kt.classList.add('show');
            clearTimeout(window.__kaToastTimer);
            window.__kaToastTimer = setTimeout(function () { kt.classList.remove('show'); }, 2800);
          }
        } catch (errTo) {}
      }
      setTimeout(function () {
        try {
          var kaInApp = /Instagram|KAKAOTALK|FBAN|FBAV|FB_IAB|Line|NAVER|TikTok|musical_ly|Bytedance|Threads/i.test(navigator.userAgent || '');
          if (ka.target === '_blank' && !kaInApp) {
            var kw = window.open(ka.href, '_blank');
            if (kw) { try { kw.opener = null; } catch (errO) {} return; }
          }
          window.location.href = ka.href;
        } catch (errG) { try { window.location.href = ka.href; } catch (errH) {} }
      }, 600); /* r21 #2 — 복사 토스트가 보이도록 600ms 뒤 오픈채팅 이동 */
      return;
    }
    var sb = e.target && e.target.closest && e.target.closest('#partnerShareBtn');
    if(sb){
      var rtEl = document.getElementById('resTitle');
      var myRes = rtEl ? (rtEl.textContent || '').replace(/\s+/g, ' ').trim() : '내 스윙 결과';
      if (!myRes || myRes === '진단 결과') myRes = '내 스윙 결과';
      var myCode = '';
      try { var mm = /[?&]r=([12]{6})(?:&|$)/.exec(location.search || ''); if (mm) myCode = mm[1]; } catch(err0){}
      if (!myCode) {
        var selRows = Array.prototype.slice.call(document.querySelectorAll('#selList .sel-row'));
        if (selRows.length === 6) {
          myCode = selRows.map(function(el){ return ((el.textContent || '').indexOf('원플레인') !== -1) ? '1' : '2'; }).join('');
        }
      }
      var myKind = (myRes.indexOf('혼합') !== -1) ? 'mixed' : ((myRes.indexOf('투플') !== -1) ? 'pure-two' : 'pure-one');
      var myPage = myKind === 'pure-one' ? 'r/pure-one.html' : (myKind === 'pure-two' ? 'r/pure-two.html' : 'r/mixed.html');
      var shareUrl = 'https://8tongolf.com/check/' + myPage + (myCode ? '?r=' + myCode + '&' : '?') + 'utm_source=kakao_share&utm_medium=referral';
      var shareTxt = '야, 나는 ' + myRes + ' 나왔는데 너는 원플이야 투플이야? 바로 공유가능!\n' + shareUrl;
      if(navigator.share){
        /* iOS 카카오톡 중복 OG 카드 방지 · url 필드를 빼고 shareTxt 안의 링크 1개만 전달 */
        navigator.share({ title: '8TONGOLF 8초 스윙 타입 자가진단', text: shareTxt }).catch(function(){});
      } else if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(shareTxt).then(function(){
          var st = document.getElementById('partnerShareTxt');
          if(st){
            st.textContent = '복사 완료! 카톡 단톡방에 붙여 넣으십시오';
            setTimeout(function(){ st.innerHTML = '동반자 스윙도 확인<br><span style="font-size:13.5px;color:#555046;font-weight:800;">너는 원플 나왔어? 투플 나왔어?</span>'; }, 2400);
          }
        }).catch(function(){});
      }
    }
  }, true);
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', syncMixedNote);
  } else { syncMixedNote(); }
  new MutationObserver(syncMixedNote).observe(document.documentElement, { childList: true, subtree: true, attributes: true });
})();


(function(){
  var showFront = false;
  function tick(){
    var boxes = document.querySelectorAll('.cards .card-shot.has-alt');
    if(!boxes.length) return;
    showFront = !showFront;
    boxes.forEach(function(box){
      box.classList.toggle('show-front', showFront);
      var pill = box.querySelector('.view-pill');
      if(pill) pill.textContent = showFront ? '정면' : '측면';
      var src = showFront ? box.getAttribute('data-front-src') : box.getAttribute('data-side-src');
      if(src) box.style.setProperty('--shot-bg', 'url("' + new URL(src, document.baseURI).href + '")');
    });
  }
  setInterval(tick, 2400);
})();


/* 2026-12-25 IMG_6801: 인트로 첫 화면에서 3모드·시작 버튼이 안 보일 때만 하단 스크롤 유도 알약을 띄운다.
   시작 버튼이 뷰포트에 들어오면 자동으로 사라짐(opacity 0 · pointer-events none). 인트로 밖에선 항상 숨김. */
(function(){
  var pill = document.getElementById('introScrollPill');
  var intro = document.getElementById('screen-intro');
  var startBtn = document.getElementById('startBtn');
  var modeGuide = document.getElementById('modeGuide');
  if(!pill || !intro) return;
  function sync(){
    if(intro.hidden){ pill.classList.remove('on'); return; }
    var vh = window.innerHeight || document.documentElement.clientHeight || 844;
    var show = true;
    if(startBtn){
      var r = startBtn.getBoundingClientRect();
      if(r.top < vh - 70 && r.bottom > 0) show = false;  /* 시작 버튼이 화면에 보이면 숨김 */
    }
    pill.classList.toggle('on', show);
  }
  var pillClicked = false;
  pill.addEventListener('click', function(){
    if (!pillClicked) { pillClicked = true; try { if (window.__8tEv) window.__8tEv('intro_scroll_pill_click', { page: 'check' }); } catch (e) {} }
    var target = modeGuide || startBtn || intro;
    try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    catch(e){ try { target.scrollIntoView(); } catch(e2){} }
  });
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  if(window.IntersectionObserver && startBtn){
    try { new IntersectionObserver(function(){ sync(); }, { threshold: 0.08 }).observe(startBtn); } catch(e){}
  }
  if(window.MutationObserver){
    try { new MutationObserver(sync).observe(intro, { attributes: true, attributeFilter: ['hidden'] }); } catch(e){}
  }
  setTimeout(sync, 60);
  window.addEventListener('load', function(){ setTimeout(sync, 120); });
})();


/* ══ PC 전용 UX (2026-12-25) — 모바일(<960px)에서는 완전히 비활성 ══
   #6 키보드 단축키(←/1 = A(왼쪽 카드) · →/2 = B(오른쪽 카드) · Esc/Backspace = 이전 단계/모달 닫기)
      [2026-12-27 UI UX Pro Max 시안] 슬롯(시각 위치) 기준으로 정정 · Enter/Space 진행은 하단 ux 스크립트에서 처리
   #9 결과 링크 복사 + 토스트  #10 단계 전환 페이드  #19 GA4 exception */
(function () {
  "use strict";
  var MQ = (window.matchMedia ? window.matchMedia("(min-width:960px)") : null);
  function isDk() { return !!(MQ && MQ.matches); }
  var MODALS = ["resultPhotoModal", "cardModal", "angleModal", "qrModal", "pwaModal", "stageModal", "lightboxModal"];
  function anyModalOpen() {
    for (var i = 0; i < MODALS.length; i++) {
      var m = document.getElementById(MODALS[i]);
      if (m && !m.hidden) return true;
    }
    return false;
  }
  function inField(t) {
    if (!t) return false;
    var tag = (t.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable === true;
  }
  function stepVisible() {
    var s = document.getElementById("screen-step");
    return !!(s && !s.hidden);
  }
  function pickSlot(idx) {
    var cards = document.querySelectorAll("#stepCards .card");
    var c = cards[idx];
    if (c) { c.click(); return true; }
    return false;
  }
  /* capture 단계에서 듣는다 → 기존 문서 버블 Escape 핸들러(모달 닫기)보다 먼저 판단 */
  document.addEventListener("keydown", function (ev) {
    if (!isDk()) return;
    if (ev.defaultPrevented) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (inField(ev.target)) return;
    if (anyModalOpen()) return;              /* 모달 안에서는 단축키 비활성 (Esc 닫기는 기존 핸들러가 처리) */
    if (!stepVisible()) return;
    var k = ev.key;
    if (k === "ArrowLeft" || k === "1") {
      if (ev.repeat) return;
      if (pickSlot(0)) ev.preventDefault();
    } else if (k === "ArrowRight" || k === "2") {
      if (ev.repeat) return;
      if (pickSlot(1)) ev.preventDefault();
    } else if (k === "Escape" || k === "Backspace") {
      var b = document.getElementById("backBtn");
      if (b) { ev.preventDefault(); b.click(); }
    }
  }, true);

  /* 결과 화면 2컬럼 래퍼 : 데스크톱에서만 DOM 재구성(모바일 DOM·픽셀 무변경)
     r-col-l = r-top + r-sum + r-body + r-foot (자연 세로 흐름 · 99px 공백 제거)
     r-col-r = r-photo + r-save (sticky 저장 카드) */
  (function () {
    var sec = document.getElementById("screen-result");
    if (!sec) return;
    function footEl() { return sec.querySelector(":scope > .site-foot"); }
    function make(rows) {
      var c = document.createElement("div");
      c.className = "dwrap " + rows;
      return c;
    }
    function applyCols() {
      var dk = isDk();
      var has = sec.classList.contains("dk-cols");
      if (dk && !has) {
        if (!sec.querySelector(".r-cols")) {
          var cols = make("r-cols"), colL = make("r-col-l"), colR = make("r-col-r"), sf = footEl();
          cols.appendChild(colL); cols.appendChild(colR);
          sec.insertBefore(cols, sf);
          ["r-top", "r-sum", "r-body", "r-foot"].forEach(function (c) { var el = sec.querySelector(":scope > ." + c); if (el) colL.appendChild(el); });
          ["r-photo", "r-save"].forEach(function (c) { var el = sec.querySelector(":scope > ." + c); if (el) colR.appendChild(el); });
          /* 2026-12-27 PC 결과 2컬럼 균형 : 1:1 레슨 안내 · 처음부터 다시 진단 → 오른쪽 컬럼(저장 옵션 더보기 아래) */
          var ctaBox = sec.querySelector("#lessonCtaBox"), resetRow = sec.querySelector(".reset-row");
          if (ctaBox && resetRow) { colR.appendChild(ctaBox); colR.appendChild(resetRow); }
        }
        sec.classList.add("dk-cols");
      } else if (!dk && has) {
        /* 2026-12-27 PC 전용 이동 복원 : 레슨 안내 · 다시 진단 → r-foot 원래 자리(첫 자식)로 */
        var rf0 = sec.querySelector(".r-foot");
        var cta0 = sec.querySelector("#lessonCtaBox"), rst0 = sec.querySelector(".reset-row");
        if (rf0 && cta0 && rst0 && cta0.parentElement !== rf0) {
          rf0.insertBefore(cta0, rf0.firstChild);
          rf0.insertBefore(rst0, cta0);
        }
        var sf2 = footEl();
        ["r-top", "r-sum", "r-photo", "r-body", "r-save", "r-foot"].forEach(function (c) {
          var el = sec.querySelector("." + c);
          if (el) sec.insertBefore(el, sf2);
        });
        var cw = sec.querySelector(".r-cols");
        if (cw) cw.remove();
        else {
          var cl = sec.querySelector(".r-col-l"), cr = sec.querySelector(".r-col-r");
          if (cl) cl.remove();
          if (cr) cr.remove();
        }
        sec.classList.remove("dk-cols");
      }
    }
    applyCols();
    if (MQ && MQ.addEventListener) MQ.addEventListener("change", applyCols);
  })();

  /* #10 단계 전환 : stepName 변경 감지 → 짧은 페이드 (reduced-motion 은 CSS 미디어로 자동 해제) */
  (function () {
    var nm = document.getElementById("stepName");
    var step = document.getElementById("screen-step");
    if (!nm || !step || !window.MutationObserver) return;
    var t = null;
    /* r18: PC 단계 전환 페이드(dk-step-in) 제거 — 다음 단계는 슬라이드·페이드 없이 안정 전환 */
    if (false) {
      var mo = new MutationObserver(function () { return; });
      mo.observe(nm, { childList: true, characterData: true, subtree: true });
    }
  })();

  /* #9 결과 링크 복사 + 토스트 */
  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    if (window.__dkToastTimer) clearTimeout(window.__dkToastTimer);
    window.__dkToastTimer = setTimeout(function () { el.classList.remove("show"); }, 2400);
  }
  function resultUrl() {
    var m = /[?&]r=([12]{6})/.exec(window.location.search || "");
    if (!m) return "https://8tongolf.com/check/";
    var code = m[1];
    var ones = (code.match(/1/g) || []).length;
    var page = ones === 6 ? "r/pure-one.html" : (ones === 0 ? "r/pure-two.html" : "r/mixed.html");
    return "https://8tongolf.com/check/" + page + "?r=" + code;
  }
  function copyText(txt) {
    function fallback() {
      var ok = false, ta = document.createElement("textarea");
      ta.value = txt; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "0"; ta.style.left = "-9999px"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      try { ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length); ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? "결과 링크를 복사했습니다." : "복사가 막혔습니다. 링크를 길게 눌러 복사하십시오.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast("결과 링크를 복사했습니다."); }, fallback);
    } else { fallback(); }
  }
  var cb = document.getElementById("dkCopyLinkBtn");
  if (cb) cb.addEventListener("click", function () { copyText(resultUrl()); });

  /* #19 GA4 경량 exception */
  function ex(desc) { try { if (typeof window.gtag === "function") window.gtag("event", "exception", { description: String(desc).slice(0, 140), fatal: false }); } catch (e) {} }
  window.addEventListener("error", function (e) {
    if (!e) return;
    var f = String(e.filename || "").split("/").pop();
    ex((e.message || "script error") + (f ? " @ " + f + ":" + (e.lineno || 0) : ""));
  });
  window.addEventListener("unhandledrejection", function (e) {
    var r = e && e.reason;
    ex("unhandledrejection: " + ((r && r.message) || r || ""));
  });
})();


/* ══ 2026-12-26 MASTER MERGE enhancement — result quick tools / 3 actions / share / redo ══ */
(function () {
  "use strict";
  var IS_EN = false;
  var T = {
    toastPat: IS_EN ? "Copied the 1-line summary." : "1줄 요약을 복사했습니다.",
    toastLink: IS_EN ? "Share link copied." : "공유용 짧은 링크를 복사했습니다.",
    toastShare: IS_EN ? "Result text and link copied · paste it in KakaoTalk." : "결과 문구와 링크를 복사했습니다 · 카톡에 붙여넣기",
    toastShareFail: IS_EN ? "Could not copy. Long-press to copy." : "복사가 되지 않았습니다. 길게 눌러 직접 복사하십시오."
  };
  function toast(msg) {
    var el = document.getElementById("toast"); if (!el) return;
    el.textContent = msg; el.classList.add("show");
    clearTimeout(window.__mmToastTimer);
    window.__mmToastTimer = setTimeout(function () { el.classList.remove("show"); }, 2800);
  }
  function copyText(t, okMsg) {
    function fallback() {
      var ok = false, ta = document.createElement("textarea");
      ta.value = t; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "0"; ta.style.left = "-9999px"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      try { ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? okMsg : T.toastShareFail);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { toast(okMsg); }, fallback);
    } else { fallback(); }
  }
  function codeFromDom() {
    var m = /[?&]r=([12]{6})(?:&|$)/.exec(location.search || "");
    if (m) return m[1];
    var chips = document.querySelectorAll("#selList .sel-row .rchip");
    if (chips && chips.length === 6) {
      var s = "";
      for (var i = 0; i < 6; i++) {
        if (chips[i].classList.contains("one")) s += "1";
        else if (chips[i].classList.contains("two")) s += "2";
      }
      if (/^[12]{6}$/.test(s)) return s;
    }
    return "";
  }
  function patternLine(code) {
    if (!code || !/^[12]{6}$/.test(code)) return "";
    var runs = [], i = 0;
    while (i < code.length) {
      var j = i;
      while (j + 1 < code.length && code.charAt(j + 1) === code.charAt(i)) j++;
      var len = j - i + 1;
      var lab = code.charAt(i) === "1" ? (IS_EN ? "One plane" : "원플") : (IS_EN ? "Two plane" : "투플");
      var idx;
      if (IS_EN) idx = (len === 1 ? ("Step " + (i + 1)) : ("Steps " + (i + 1) + "\u2013" + (j + 1)));
      else idx = (len === 1 ? ((i + 1) + "번") : (len === 2 ? ((i + 1) + "\u00b7" + (j + 1) + "번") : ((i + 1) + "~" + (j + 1) + "번")));
      runs.push(idx + " " + lab);
      i = j + 1;
    }
    if (runs.length === 1) return IS_EN ? ("All 6 steps " + (code.charAt(0) === "1" ? "One plane" : "Two plane")) : ("6단계 모두 " + (code.charAt(0) === "1" ? "원플" : "투플"));
    return runs.join(", ");
  }
  function shortUrl(code) {
    var base = location.origin + location.pathname;
    if (!/\/$/.test(base)) base = base.replace(/\/[^\/]*$/, "/");
    return base + "?r=" + code;
  }
  function slugOf(kind, o, t) {
    if (IS_EN) {
      if (kind === "pure-one") return "Pure_One_6of6";
      if (kind === "pure-two") return "Pure_Two_6of6";
      return "Mixed_One" + o + "_Two" + t;
    }
    if (kind === "pure-one") return "순수원플레인_6";
    if (kind === "pure-two") return "순수투플레인_6";
    return "혼합형_원플" + o + "투플" + t;
  }
  var IN_APP = /Instagram|TikTok|musical_ly|Bytedance|FBAN|FBAV|FB_IAB|Line|NAVER|KAKAOTALK|Threads/i.test(navigator.userAgent || "");
  var STATE = { code: "", o: 0, t: 0, kind: "mixed" };

  function enhance() {
    var code = codeFromDom(); if (!code) return;
    var o = 0, t = 0;
    for (var i = 0; i < 6; i++) { if (code.charAt(i) === "1") o++; else t++; }
    var kind = o === 6 ? "pure-one" : (o === 0 ? "pure-two" : "mixed");
    STATE = { code: code, o: o, t: t, kind: kind };
    var pat = patternLine(code);
    var pe = document.getElementById("resPatternText"); if (pe) pe.textContent = pat;
    var se = document.getElementById("resShortLinkText"); if (se) se.textContent = "8tongolf.com/check"; /* 2026-12-27: ?r= 코드 노출 제거 */
    var sl = slugOf(kind, o, t);
    var pdf = document.getElementById("resPdfBtn"); if (pdf) pdf.setAttribute("download", "8TONGOLF_" + sl + (IS_EN ? ".pdf" : ".pdf"));
    var sub = document.getElementById("resMainSaveSub");
    if (sub) sub.textContent = IS_EN ? ("Summary + Fix guide \u00b7 " + "8TONGOLF_" + sl + "_summary.png")
                                     : ("요약 + 교정 처방 \u00b7 2장 \u00b7 8TONGOLF_" + sl + "_요약.png");
    var evs = document.getElementById("resEvidenceSub");
    if (evs) {
      if (IS_EN) evs.textContent = (kind === "mixed" ? ("Mixed steps: " + (6 - Math.max(o, t) === 1 ? "1 step" : (6 - Math.max(o, t)) + " steps")) : "Practice \u00b7 step by step");
      else evs.textContent = (kind === "mixed" ? ("섞인 " + (6 - Math.max(o, t)) + "단계 \u00b7 단계별 이유") : "연습법 \u00b7 단계별 근거");
    }
    var fb = document.getElementById("friendBar");
    document.body.classList.toggle("viewing-friend", !!fb);
    var fs = document.getElementById("friendCtaSticky");
    if (fs) fs.hidden = !fb;
  }
  window.__8tResEnhance = function () { try { enhance(); } catch (e) {} };

  function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener("click", fn); }

  /* [1] 내 스윙 카드 저장(통합) → 카드 2장 저장 핸들러 — r4: 상단 저장 · 하단 고정 빨간 저장 바 · STEP BY STEP 아래 저장 모두 같은 경로 */
  function triggerSaveBothCards() {
    /* r17 — 하단 고정 바·‘내 스윙 카드 저장’ 모두 📸 결과 사진 저장과 같은 안전 핸들러(공유 시트 우선) */
    try { saveBothResultPhotoCards(); return; } catch (e) {}
    var b = document.getElementById("resultPhotoSaveBothBtn");
    if (b) b.click();
  }
  on("resMainSaveBtn", triggerSaveBothCards);
  /* 하단 고정 빨간 저장 바(#uxmCtaSave)는 이 스크립트 다음에 DOM에 붙으므로 document 위임으로 받는다 */
  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest("#uxmCtaSave") : null;
    if (!t) return;
    ev.preventDefault();
    try { triggerSaveBothCards(); } catch (e) {}
  });

  /* [3] 카톡 공유 — 내 결과 타입 문구 + 링크 */
  function shareResult() {
    var code = STATE.code || codeFromDom(); if (!code) return;
    var o = STATE.o, t = STATE.t, kind = STATE.kind, phrase, url;
    if (IS_EN) {
      phrase = kind === "pure-one" ? "I got Pure One Plane 6/6!" : (kind === "pure-two" ? "I got Pure Two Plane 6/6!" : ("I got Mixed (One " + o + " \u00b7 Two " + t + ")!"));
      phrase += " Are you One Plane or Two Plane?";
      url = shortUrl(code) + "&utm_source=share&utm_medium=referral";
    } else {
      phrase = kind === "pure-one" ? "나는 순수 원플레인 6/6 나옴!" : (kind === "pure-two" ? "나는 순수 투플레인 6/6 나옴!" : ("나는 혼합형(원플 " + o + "\u00b7투플 " + t + ") 나옴!"));
      phrase += " 너는 원플이야 투플이야?";
      var page = kind === "pure-one" ? "r/pure-one.html" : (kind === "pure-two" ? "r/pure-two.html" : "r/mixed.html");
      url = "https://8tongolf.com/check/" + page + "?r=" + code + "&utm_source=kakao_share&utm_medium=referral";
    }
    var msg = phrase + "\n" + url;
    if (navigator.share) {
      try {
        navigator.share({ title: IS_EN ? "8TONGOLF Swing Type Finder" : "8TONGOLF \uc2a4\uc705 \ud0c0\uc785 \ucc3e\uae30\ud45c", text: msg }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copyText(msg, T.toastShare);
        });
        return;
      } catch (e) {}
    }
    copyText(msg, T.toastShare);
  }
  on("resShareBtn", shareResult);

  /* 2-1: 1-line problem summary copy */
  on("resPatternCopyBtn", function () {
    var code = STATE.code || codeFromDom(); if (!code) return;
    copyText(patternLine(code), T.toastPat);
  });
  /* 2-3: short share-link copy */
  on("resShortLinkBtn", function () {
    var code = STATE.code || codeFromDom(); if (!code) return;
    copyText(shortUrl(code), T.toastLink);
  });

  /* C-5: ribbon redo (only visible on step/result) */
  on("redoTopBtn", function () {
    var a = document.getElementById("againBtn");
    var b = document.getElementById("startBtn");
    if (a) a.click();
    if (b) b.click();
  });

  /* friend-view sticky CTA */
  on("friendCtaSticky", function () {
    var b = document.getElementById("compareStartBtn");
    if (b) b.click();
  });

  /* initial state if the result screen was restored before this script loaded */
  try { if (!document.getElementById("screen-result").hidden) enhance(); } catch (e) {}
})();



/* ══ UI UX Pro Max 로컬 시안 · 1·2·4·5번 스크립트 (2026-12-27) ══
   1) 선택 탭 10ms 햅틱 + STEP 넘김 슬라이드/페이드 + 눌림 마이크로 피드백
   4) 키보드(←/→·1/2 선택 · Enter/Space 진행 · Backspace 이전) + reduced-motion 존중
   5) 1~6단계 실시간 흐름(기울기) 힌트 — 블라인드/사진 모드에서는 정체를 유출하지 않음 */
(function () {
  "use strict";
  var RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var stepSec = document.getElementById("screen-step");
  var hint = document.getElementById("flowHint");
  var elK = document.getElementById("flowHintK");
  var elTxt = document.getElementById("flowHintTxt");
  var elLeft = document.getElementById("flowHintLeft");
  var barOne = hint ? hint.querySelector(".fh-one") : null;
  var barTwo = hint ? hint.querySelector(".fh-two") : null;
  var snap = { cur: -1, state: [null, null, null, null, null, null], mode: "blind" };
  var lastViewStep = -1;
  var slideTimer = null;

  /* 1) 햅틱 — iOS Safari(navigator.vibrate 미지원)는 조용히 무시(graceful fallback) */
  window.__uxmHaptic = function (ms) {
    var dur = ms || 10;
    try {
      if (navigator && typeof navigator.vibrate === "function") {
        var ok = navigator.vibrate(dur);
        window.__uxmLastHaptic = { ms: dur, ok: !!ok, supported: true, t: Date.now() };
      } else {
        window.__uxmLastHaptic = { ms: dur, ok: false, supported: false, t: Date.now() };
      }
    } catch (e) {
      window.__uxmLastHaptic = { ms: dur, ok: false, supported: false, err: String(e), t: Date.now() };
    }
  };

  /* 1) STEP 넘김 — r18: 방향 슬라이드/페이드 제거 (선택 후 다음 단계는 흔들림 0으로 바로 전환) */
  function pulseStep(dir) { /* no-op (r18) */ }

  /* 5) 흐름 힌트 렌더 */
  function renderHint(animate) {
    if (!hint) return;
    var st = snap.state || [];
    var o = 0, t = 0, done = 0;
    for (var i = 0; i < 6; i++) {
      if (st[i] === "one") { o++; done++; }
      else if (st[i] === "two") { t++; done++; }
    }
    var remain = 6 - done;
    var neutral = snap.mode !== "study"; /* blind · photo : A/B 정체 숨김 모드 */
    hint.setAttribute("data-mode", neutral ? "blind" : "study");
    hint.setAttribute("data-done", String(done));
    hint.setAttribute("data-one", String(o));
    hint.setAttribute("data-two", String(t));
    hint.setAttribute("data-remaining", String(remain));

    if (neutral) {
      /* 블라인드 모드에서는 원플/투플 개수를 절대 노출하지 않는다 → 방향 없는 기울기만 */
      if (elK) elK.textContent = "기울기 힌트";
      var diff = Math.abs(o - t);
      var phrase;
      if (done === 0) phrase = "첫 선택을 기다리고 있어요";
      else if (diff === 0) phrase = "지금은 팽팽해요 · 다음 선택이 가릅니다";
      else if (diff >= 3) phrase = "한쪽으로 뚜렷하게 기울었어요";
      else phrase = "한쪽으로 살짝 기울고 있어요";
      if (elTxt) elTxt.textContent = phrase;
      if (barOne) barOne.style.width = (done / 6 * 100).toFixed(2) + "%";
      if (barTwo) barTwo.style.width = "0%";
    } else {
      /* 비교 학습(study) 모드 — 이름이 열려 있으므로 원플/투플 흐름을 그대로 표시 */
      if (elK) elK.textContent = "현재 흐름";
      if (elTxt) elTxt.textContent = "원플레인 " + o + " · 투플레인 " + t;
      if (barOne) barOne.style.width = (o / 6 * 100).toFixed(2) + "%";
      if (barTwo) barTwo.style.width = (t / 6 * 100).toFixed(2) + "%";
    }
    if (elLeft) elLeft.textContent = remain === 0 ? "결과 확인" : remain + "단계 남음";

    if (animate && !RM) {
      hint.classList.remove("fh-updated");
      void hint.offsetWidth;
      hint.classList.add("fh-updated");
      setTimeout(function () { hint.classList.remove("fh-updated"); }, 320);
    }
  }

  /* 메인 스크립트 훅 — renderStep() 끝 */
  window.__uxmStepShown = function (cur, state, mode, fromResult) {
    if (state) snap.state = state.slice();
    snap.cur = cur;
    snap.mode = mode || "blind";
    if (lastViewStep >= 0 && cur !== lastViewStep) pulseStep(cur > lastViewStep ? "fwd" : "back");
    else if (lastViewStep < 0) renderHint(false);
    lastViewStep = cur;
    renderHint(false);
  };

  /* 메인 스크립트 훅 — 카드 선택 직후 */
  window.__uxmPick = function (cur, plane, state) {
    if (state) snap.state = state.slice();
    snap.cur = cur;
    window.__uxmHaptic(10);
    var c = document.querySelector('#stepCards .card[data-plane="' + plane + '"]');
    if (c) c.classList.remove("is-pressing");
    renderHint(true);
  };

  /* STEP 화면이 숨겨지면 방향 기준 초기화 (처음부터 다시 → 슬라이드 없이 등장) */
  if (stepSec && window.MutationObserver) {
    try {
      new MutationObserver(function () {
        if (stepSec.hidden) { lastViewStep = -1; stepSec.classList.remove("uxm-fwd", "uxm-back"); }
      }).observe(stepSec, { attributes: true, attributeFilter: ["hidden"] });
    } catch (e) {}
  }

  /* 1) 눌림 마이크로 피드백 — 포인터 누름 동안 .is-pressing (터치·iOS 포함) */
  var host = document.getElementById("stepCards");
  if (host) {
    host.addEventListener("pointerdown", function (ev) {
      var c = ev.target && ev.target.closest ? ev.target.closest(".card") : null;
      if (c) c.classList.add("is-pressing");
    });
    var clearPress = function () {
      var list = document.querySelectorAll("#stepCards .card.is-pressing");
      for (var i = 0; i < list.length; i++) list[i].classList.remove("is-pressing");
    };
    document.addEventListener("pointerup", clearPress, true);
    document.addEventListener("pointercancel", clearPress, true);
  }

  /* 4) 키보드 — 모든 폭에서 동작. 데스크톱(≥960) 캡처 단축키가 먼저 처리한 키는 defaultPrevented로 건너뜀 */
  var MODALS = ["resultPhotoModal", "cardModal", "angleModal", "qrModal", "pwaModal", "stageModal", "lightboxModal"];
  function anyModalOpen() {
    for (var i = 0; i < MODALS.length; i++) {
      var m = document.getElementById(MODALS[i]);
      if (m && !m.hidden) return true;
    }
    return false;
  }
  function inField(t) {
    if (!t) return false;
    var tag = (t.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable === true;
  }
  document.addEventListener("keydown", function (ev) {
    if (ev.defaultPrevented) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (inField(ev.target)) return;
    if (anyModalOpen()) return;
    if (!stepSec || stepSec.hidden) return;
    var k = ev.key;
    var cards = document.querySelectorAll("#stepCards .card");
    var interactive = ev.target && ev.target.closest
      ? ev.target.closest("button, a, input, select, textarea, summary, [role='button'], [tabindex]") : null;
    if (k === "ArrowLeft" || k === "1") {
      if (ev.repeat) return;
      if (cards[0]) { ev.preventDefault(); cards[0].click(); }
    } else if (k === "ArrowRight" || k === "2") {
      if (ev.repeat) return;
      if (cards[1]) { ev.preventDefault(); cards[1].click(); }
    } else if (k === "Backspace") {
      ev.preventDefault();
      var b = document.getElementById("backBtn");
      if (b) b.click();
    } else if (k === "Enter" || k === " " || k === "Spacebar") {
      if (interactive) return; /* 카드·버튼 위에서는 브라우저 기본 활성화(click) 그대로 */
      ev.preventDefault();
      var saved = snap.state && snap.cur >= 0 ? snap.state[snap.cur] : null;
      if (saved) {
        /* 이미 답한 단계(뒤로 가기·이어하기) → 그 선택 그대로 다음 단계로 진행 */
        var c2 = document.querySelector('#stepCards .card[data-plane="' + saved + '"]');
        if (c2) c2.click();
      } else if (cards[0]) {
        cards[0].focus(); /* 첫 선택 전이면 A 카드로 포커스 이동 */
      }
    }
  }, false);

  /* QA 확인용 읽기 전용 스냅샷 */
  window.__uxmSnapshot = function () {
    return {
      cur: snap.cur, state: snap.state.slice(), mode: snap.mode, reduced: RM,
      hint: hint ? { mode: hint.getAttribute("data-mode"), done: hint.getAttribute("data-done"), one: hint.getAttribute("data-one"),
                     two: hint.getAttribute("data-two"), remaining: hint.getAttribute("data-remaining"),
                     k: elK ? elK.textContent : null, txt: elTxt ? elTxt.textContent : null, left: elLeft ? elLeft.textContent : null } : null,
      lastHaptic: window.__uxmLastHaptic || null
    };
  };
})();

/* ══ r11 · r17 (2026-12-29) — ‘4쪽 PDF’ 버튼(#resPdfBtn) 인앱·모바일 대응: pdf.html 같은 탭 / 데스크톱 다운로드 ══ */
(function(){
  var pdfBtn = document.getElementById('resPdfBtn');
  if (pdfBtn) {
    pdfBtn.addEventListener('click', function(ev){
      try { ev.preventDefault(); } catch (e) {}
      try { ev.stopPropagation(); } catch (e0) {}
      try { if (window.__8tSavePdfOnly) window.__8tSavePdfOnly(pdfBtn); } catch (e2) {}
    });
  }
})();

/* r21 (#10) — 해외(영어권) 브라우저에서만 맨 아래 얇은 'English version? →' 토스트 1줄 (한국어 폰 0px) */
(function(){
  try {
    var lt = document.getElementById("langToast"); if (!lt) return;
    var lang = navigator.language || "";
    if (/^ko/i.test(lang) || !/^en/i.test(lang)) return;
    lt.hidden = false;
  } catch (e) {}
})();


/* r21.2 ⑧ — PC 전용 마그네틱 버튼 (@media (hover:hover) and (pointer:fine)) — 메인 빨간 CTA + 시트 내 주요 상담 버튼 */
(function(){
  try {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return; /* 모바일·터치 완전 비활성 */
    var SEL = '#startBtn, .r211-pill, .r211-bc-a, .r211-bc-d, #r9ChatBtn';
    var MAX = 5; /* 최대 4~6px */
    function bind(el){
      if (!el || el.__mg212) return; el.__mg212 = 1;
      el.addEventListener('pointermove', function(ev){
        if (ev.pointerType && ev.pointerType !== 'mouse') return;
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
        var tx = Math.max(-1, Math.min(1, dx / (r.width / 2 + 16)));
        var ty = Math.max(-1, Math.min(1, dy / (r.height / 2 + 16)));
        el.style.transition = 'transform .12s ease-out';
        el.style.transform = 'translate(' + (tx * MAX).toFixed(2) + 'px,' + (ty * MAX).toFixed(2) + 'px)';
      });
      el.addEventListener('pointerleave', function(){ el.style.transform = ''; });
      el.addEventListener('pointercancel', function(){ el.style.transform = ''; });
    }
    function bindAll(){ var els = document.querySelectorAll(SEL); for (var i = 0; i < els.length; i++) bind(els[i]); }
    bindAll();
    window.__mg212 = { max: MAX, sel: SEL, bindAll: bindAll };
  } catch (e) {}
})();
