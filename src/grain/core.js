// 图的引擎。每张图由很多颗粒组成，一颗代表一件事；图运行的是它要解释的那个机制。
// 只画屏幕上看得见的图。没有依赖，不发请求。
const { sin, cos, min, max, abs, sqrt, exp, floor, ceil, round, hypot, atan2, PI } = Math;
const TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const mod = (a, n) => ((a % n) + n) % n;
const bell = (x, c, s) => exp(-((x - c) ** 2) / (2 * s * s));
// 可重复的随机数：同一个种子总是得到同一张图
const rng = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = (r) => sqrt(-2 * Math.log(1 - r())) * cos(TAU * r());
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const hash = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const noise = (x, y) => {
  const i = floor(x), j = floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
const bez = (a, b, c, d, k) => { const m = 1 - k; return m * m * m * a + 3 * m * m * k * b + 3 * m * k * k * c + k * k * k * d; };
const num = (n) => n.toLocaleString('en-US');

const S = {}; // 场景：S[名字] = (g, 选项) => ({ draw(t), still, hover?, leave? })

function makeG(el) {
  const cv = el.querySelector('canvas'), x = cv.getContext('2d');
  const g = { el, cv, x, root: el.closest('figure, article, li, .scales-row, .hero') || el };
  g.size = () => {
    const b = el.getBoundingClientRect();
    g.w = b.width; g.h = b.height;
    g.dpr = min(window.devicePixelRatio || 1, 3);
    cv.width = round(g.w * g.dpr); cv.height = round(g.h * g.dpr);
    const cs = getComputedStyle(el), v = (n) => cs.getPropertyValue(n).trim();
    g.bg = v('--bg'); g.ink = v('--ink'); g.ink2 = v('--ink-2'); g.ink3 = v('--ink-3'); g.line = v('--line-2');
    g.blue = v('--blue'); g.red = v('--red'); g.acc = v('--accent');
  };
  g.clear = () => { x.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, g.w, g.h); };
  g.pen = (c, a = 1) => { x.fillStyle = c; x.strokeStyle = c; x.globalAlpha = a; };
  g.d = (px, py, s) => x.fillRect(px - s / 2, py - s / 2, s, s); // 颗粒
  g.c = (px, py, r) => { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
  g.o = (px, py, r, lw = 1.2) => { x.lineWidth = lw; x.beginPath(); x.arc(px, py, r, 0, TAU); x.stroke(); };
  g.ln = (a, lw = 1) => { x.lineWidth = lw; x.beginPath(); a.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); };
  // 不变的部分画一次，存在一张离屏的画布上
  g.layer = (fn) => {
    const c = document.createElement('canvas');
    c.width = cv.width; c.height = cv.height;
    const keep = g.x, lx = c.getContext('2d');
    lx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    swap(lx); fn(); swap(keep);
    return () => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(c, 0, 0); x.restore(); };
  };
  const base = { pen: g.pen, d: g.d, c: g.c, o: g.o, ln: g.ln };
  function swap(k) {
    if (k === x) { Object.assign(g, base, { x }); return; }
    g.x = k;
    g.pen = (c, a = 1) => { k.fillStyle = c; k.strokeStyle = c; k.globalAlpha = a; };
    g.d = (px, py, s) => k.fillRect(px - s / 2, py - s / 2, s, s);
    g.c = (px, py, r) => { k.beginPath(); k.arc(px, py, r, 0, TAU); k.fill(); };
    g.o = (px, py, r, lw = 1.2) => { k.lineWidth = lw; k.beginPath(); k.arc(px, py, r, 0, TAU); k.stroke(); };
    g.ln = (a, lw = 1) => { k.lineWidth = lw; k.beginPath(); a.forEach((p, i) => (i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]))); k.stroke(); };
  }
  // 图下面的读数和步骤
  g.say = (s) => { const o = g.root.querySelector('.ro'); if (o && o.textContent !== s) o.textContent = s; };
  g.step = (n) => { if (g._st === n) return; g._st = n; g.root.querySelectorAll('.steps li').forEach((li, i) => li.classList.toggle('on', n < 0 || i === n)); };
  return g;
}

function start() {
  const still = document.getElementById('still'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const moving = () => !calm.matches && !(still && still.checked);
  const figs = [];
  let raf = 0, last = 0;
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const build = (f) => { f.g.size(); if (!f.g.w) { f.s = null; return; } f.s = S[f.name](f.g, f.o); f.dirty = true; };
  function tick(now) {
    raf = 0;
    const dt = min(now - last, 50) / 1000, go = moving();
    last = now;
    let more = false;
    for (const f of figs) {
      if (!f.on) continue;
      if (!f.s) build(f);
      if (!f.s) continue;
      if (go) f.t += dt;
      if ((!go || f.s.quiet) && !f.dirty) continue; // quiet：只在读者指它的时候才变
      f.dirty = false;
      f.g.clear();
      // 动画关掉时，画一个有代表性的时刻
      f.s.draw(calm.matches ? (f.s.still ?? 0) : f.t, go);
      if (go) more = true;
    }
    if (more) kick();
  }
  const io = new IntersectionObserver((es) => { es.forEach((e) => { const f = e.target._f; f.on = e.isIntersecting; if (f.on) f.dirty = true; }); kick(); }, { rootMargin: '400px' });
  const ro = new ResizeObserver((es) => { es.forEach((e) => { const f = e.target._f, b = e.contentRect; if (f.s && (abs(b.width - f.g.w) > 0.5 || abs(b.height - f.g.h) > 0.5)) build(f); }); kick(); });
  document.querySelectorAll('.grain').forEach((el) => {
    const f = { name: el.dataset.g, o: JSON.parse(el.dataset.o || '{}'), g: makeG(el), t: 0, on: false, dirty: true };
    el._f = f; figs.push(f); io.observe(el); ro.observe(el);
    const at = (e) => { const b = el.getBoundingClientRect(); if (f.s && f.s.hover) { f.s.hover(e.clientX - b.left, e.clientY - b.top, e.type); f.dirty = true; kick(); } };
    el.addEventListener('pointermove', at);
    el.addEventListener('pointerdown', at);
    el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && f.s && f.s.leave) { f.s.leave(); f.dirty = true; kick(); } });
  });
  const redo = () => { figs.forEach((f) => { if (f.s) build(f); }); kick(); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redo);
  calm.addEventListener('change', redo);
  if (still) still.addEventListener('change', kick);
  // 打印时，没滚动到的图也要画出来
  addEventListener('beforeprint', () => figs.forEach((f) => { if (!f.s) build(f); if (f.s && f.dirty) { f.g.clear(); f.s.draw(f.s.still ?? 0, false); } }));
}
