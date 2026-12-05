(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let motionPref = null; try { motionPref = localStorage.getItem('motion'); } catch (e) {}
const reduced = motionPref === 'off';
document.documentElement.classList.toggle('no-motion', reduced);
const setMotion = off => { try { localStorage.setItem('motion', off ? 'off' : 'on'); } catch (e) {} location.reload(); };
$('#yr').textContent = new Date().getFullYear();

/* ---------- loading screen (real progress) ---------- */
const MSGS = ['booting portfolio.sh…', 'warming redis cache…', 'connecting kafka consumers…', 'waking up the agents…', 'compiling pixels…', 'almost there…'];
(() => {
  const boot = $('#boot'), bar = $('#ldBar'); let finished = false;
  const reveal = () => { boot.classList.add('done'); setTimeout(() => document.body.classList.add('loaded'), 250); };
  if (reduced) { boot.classList.add('done'); document.body.classList.add('loaded'); return; }
  const finish = () => {
    if (finished) return; finished = true; 
    const w = getComputedStyle(bar).width; bar.style.animation = 'none'; bar.style.width = w; void bar.offsetWidth; bar.style.transition = 'width .55s cubic-bezier(.2,.8,.2,1)'; bar.style.width = '100%';
    setTimeout(reveal, 250);
  };
  const ready = Promise.all([
    new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })),
    document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
    new Promise(r => setTimeout(r, 500))
  ]);
  ready.then(finish);
  setTimeout(finish, 9000);
})();
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ---------- logos ---------- */
const LG = window.LOGOS || {};
const L = (k, size = 16, color) => LG[k] ? `<svg class="lg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" fill="${color || LG[k].c}"><path d="${LG[k].d}"/></svg>` : '';
const TAGLOGO = { python: 'python', fastapi: 'fastapi', langgraph: 'langchain', 'kafka (redpanda)': 'apachekafka', redis: 'redis', 'docker compose': 'docker', docker: 'docker', streamlit: 'streamlit', 'gemini api': 'googlegemini', render: 'render', postgresql: 'postgresql', 'amazon sqs': 'amazonsqs', aws: 'amazonaws', django: 'django' };
$$('.tags span').forEach(t => { const k = TAGLOGO[t.textContent.trim().toLowerCase()]; if (k) t.insertAdjacentHTML('afterbegin', L(k, 12)); });
$$('[data-logo]').forEach(a => a.insertAdjacentHTML('afterbegin', L(a.dataset.logo, 16)));
$$('.about-photo .chip').forEach((c, i) => { const k = ['fastapi', 'langchain', 'apachekafka'][i]; if (k) c.insertAdjacentHTML('afterbegin', L(k, 13)); });

/* ---------- replay intro ---------- */
function replayIntro() {
  const b = document.body; scrollTo({ top: 0, behavior: 'auto' });
  b.classList.add('snap'); b.classList.remove('loaded'); void b.offsetWidth; b.classList.remove('snap'); void b.offsetWidth;
  setTimeout(() => b.classList.add('loaded'), 120);
}
document.addEventListener('click', e => { if (e.target.closest('#replay') || e.target.closest('.logo')) { e.preventDefault(); replayIntro(); } });

/* ---------- theme ---------- */
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme');
if (savedTheme) root.dataset.theme = savedTheme;
const applyTheme = () => { const t = root.dataset.theme === 'light' ? 'dark' : 'light'; root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) {} };
function toggleTheme(ev) {
  const btn = $('#themeBtn'), b = btn.getBoundingClientRect();
  const x = ev && ev.clientX ? ev.clientX : b.left + b.width / 2, y = ev && ev.clientY ? ev.clientY : b.top + b.height / 2;
  if (!document.startViewTransition || reduced) return applyTheme();
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(applyTheme);
  vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 1200, easing: 'cubic-bezier(.7,0,.25,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}
$('#themeBtn').onclick = e => toggleTheme(e);

/* ---------- typed text ---------- */
const roles = ['Backend Engineer', 'AI / LLM Engineer', 'Multi-Agent Systems Builder', 'Python & FastAPI Developer'];
let ri = 0, ci = 0, del = false;
(function type() {
  const w = roles[ri], t = $('#typed');
  t.textContent = w.slice(0, ci);
  if (!del && ci === w.length) { del = true; return setTimeout(type, 1400); }
  if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; }
  ci += del ? -1 : 1;
  setTimeout(type, del ? 35 : 75);
})();

/* ---------- particle background ---------- */
const cv = $('#bg'), cx = cv.getContext('2d');
let W, H, pts = [], mouse = { x: -999, y: -999 };
function resize() { W = cv.width = innerWidth; H = cv.height = innerHeight; pts = Array.from({ length: Math.min(90, W / 16) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4 })); }
addEventListener('resize', resize); resize();
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
(function draw() {
  cx.clearRect(0, 0, W, H);
  const light = root.dataset.theme === 'light';
  const col = light ? '70,60,200' : '0,212,255';
  for (const p of pts) {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 120) { p.x += dx / d * 1.5; p.y += dy / d * 1.5; }
    cx.fillStyle = `rgba(${col},.7)`; cx.beginPath(); cx.arc(p.x, p.y, 1.6, 0, 7); cx.fill();
  }
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
    if (d < 130) { cx.strokeStyle = `rgba(${col},${.18 * (1 - d / 130)})`; cx.beginPath(); cx.moveTo(pts[i].x, pts[i].y); cx.lineTo(pts[j].x, pts[j].y); cx.stroke(); }
  }
  for (const p of pts) { const d = Math.hypot(p.x - mouse.x, p.y - mouse.y); if (d < 160) { cx.strokeStyle = `rgba(255,78,205,${.4 * (1 - d / 160)})`; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(mouse.x, mouse.y); cx.stroke(); } }
  if (!reduced) requestAnimationFrame(draw);
})();

/* ---------- interactive dot grid ---------- */
(() => {
  const cv = $('#dots'), g = cv.getContext('2d'); const GAP = 28, R = 170; let W, H, dpr, base, baseTheme, mx = -999, my = -999, sx = -999, sy = -999, ripples = [], running = false;
  const dark = () => root.dataset.theme !== 'light';
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; base = null; draw(); }
  function paintBase() {
    base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height; const b = base.getContext('2d'); b.scale(dpr, dpr); baseTheme = dark();
    b.fillStyle = baseTheme ? 'rgba(190,200,255,.16)' : 'rgba(51,65,85,.26)';
    for (let x = GAP / 2; x < W; x += GAP) for (let y = GAP / 2; y < H; y += GAP) { b.beginPath(); b.arc(x, y, 1, 0, 6.3); b.fill(); }
  }
  function draw() {
    if (!base || baseTheme !== dark()) paintBase();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); const dk = dark(); const now = performance.now();
    ripples = ripples.filter(r => now - r.t < 1400);
    const x0 = Math.max(0, Math.floor((sx - R) / GAP)), x1 = Math.ceil((sx + R) / GAP), y0 = Math.max(0, Math.floor((sy - R) / GAP)), y1 = Math.ceil((sy + R) / GAP);
    const hot = (x, y, k, rad, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 6.3); g.fill(); };
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {
      const x = GAP / 2 + i * GAP, y = GAP / 2 + j * GAP, d = Math.hypot(x - sx, y - sy); if (d > R) continue;
      const k = Math.pow(1 - d / R, 1.6);
      const col = dk ? `hsla(${190 + (1 - k) * 110},95%,${70 + k * 25}%,${.25 + k * .75})` : `hsla(${235 - (1 - k) * 20},55%,${35 - k * 12}%,${.3 + k * .6})`;
      hot(x, y, k, 1 + k * 2.6, col);
    }
    for (const r of ripples) {
      const age = (now - r.t) / 1400, rad = age * 420, w = 46;
      const ax = Math.max(0, Math.floor((r.x - rad - w) / GAP)), bx = Math.ceil((r.x + rad + w) / GAP), ay = Math.max(0, Math.floor((r.y - rad - w) / GAP)), by = Math.ceil((r.y + rad + w) / GAP);
      for (let i = ax; i <= bx; i++) for (let j = ay; j <= by; j++) {
        const x = GAP / 2 + i * GAP, y = GAP / 2 + j * GAP, d = Math.abs(Math.hypot(x - r.x, y - r.y) - rad); if (d > w) continue;
        const k = (1 - d / w) * (1 - age);
        hot(x, y, k, 1 + k * 3, dk ? `hsla(${300 - age * 100},95%,72%,${k})` : `hsla(${300 - age * 60},65%,40%,${k})`);
      }
    }
  }
  function loop() {
    sx += (mx - sx) * .2; sy += (my - sy) * .2; draw();
    if (Math.abs(mx - sx) > .3 || Math.abs(my - sy) > .3 || ripples.length) requestAnimationFrame(loop); else running = false;
  }
  const kick = () => { if (!running && !reduced) { running = true; requestAnimationFrame(loop); } };
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (sx < -100) { sx = mx; sy = my; draw(); } kick(); });
  document.documentElement.addEventListener('mouseleave', () => { mx = my = -999; kick(); });
  addEventListener('pointerdown', e => { ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() }); draw(); kick(); });
  new MutationObserver(() => { base = null; draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('resize', size); size();
})();

/* ---------- cursor ---------- */
const dot = $('.cursor-dot'), ring = $('.cursor-ring'); let rx = 0, ry = 0, mx = 0, my = 0;
addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
(function follow() { rx += (mx - rx) * .15; ry += (my - ry) * .15; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(follow); })();
document.addEventListener('mouseover', e => ring.classList.toggle('hover', !!e.target.closest('a,button,input,textarea,.skill')));

/* ---------- scroll: progress, reveal, active nav, counters ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target); setTimeout(() => e.target.style.transitionDelay = '', 1400);
  $$('[data-count]', e.target).forEach(counter); if (e.target.dataset.count) counter(e.target);
}), { threshold: .15 });
/* staggered reveals: 60ms between siblings that enter together, once only */
$$('.reveal').forEach(el => { const sib = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('reveal')) : [el]; el.style.transitionDelay = Math.min(sib.indexOf(el), 8) * 60 + 'ms'; io.observe(el); });
function counter(el) {
  if (el.done) return; el.done = true;
  const to = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '', t0 = performance.now();
  (function step(t) { const p = Math.min((t - t0) / 1400, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
}
const links = $$('.nav nav a');
const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
$$('section[id]').forEach(s => so.observe(s));

/* ---------- scroll-linked timeline (spring-smoothed) ---------- */
(() => {
  const vt = $('#vt'); if (!vt) return; const fill = $('#vtFill'), head = $('#vtHead'), items = $$('.vt-item', vt); const line = $('.vt-line', vt); let p = 0, target = 0, run = false;
  const measure = () => { const r = vt.getBoundingClientRect(), lr = line.getBoundingClientRect(); const probe = innerHeight * .55; target = Math.max(0, Math.min(1, (probe - lr.top) / Math.max(1, lr.height))); return lr; };
  function paint() {
    const lr = line.getBoundingClientRect(), h = lr.height;
    fill.style.transform = `scaleY(${p.toFixed(4)})`; head.style.transform = `translateY(${(p * h).toFixed(1)}px)`;
    items.forEach(it => { const d = it.querySelector('.vt-dot').getBoundingClientRect(); const dy = d.top + d.height / 2 - lr.top; it.classList.toggle('on', dy <= p * h + 2); });
  }
  function frame() { measure(); p += (target - p) * (reduced ? 1 : .14); if (Math.abs(target - p) < .0008) p = target; paint(); if (p !== target) requestAnimationFrame(frame); else run = false; }
  const kick = () => { measure(); if (reduced) { p = target; paint(); return; } if (!run) { run = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', () => { measure(); if (!run) { /* make first paint snappy even if rAF is throttled */ p += (target - p) * .5; paint(); } kick(); }, { passive: true });
  addEventListener('resize', kick); kick();
})();

/* ---------- gliding nav pill ---------- */
(() => {
  const nav = $('.nav nav'); if (!nav) return; const pill = document.createElement('span'); pill.className = 'nav-pill'; nav.prepend(pill); const items = $$('a', nav); let hov = null;
  const put = a => { if (!a) { pill.classList.remove('on'); return; } pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translateX(${a.offsetLeft}px)`; pill.classList.add('on'); };
  const rest = () => put(hov || items.find(a => a.classList.contains('active')));
  items.forEach(a => { a.addEventListener('mouseenter', () => { hov = a; rest(); }); a.addEventListener('focus', () => { hov = a; rest(); }); });
  nav.addEventListener('mouseleave', () => { hov = null; rest(); });
  items.forEach(a => a.addEventListener('blur', () => { hov = null; rest(); }));
  const mo = new MutationObserver(rest); items.forEach(a => mo.observe(a, { attributes: true, attributeFilter: ['class'] }));
  addEventListener('resize', rest); if (document.fonts && document.fonts.ready) document.fonts.ready.then(rest); setTimeout(rest, 300);
})();

/* ---------- tilt + magnetic ---------- */
$$('.tilt').forEach(el => {
  el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`; });
  el.addEventListener('mouseleave', () => el.style.transform = '');
});
/* magnetic buttons: pulled toward the cursor within a radius, spring back with overshoot */
$$('.magnetic').forEach(el => {
  if (reduced) return; let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0, run = false;
  const K = .16, D = .72;
  const step = () => { vx = (vx + (tx - x) * K) * D; vy = (vy + (ty - y) * K) * D; x += vx; y += vy; el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`; if (Math.abs(vx) + Math.abs(vy) + Math.abs(tx - x) + Math.abs(ty - y) > .08) requestAnimationFrame(step); else { run = false; el.style.translate = tx || ty ? el.style.translate : ''; } };
  const go = () => { if (!run) { run = true; requestAnimationFrame(step); } };
  document.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, rad = Math.max(r.width, r.height) * .9;
    if (Math.hypot(dx, dy) < rad) { tx = dx * .35; ty = dy * .45; go(); } else if (tx || ty) { tx = ty = 0; go(); }
  }, { passive: true });
  document.addEventListener('mouseleave', () => { tx = ty = 0; go(); });
});

/* ---------- project preview: parallax tilt inside the frame ---------- */
$$('.project .device').forEach(d => {
  if (reduced) return; const img = $('.dev-screen img', d);
  d.addEventListener('pointermove', e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; img.style.transform = `perspective(700px) scale(1.07) rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg) translate(${(-x * 8).toFixed(1)}px,${(-y * 6).toFixed(1)}px)`; });
  d.addEventListener('pointerleave', () => { img.style.transform = ''; });
});

/* ---------- about photo parallax ---------- */
const ap = $('#aboutPhoto');
if (ap && !reduced) { ap.addEventListener('mousemove', e => { const r = ap.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; $('img', ap).style.transform = `translate(${x * 14}px,${y * 8}px) scale(1.02)`; $$('.blob', ap).forEach((b, i) => b.style.translate = `${-x * (20 + i * 20)}px ${-y * 12}px`); }); ap.addEventListener('mouseleave', () => { $('img', ap).style.transform = ''; $$('.blob', ap).forEach(b => b.style.translate = ''); }); }

/* ---------- hero terminal ---------- */
const tb = $('#termBody'), ti = $('#termInput');
const out = h => { tb.insertAdjacentHTML('beforeend', h + '\n'); tb.scrollTop = tb.scrollHeight; };
const cmdsT = {
  help: () => 'commands: <span class="k">about</span> <span class="k">skills</span> <span class="k">projects</span> <span class="k">design</span> <span class="k">certs</span> <span class="k">contact</span> <span class="k">resume</span> <span class="k">theme</span> <span class="k">clear</span>',
  whoami: () => '<span class="g">gourang asati</span> — backend &amp; AI engineer, B.Tech CSE (AIML) \'27, Bhopal',
  about: () => 'I build event-driven Python services and LLM multi-agent systems, and I design posters on the side.',
  skills: () => 'python · fastapi · asyncio · kafka · redis · sqs · postgres · langgraph · mcp · docker · aws',
  projects: () => '1. autonomous-it-responder (multi-agent)\n2. ai-resume-analyzer (gemini + ocr)\n3. flash-sale-backend (sqs + redis)\n→ scrolling to projects…',
  design: () => 'posters: bottomless brunch · special pizza · beeswax wraps\n→ scrolling to design…',
  certs: () => '12 certificates (NPTEL, Cisco, Udemy, HackerRank…)\n→ scrolling to certificates…',
  contact: () => 'email: gourangasati0@gmail.com\ngithub.com/gourangasati · linkedin.com/in/gourangasati',
  resume: () => 'opening resume…',
  theme: () => 'toggling theme…',
  clear: () => { tb.innerHTML = ''; return ''; },
  sudo: () => '<span class="k">nice try :)</span> permission denied',
  ls: () => 'projects/  design/  certificates/  resume.pdf'
};
const after = { projects: () => go('#projects'), design: () => go('#design'), certs: () => go('#certificates'), resume: () => open('assets/Gourang_Asati_Resume.pdf'), theme: toggleTheme };
function runT(c) { out(`<span class="p">$</span> ${c.replace(/</g, '&lt;')}`); const k = c.trim().toLowerCase().split(' ')[0]; if (!k) return; const f = cmdsT[k]; const r = f ? f() : `command not found: ${k.replace(/</g, '&lt;')}. try <span class="k">help</span>`; if (r) out(r); if (after[k]) setTimeout(after[k], 500); }
$('#termForm').onsubmit = e => { e.preventDefault(); runT(ti.value); ti.value = ''; };
(async () => { await sleep(reduced ? 0 : 2400); for (const c of ['whoami', 'skills', 'help']) { if (reduced) { runT(c); continue; } out(`<span class="p">$</span> `); tb.innerHTML = tb.innerHTML.replace(/\n$/, ''); for (const ch of c) { tb.insertAdjacentText('beforeend', ch); await sleep(60); } tb.insertAdjacentText('beforeend', '\n'); const r = cmdsT[c](); out(r); await sleep(500); } })();

/* ---------- deco shapes ---------- */
const decoSets = {
  hero: [['ring', 47, 78, .04], ['plus', 48, 8, -.03], ['tri', 90, 20, .05], ['dots', 55, 64, -.02], ['sq', 52, 86, .04], ['brk', 94, 70, -.05], ['squig', 30, 92, .03]],
  projects: [['plus', 4, 6, .04], ['ring', 93, 10, -.04], ['dots', 90, 48, .03], ['tri', 3, 70, -.03], ['squig', 70, 3, .04]],
  design: [['orb', 6, 20, .05], ['sq', 92, 14, -.04], ['plus', 90, 60, .04], ['ring', 4, 74, -.03], ['brk', 50, 4, .03], ['dots', 20, 92, -.02]],
  skills: [['dots', 92, 6, .03], ['sq', 3, 30, -.04], ['plus', 94, 55, .04], ['orb', 4, 80, .05], ['tri', 88, 90, -.03]],
  contact: [['ring', 92, 12, .04], ['tri', 6, 22, -.04], ['plus', 88, 70, .03], ['orb', 4, 80, .04], ['squig', 60, 4, -.03]]
};
const shapeHTML = { ring: '<b class="sh-ring"></b>', plus: '<b class="sh-plus">+</b>', tri: '<b class="sh-tri"></b>', dots: '<b class="sh-dots"></b>', orb: '<b class="sh-orb"></b>', sq: '<b class="sh-sq"></b>', brk: '<b class="sh-brk">{ }</b>', squig: '<b class="sh-squig"></b>' };
const shapes = [];
$$('[data-deco]').forEach(sec => {
  const layer = document.createElement('div'); layer.className = 'deco-layer'; layer.setAttribute('aria-hidden', 'true');
  decoSets[sec.dataset.deco].forEach(([t, x, y, d], i) => { const s = document.createElement('div'); s.className = 'shape'; s.style.left = x + '%'; s.style.top = y + '%'; s.innerHTML = shapeHTML[t]; s.firstChild.style.animationDelay = (-i * 1.3) + 's'; layer.append(s); shapes.push([s, d]); });
  sec.prepend(layer);
});
if (!reduced) addEventListener('mousemove', e => { const x = e.clientX - innerWidth / 2, y = e.clientY - innerHeight / 2; for (const [s, d] of shapes) s.style.transform = `translate(${x * d}px,${y * d}px)`; });

/* ---------- marquee ---------- */
const techs = [['Python', 'python'], ['FastAPI', 'fastapi'], ['Kafka', 'apachekafka'], ['Redis', 'redis'], ['LangGraph', 'langchain'], ['MCP'], ['Docker', 'docker'], ['PostgreSQL', 'postgresql'], ['Amazon SQS', 'amazonsqs'], ['Gemini', 'googlegemini'], ['Qdrant'], ['AWS', 'amazonaws'], ['Django', 'django'], ['TensorFlow', 'tensorflow'], ['Git', 'git'], ['Design 🎨']];
$('.marquee .track').innerHTML = [...techs, ...techs].map(([t, k]) => `<span>${k ? L(k, 18) : ''}${t}</span>`).join('');

/* ---------- project devices: hover to run ---------- */
$$('.device').forEach(d => {
  const img = $('.shot', d); let on = false;
  const run = v => { if (v === on) return; on = v; d.classList.toggle('run', v); img.src = v ? img.dataset.gif + '?r=' + Date.now() : img.dataset.still; };
  d.addEventListener('mouseenter', () => run(true)); d.addEventListener('mouseleave', () => run(false));
  d.addEventListener('focus', () => run(true)); d.addEventListener('blur', () => run(false));
  d.addEventListener('click', () => run(!on));
  d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(!on); } });
});

/* ---------- spotlight borders ---------- */
$$('.project,.exp,.cert,.about-grid>.glass,.design-notes>.glass,.stat,.contact-info,#contactForm').forEach(el => el.classList.add('spot'));
document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('.spot'); if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });

/* ---------- global hover grow ---------- */
const GROW = [
  ['.bcard,.project,.exp,.term,.about-grid>.glass,.contact-info,#contactForm,.play', 1.025],
  ['.stat,.cert,.layer,.device,.design-notes>.glass,.tl-item,.msg', 1.045],
  ['.btn,.icon-btn,.kbd-btn,.pill,.facts span,.tags span,.chip,.socials a,.links a,.lnk,.logo,.nav nav a,.filters button,.chat-quick button', 1.09]
];
function growTo(el, to) {
  const cur = parseFloat(getComputedStyle(el).scale) || 1; if (el._g) el._g.cancel();
  el._g = el.animate([{ scale: cur }, { scale: to }], { duration: 280, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'forwards' });
}
if (!reduced && matchMedia('(hover:hover)').matches) {
  const find = t => { for (let el = t; el && el !== document; el = el.parentElement) { if (el.closest && el.closest('.about-photo')) return null; for (const [sel, v] of GROW) if (el.matches(sel)) return [el, v]; } return null; };
  document.addEventListener('mouseover', e => { const r = e.target.closest ? find(e.target) : null; if (r && !r[0].contains(e.relatedTarget)) growTo(r[0], r[1]); });
  document.addEventListener('mouseout', e => { const r = e.target.closest ? find(e.target) : null; if (r && !r[0].contains(e.relatedTarget)) growTo(r[0], 1); });
}

/* ---------- about photo: click fun ---------- */
(() => {
  const ph = $('#aboutPhoto'); if (!ph) return; const im = $('img', ph), bub = $('#bubble'); let n = 0, bt;
  const msgs = ['Hi! 👋', 'Let\'s build something 🚀', 'Open to work!', 'Backend + AI = ❤️', 'I also design 🎨', 'Hire me? 😄', 'Ouch, that tickles!'];
  const emojis = ['✨', '🚀', '💻', '🎨', '⚡', '🐍', '🔥', '💜', '⭐'];
  ph.addEventListener('click', e => {
    n++; const r = ph.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    bub.textContent = n % 7 === 0 ? 'You found the spin! 🌀' : msgs[(n - 1) % msgs.length]; bub.classList.add('show'); clearTimeout(bt); bt = setTimeout(() => bub.classList.remove('show'), 2000);
    if (reduced) return;
    const spin = n % 7 === 0;
    im.animate(spin ? [{ rotate: '0deg', scale: 1.1 }, { rotate: '360deg', scale: 1.25, offset: .5 }, { rotate: '360deg', scale: 1.1 }]
      : [{ scale: 1.1, rotate: '0deg' }, { scale: .9, rotate: '-4deg', offset: .22 }, { scale: 1.22, rotate: '5deg', offset: .55 }, { scale: 1.1, rotate: '0deg' }], { duration: spin ? 900 : 600, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    const sk = document.createElement('i'); sk.className = 'shock'; sk.style.left = x + 'px'; sk.style.top = y + 'px'; ph.append(sk);
    sk.animate([{ scale: .3, opacity: .9 }, { scale: 6, opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => sk.remove();
    const cnt = spin ? 28 : 14;
    for (let i = 0; i < cnt; i++) {
      const p = document.createElement('span'); p.className = 'fx'; p.textContent = emojis[(Math.random() * emojis.length) | 0]; p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px'; document.body.append(p);
      const a = Math.random() * Math.PI * 2, v = 70 + Math.random() * 150, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 60;
      p.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.2) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${dx * 1.2}px),calc(-50% + ${dy + 120}px)) scale(.6)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => p.remove();
    }
  });
})();

/* ---------- skills: bento + pipeline ---------- */
const ICON = {
  code: '<path d="M16 12 6 24l10 12M32 12l10 12-10 12M28 8 20 40"/>',
  server: '<rect x="6" y="8" width="36" height="12" rx="3"/><rect x="6" y="28" width="36" height="12" rx="3"/><path d="M12 14h.01M12 34h.01M30 14h8M30 34h8"/>',
  brain: '<circle cx="10" cy="14" r="4"/><circle cx="10" cy="34" r="4"/><circle cx="24" cy="24" r="5"/><circle cx="38" cy="14" r="4"/><circle cx="38" cy="34" r="4"/><path d="m13 16 8 6M13 32l8-6M27 22l8-6M27 26l8 6"/>',
  db: '<ellipse cx="24" cy="11" rx="15" ry="6"/><path d="M9 11v13c0 3.3 6.7 6 15 6s15-2.7 15-6V11M9 24v13c0 3.3 6.7 6 15 6s15-2.7 15-6V24"/>',
  cloud: '<path d="M14 36a8 8 0 0 1-1-15.9A11 11 0 0 1 34 17a9 9 0 0 1 1 19Z"/><path d="m20 28 4-4 4 4M24 24v10"/>',
  tree: '<circle cx="24" cy="9" r="5"/><circle cx="11" cy="37" r="5"/><circle cx="37" cy="37" r="5"/><circle cx="24" cy="25" r="4"/><path d="M24 14v7M21 28l-7 6M27 28l7 6"/>'
};
// [name, color, badge]
const cats = [
  { t: 'Languages', i: 'code', c: '#4f8cff', note: 'Where I think in', s: [['Python', '#ffd343', 'Py'], ['SQL', '#f29111', 'SQL'], ['C++', '#659ad2', 'C++'], ['Java', '#f89820', 'Jv'], ['C', '#a8b9cc', 'C']] },
  { t: 'Backend & APIs', i: 'server', c: '#2ee59d', note: 'Services that stay up', s: [['FastAPI', '#2ee59d', 'Fa'], ['Django', '#44b78b', 'Dj'], ['DRF', '#ff5252', 'DRF'], ['REST APIs', '#00d4ff', 'API'], ['Asyncio', '#ffd343', 'As'], ['JWT Auth', '#ff4ecd', 'JWT'], ['Event-Driven', '#a78bfa', 'ED']] },
  { t: 'AI / LLM', i: 'brain', c: '#ff4ecd', note: 'Agents with guardrails', s: [['LangGraph', '#ff4ecd', 'LG'], ['LiteLLM', '#7aa2ff', 'LL'], ['MCP', '#a78bfa', 'MCP'], ['Gemini API', '#4f8cff', 'Gm'], ['RAG / Qdrant', '#dc244c', 'RAG'], ['Prompt Guardrails', '#ffb454', 'PG'], ['TensorFlow', '#ff8f00', 'TF'], ['CNNs', '#00d4ff', 'CNN'], ['OpenCV', '#5cd65c', 'CV']] },
  { t: 'Data & Messaging', i: 'db', c: '#ffb454', note: 'State, streams & queues', s: [['PostgreSQL', '#6aa2d8', 'Pg'], ['Redis', '#ff5252', 'Rd'], ['SQLite', '#58b4e6', 'Sq'], ['Kafka (Redpanda)', '#ff6a3d', 'Kf'], ['Amazon SQS', '#ff9900', 'SQS']] },
  { t: 'Cloud & DevOps', i: 'cloud', c: '#00d4ff', note: 'Ship it, observe it', s: [['Docker', '#2496ed', 'Dk'], ['Compose', '#2496ed', 'Dc'], ['AWS', '#ff9900', 'AWS'], ['Render', '#46e3b7', 'Rn'], ['Git', '#f05033', 'Git'], ['pytest', '#0a9edc', 'pt']] },
  { t: 'Core CS', i: 'tree', c: '#a78bfa', note: 'The fundamentals', s: [['DSA', '#a78bfa', 'DS'], ['OOP', '#ff4ecd', 'OOP'], ['Distributed Sys', '#00d4ff', 'DS+'], ['DBMS', '#ffb454', 'DB'], ['OS', '#2ee59d', 'OS'], ['Networks', '#4f8cff', 'CN']] }
];
const SKLOGO = { Python: 'python', 'C++': 'cplusplus', Java: 'openjdk', C: 'c', FastAPI: 'fastapi', Django: 'django', DRF: 'django', Asyncio: 'python', 'JWT Auth': 'jsonwebtokens', LangGraph: 'langchain', 'Gemini API': 'googlegemini', TensorFlow: 'tensorflow', CNNs: 'tensorflow', OpenCV: 'opencv', PostgreSQL: 'postgresql', Redis: 'redis', SQLite: 'sqlite', 'Kafka (Redpanda)': 'apachekafka', 'Amazon SQS': 'amazonsqs', Docker: 'docker', Compose: 'docker', AWS: 'amazonaws', Render: 'render', Git: 'git', pytest: 'pytest' };
const bento = $('#bento');
cats.forEach((k, ci) => {
  const el = document.createElement('div'); el.className = 'bcard glass reveal'; el.style.setProperty('--cc', k.c);
  el.innerHTML = `<div class="b-head"><svg class="b-ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICON[k.i]}</svg><div><h3>${k.t}</h3><small class="mono">${k.note}</small></div></div><div class="b-chips">${k.s.map(([n, c, b], i) => `<span class="sk" style="--sc:${c};--d:${0.25 + i * 0.07}s">${SKLOGO[n] && LG[SKLOGO[n]] ? `<b class="lgb">${L(SKLOGO[n], 16)}</b>` : `<b class="mono">${b}</b>`}${n}</span>`).join('')}</div>`;
  el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  el.addEventListener('mousemove', e => { $$('.sk', el).forEach(c => { const r = c.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 160) * 7; c.style.setProperty('--dx', (dx / d * f).toFixed(1) + 'px'); c.style.setProperty('--dy', (dy / d * f).toFixed(1) + 'px'); }); });
  el.addEventListener('mouseleave', () => $$('.sk', el).forEach(c => { c.style.setProperty('--dx', '0px'); c.style.setProperty('--dy', '0px'); }));
  el.addEventListener('click', e => { const chip = e.target.closest('.sk'); if (!chip || reduced) return; const col = chip.style.getPropertyValue('--sc'); for (let i = 0; i < 14; i++) { const p = document.createElement('i'); p.className = 'spark'; p.style.background = col; p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px'; document.body.append(p); const a = Math.random() * 6.28, v = 40 + Math.random() * 70; p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v}px) scale(0)`, opacity: 0 }], { duration: 600 + Math.random() * 300, easing: 'ease-out' }).onfinish = () => p.remove(); } });
  bento.append(el); io.observe(el);
});
const layers = [
  ['Entry', 'FastAPI · Django · DRF · JWT', '#2ee59d', 'Requests enter here: async APIs, secured with JWT auth and validated before anything else runs.'],
  ['Events', 'Kafka (Redpanda) · Amazon SQS', '#ff6a3d', 'Work is decoupled into events: at-least-once processing, dead-letter queues, no blocked requests.'],
  ['Agents', 'LangGraph · MCP · LiteLLM · Gemini', '#ff4ecd', 'LLM agents triage, investigate with tools (MCP) and decide, wrapped in prompt-injection guardrails.'],
  ['State', 'PostgreSQL · Redis · Qdrant', '#ffb454', 'Durable data in Postgres, locks/caching/circuit breakers in Redis, vector search for RAG in Qdrant.'],
  ['Ship', 'Docker · Compose · AWS · Render · pytest', '#00d4ff', 'Containerised, tested end to end, deployed with health and readiness endpoints.']
];
const PL = [['fastapi', 'django', 'jsonwebtokens'], ['apachekafka', 'amazonsqs'], ['langchain', 'googlegemini'], ['redis', 'postgresql', 'sqlite'], ['docker', 'amazonaws', 'git', 'pytest']];
const pipe = $('#pipe'), cap = $('#pipeCap'); let user = false, vis = false, step = 0;
layers.forEach(([t, s, c, d], i) => {
  const n = document.createElement('div'); n.className = 'layer'; n.style.setProperty('--lc', c); n.tabIndex = 0;
  n.innerHTML = `<span class="mono idx">0${i + 1}</span><b>${t}</b><div class="l-logos">${PL[i].map(k => L(k, 22)).join('')}</div><small class="mono">${s}</small>`;
  const on = () => { pipe.classList.add('has'); $$('.layer', pipe).forEach(x => x.classList.toggle('act', x === n)); cap.textContent = d; cap.style.color = c; };
  const off = () => { pipe.classList.remove('has'); $$('.layer', pipe).forEach(x => x.classList.remove('act')); cap.textContent = '↑ Hover a layer to see what I use it for.'; cap.style.color = ''; };
  n.addEventListener('mouseenter', () => { user = true; on(); }); n.addEventListener('focus', () => { user = true; on(); }); n.addEventListener('mouseleave', () => { user = false; off(); }); n.addEventListener('blur', () => { user = false; off(); });
  pipe.append(n);
  n._on = on; n._off = off;
  if (i < layers.length - 1) { const a = document.createElement('div'); a.className = 'arrow'; a.innerHTML = '<i></i>'; pipe.append(a); }
});

if (!reduced) {
  new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting), { threshold: .3 }).observe(pipe);
  setInterval(() => { if (user || !vis) return; const ls = $$('.layer', pipe); ls[step % ls.length]._on(); step++; }, 2600);
  pipe.addEventListener('mouseleave', () => { step = 0; });
}

/* ---------- certificates ---------- */
const CERTLOGO = { 'Cisco': 'cisco', 'Udemy': 'udemy', 'HackerRank': 'hackerrank' };
const certs = [
  ['Programming, DSA & Algorithms using Python', 'NPTEL · Jul–Sep 2025', 'nptel-dsa-python.pdf'],
  ['Data Structures & Algorithms Python Bootcamp', 'Udemy · Mar 2025', 'udemy-dsa-python.png'],
  ['Python Essentials 2', 'Cisco Networking Academy · Mar 2025', 'python-essentials-2.pdf'],
  ['Python (Basic)', 'HackerRank', 'hackerrank-python-basic.pdf'],
  ['Introduction to Modern AI', 'Cisco Networking Academy · Nov 2025', 'intro-modern-ai.pdf'],
  ['Apply AI: Analyze Customer Reviews', 'Cisco Networking Academy · Nov 2025', 'apply-ai-customer-reviews.pdf'],
  ['Introduction to Cybersecurity', 'Cisco Networking Academy · Aug 2025', 'intro-cybersecurity.pdf'],
  ['Cybersecurity Essentials', 'Cisco Networking Academy · Aug 2025', 'cybersecurity-essentials.pdf'],
  ['English for IT 2', 'Cisco Networking Academy · Mar 2025', 'english-for-it-2.pdf'],
  ['Digital Application Fundamentals', 'IT-ITeS SSC Nasscom · Smartbridge', 'digital-application-fundamentals.pdf'],
  ['Vidya AI Workshop', 'LNCT Bhopal · Sept 2025', 'vidya-ai-workshop.pdf'],
  ['CII Young Indians IDS 4.0 (Phase DO)', 'Innovation vertical · Participation', 'cii-yi-ids-4.png']
];
const cg = $('#certs'), lb = $('#lightbox');
certs.forEach(([t, s, f]) => {
  const img = f.endsWith('.png'), a = document.createElement(img ? 'button' : 'a');
  const ik = Object.keys(CERTLOGO).find(x => s.includes(x)), mono = s.split(' · ')[0].split(' ').map(w => w[0]).join('').slice(0, 4).toUpperCase();
  a.className = 'cert glass reveal'; a.innerHTML = `<div class="c-top"><span class="c-logo">${ik ? L(CERTLOGO[ik], 22) : `<em class="mono">${mono}</em>`}</span><span class="mono">${img ? 'IMAGE' : 'PDF'} ↗</span></div><b>${t}</b><small>${s}</small>`;
  if (img) a.onclick = () => showLb([['assets/certificates/' + f, t]], 0);
  else { a.href = 'assets/certificates/' + f; a.target = '_blank'; a.rel = 'noopener'; }
  cg.append(a); io.observe(a);
});
let gal = [], gi = 0;
const lbImg = $('img', lb), lbCap = $('#lbCap');
function showLb(list, i) { gal = list; gi = (i + list.length) % list.length; lbImg.src = list[gi][0]; lbCap.textContent = list[gi][1] + (list.length > 1 ? `  (${gi + 1}/${list.length})` : ''); $('#lbPrev').classList.toggle('hidden', list.length < 2); $('#lbNext').classList.toggle('hidden', list.length < 2); lb.classList.remove('hidden'); }
lb.onclick = e => { if (e.target === lb || e.target.id === 'lbClose') lb.classList.add('hidden'); };
$('#lbPrev').onclick = () => showLb(gal, gi - 1); $('#lbNext').onclick = () => showLb(gal, gi + 1);
addEventListener('keydown', e => { if (lb.classList.contains('hidden')) return; if (e.key === 'Escape') lb.classList.add('hidden'); if (e.key === 'ArrowRight') showLb(gal, gi + 1); if (e.key === 'ArrowLeft') showLb(gal, gi - 1); });
const designs = [['assets/design/brunch.jpg', 'Bottomless Brunch — event poster'], ['assets/design/pizza.jpg', 'Special Pizza — food advertisement'], ['assets/design/wraps.jpg', 'Beeswax Wraps — product poster']];
$$('.poster').forEach(p => p.onclick = () => showLb(designs, +p.dataset.i));
$('#fan').addEventListener('touchstart', () => $('#fan').classList.add('open'), { passive: true });

/* ---------- contact ---------- */
const WEB3FORMS_KEY = '583ef1cb-e88c-413f-93c2-a25300459898'; // free key from web3forms.com, sent to your email
$('#contactForm').addEventListener('submit', async e => {
  e.preventDefault(); const form = e.target, d = new FormData(form), btn = $('button[type=submit]', form), note = $('small', form), label = btn.textContent;
  const fallback = () => { location.href = `mailto:gourangasati0@gmail.com?subject=${encodeURIComponent('Portfolio message from ' + d.get('name'))}&body=${encodeURIComponent(d.get('msg') + '\n\n— ' + d.get('name') + ' (' + d.get('email') + ')')}`; };
  if (d.get('botcheck')) return;
  const KEY = 'msgLog', DAY = 864e5; let log = []; try { log = JSON.parse(localStorage.getItem(KEY) || '[]').filter(t => Date.now() - t < DAY); } catch (e) {}
  if (log.length >= 2) { const hrs = Math.ceil((DAY - (Date.now() - log[0])) / 36e5); note.textContent = `You've reached the limit of 2 messages per day. Please try again in about ${hrs} hour${hrs > 1 ? 's' : ''}, or email me directly.`; return; }
  if (WEB3FORMS_KEY.startsWith('PASTE')) return fallback();
  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: 'Portfolio message from ' + d.get('name'), from_name: 'Portfolio website', name: d.get('name'), email: d.get('email'), message: d.get('msg') }) });
    const j = await r.json();
    if (!r.ok || !j.success) throw new Error(j.message || 'failed');
    log.push(Date.now()); try { localStorage.setItem(KEY, JSON.stringify(log)); } catch (e) {}
    form.reset(); btn.textContent = 'Sent ✓'; note.textContent = 'Thanks! Your message is in my inbox and I will reply soon.';
  } catch (err) {
    btn.textContent = label; note.textContent = 'Could not send right now. Opening your email app instead…'; setTimeout(fallback, 900);
  } finally { btn.disabled = false; setTimeout(() => { btn.textContent = label; }, 3500); }
});
$('#copyMail').onclick = e => { navigator.clipboard?.writeText('gourangasati0@gmail.com'); e.target.textContent = 'Copied ✓'; setTimeout(() => e.target.textContent = 'Copy email', 1600); };

function go(h) { $(h).scrollIntoView({ behavior: 'smooth' }); }

/* ---------- chatbot ---------- */
/* ---- smarter bot: weighted keyword scoring, follow-ups, action buttons ---- */
const EMAIL = (($('a[href^="mailto:"]') || {}).href || '').replace('mailto:', '');
const SEC = { projects: ['Projects', '#projects'], skills: ['Skills', '#skills'], exp: ['Experience', '#experience'], place: ['Placements', '#placements'], design: ['Design', '#design'], certs: ['Certificates', '#certificates'], contact: ['Contact form', '#contact'], about: ['About', '#about'], play: ['Play the game', '#play'] };
const LINKS = { gh: ['GitHub', 'https://github.com/gourangasati'], li: ['LinkedIn', 'https://linkedin.com/in/gourangasati'], lc: ['LeetCode', 'https://leetcode.com/u/gourang_asati04/'], hr: ['HackerRank', 'https://www.hackerrank.com/profile/gourangasati0'], cv: ['Download resume', 'assets/Gourang_Asati_Resume.pdf'], demo1: ['IT Responder demo', 'https://autonomous-it-responder.onrender.com/'], demo2: ['Resume Analyzer demo', 'https://airesume-47n0.onrender.com/'], code1: ['IT Responder code', 'https://github.com/gourangasati/majorproject'], code2: ['Resume Analyzer code', 'https://github.com/gourangasati/airesume'], code3: ['Heritage code', 'https://github.com/gourangasati/Heritage_site_detection'], code4: ['Receipt app code', 'https://github.com/gourangasati/recipt_printing'] };
// k: [keyword, weight]. A keyword matches a whole word (or word prefix for 4+ letter words) or a phrase.
const INTENTS = [
  { id: 'greet', k: [['hi', 3], ['hello', 3], ['hey', 3], ['hii', 3], ['namaste', 3], ['good morning', 3], ['good evening', 3], ['yo', 2]], a: 'Hey! 👋 I\'m Gourang\'s portfolio bot. Ask me about his projects, skills, internship, placements or how to reach him.', next: ['Projects', 'Skills', 'Is he available?'] },
  { id: 'thanks', k: [['thanks', 3], ['thank you', 3], ['thx', 3], ['great', 1], ['awesome', 1], ['nice', 1], ['cool', 1]], a: 'You\'re welcome! Anything else you\'d like to know?', next: ['Projects', 'Contact'] },
  { id: 'bye', k: [['bye', 3], ['goodbye', 3], ['see you', 3], ['later', 1]], a: 'Thanks for stopping by! If you\'d like to talk, the contact form is the quickest way. 🙂', go: ['contact'] },
  { id: 'who', k: [['who', 2], ['about', 2], ['yourself', 3], ['introduce', 3], ['tell me about', 3], ['gourang', 2], ['summary', 2], ['profile', 1], ['bio', 2]], a: 'Gourang Asati is a B.Tech CSE (AIML) student in Bhopal (graduating 2027) who builds event-driven Python backends and LLM multi-agent systems. He has 2 AI projects deployed with live demos, interned at MANIT Bhopal, solved 350+ LeetCode problems and was selected through Infosys HackWithInfy.', go: ['about', 'projects'], next: ['Skills', 'Projects', 'Placements'] },
  { id: 'skills', k: [['skill', 3], ['stack', 3], ['tech', 2], ['technology', 3], ['technologies', 3], ['tools', 2], ['language', 2], ['languages', 2], ['know', 1], ['good at', 2], ['expert', 2], ['strength', 2], ['strengths', 2]], a: 'Core stack: **Python**, FastAPI, Django, asyncio · **Kafka/Redpanda**, Redis, Amazon SQS, PostgreSQL · **LangGraph**, MCP, Gemini API, Qdrant (RAG) · Docker and AWS. Also comfortable with SQL, C++ and Java.', go: ['skills'], next: ['Projects', 'DSA profiles', 'Experience'] },
  { id: 'python', k: [['python', 3], ['fastapi', 3], ['django', 3], ['asyncio', 3]], a: 'Python is his main language. He has used it for FastAPI services (IT Responder, SQS pipeline), a Django receipt-printing app, an image-classification project and a Streamlit app, plus 350+ LeetCode problems.', go: ['projects'], next: ['Projects', 'DSA profiles'] },
  { id: 'infra', k: [['kafka', 3], ['redpanda', 3], ['redis', 3], ['sqs', 3], ['docker', 3], ['aws', 3], ['postgres', 3], ['postgresql', 3], ['queue', 2], ['backend', 2], ['event driven', 3], ['microservice', 2]], a: 'Backend infrastructure: **Kafka (Redpanda)** and **Redis** in the IT Responder (at-least-once processing, dead-letter queue, circuit breaker), **Amazon SQS + PostgreSQL + Redis locking** in the flash-sale backend, and an **SQS** image pipeline at MANIT. Everything is containerised with Docker.', go: ['projects'], next: ['IT Responder', 'Flash sale', 'Experience'] },
  { id: 'ai', k: [['ai', 2], ['llm', 3], ['langgraph', 3], ['rag', 3], ['gemini', 3], ['mcp', 3], ['agent', 3], ['agents', 3], ['machine learning', 3], ['ml', 2], ['deep learning', 3], ['genai', 3], ['guardrail', 3], ['guardrails', 3]], a: 'AI work: a **multi-agent incident responder** (LangGraph + MCP tools, with PII redaction, prompt-injection detection and signed messages), an **AI Resume Analyzer** (Gemini + OCR) and an **image classifier** for Indian monuments.', go: ['projects'], next: ['IT Responder', 'Resume analyzer', 'Heritage project'] },
  { id: 'projects', k: [['project', 3], ['projects', 3], ['built', 2], ['build', 2], ['portfolio', 1], ['made', 1], ['created', 1], ['demo', 2], ['demos', 2], ['github', 1], ['code', 1], ['repo', 2]], a: 'Five projects: **Autonomous IT Responder** (multi-agent incident resolution), **AI Resume Analyzer** (Gemini + OCR), **Flash-Sale E-Commerce Backend** (SQS + Redis + PostgreSQL), **Heritage Site Detection** (image classifier, ~20 monuments × ~1,000 images) and a **Django receipt-printing app**. Two have live demos.', go: ['projects'], links: ['demo1', 'demo2', 'gh'], next: ['IT Responder', 'Resume analyzer', 'Flash sale', 'Heritage project'] },
  { id: 'responder', k: [['responder', 3], ['incident', 3], ['it responder', 4], ['capstone', 3], ['major project', 3], ['majorproject', 3], ['autonomous', 3], ['alert', 2], ['alerts', 2], ['audit', 2], ['hmac', 3]], a: '**Autonomous IT Responder**: ingests IT/security alerts, triages them, investigates through MCP tools, then resolves, escalates or rejects. Fail-closed guardrails (PII/secret redaction, prompt-injection detection, policy engine, HMAC-signed messages with replay protection, hash-chained audit log), jittered retries, a Redis circuit breaker, checkpointing and a dead-letter queue. Stack: FastAPI, LangGraph, Kafka (Redpanda), Redis, Qdrant, MCP, Docker Compose.', links: ['demo1', 'code1'], next: ['Resume analyzer', 'Flash sale', 'Skills'] },
  { id: 'analyzer', k: [['analyzer', 3], ['analyser', 3], ['resume analyzer', 4], ['ocr', 3], ['streamlit', 3], ['skill gap', 3], ['match score', 3], ['tesseract', 3]], a: '**AI Resume Analyzer**: parses PDF resumes (Tesseract OCR fallback for scans) and returns a summary, skill gaps, course recommendations and a match score against a job description. It prompts Gemini for structured JSON and is deployed on Render with Docker.', links: ['demo2', 'code2'], next: ['IT Responder', 'Flash sale', 'Skills'] },
  { id: 'flash', k: [['flash', 3], ['flash sale', 4], ['ecommerce', 3], ['e-commerce', 3], ['checkout', 3], ['overselling', 3], ['race condition', 3], ['locking', 2], ['spike', 2]], a: '**Flash-Sale E-Commerce Backend**: checkout moved onto **SQS + PostgreSQL** to lower API latency and sustain high throughput in load tests, with **Redis locking and caching** to prevent race conditions (overselling) under concurrent requests.', go: ['projects'], next: ['IT Responder', 'Resume analyzer', 'Experience'] },
  { id: 'heritage', k: [['heritage', 3], ['monument', 3], ['monuments', 3], ['taj mahal', 2], ['image classifier', 3], ['classification', 3], ['computer vision', 3], ['cv model', 2]], a: '**Heritage Site Detection**: an image classifier for Indian monuments, trained on about **20 heritage sites with ~1,000 images each** (Taj Mahal, Qutub Minar, Hawa Mahal, Charminar, Konark Sun Temple and more), with separate train and test folders.', links: ['code3'], go: ['projects'], next: ['Receipt app', 'IT Responder', 'Skills'] },
  { id: 'receipt', k: [['receipt', 3], ['receipts', 3], ['printing', 2], ['crud', 3], ['billing', 2]], a: '**Receipt Printing Web App** (Django + SQLite): create, read, update and delete receipt items with price × quantity totals, search by item name, a running total and login-protected pages.', links: ['code4'], go: ['projects'], next: ['Heritage project', 'IT Responder', 'Skills'] },
  { id: 'exp', k: [['intern', 3], ['internship', 3], ['experience', 3], ['manit', 3], ['work experience', 3], ['job experience', 3], ['worked', 2], ['company', 1]], a: 'Gourang was a **Software Engineering Intern at MANIT Bhopal (June–July 2025)**. He built an asynchronous Python data pipeline on **Amazon SQS** to ingest and preprocess large volumes of AI-generated and real images, removed server bottlenecks in high-throughput training, and added **FastAPI** validation that filters corrupted inputs before training.', go: ['exp'], next: ['Projects', 'Skills', 'Education'] },
  { id: 'edu', k: [['education', 3], ['educational', 3], ['college', 3], ['university', 3], ['cgpa', 3], ['gpa', 3], ['degree', 3], ['btech', 3], ['b.tech', 3], ['study', 2], ['studies', 2], ['graduat', 3], ['lnct', 3], ['marks', 2], ['percentage', 2], ['12th', 2], ['class xii', 3], ['qualification', 3]], a: 'B.Tech CSE (AIML) at **Lakshmi Narain College of Technology (LNCT), Bhopal**, 2023–2027, **CGPA 8.11 / 10**. Class XII (CBSE, Kendriya Vidyalaya Damoh): **83.6%**. Coursework: DSA, DBMS, OS, Computer Networks and Machine Learning.', go: ['exp'], next: ['Experience', 'Placements', 'Skills'] },
  { id: 'place', k: [['infosys', 3], ['hackwithinfy', 4], ['hwi', 3], ['hack with infy', 4], ['tcs', 3], ['prime', 2], ['placement', 3], ['placements', 3], ['campus', 3], ['selected', 3], ['interview', 3], ['rounds', 2], ['round', 2], ['assessment', 3], ['offer', 2], ['rejected', 2]], a: '**Infosys HackWithInfy: selected** (1 of 13 from his college): an online assessment (DP, graphs, segment trees), a 3-hour offline coding round (he fully solved 2 of 4) and an interview (resume, SQL, string coding). **TCS Prime (on-campus):** cleared the offline assessment (aptitude + 2 coding questions) and reached the interview, but was not selected.', go: ['place'], next: ['DSA profiles', 'Certificates', 'Is he available?'] },
  { id: 'dsa', k: [['leetcode', 3], ['hackerrank', 3], ['dsa', 3], ['dp', 2], ['algorithm', 3], ['algorithms', 3], ['problems', 2], ['competitive', 3], ['coding profile', 3], ['coding profiles', 3], ['rating', 2], ['solved', 3], ['data structures', 3]], a: 'He has solved **350+ problems on LeetCode** and has a HackerRank profile with a Python (Basic) certificate. Topics he practised for HackWithInfy: DP, graphs, segment trees and prefix sums.', links: ['lc', 'hr'], go: ['place'], next: ['Placements', 'Certificates', 'Skills'] },
  { id: 'certs', k: [['certificate', 3], ['certificates', 3], ['certification', 3], ['certifications', 3], ['course', 2], ['courses', 2], ['nptel', 3], ['cisco', 3], ['udemy', 3], ['learning', 2]], a: 'He has about **12 certificates**, including NPTEL DSA with Python, Cisco (Cybersecurity Essentials and Intro to Cybersecurity), Python Essentials 2, English for IT, HackerRank Python (Basic) and a Udemy DSA with Python course. Click any one in the Certificates section to view it.', go: ['certs'], next: ['DSA profiles', 'Education'] },
  { id: 'hire', k: [['hire', 3], ['hiring', 3], ['available', 3], ['availability', 3], ['job', 2], ['jobs', 2], ['opening', 2], ['role', 2], ['roles', 2], ['open to', 3], ['looking for', 3], ['recruit', 3], ['recruiter', 3], ['fresher', 3], ['join', 2], ['notice period', 3], ['relocate', 3], ['salary', 2], ['ctc', 2], ['full time', 3], ['internship opportunity', 3]], a: 'Yes. Gourang is open to **Software Engineer, Backend and AI Engineer** roles (graduating 2027). For anything specific, like timing, location or compensation, please message him directly.', go: ['contact'], links: ['cv', 'li'], next: ['Resume', 'Contact', 'Projects'] },
  { id: 'resume', k: [['resume', 3], ['cv', 3], ['curriculum', 3], ['download', 2], ['pdf', 2]], a: 'You can download his resume right here, or from the Resume button in the bottom bar.', links: ['cv'], next: ['Projects', 'Contact'] },
  { id: 'contact', k: [['contact', 3], ['email', 3], ['mail', 2], ['reach', 3], ['message', 2], ['talk', 2], ['connect', 2], ['phone', 2], ['call', 2], ['linkedin', 3], ['social', 2], ['get in touch', 3], ['whatsapp', 2]], a: 'Best ways to reach him: the **contact form** on this page (it goes straight to his inbox, max 2 messages a day) or his email' + (EMAIL ? ' (' + EMAIL + ')' : '') + '. He\'s also on LinkedIn and GitHub.', go: ['contact'], links: ['li', 'gh'], next: ['Resume', 'Is he available?'] },
  { id: 'where', k: [['where', 2], ['location', 3], ['city', 3], ['based', 3], ['live', 2], ['bhopal', 3], ['india', 2], ['from', 1]], a: 'Based in **Bhopal, Madhya Pradesh, India**.', next: ['Is he available?', 'Contact'] },
  { id: 'design', k: [['design', 3], ['graphic', 3], ['poster', 3], ['posters', 3], ['creative', 2], ['art', 1], ['canva', 2], ['photoshop', 2], ['figma', 2]], a: 'Beyond code he designs posters and visuals: **Bottomless Brunch** (event poster), **Special Pizza** (food ad) and **Beeswax Wraps** (product infographic). Click a poster in the Design section to zoom in.', go: ['design'], next: ['Projects', 'Skills'] },
  { id: 'site', k: [['website', 3], ['site', 2], ['this site', 3], ['how was this', 3], ['made with', 3], ['framework', 2], ['react', 2], ['vanilla', 3], ['theme', 2], ['dark mode', 3]], a: 'This site is hand-built with plain **HTML, CSS and JavaScript** (no framework): animated hero, terminal, bottom dock navigation, Ctrl+K command palette, light/dark theme and this bot. Try pressing **Ctrl+K**, typing in the hero terminal, or the Konami code.', go: ['play'], next: ['Skills', 'Projects'] },
  { id: 'fun', k: [['fun', 2], ['game', 3], ['play', 2], ['easter egg', 3], ['joke', 3], ['konami', 3], ['hobby', 3], ['hobbies', 3], ['interests', 3], ['bored', 2]], a: 'There\'s a small game in the Play section (catch the packets, dodge the bugs), a hidden glitch easter egg, and a hero terminal that takes commands like `help`. Outside code he enjoys graphic design.', go: ['play'], next: ['Design', 'Projects'] },
  { id: 'help', k: [['help', 3], ['what can you do', 4], ['options', 2], ['menu', 2], ['commands', 2], ['ask', 1]], a: 'I can tell you about his **projects, skills, internship, education, placements (Infosys / TCS), coding profiles, certificates, design work** and how to **contact** him. Try one of the buttons below.', next: ['Projects', 'Skills', 'Experience', 'Placements', 'Contact'] },
  { id: 'bot', k: [['are you a bot', 4], ['are you ai', 4], ['are you real', 4], ['your name', 3], ['who are you', 4], ['chatgpt', 3], ['claude', 3]], a: 'I\'m a small rule-based assistant built into this portfolio, not a live AI model. I only know what\'s on this site, so for anything else please contact Gourang directly.', go: ['contact'], next: ['Help', 'Contact'] }
];
const CHIPS = { 'Projects': 'projects', 'Skills': 'skills', 'Experience': 'internship experience', 'Education': 'education', 'Placements': 'placements infosys tcs', 'Contact': 'contact', 'Resume': 'resume', 'Help': 'help', 'Is he available?': 'available to hire', 'DSA profiles': 'leetcode hackerrank', 'IT Responder': 'responder', 'Resume analyzer': 'resume analyzer', 'Flash sale': 'flash sale', 'Heritage project': 'heritage', 'Receipt app': 'receipt', 'Certificates': 'certificates' };
const stem = w => w.replace(/(ing|ed|es|s)$/, '');
function match(q) {
  const text = ' ' + q.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', words = text.trim().split(' ');
  let best = null, top = 0;
  for (const it of INTENTS) {
    let s = 0;
    for (const [kw, w] of it.k) {
      if (kw.includes(' ') || kw.length <= 2) { if (text.includes(' ' + kw + ' ')) s += w * (kw.includes(' ') ? 1.5 : 1); }
      else if (words.some(x => x === kw || (kw.length >= 4 && x.length >= 4 && (stem(x) === stem(kw) || x.startsWith(kw) || (kw.startsWith(x) && x.length >= 5))))) s += w;
    }
    if (s > top) { top = s; best = it; }
  }
  return top >= 2 ? best : null;
}
const box = $('#chat'), log = $('#chatLog'), quick = $('#chatQuick');
const md = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');
let lastId = null, busyBot = false;
function chat(show) { box.classList.toggle('hidden', !show); if (show && !log.children.length) { say('bot', 'Hi! I\'m Gourang\'s portfolio bot. Ask me about his projects, skills, internship or placements, or tap a button below.'); setChips(['Projects', 'Skills', 'Experience', 'Placements', 'Is he available?']); } if (show) $('#chatInput').focus(); }
function say(who, t, extra) {
  const d = document.createElement('div'); d.className = 'msg ' + who;
  if (who === 'bot') d.innerHTML = md(t); else d.textContent = t;
  if (extra && extra.length) { const row = document.createElement('div'); row.className = 'msg-actions'; extra.forEach(e => row.append(e)); d.append(row); }
  log.append(d); log.scrollTop = log.scrollHeight; return d;
}
function setChips(list) { quick.innerHTML = ''; list.slice(0, 5).forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => { chat(true); ask(q, CHIPS[q]); }; quick.append(b); }); }
function actionBtn(label, fn, href) { const a = document.createElement(href ? 'a' : 'button'); a.className = 'act'; a.textContent = label + (href ? ' ↗' : ' →'); if (href) { a.href = href; a.target = '_blank'; a.rel = 'noopener'; } else { a.type = 'button'; a.onclick = fn; } return a; }
function ask(q, forced) {
  if (busyBot) return; say('me', q); busyBot = true;
  const typing = document.createElement('div'); typing.className = 'msg bot typing'; typing.innerHTML = '<i></i><i></i><i></i>'; log.append(typing); log.scrollTop = log.scrollHeight;
  const hit = match(forced || q) || (lastId && /^(more|tell me more|and|what else|how|why|details?)\??$/i.test(q.trim()) ? INTENTS.find(i => i.id === lastId) : null);
  setTimeout(() => {
    typing.remove(); busyBot = false;
    if (!hit) {
      say('bot', 'I\'m not sure about that one. I only know what\'s on this portfolio. Try asking about his **projects, skills, internship, education or placements**, or use the contact form to ask Gourang directly.', [actionBtn('Open contact form', () => { go('#contact'); })]);
      setChips(['Projects', 'Skills', 'Placements', 'Contact', 'Help']); return;
    }
    lastId = hit.id; const acts = [];
    (hit.go || []).forEach(k => { const [l, h] = SEC[k]; acts.push(actionBtn(l, () => { if (k === 'projects') { const b = $('#showAll'); if (b && b.getAttribute('aria-expanded') === 'false' && /heritage|receipt/.test(hit.id)) b.click(); } go(h); if (innerWidth < 700) chat(false); })); });
    (hit.links || []).forEach(k => { const [l, u] = LINKS[k]; acts.push(actionBtn(l, null, u)); });
    say('bot', hit.a, acts); setChips(hit.next || ['Projects', 'Skills', 'Contact']);
  }, 450 + Math.min(hit ? hit.a.length * 2 : 0, 700));
}
$('#chatToggle').onclick = () => chat(box.classList.contains('hidden'));
$('#chatClose').onclick = () => chat(false);
$('#chatForm').onsubmit = e => { e.preventDefault(); const i = $('#chatInput'); if (i.value.trim()) ask(i.value.trim().slice(0, 200)); i.value = ''; };
addEventListener('keydown', e => { if (e.key === 'Escape' && !box.classList.contains('hidden') && $('#palette').classList.contains('hidden')) chat(false); });

/* ---------- mini game: catch packets ---------- */
const g = $('#game'), gc = g.getContext('2d'); let run_ = false, items = [], px = 320, score = 0, best = +localStorage.getItem('best') || 0, frame = 0;
$('#best').textContent = best;
const moveTo = x => { const r = g.getBoundingClientRect(); px = (x - r.left) / r.width * g.width; };
g.addEventListener('mousemove', e => moveTo(e.clientX));
g.addEventListener('touchmove', e => moveTo(e.touches[0].clientX), { passive: true });
$('#gameBtn').onclick = () => { if (run_) return; run_ = true; items = []; score = 0; frame = 0; $('#score').textContent = 0; $('#gameBtn').textContent = 'Playing…'; loop(); };
function loop() {
  gc.clearRect(0, 0, 640, 320); frame++;
  if (frame % Math.max(12, 40 - Math.floor(score / 3)) === 0) items.push({ x: 20 + Math.random() * 600, y: -10, bug: Math.random() < .3, v: 2 + Math.random() * 2 + score / 25 });
  gc.fillStyle = '#6c5ce7'; gc.fillRect(px - 36, 296, 72, 14); gc.fillStyle = '#00d4ff'; gc.fillRect(px - 36, 296, 72, 3);
  for (const it of items) {
    it.y += it.v; gc.font = '20px monospace'; gc.textAlign = 'center'; gc.fillText(it.bug ? '🐛' : '📦', it.x, it.y);
    if (it.y > 286 && it.y < 312 && Math.abs(it.x - px) < 40) { it.hit = true; if (it.bug) { run_ = false; } else { score++; $('#score').textContent = score; } }
    if (it.y > 330) it.hit = true;
  }
  items = items.filter(i => !i.hit);
  if (!run_) { if (score > best) { best = score; localStorage.setItem('best', best); $('#best').textContent = best; } gc.fillStyle = '#ff4ecd'; gc.font = '26px JetBrains Mono, monospace'; gc.fillText('Bug caught! Score ' + score, 320, 160); $('#gameBtn').textContent = 'Play again'; return; }
  requestAnimationFrame(loop);
}

/* ---------- case study: card morphs into modal (FLIP) ---------- */
(() => {
  const root_ = $('#case'), bg = $('#caseBg'), card = $('#caseCard'), inner = $('#caseIn'); const cards = $$('.project').filter(p => $('.device', p)); let cur = -1, anim = false;
  cards.forEach(p => { const l = $('.links', p); if (l) l.insertAdjacentHTML('afterbegin', '<button class="cs-btn" type="button">Case study →</button>'); });
  const finalRect = () => { const w = Math.min(960, innerWidth - 24), h = Math.min(Math.round(innerHeight * .9), 880); return { left: Math.round((innerWidth - w) / 2), top: Math.round((innerHeight - h) / 2), width: w, height: h }; };
  const px = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  function content(p, i) {
    const t = $('h3', p).textContent, pill = $('.pill', p).textContent, sub = $('.sub', p).textContent, dd = $$('.pr dd', p), lis = $$('ul li', p).map(l => `<li>${l.innerHTML}</li>`).join('');
    const tags = $('.tags', p).innerHTML, links = $$('.links a', p).map(a => a.outerHTML).join(''), dev = $('.device', p), gif = $('.shot', p).dataset.gif, url = $('.url', p).textContent;
    return `<div class="cs-top"><div><span class="pill mono">${pill}</span><h3>${t}</h3></div><button class="icon-btn cs-x" id="csClose" aria-label="Close case study">✕</button></div>
    <p class="cs-sub">${sub}</p>
    <div class="cs-grid cs-stagger">
      <div class="cs-main"><h4>The problem</h4><p>${dd[0] ? dd[0].textContent : ''}</p><h4>My role</h4><p>${dd[1] ? dd[1].textContent : ''}</p><h4>What I built</h4><ul>${lis}</ul><h4>Stack</h4><div class="tags mono" style="padding:0;margin:.3rem 0 0">${tags}</div></div>
      <div class="cs-side"><h4>Live preview</h4><div class="device run"><div class="dev-bar"><i></i><i></i><i></i><span class="url mono">${url}</span><b class="led"></b></div><div class="dev-screen"><img class="shot" src="${gif}?c=${Date.now()}" alt="Running preview of ${t}" width="640" height="360"></div><figcaption class="mono">AI-generated illustrative preview</figcaption></div></div>
    </div>
    <div class="cs-nav"><div class="links">${links}</div><div class="cs-pn"><button class="btn small ghost" id="csPrev">← Prev</button><button class="btn small ghost" id="csNext">Next →</button><button class="btn small" id="csDone">Close</button></div></div>`;
  }
  function fill(i) {
    inner.innerHTML = content(cards[i], i); inner.scrollTop = 0;
    $('#csClose').onclick = $('#csDone').onclick = close; $('#csPrev').onclick = () => go(-1); $('#csNext').onclick = () => go(1);
    $$('.cs-nav a', inner).forEach(a => { if (a.getAttribute('href') === '#contact') a.addEventListener('click', () => close()); });
  }
  function open(i) {
    if (anim || cur >= 0) return; cur = i; const p = cards[i], from = p.getBoundingClientRect(), to = finalRect();
    root_.classList.remove('hidden'); document.body.classList.add('lockscroll'); fill(i); p.style.visibility = 'hidden';
    Object.assign(card.style, px(to)); if (reduced) { bg.style.opacity = 1; inner.style.opacity = 1; return; }
    anim = true; bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, fill: 'forwards' });
    const a = card.animate([{ ...px(from), borderRadius: '20px' }, { ...px(to), borderRadius: '24px' }], { duration: 650, easing: 'cubic-bezier(.2,.9,.2,1)' });
    inner.animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], { duration: 650, fill: 'forwards' });
    a.onfinish = () => { anim = false; inner.style.opacity = 1; };
  }
  function go(d) {
    if (anim) return; const n = (cur + d + cards.length) % cards.length; cards[cur].style.visibility = ''; cur = n; cards[cur].style.visibility = 'hidden'; fill(n);
    if (!reduced) inner.animate([{ opacity: 0, transform: `translateX(${d * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.2,1)' });
  }
  function close() {
    if (anim || cur < 0) return; const p = cards[cur], r = p.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight;
    const done = () => { root_.classList.add('hidden'); document.body.classList.remove('lockscroll'); p.style.visibility = ''; inner.style.opacity = 0; bg.style.opacity = 0; inner.innerHTML = ''; cur = -1; anim = false; };
    if (reduced) return done(); anim = true;
    inner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' });
    const now = card.getBoundingClientRect(), tgt = vis ? px(r) : { ...px(now), opacity: 0 };
    const a = card.animate([{ ...px(now), opacity: 1 }, { ...tgt, opacity: vis ? 1 : 0 }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    a.onfinish = () => { a.cancel(); done(); };
  }
  cards.forEach((p, i) => p.addEventListener('click', e => { if (e.target.closest('a,.device')) return; open(i); }));
  bg.addEventListener('click', close);
  addEventListener('keydown', e => { if (cur < 0) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  addEventListener('resize', () => { if (cur >= 0 && !anim) Object.assign(card.style, px(finalRect())); });
  window.__openCase = open;
})();

/* ---------- glitch easter egg: scroll up 3x at the top ---------- */
(() => {
  const ov = $('#glitch'); if (!ov) return; let gestures = 0, last = 0, resetT, typing = 0;
  const busy = () => document.body.classList.contains('lockscroll') || !$('#boot').classList.contains('done') || !ov.classList.contains('hidden') || !$('#lightbox').classList.contains('hidden');
  const GROUPS = [
    ['Languages', '#4f8cff', [['Python', 'python'], ['SQL'], ['C++', 'cplusplus'], ['Java', 'openjdk'], ['C', 'c']]],
    ['Backend & APIs', '#2ee59d', [['FastAPI', 'fastapi'], ['Django', 'django'], ['Asyncio', 'python'], ['JWT', 'jsonwebtokens'], ['Event-driven']]],
    ['AI / LLM', '#ff4ecd', [['LangGraph', 'langchain'], ['MCP'], ['LiteLLM'], ['Gemini', 'googlegemini'], ['RAG / Qdrant'], ['Guardrails'], ['TensorFlow', 'tensorflow'], ['OpenCV', 'opencv']]],
    ['Data & Messaging', '#ffb454', [['PostgreSQL', 'postgresql'], ['Redis', 'redis'], ['Kafka', 'apachekafka'], ['Amazon SQS', 'amazonsqs'], ['SQLite', 'sqlite']]],
    ['Cloud & DevOps', '#00d4ff', [['Docker', 'docker'], ['AWS', 'amazonaws'], ['Render', 'render'], ['Git', 'git'], ['pytest', 'pytest']]]
  ];
  function build() {
    const grid = $('#gGrid'); let i = 0;
    grid.innerHTML = `<div class="g-card wide" style="--i:${i++};--gc:#ff4ecd"><h3>whoami</h3><p>Backend &amp; AI engineer (B.Tech CSE-AIML '27) building event-driven Python services and LLM-powered multi-agent systems that stay up when things go wrong.</p></div>` +
      GROUPS.map(([t, c, items]) => `<div class="g-card" style="--i:${i++};--gc:${c}"><h3>${t}</h3><div class="gl">${items.map(([n, k]) => `<span>${k ? L(k, 14) : ''}${n}</span>`).join('')}</div></div>`).join('') +
      `<div class="g-card wide" style="--i:${i++};--gc:#2ee59d"><h3>build log</h3><div class="g-stats"><div><b>5</b><small>projects</small></div><div><b>2</b><small>live AI demos</small></div><div><b>8.11</b><small>CGPA / 10</small></div><div><b>12</b><small>certificates</small></div><div><b>1</b><small>SWE internship</small></div></div></div>`;
  }
  async function typeSub(text) {
    const el = $('#gSub'), id = ++typing; el.textContent = ''; if (reduced) { el.textContent = text; return; }
    for (const ch of text) { if (id !== typing) return; el.textContent += ch; await sleep(18); }
  }
  function open() {
    gestures = 0; build(); ov.classList.remove('hidden'); ov.scrollTop = 0; document.body.classList.add('lockscroll');
    if (!reduced) { document.body.classList.add('glitching'); setTimeout(() => document.body.classList.remove('glitching'), 650); }
    typeSub('> scrolling up one too many times... segfault. Here is the secret system report of Gourang Asati:');
    $('#gClose').focus({ preventScroll: true });
  }
  function close() { ov.classList.add('hidden'); document.body.classList.remove('lockscroll'); typing++; gestures = 0; }
  const gesture = () => { const now = performance.now(); if (now - last > 380) { gestures++; clearTimeout(resetT); resetT = setTimeout(() => gestures = 0, 7000); if (gestures >= 3) open(); } last = now; };
  addEventListener('wheel', e => { if (busy()) return; if (scrollY <= 0 && e.deltaY < 0) gesture(); else if (e.deltaY > 0) gestures = 0; }, { passive: true });
  let ty = null, fired = false;
  addEventListener('touchstart', e => { ty = e.touches[0].clientY; fired = false; }, { passive: true });
  addEventListener('touchmove', e => { if (busy() || ty === null || fired) return; if (scrollY <= 0 && e.touches[0].clientY - ty > 70) { fired = true; gesture(); } }, { passive: true });
  addEventListener('keydown', e => {
    if (!ov.classList.contains('hidden')) { if (e.key === 'Escape') close(); return; }
    if (busy() || /input|textarea/i.test(e.target.tagName)) return;
    if (scrollY <= 0 && ['ArrowUp', 'PageUp', 'Home'].includes(e.key)) gesture();
  });
  $('#gClose').onclick = close; $('#gBack').onclick = close; $('#gProj').onclick = () => close(); ov.addEventListener('click', e => { if (e.target === ov) close(); });
  window.__openGlitch = open;
})();

/* ---------- konami ---------- */
const code = 'ArrowUpArrowUpArrowDownArrowDownArrowLeftArrowRightArrowLeftArrowRightba'; let buf = '';
addEventListener('keydown', e => { buf = (buf + e.key).slice(-code.length); if (buf === code) { document.body.classList.toggle('matrix'); confetti(); } });
function confetti() {
  for (let i = 0; i < 90; i++) { const d = document.createElement('i'); Object.assign(d.style, { position: 'fixed', zIndex: 500, left: '50%', top: '40%', width: '8px', height: '8px', background: `hsl(${Math.random() * 360},90%,60%)`, borderRadius: '2px', pointerEvents: 'none' });
    document.body.append(d); const a = Math.random() * 6.28, v = 150 + Math.random() * 350;
    d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 300}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1600 + Math.random() * 800, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => d.remove(); }
}
/* ---------- projects: show all ---------- */
(() => {
  const grid = $('#projectsGrid'), btn = $('#showAll'); if (!grid || !btn) return;
  const extra = $$('.project', grid).slice(3); if (!extra.length) { btn.parentElement.remove(); return; }
  let open = false;
  const paint = () => {
    extra.forEach(p => { p.hidden = !open; if (open) requestAnimationFrame(() => p.classList.add('in')); });
    btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Show less ↑' : `Show all projects (${extra.length + 3}) ↓`;
  };
  btn.onclick = () => { open = !open; paint(); if (!open) $('#projects').scrollIntoView({ block: 'start' }); };
  paint();
})();

/* ---------- command palette (Ctrl/Cmd + K) ---------- */
(() => {
  const pal = $('#palette'), inp = $('#palInput'), list = $('#palList'), btn = $('#palBtn'); if (!pal) return;
  const mailHref = () => ($('a[href^="mailto:"]') || {}).href || '', mailAddr = () => mailHref().replace('mailto:', '');
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent); $('#palHint').textContent = isMac ? '⌘ K' : 'Ctrl K';
  const link = u => () => window.open(u, '_blank', 'noopener');
  const jump = id => () => go(id);
  const items = [
    ['Go to', 'About', '#about', 'me bio education', jump('#about')], ['Go to', 'Skills', '#skills', 'stack tools tech', jump('#skills')],
    ['Go to', 'Experience', '#experience', 'internship manit work', jump('#experience')], ['Go to', 'Projects', '#projects', 'work built', jump('#projects')],
    ['Go to', 'Design', '#design', 'graphic posters', jump('#design')], ['Go to', 'Placements', '#placements', 'infosys tcs interview hackwithinfy', jump('#placements')],
    ['Go to', 'Certificates', '#certificates', 'courses learning', jump('#certificates')], ['Go to', 'Play', '#play', 'game fun break', jump('#play')],
    ['Go to', 'Contact', '#contact', 'message email hire', jump('#contact')],
    ['Action', 'Show all projects', '', 'more expand', () => { const b = $('#showAll'); if (b && b.getAttribute('aria-expanded') === 'false') b.click(); go('#projects'); }],
    ['Action', 'Toggle light / dark theme', '', 'mode dark light', () => toggleTheme()],
    ['Action', 'Open resume (PDF)', '', 'cv download', () => window.open('assets/Gourang_Asati_Resume.pdf', '_blank')],
    ['Action', 'Copy email address', '', 'mail', () => { navigator.clipboard && navigator.clipboard.writeText(mailAddr()); const c = $('#copyMail'); if (c) { c.textContent = 'Copied ✓'; setTimeout(() => c.textContent = 'Copy email', 1600); } }],
    ['Action', 'Send me an email', '', 'mailto contact', () => { location.href = mailHref(); }],
    ['Action', 'Ask the chatbot', '', 'help questions', () => { const t = $('#chatToggle'); if (t && $('#chat').classList.contains('hidden')) t.click(); }],
    ['Link', 'GitHub', 'gourangasati', 'code repos', link('https://github.com/gourangasati')],
    ['Link', 'LinkedIn', 'gourangasati', 'profile', link('https://linkedin.com/in/gourangasati')],
    ['Link', 'LeetCode', '350+ solved', 'dsa problems', link('https://leetcode.com/u/gourang_asati04/')],
    ['Link', 'HackerRank', 'gourangasati0', 'python badge', link('https://www.hackerrank.com/profile/gourangasati0')]
  ];
  let shown = [], sel = 0, last = null;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function render() {
    const q = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    shown = items.filter(it => q.every(w => (it[0] + ' ' + it[1] + ' ' + it[2] + ' ' + it[3]).toLowerCase().includes(w)));
    sel = Math.min(sel, Math.max(shown.length - 1, 0));
    list.innerHTML = shown.length ? shown.map((it, i) => `<li role="option" data-i="${i}" class="${i === sel ? 'sel' : ''}"><span><em class="mono">${it[0]}</em> ${esc(it[1])}</span><small>${esc(it[2])}</small></li>`).join('') : '<li class="none">No results. Try “projects”, “resume” or “theme”.</li>';
    const s = $('.sel', list); if (s) s.scrollIntoView({ block: 'nearest' });
  }
  function openPal() { if (!pal.classList.contains('hidden')) return; last = document.activeElement; pal.classList.remove('hidden'); inp.value = ''; sel = 0; render(); inp.focus(); }
  function closePal() { pal.classList.add('hidden'); if (last && last.focus) last.focus(); }
  function run(i) { const it = shown[i]; if (!it) return; closePal(); setTimeout(it[4], 60); }
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('hidden') ? openPal() : closePal(); return; }
    if (pal.classList.contains('hidden')) return;
    if (e.key === 'Escape') { e.preventDefault(); closePal(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
  });
  inp.addEventListener('input', () => { sel = 0; render(); });
  list.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });
  list.addEventListener('mousemove', e => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; $$('li', list).forEach((x, i) => x.classList.toggle('sel', i === sel)); } });
  pal.addEventListener('mousedown', e => { if (e.target === pal) closePal(); });
  btn.addEventListener('click', openPal);
})();
})();
