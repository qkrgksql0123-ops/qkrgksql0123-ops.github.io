/* =========================================================
   fx.js · 시각 연출 (내용·구조는 그대로, 보이는 방식만)
   1) 인트로 로더 (세션당 1번)
   2) Hero 배경: 요청 패킷이 흐르는 캔버스 + 마우스 빛
   3) 이름 글자 등장 · 제목 글자 단위 등장
   4) 숫자 카운트업
   5) 커스텀 커서 (마우스 기기에서만)
   6) 카드 3D 기울기 + 빛 반사
   7) 섹션 사이드 내비 (메인)
   ========================================================= */
(() => {
  const q = (s, el = document) => el.querySelector(s);
  const qa = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1) 인트로 로더 ---------- */
  const loader = q('#loader');
  const endLoader = () => {
    if (!loader) return;
    loader.classList.add('done');
    document.documentElement.classList.add('ready');
    setTimeout(() => loader.remove(), 900);
  };
  if (loader) {
    let seen = false;
    try { seen = sessionStorage.getItem('intro') === '1'; sessionStorage.setItem('intro', '1'); } catch (e) {}
    if (seen || reduce) { loader.remove(); document.documentElement.classList.add('ready'); }
    else {
      const num = q('.ld-num', loader), bar = q('.ld-bar i', loader);
      const t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - (1 - p) ** 3;
        num.textContent = String(Math.round(e * 100)).padStart(3, '0');
        bar.style.transform = `scaleX(${e})`;
        p < 1 ? requestAnimationFrame(tick) : setTimeout(endLoader, 250);
      };
      requestAnimationFrame(tick);
      loader.addEventListener('click', endLoader);
    }
  } else {
    document.documentElement.classList.add('ready');
  }

  /* ---------- 2) Hero 배경 캔버스 ---------- */
  const hero = q('#hero-stage') ? q('.hero') : null;  // 배경 효과는 메인(index)에만
  if (hero && !reduce) {
    const cv = document.createElement('canvas');
    cv.className = 'hero-canvas'; cv.setAttribute('aria-hidden', 'true');
    hero.prepend(cv);
    const ctx = cv.getContext('2d');
    let W, H, dpr, lanes = [], packets = [], mouse = { x: -999, y: -999 }, visible = true;

    const build = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // 화면을 가로지르는 곡선 '회선' 7개
      lanes = Array.from({ length: 7 }, (_, i) => {
        const y = H * (0.12 + i * 0.13);
        return { y, amp: 18 + Math.random() * 28, ph: Math.random() * 6.28, f: 0.0025 + Math.random() * 0.002 };
      });
      packets = Array.from({ length: 16 }, () => spawn(true));
    };
    const spawn = (anywhere) => ({
      lane: Math.floor(Math.random() * lanes.length),
      x: anywhere ? Math.random() * W : -20,
      v: 0.6 + Math.random() * 1.4,
      hot: Math.random() < 0.3,            // 일부 패킷은 주황
      trail: [],
    });
    const laneY = (l, x, t) => l.y + Math.sin(x * l.f + l.ph + t * 0.0004) * l.amp;

    const draw = (t) => {
      if (!visible) return requestAnimationFrame(draw);
      ctx.clearRect(0, 0, W, H);
      // 마우스 빛
      if (mouse.x > -900) {
        const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 280);
        g.addColorStop(0, 'rgba(255,90,44,0.12)'); g.addColorStop(1, 'rgba(255,90,44,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      // 회선
      ctx.lineWidth = 1;
      lanes.forEach((l) => {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) { const y = laneY(l, x, t); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.stroke();
      });
      // 패킷 + 꼬리
      packets.forEach((p, i) => {
        const l = lanes[p.lane];
        const near = Math.hypot(p.x - mouse.x, laneY(l, p.x, t) - mouse.y) < 160;
        p.x += p.v * (near ? 2.6 : 1);
        const y = laneY(l, p.x, t);
        p.trail.push([p.x, y]); if (p.trail.length > 22) p.trail.shift();
        const col = p.hot || near ? '255,90,44' : '237,237,237';
        for (let k = 1; k < p.trail.length; k++) {
          ctx.strokeStyle = `rgba(${col},${(k / p.trail.length) * 0.55})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(...p.trail[k - 1]); ctx.lineTo(...p.trail[k]); ctx.stroke();
        }
        ctx.fillStyle = `rgba(${col},0.95)`;
        ctx.beginPath(); ctx.arc(p.x, y, near ? 3.2 : 2.2, 0, 6.28); ctx.fill();
        if (p.x > W + 30) packets[i] = spawn(false);
      });
      requestAnimationFrame(draw);
    };
    build();
    addEventListener('resize', build);
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    hero.addEventListener('pointerleave', () => { mouse = { x: -999, y: -999 }; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
    requestAnimationFrame(draw);
  }

  /* ---------- 3) 글자 단위 등장 ---------- */
  const splitChars = (el) => {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach((ch) => {
            if (ch === ' ' || ch === '\n') { frag.append(ch); return; }
            const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    qa('.ch', el).forEach((c, i) => c.style.setProperty('--i', i));
    el.setAttribute('aria-label', el.textContent);
  };
  if (!reduce) {
    qa('.section-title, .case-title').forEach(splitChars);
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('chars-in'); io.unobserve(e.target); }
    }), { threshold: 0.3 });
    // 로더가 끝난 뒤 시작
    const start = () => qa('[data-split]').forEach((el) => io.observe(el));
    document.documentElement.classList.contains('ready') ? start()
      : new MutationObserver((m, o) => { if (document.documentElement.classList.contains('ready')) { o.disconnect(); start(); } })
          .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- 4) 숫자 카운트업 ---------- */
  const countEls = qa('.hero-stats b, .gh-stats b').filter((b) => /^\d+/.test(b.textContent.trim()));
  if (!reduce && countEls.length) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, m = el.textContent.trim().match(/^(\d+)(.*)$/), to = +m[1], suf = m[2];
      const t0 = performance.now(), dur = 1100 + Math.min(900, to * 8);
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - (1 - p) ** 4));
        el.textContent = v + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0' + suf;
      setTimeout(() => requestAnimationFrame(tick), 300);
    }), { threshold: 0.6 });
    countEls.forEach((el) => io.observe(el));
  }

  /* ---------- 5) 커스텀 커서 ---------- */
  if (finePointer && !reduce) {
    const dot = document.createElement('div'), ring = document.createElement('div');
    dot.className = 'cur-dot'; ring.className = 'cur-ring';
    ring.innerHTML = '<span></span>';
    document.body.append(dot, ring);
    document.documentElement.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; });
    const loop = () => { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); };
    loop();
    const label = q('span', ring);
    document.addEventListener('pointerover', (e) => {
      const card = e.target.closest('.project-card');
      const hot = e.target.closest('a, button, [role=button], input, .node, summary');
      ring.classList.toggle('big', !!card);
      ring.classList.toggle('hot', !card && !!hot);
      label.textContent = card ? 'VIEW' : '';
    });
    document.addEventListener('pointerdown', () => ring.classList.add('down'));
    document.addEventListener('pointerup', () => ring.classList.remove('down'));
    document.addEventListener('pointerleave', () => { dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener('pointerenter', () => { dot.style.opacity = ring.style.opacity = ''; });
  }

  /* ---------- 6) 카드 기울기 + 빛 반사 ---------- */
  if (finePointer && !reduce) {
    qa('.project-card, .grid-5 > article, .gh-panel, .contact-list li, .profile-card').forEach((el) => {
      el.classList.add('tilt');
      const max = el.classList.contains('project-card') ? 4 : 6;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%');
        el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- 7) 섹션 사이드 내비 (메인) ---------- */
  const sideNav = q('.side-nav');
  if (sideNav) {
    const links = qa('a', sideNav);
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a) => { const s = q(a.getAttribute('href')); if (s) io.observe(s); });
  }
})();
