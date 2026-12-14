/* =========================================================
   Portfolio · 공통 스크립트
   1) 스크롤 진행 바 · 모바일 메뉴 · 등장 애니메이션
   2) 영상 / 이미지 모달
   3) 목차 하이라이트
   4) 개선 전후 비교 슬라이더
   5) Hero 터미널 타이핑
   6) 요청 흐름 애니메이션
   7) 골든아워 순위 시뮬레이터
   8) API 플레이그라운드
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- 1) 공통 UI ---------- */
const bar = document.createElement('div');
bar.className = 'progress';
document.body.prepend(bar);
addEventListener('scroll', () => {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
}, { passive: true });

const navToggle = $('.nav-toggle');
const siteNav = $('.site-nav');
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  $$('a', siteNav).forEach((a) => a.addEventListener('click', () => {
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));
}

// 스크롤 시 섹션 등장
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
}, { rootMargin: '0px 0px -10% 0px' });
$$('.reveal').forEach((el) => revealIO.observe(el));

/* ---------- 2) 영상 / 이미지 모달 ---------- */
const modal = $('#video-modal');
if (modal) {
  const frame = $('.video-modal__frame', modal);
  const title = $('.video-modal__title', modal);
  const ytId = (u) => (u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];

  const open = (src, label, isImage) => {
    title.textContent = label || '데모 영상';
    frame.replaceChildren();
    let el;
    if (isImage) {
      el = document.createElement('img'); el.src = src; el.alt = label || '';
    } else if (ytId(src)) {
      el = document.createElement('iframe');
      el.src = `https://www.youtube-nocookie.com/embed/${ytId(src)}?autoplay=1&rel=0`;
      el.title = label || '데모 영상'; el.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; el.allowFullscreen = true;
    } else {
      el = document.createElement('video');
      Object.assign(el, { src, controls: true, autoplay: true, playsInline: true });
      el.setAttribute('aria-label', label || '데모 영상');
    }
    frame.append(el);
    modal.showModal();
  };
  modal.addEventListener('close', () => frame.replaceChildren());
  $('.video-modal__close', modal).addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

  $$('[data-video]').forEach((b) => b.addEventListener('click', () => open(b.dataset.video, b.dataset.videoTitle)));
  // 갤러리 이미지 클릭 → 크게 보기
  $$('.gallery .shot').forEach((fig) => {
    const img = $('img', fig);
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', `${img.alt} 크게 보기`);
    const go = () => open(img.src, img.alt, true);
    fig.addEventListener('click', go);
    fig.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

/* ---------- 3) 목차 하이라이트 ---------- */
const tocLinks = $$('.toc a');
if (tocLinks.length) {
  const map = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      tocLinks.forEach((a) => a.classList.remove('is-active'));
      map.get(e.target.id)?.classList.add('is-active');
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
}

/* ---------- 4) 개선 전후 비교 슬라이더 ---------- */
const setX = (cmp, v) => { cmp.style.setProperty('--x', v + '%'); $('input[type=range]', cmp).value = v; };
const glide = (cmp, to, ms = 500) => new Promise((res) => {
  const from = +$('input[type=range]', cmp).value, t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3;
    setX(cmp, from + (to - from) * e);
    p < 1 ? requestAnimationFrame(step) : res();
  };
  requestAnimationFrame(step);
});
$$('.cmp').forEach((cmp) => {
  const r = $('input[type=range]', cmp);
  r.addEventListener('input', () => { cmp.classList.add('touched'); setX(cmp, r.value); });
  $$('.cmp-jump', cmp).forEach((b) => b.addEventListener('click', () => { cmp.classList.add('touched'); glide(cmp, +b.dataset.to); }));
  // 처음 화면에 보이면 손잡이가 좌우로 한 번 움직이며 "움직일 수 있다"는 걸 보여줌
  if (!reduceMotion) {
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      await sleep(400);
      for (const to of [25, 75, 50]) { if (cmp.classList.contains('touched')) return; await glide(cmp, to, 700); }
    }, { threshold: .6 });
    io.observe(cmp);
  }
});

const cmpTabs = $$('[data-cmp-tab]');
if (cmpTabs.length) {
  const cmp = $('.cmp');
  const [after, before] = [$('.after', cmp), $('.before', cmp)];
  const range = $('input[type=range]', cmp);
  const show = (btn) => {
    const id = btn.dataset.page, name = btn.textContent;
    after.src = `assets/img/ootd/after_${id}.jpg`; after.alt = `${name} 개선 후`;
    before.src = `assets/img/ootd/before_${id}.jpg`; before.alt = `${name} 개선 전`;
    $('#cmp-title').textContent = name;
    $('#cmp-file').textContent = btn.dataset.file;
    range.setAttribute('aria-label', `${name} 개선 전후 비교 위치`);
    $('#cmp-notes').replaceChildren(...btn.dataset.notes.split('|').map((n) => {
      const [from, to] = n.split('>');
      const li = document.createElement('li');
      if (to !== undefined) {
        const s = document.createElement('s'); s.textContent = from;
        const b = document.createElement('b'); b.textContent = '→';
        li.append(s, b, to);
      } else li.textContent = from;
      return li;
    }));
    cmpTabs.forEach((t) => t.setAttribute('aria-pressed', String(t === btn)));
  };
  cmpTabs.forEach((t) => t.addEventListener('click', () => show(t)));
  show(cmpTabs[0]);
}

/* ---------- 5) Hero: 코드 → 골든아워 화면 → 코드 → OOTD 화면 → 내 소개 코드 (반복) ---------- */
const HERO_SCENES = [
  { file: 'golden-hour/RecommendController.java', show: 'gh', url: 'localhost:5173/emergency', status: '▶ GET /api/v1/hospitals/recommend · 200 OK',
    code: `@GetMapping("/recommend")
public Ranking recommend(double lat, double lng) {
  return ranking.byArrival(hospitals.near(lat, lng)); // 도로 시간 + 빈 병상
}` },
  { file: 'ootd-logic/RecommendationController.java', show: 'ootd', url: '54.116.165.249:8095/recommend.html', status: '▶ GET /recommendations/ai-full · 200 OK',
    code: `@GetMapping("/recommendations/ai-full")
public Outfit recommend(@PathVariable String userId) {
  return bedrock.outfit(closet.of(userId), weather.today()); // 옷장 + 날씨 → AI
}` },
  { file: 'about-me.ts', hold: 3800,
    code: `const me = {
  name: "박한비",
  role: "Full-Stack · Backend Lead",
  stack: ["Spring Boot", "React", "AWS"],
  projects: ["golden-hour", "ootd-logic"],
};` },
];
// 아주 단순한 문법 강조: 주석 → 문자열 → 어노테이션 → 키워드
const highlight = (code) => code.split('\n').map((line) => {
  const ci = line.indexOf('//');
  const [src, cm] = ci >= 0 ? [line.slice(0, ci), line.slice(ci)] : [line, ''];
  const body = esc(src)
    .replace(/(&quot;.*?&quot;)/g, '<span class="s">$1</span>')
    .replace(/(@\w+)/g, '<span class="a">$1</span>')
    .replace(/\b(public|const|return|double|String)\b/g, '<span class="k">$1</span>');
  return body + (cm ? `<span class="m">${esc(cm)}</span>` : '');
}).join('\n');

const stage = $('#hero-stage');
if (stage) {
  const term = $('#hero-term'), barEl = $('#hero-bar'), status = $('#hero-status');
  const last = HERO_SCENES[HERO_SCENES.length - 1];
  if (reduceMotion) {
    barEl.textContent = last.file;
    term.innerHTML = highlight(last.code);
  } else {
    (async () => {
      for (;;) {
        for (const sc of HERO_SCENES) {
          barEl.innerHTML = `<span class="file-tabs"><b class="on">${esc(sc.file)}</b></span>`;
          status.textContent = '';
          for (let i = 0; i <= sc.code.length; i += 2) {
            term.innerHTML = esc(sc.code.slice(0, i)) + '<span class="cursor"></span>';
            await sleep(22);
          }
          term.innerHTML = highlight(sc.code);
          if (!sc.show) { await sleep(sc.hold); continue; }
          status.textContent = sc.status;
          await sleep(1100);
          status.textContent = '';
          barEl.innerHTML = `<span class="url">${esc(sc.url)}</span>`;
          stage.dataset.show = sc.show;
          await sleep(3600);
          delete stage.dataset.show;
          await sleep(600);
        }
      }
    })();
  }
}

/* ---------- 6) 요청 흐름 애니메이션 ---------- */
// 노드: 중심 좌표(x, y). 시나리오 steps: [출발, 도착, 로그]
const FLOWS = {
  ootd: {
    label: 'OOTD-LOGIC',
    nodes: {
      browser: { x: 95, y: 175, t: 'Browser', s: 'HTML · CSS · JS', d: '페이지별 HTML/CSS/JS. Spring Boot가 static으로 함께 내려줍니다. 로그인 후 받은 JWT를 요청 헤더에 담습니다.' },
      spring: { x: 330, y: 175, t: 'Spring Boot', s: 'EC2 · :8095', main: true, d: 'Spring Boot 3.3 (Java 17). JWT 필터로 인증하고, 컨트롤러 → 서비스 → 리포지토리 순으로 처리합니다. EC2 한 대에서 jar 하나로 실행.' },
      dynamo: { x: 600, y: 62, t: 'DynamoDB', s: 'userId 파티션 키', d: 'User · Clothing · Recommendation · DailyLog 4개 테이블. 모든 테이블의 파티션 키가 userId라 GSI 없이 "내 데이터" 조회가 끝납니다.' },
      s3: { x: 600, y: 140, t: 'S3', s: '옷 사진', d: '옷 사진 원본 저장. DB에는 이미지 URL만 저장합니다.' },
      bedrock: { x: 600, y: 222, t: 'Bedrock', s: 'Claude 3 Haiku', d: '옷 사진·셀카 분석과 코디 추천을 한 모델로 처리. 사용 가능한 모델이 있는 us-east-1을 호출해서 서울 리전보다 왕복이 깁니다.' },
      kma: { x: 600, y: 300, t: '기상청 API', s: '날씨 · 특보', d: '공공 API로 현재 날씨와 기상 특보를 받아 추천 조건에 넣습니다.' },
    },
    groups: [{ x: 510, y: 28, w: 180, h: 145, label: 'AWS ap-northeast-2' }, { x: 510, y: 186, w: 180, h: 72, label: 'AWS us-east-1' }],
    scenarios: {
      '로그인': [
        ['browser', 'spring', 'POST /api/auth/login  { email, password }'],
        ['spring', 'dynamo', 'User 조회 (email)'],
        ['dynamo', 'spring', 'BCrypt 해시와 비밀번호 비교'],
        ['spring', 'browser', '200 OK · Access / Refresh 토큰 발급'],
      ],
      '옷 등록': [
        ['browser', 'spring', 'POST /clothing/upload-image  Authorization: Bearer …'],
        ['spring', 's3', '옷 사진 업로드'],
        ['s3', 'spring', '이미지 URL 반환'],
        ['spring', 'bedrock', 'analyze-image: 종류 · 색 분석 요청'],
        ['bedrock', 'spring', '분석 결과 (카테고리, 색상)'],
        ['spring', 'dynamo', 'Clothing 저장  PK=userId, SK=clothingId'],
        ['spring', 'browser', '201 Created · 옷장에 추가'],
      ],
      'AI 코디 추천': [
        ['browser', 'spring', 'GET /recommendations/ai-full'],
        ['spring', 'kma', '오늘 기온 · 날씨 조회'],
        ['kma', 'spring', '날씨 응답'],
        ['spring', 'dynamo', '내 옷장 + 스타일 프로필 조회 (userId)'],
        ['spring', 'bedrock', '날씨 + 옷장 + 프로필로 프롬프트 → 코디 생성'],
        ['bedrock', 'spring', '추천 코디'],
        ['spring', 'dynamo', 'Recommendation 기록  SK=recommendDate'],
        ['spring', 'browser', '200 OK · 오늘의 코디'],
      ],
    },
  },
  gh: {
    label: '골든아워',
    nodes: {
      react: { x: 95, y: 175, t: 'React PWA', s: 'Vite · TypeScript', d: 'React 19 + TypeScript. API 주소를 비워 두고 같은 주소로 /api를 부르면 Vite 프록시가 백엔드로 넘깁니다. 그래서 PC·휴대폰·터널 어디서 열어도 같은 설정.' },
      spring: { x: 330, y: 175, t: 'Spring Boot', s: 'JPA · :8080', main: true, d: 'Spring Boot 4.1 (Java 17) + JPA. 1분마다 병상을 동기화하고, 추천 요청에서 거리순·시간순 두 순위를 모두 계산해 응답합니다.' },
      pg: { x: 600, y: 75, t: 'PostgreSQL', s: '7 tables · Docker', d: 'hospital · bed_status_history · hospital_hours · search_log · search_result_candidate · pharmacy · pharmacy_hours. Docker Compose로 팀원 모두 같은 DB를 띄웁니다.' },
      ncmc: { x: 600, y: 175, t: '국립중앙의료원', s: '실시간 병상 API', d: '응급실 실시간 가용 병상. 스케줄러가 1분마다 받아 hospital 테이블의 최신 병상을 갱신합니다.' },
      kakao: { x: 600, y: 275, t: 'Kakao Mobility', s: '길찾기 · 지도', d: '실제 도로 소요시간과 경로. 호출 수를 줄이려고 가까운 10곳만 조회합니다.' },
    },
    groups: [{ x: 230, y: 28, w: 460, h: 95, label: 'Local · Docker Compose' }],
    scenarios: {
      '응급실 추천': [
        ['react', 'spring', 'GET /api/v1/hospitals/recommend?lat&lng&radiusKm=5'],
        ['spring', 'pg', '반경 내 병원 + 최신 병상 조회'],
        ['pg', 'spring', '거리순 후보 목록'],
        ['spring', 'kakao', '가까운 10곳 실제 도로 소요시간'],
        ['kakao', 'spring', 'ETA (초)'],
        ['spring', 'pg', '병상 0 → +30분 페널티로 정렬, search_log 기록'],
        ['spring', 'react', 'distanceRanking + combinedRanking 두 목록 응답'],
      ],
      '병상 동기화': [
        ['spring', 'ncmc', '@Scheduled 1분 · 실시간 병상 요청'],
        ['ncmc', 'spring', '응급실별 가용 병상'],
        ['spring', 'pg', 'hospital 최신 병상 갱신 · 바뀐 곳만 history 기록'],
      ],
      '길 안내': [
        ['react', 'spring', 'GET /api/v1/route?originLat&originLng&hospitalId'],
        ['spring', 'kakao', '출발지 → 병원 도로 경로'],
        ['kakao', 'spring', '경로 좌표 + 안내 단계'],
        ['spring', 'react', '지도에 경로 · 턴바이턴 안내'],
      ],
    },
  },
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(SVG_NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

function mountFlow(root) {
  const keys = root.dataset.flow.split(',');
  let cur = keys[0], scen, running = false;
  const NW = 150, NH = 52;

  root.innerHTML = `
    <div class="flow-top">
      <div class="flow-row" ${keys.length < 2 ? 'hidden' : ''}><span class="lbl">1. 프로젝트</span><div class="tabs lv1" data-r="proj" aria-label="프로젝트"></div></div>
      <div class="flow-row"><span class="lbl">${keys.length < 2 ? '' : '2. '}시나리오</span><div class="tabs lv2" data-r="scen" aria-label="요청 시나리오"></div></div>
      <button class="btn btn--primary flow-run" type="button" data-r="run">▶ 요청 보내기</button>
    </div>
    <div class="flow-main">
      <svg class="flow-svg" viewBox="0 0 760 340" role="img"></svg>
      <ol class="flow-log" aria-live="polite"></ol>
    </div>
    <p class="flow-info">노드를 누르면 역할 설명이 나옵니다.</p>`;
  const svg = $('svg', root), log = $('.flow-log', root), info = $('.flow-info', root);
  const projTabs = $('[data-r=proj]', root), scenTabs = $('[data-r=scen]', root), runBtn = $('[data-r=run]', root);

  const draw = () => {
    const f = FLOWS[cur];
    svg.replaceChildren();
    svg.setAttribute('aria-label', `${f.label} 구성도: ${Object.values(f.nodes).map((n) => n.t).join(', ')}`);
    f.groups.forEach((g) => {
      svg.append(svgEl('rect', { class: 'group', x: g.x, y: g.y, width: g.w, height: g.h, rx: 10 }));
      const t = svgEl('text', { class: 'group-label', x: g.x + 10, y: g.y - 6 }); t.textContent = g.label; svg.append(t);
    });
    const hub = Object.entries(f.nodes).find(([, n]) => n.main)[0];
    Object.keys(f.nodes).forEach((k) => {
      if (k === hub) return;
      const a = f.nodes[k], b = f.nodes[hub];
      svg.append(svgEl('line', { class: 'edge', 'data-e': [k, hub].sort().join('-'), x1: a.x, y1: a.y, x2: b.x, y2: b.y }));
    });
    Object.entries(f.nodes).forEach(([k, n]) => {
      const g = svgEl('g', { class: 'node' + (n.main ? ' main' : ''), 'data-n': k, tabindex: 0, role: 'button', 'aria-label': `${n.t} 설명 보기` });
      g.append(svgEl('rect', { x: n.x - NW / 2, y: n.y - NH / 2, width: NW, height: NH, rx: 10 }));
      const t1 = svgEl('text', { x: n.x, y: n.y - 3, 'text-anchor': 'middle' }); t1.textContent = n.t;
      const t2 = svgEl('text', { class: 'sub', x: n.x, y: n.y + 15, 'text-anchor': 'middle' }); t2.textContent = n.s;
      g.append(t1, t2);
      const say = () => { info.innerHTML = `<b>${esc(n.t)}</b> · ${esc(n.d)}`; };
      g.addEventListener('click', say);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); say(); } });
      svg.append(g);
    });
    svg.append(svgEl('circle', { class: 'packet', r: 7, cx: -20, cy: -20 }));

    scenTabs.replaceChildren(...Object.keys(f.scenarios).map((name, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', () => { if (running) return; scen = name; $$('button', scenTabs).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); reset(); });
      return b;
    }));
    scen = Object.keys(f.scenarios)[0];
    reset();
  };

  const reset = () => {
    $$('.on', svg).forEach((e) => e.classList.remove('on'));
    log.innerHTML = `<li class="empty">"${esc(scen)}" 요청을 보내면 단계별로 기록됩니다.</li>`;
  };

  const move = (pkt, a, b, ms) => new Promise((res) => {
    if (reduceMotion) { pkt.setAttribute('cx', b.x); pkt.setAttribute('cy', b.y); return res(); }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      pkt.setAttribute('cx', a.x + (b.x - a.x) * e); pkt.setAttribute('cy', a.y + (b.y - a.y) * e);
      p < 1 ? requestAnimationFrame(step) : res();
    };
    requestAnimationFrame(step);
  });

  runBtn.addEventListener('click', async () => {
    if (running) return;
    running = true; runBtn.disabled = true; reset(); log.replaceChildren();
    const f = FLOWS[cur], pkt = $('.packet', svg);
    for (const [i, [from, to, text]] of f.scenarios[scen].entries()) {
      $$('.on', svg).forEach((e) => e.classList.remove('on'));
      $(`[data-n=${from}]`, svg).classList.add('on'); $(`[data-n=${to}]`, svg).classList.add('on');
      $(`[data-e="${[from, to].sort().join('-')}"]`, svg)?.classList.add('on');
      const li = document.createElement('li');
      li.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b>${esc(f.nodes[from].t)} → ${esc(f.nodes[to].t)}<br>${esc(text)}`;
      log.append(li); log.scrollTop = log.scrollHeight;
      await move(pkt, f.nodes[from], f.nodes[to], 750);
      await sleep(180);
    }
    const done = document.createElement('li'); done.className = 'done'; done.textContent = '✓ 응답 완료'; log.append(done);
    pkt.setAttribute('cx', -20);
    running = false; runBtn.disabled = false;
  });

  if (keys.length > 1) {
    projTabs.replaceChildren(...keys.map((k, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = FLOWS[k].label; b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', () => { if (running) return; cur = k; $$('button', projTabs).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); info.textContent = '노드를 누르면 역할 설명이 나옵니다.'; });
      return b;
    }));
  }
  draw();
}
$$('[data-flow]').forEach(mountFlow);

/* ---------- 7) 골든아워 순위 시뮬레이터 ---------- */
// 실제 알고리즘: 도착 시간 = 도로 소요시간 + (병상 0이면 30분)
const SIM_DATA = [
  { name: 'A 병원', km: 1.2, min: 18, beds: 0 },
  { name: 'B 병원', km: 1.9, min: 12, beds: 3 },
  { name: 'C 의료원', km: 2.4, min: 14, beds: 5 },
  { name: 'D 병원', km: 3.1, min: 9, beds: 2 },
  { name: 'E 대학병원', km: 4.6, min: 16, beds: 7 },
];
const PENALTY = 30, ROW = 52;
const simRoot = $('[data-sim]');
if (simRoot) {
  const data = SIM_DATA.map((d) => ({ ...d }));
  const ctrls = $('[data-r=ctrls]', simRoot), distList = $('[data-r=dist]', simRoot), timeList = $('[data-r=time]', simRoot), foot = $('[data-r=foot]', simRoot);
  const score = (h) => h.min + (h.beds === 0 ? PENALTY : 0);

  // 조작부
  ctrls.replaceChildren(...data.map((h, i) => {
    const d = document.createElement('div'); d.className = 'sim-ctrl';
    d.innerHTML = `
      <div class="name">${h.name}<span>직선 ${h.km}km</span></div>
      <div class="row">
        <div><label for="sim-min-${i}">도로 시간 <output>${h.min}</output>분</label>
          <input id="sim-min-${i}" type="range" min="3" max="40" value="${h.min}"></div>
        <div><label>빈 병상</label><br><span class="stepper"><button type="button" aria-label="${h.name} 빈 병상 줄이기">−</button><output>${h.beds}</output><button type="button" aria-label="${h.name} 빈 병상 늘리기">+</button></span></div>
      </div>`;
    const r = $('input', d), out = $('label output', d), [minus, plus] = $$('.stepper button', d), bo = $('.stepper output', d);
    r.addEventListener('input', () => { h.min = +r.value; out.textContent = h.min; render(); });
    minus.addEventListener('click', () => { h.beds = Math.max(0, h.beds - 1); bo.textContent = h.beds; render(); });
    plus.addEventListener('click', () => { h.beds = Math.min(9, h.beds + 1); bo.textContent = h.beds; render(); });
    return d;
  }));

  // 목록 (위치를 transform으로 옮겨 순서 변경이 애니메이션되도록)
  const makeList = (ul) => {
    ul.style.height = data.length * ROW + 'px';
    return data.map((h) => {
      const li = document.createElement('li');
      li.style.position = 'absolute'; li.style.left = 0; li.style.right = 0;
      ul.append(li); return li;
    });
  };
  const dItems = makeList(distList), tItems = makeList(timeList);

  const render = () => {
    const byDist = [...data].sort((a, b) => a.km - b.km);
    const byTime = [...data].sort((a, b) => score(a) - score(b) || a.km - b.km);
    data.forEach((h, i) => {
      const dr = byDist.indexOf(h), tr = byTime.indexOf(h);
      dItems[i].style.transform = `translateY(${dr * ROW}px)`;
      dItems[i].classList.toggle('top', dr === 0);
      dItems[i].innerHTML = `<span class="n">${dr + 1}</span><span class="nm">${h.name}</span><span class="v">${h.km}km</span>`;
      tItems[i].style.transform = `translateY(${tr * ROW}px)`;
      const badge = h.beds === 0 ? '<span class="badge full">빈 병상 0 · +30분</span>' : (dr > tr ? `<span class="badge up">거리 ${dr + 1}위↑</span>` : '');
      tItems[i].classList.toggle('top', tr === 0);
      tItems[i].innerHTML = `<span class="n">${tr + 1}</span><span class="nm">${h.name}${badge}</span><span class="v">${score(h)}분</span>`;
    });
    const d1 = byDist[0], t1 = byTime[0];
    foot.innerHTML = d1 === t1
      ? `가장 가까운 ${d1.name}이 가장 빨리 도착합니다.`
      : `가장 가까운 곳은 <b>${d1.name}</b>이지만, 실제로 가장 빨리 도착해 진료받을 수 있는 곳은 <b>${t1.name}</b> (${score(t1)}분).`;
  };
  render();
}

/* ---------- 8) API 플레이그라운드 ---------- */
// 응답은 형식을 보여주기 위한 예시 데이터
const PG = {
  ootd: {
    host: 'http://54.116.165.249:8095',
    list: [
      { m: 'POST', p: '/api/auth/login', body: { email: 'user@example.com', password: '********' }, st: '200 OK',
        res: { accessToken: 'eyJhbGciOiJIUzI1NiJ9.…', refreshToken: 'eyJhbGciOiJIUzI1NiJ9.…', userId: 'u-1a2b3c' } },
      { m: 'POST', p: '/api/auth/refresh', body: { refreshToken: 'eyJhbGciOiJIUzI1NiJ9.…' }, st: '200 OK',
        res: { accessToken: 'eyJhbGciOiJIUzI1NiJ9.…(new)' } },
      { m: 'POST', p: '/api/users/{userId}/clothing/analyze-image', auth: true, body: { imageUrl: 'https://…s3…/shirt.jpg' }, st: '200 OK',
        res: { category: '상의', color: '네이비', style: '캐주얼' } },
      { m: 'GET', p: '/api/users/{userId}/clothing/category/{category}', auth: true, st: '200 OK',
        res: [{ clothingId: 'c-001', name: '네이비 셔츠', category: '상의', laundryStatus: 'SAFE' }] },
      { m: 'PATCH', p: '/api/users/{userId}/clothing/{clothingId}/laundry-status', auth: true, body: { laundryStatus: 'NEED_WASH' }, st: '200 OK',
        res: { clothingId: 'c-001', laundryStatus: 'NEED_WASH' } },
      { m: 'GET', p: '/api/users/{userId}/recommendations/ai-full', auth: true, st: '200 OK',
        res: { weather: { temp: 3.2, sky: '맑음' }, outfit: ['네이비 셔츠', '그레이 슬랙스', '울 코트'], reason: '최저 -1.9°C라 아우터 필수…' } },
      { m: 'GET', p: '/api/environment/weather', st: '200 OK',
        res: { temperature: 3.2, minTemp: -1.9, maxTemp: 8, sky: '맑음', humidity: 49.9 } },
    ],
  },
  gh: {
    host: 'http://localhost:8080',
    list: [
      { m: 'GET', p: '/api/v1/hospitals/recommend?lat=37.49&lng=127.01&radiusKm=5', st: '200 OK',
        res: { distanceRanking: [{ id: 101, name: 'A 병원', straightDistanceM: 1200, latestGeneralBeds: 0 }, { id: 102, name: 'B 병원', straightDistanceM: 1900, latestGeneralBeds: 3 }, '…'],
          combinedRanking: [{ id: 104, name: 'D 병원', etaSeconds: 540, etaSource: 'ROAD', latestGeneralBeds: 2 }, '…'] } },
      { m: 'GET', p: '/api/v1/hospitals/101', st: '200 OK',
        res: { id: 101, name: 'A 병원', hospitalType: '지역응급의료센터', latestGeneralBeds: 0, latestPediatricBeds: 1, hasCt: true, hasMri: true, bedsUpdatedAt: '2026-11-30T10:44:00' } },
      { m: 'GET', p: '/api/v1/route?originLat=37.49&originLng=127.01&hospitalId=104', st: '200 OK',
        res: { durationSeconds: 540, distanceMeters: 2800, steps: [{ instruction: '300m 직진 후 우회전' }, '…'] } },
      { m: 'GET', p: '/api/v1/facilities/open-now?lat=37.49&lng=127.01', st: '200 OK',
        res: [{ name: '○○약국', type: 'PHARMACY', closesAt: '23:00', distanceM: 100 }, '…'] },
      { m: 'GET', p: '/api/v1/stats/rank-reversal', st: '200 OK',
        res: { totalSearches: 120, reversed: 41, reversalRate: 0.34 } },
    ],
  },
};
const hl = (json) => esc(JSON.stringify(json, null, 2))
  .replace(/&quot;([^&]+?)&quot;:/g, '<span class="k">"$1"</span>:')
  .replace(/: &quot;(.*?)&quot;/g, ': <span class="s">"$1"</span>')
  .replace(/: (-?\d+\.?\d*|true|false)/g, ': <span class="a">$1</span>');

$$('[data-pg]').forEach((root) => {
  const cfg = PG[root.dataset.pg];
  const list = $('.pg-list', root), body = $('.term-body', root);
  let token = 0;
  const run = async (ep, btn) => {
    const my = ++token;
    $$('button', list).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const cmd = `curl -X ${ep.m} '${cfg.host}${ep.p}'` +
      (ep.auth ? ` \\\n  -H 'Authorization: Bearer eyJ…'` : '') +
      (ep.body ? ` \\\n  -H 'Content-Type: application/json' \\\n  -d '${JSON.stringify(ep.body)}'` : '');
    for (let i = 0; i <= cmd.length; i += reduceMotion ? cmd.length : 3) {
      if (my !== token) return;
      body.innerHTML = `<span class="p">$</span> <span class="c">${esc(cmd.slice(0, i))}</span><span class="cursor"></span>`;
      await sleep(12);
    }
    body.innerHTML = `<span class="p">$</span> <span class="c">${esc(cmd)}</span>\n<span class="m">… waiting for response</span>`;
    await sleep(reduceMotion ? 0 : 450);
    if (my !== token) return;
    body.innerHTML = `<span class="p">$</span> <span class="c">${esc(cmd)}</span>\n\n<span class="p">HTTP/1.1 ${ep.st}</span>\n<span class="m">Content-Type: application/json</span>\n\n${hl(ep.res)}`;
  };
  list.replaceChildren(...cfg.list.map((ep, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span class="mth ${ep.m}">${ep.m}</span><span>${esc(ep.p.split('?')[0])}</span>`;
    b.addEventListener('click', () => run(ep, b));
    li.append(b); return li;
  }));
  body.innerHTML = '<span class="m">← 왼쪽에서 API를 고르면 요청과 응답이 여기에 표시됩니다.</span>';
});
