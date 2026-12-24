/* ---------- 01 三个尺度：很多 → 一，循环，一 → 很多 ---------- */
S.flow = (g, { kind }) => {
  const { w, h } = g, r = rng(11), cy = kind === 'agt' ? h * 0.4 : h * 0.5, q = clamp(w / 900, 0.42, 1);
  const A = w * 0.385, B = w * 0.615, half = clamp(h * 0.075, 6, 12), wide = kind === 'agt' ? h * 0.3 : h * 0.5, E0 = w * 0.29, E1 = w * 0.71;
  // 管壁的形状：宽的一头连着「很多」，中间收成通道
  const openL = kind !== 'rsi', openR = kind === 'rsi';
  const wallY = (x) => half + (openL ? (wide - half) * ss(A, E0, x) : 0) + (openR ? (wide - half) * ss(B, E1, x) : 0);
  const wall = range(floor(2600 * q), () => { const x = mix(openL ? E0 : A - w * 0.03, openR ? E1 : B + w * 0.03, r()), k = r() ** 2.2; return [x, wallY(x) + 1.5 + k * h * 0.15 * ss(E0 - 1, A, x) * ss(E1 + 1, B, x) ** 0.6 * (openR ? ss(A - w * 0.035, A + w * 0.05, x) : ss(B + w * 0.035, B - w * 0.05, x)), r() < 0.5 ? -1 : 1, k]; })
    .filter(([x, , , k]) => r() < ss(E0 - 1, A - w * 0.02, x) * ss(E1 + 1, B + w * 0.02, x) * 1.15 - k * 0.25 || (x > A && x < B));
  const pipe = () => wall.forEach(([x, y, s, k]) => { g.pen(g.acc, 0.95 - 0.6 * k); if (cy + s * y > 0 && cy + s * y < h) g.d(x, cy + s * y, 1.25); });
  const lane = half * 0.72;
  const through = (x0, y0, x1, y1, v, s) => { // 从起点收进通道，再走到终点
    const x = mix(x0, x1, s), a = mix(x0, max(x0, E0 - w * 0.05), 0.3), b = mix(x1, min(x1, E1 + w * 0.05), 0.3); // 一出发就开始转弯，不走直线
    return [x, x < A ? mix(y0, cy + v * lane, ss(a, A, x)) : x > B ? mix(cy + v * lane, y1, ss(B, b, x)) : cy + lane * cos(Math.acos(clamp(v, -1, 1)) + TAU * ss(A, B, x))]; // 在通道里拧成一股
  };
  if (kind !== 'agt') {
    // 「很多」的一侧是整齐的点阵：账本里的事件，或者之后的每一次决策
    const mem = kind === 'mem', a = w < 420 ? 5 : 6.6, R = floor(h / a), C = floor((w * 0.275) / a), dotX = mem ? w * 0.93 : w * 0.07, many = [];
    for (let c = 0; c < C; c++) for (let k = 0; k < R; k++) many.push([mem ? a / 2 + c * a : w - a / 2 - c * a, (h - (R - 1) * a) / 2 + k * a, r() * 2 - 1, r()]);
    const chosen = many.filter((m) => m[3] < (mem ? 0.13 : 0.3)), path = (m, s) => (mem ? through(m[0], m[1], dotX, cy, m[2], s) : through(dotX, cy, m[0], m[1], m[2], s));
    const bg = g.layer(() => {
      many.forEach(([x, y]) => { g.pen(mem ? g.ink : g.acc, mem ? 0.5 : 0.36); g.d(x, y, mem ? 1.8 : 2); });
      g.pen(g.acc, 0.16); chosen.forEach((m, i) => i % (mem ? 2 : 4) || g.ln(range(70, (j) => path(m, j / 69)), 0.4));
      pipe();
    });
    return { still: 9, draw(t) {
      bg();
      chosen.forEach((m, i) => {
        const s = mod(t * 0.1 + hash(i, 3), 1), [x, y] = path(m, s);
        if (mem) { g.pen(g.acc, 0.9); g.d(m[0], m[1], 3.2); } else { const f = ss(0.55, 0, s); g.pen(g.acc, 0.4 + 0.6 * f); g.d(m[0], m[1], 2 + 3 * f); }
        g.pen(g.acc); g.d(x, y, 2 + m[3] * 1.5);
      });
      g.pen(mem ? g.acc : g.ink); g.c(dotX, cy, 5.5);
    } };
  }
  // 智能体：八个实验，失败的是空心。结果进通道，得到下一个假设，再回到实验。
  const R = min(h * 0.115, w * 0.033), exps = range(8, (i) => ({ x: w * (0.055 + 0.072 * (i % 4) + (i > 3 ? 0.03 : 0)), y: cy + (i > 3 ? 1 : -1) * h * 0.155, bad: [1, 2, 4, 7].includes(i) }));
  const end = w * 0.93, low = h * 0.93, left = w * 0.13;
  const blob = range(floor(2600 * q), (i) => { const e = exps[i % 8], a = r() * TAU, k = e.bad ? 0.84 + r() * 0.16 : sqrt(r()); return [e.x + cos(a) * k * R, e.y + sin(a) * k * R, r()]; });
  // 回到实验的路：先向下，再向左，再向上
  const mid = (end + left) / 2, loop = range(401, (i) => { const a = (i / 400) * PI * 0.86, c = cos(a); return [mid + (end - mid) * (c < 0 ? -1 : 1) * abs(c) ** 0.72, cy + 8 + (low - cy - 8) * sin(a) ** 0.62]; });
  const back = (s) => loop[floor(s * (loop.length - 1))];
  const bg = g.layer(() => { g.pen(g.ink, 0.8); blob.forEach(([x, y, k]) => g.d(x, y, 1 + k * 0.7)); pipe(); g.pen(g.ink, 0.3); exps.forEach((e, i) => range(2, (j) => g.ln(range(70, (m) => through(e.x + R * 0.9, e.y + (j - 0.5) * R * 0.8, end, cy, (i + j / 2) / 4 - 0.95, m / 69)), 0.35))); g.pen(g.ink, 0.28); g.ln(loop, 0.45); });
  return { still: 9, draw(t) {
    bg();
    for (let i = 0; i < 520 * q; i++) { const e = exps[i % 8], s = mod(t * 0.1 + hash(i, 5), 1), [x, y] = through(e.x + R * 0.9, e.y + (hash(i, 12) - 0.5) * R * 1.3, end, cy, hash(i, 9) * 2 - 1, s); g.pen(g.ink, 0.9); g.d(x, y, e.bad ? 1.4 : 2.4); }
    for (let i = 0; i < 260 * q; i++) { const s = mod(t * 0.07 + hash(i, 6), 1), [x, y] = back(s); g.pen(g.ink, 0.85); g.d(x + (hash(i, 7) - 0.5) * 4, y + (hash(i, 8) - 0.5) * 4, 1.8); }
    g.pen(g.ink); g.c(end, cy, 5.5);
  } };
};

/* ---------- M1 账本、视图、策略：同一批事件，三种排法，每一条都能指回账本 ---------- */
S.planes = (g, { miss = -1, mini = false }) => {
  const { w, h } = g, r = rng(5), cols = mini ? 21 : w < 420 ? 40 : 56, N = mini ? 210 : cols * (w < 420 ? 12 : 14) + 5, T = 6; // 账本的最后一行留着空位，给新写入的事件
  const pw = w * (mini ? 0.66 : 0.45), sk = w * (mini ? 0.28 : 0.15), x0 = w * (mini ? 0.03 : 0.05), pd = h * (mini ? 0.2 : 0.17);
  const top = mini ? [0.06, 0.39, 0.74] : [0.155, 0.43, 0.76];
  const at = (L, u, v) => [x0 + u * pw + (1 - v) * sk, h * top[L] + v * pd + h * (mini ? 0.016 : 0.011) * sin(u * 4.4 + L * 2.1 + v * 1.5)]; // 三张软的薄片，不是硬板
  const slot = (i) => at(2, 0.02 + ((i % cols) + 0.5) / cols * 0.96, 0.05 + (floor(i / cols) + 0.5) / ceil(N / cols) * 0.9);
  const ev = range(N, (i) => {
    const tp = floor(r() * T), k = i / N, view = i % 3;
    let u, v;
    if (view === 0) { u = 0.17 + ((tp % 3) - 1) * 0.105 + gauss(r) * 0.021; v = 0.28 + (tp > 2 ? 0.44 : 0) + gauss(r) * 0.06; } // 向量索引：按意思成团
    else if (view === 1) { u = 0.37 + k * 0.27; v = 0.1 + tp * 0.16 + gauss(r) * 0.012; } // 时间线：按先后成行
    else { const a = (tp / T) * TAU, b = r() < 0.5 ? ((tp + 1) / T) * TAU : ((tp + 3) / T) * TAU, m = r() ** 1.7; u = 0.84 + 0.115 * mix(cos(a), cos(b), m); v = 0.5 + 0.4 * mix(sin(a), sin(b), m); } // 图谱：落在连线上
    return { tp, view, L: slot(i), V: at(1, clamp(u, 0.02, 0.98), clamp(v, 0.04, 0.96)), P: [r(), r()] };
  });
  const side = range(21, (i) => i / 20), quad = (L) => [...side.map((s) => at(L, s, 0)), ...side.map((s) => at(L, 1, s)), ...side.map((s) => at(L, 1 - s, 1)), ...side.map((s) => at(L, 0, 1 - s))];
  const mean = range(18, (k) => { const m = ev.filter((e) => e.view * 6 + e.tp === k); return m.reduce((s, e) => s + e.V[0], 0) / (m.length || 1); }), waist = (e) => mean[e.view * 6 + e.tp]; // 同一件事的丝收成一束
  const hole = at(0, 0.5, 0.5), rx = w * (mini ? 0.075 : 0.05), dec = [hole[0], h * 0.045];
  const z = mini ? 0.8 : 1;
  const bg = g.layer(() => {
    if (miss !== 1 && miss !== 2) { g.pen(g.ink, mini ? 0.2 : 0.17); ev.forEach((e, i) => { const f = strand(e.V, e.L, i, waist(e), mini ? 3 : 10); g.ln(range(22, (j) => f(j / 21)), 0.35); }); }
    if (miss === 1) { g.pen(g.ink, 0.2); ev.forEach((e, i) => { if (i % 2) return; const f = strand([hole[0] + (e.P[0] - 0.5) * pw * 0.9, hole[1] + pd * 0.4], e.L, i, e.L[0], 4); g.ln(range(22, (j) => f(j / 21)), 0.35); }); }
    if (miss === 2) { g.pen(g.acc, 0.3); ev.forEach((e, i) => { if (i % 2) return; const f = strand(e.V, [e.V[0] + (e.P[0] - 0.5) * 12, e.V[1] + h * (0.1 + 0.16 * e.P[1])], i, e.V[0], 6); g.ln(range(14, (j) => f(j / 13)), 0.35); }); }
    [2, 1, 0].forEach((L) => {
      if (L === [2, 1, 0][miss]) { g.pen(g.ink3, 0.8); g.x.setLineDash([1.2, 3]); g.ln(quad(L), 0.7); g.x.setLineDash([]); return; }
      g.pen(g.bg, 0.78); g.x.beginPath(); quad(L).forEach((p, i) => (i ? g.x.lineTo(...p) : g.x.moveTo(...p))); g.x.fill();
      g.pen(L === 2 ? g.ink : g.acc, 0.7); g.ln(side.map((s) => at(L, s, 1)), 0.7 * z); g.pen(L === 2 ? g.ink : g.acc, 0.3); g.ln(quad(L), 0.45);
      if (L === 2) ev.forEach((e, i) => { g.pen(g.ink, 0.35 + 0.5 * (i / N)); g.d(e.L[0], e.L[1], 1.7 * z); });
      if (L === 1) ev.forEach((e) => { g.pen(g.acc, 0.75); g.d(e.V[0], e.V[1], 1.7 * z); });
      if (L === 0) { // 策略：一片筛子，只留一个口
        for (let i = 0; i < (mini ? 700 : 2600); i++) { const u = r(), v = r(), [x, y] = at(0, u, v), k = hypot((x - hole[0]) / rx, (y - hole[1]) / (rx * 0.42)); if (k > 1.06 && r() < 0.25 + 1.6 / (k * k)) { g.pen(g.acc, 0.7); g.d(x, y, 1.15 * z); } }
        g.pen(g.acc, 0.85); g.x.lineWidth = 0.7 * z; g.x.beginPath(); g.x.ellipse(hole[0], hole[1], rx, rx * 0.42, 0, 0, TAU); g.x.stroke();
      }
    });
  });
  if (mini) return { still: 0, quiet: true, draw: () => bg() };
  let held = null;
  const pick = (tp) => [0, 1, 2].flatMap((v) => ev.filter((e) => e.tp === tp && e.view === v).slice(-13).filter((_, i) => i % 2 === 0));
  const sets = range(T, pick), D = 5.2;
  // 回写：策略决定何时写。新事件从策略出发，追加到账本末尾的下一个空位。
  const from = at(0, 0, 0.62), room = cols - 5, back = (to, s) => [bez(from[0], x0 - w * 0.045, x0 - w * 0.06, to[0], s), bez(from[1], from[1] + h * 0.03, to[1] - h * 0.12, to[1], s)];
  return { still: 3.4, hover(x, y) { let b = 900, f = null; ev.forEach((e) => { const k = (e.V[0] - x) ** 2 + (e.V[1] - y) ** 2; if (k < b) { b = k; f = e; } }); held = f ? f.tp : null; }, leave() { held = null; }, draw(t) {
    bg();
    const n = floor(t / D), p = (t % D) / D, tp = held ?? (n * 5 + 2) % T, set = sets[tp], hold = held !== null;
    const down = hold ? 1 : ss(0.06, 0.32, p), up = hold ? 1 : ss(0.34, 0.6, p), off = hold ? 1 : 1 - ss(0.9, 1, p);
    set.forEach((e, i) => {
      const fall = strand(e.V, e.L, i + tp * 31, waist(e), 16, t); // 指回账本
      g.pen(g.acc, 0.85 * off); g.fil(fall, 0.95, 30, down);
      g.pen(g.acc, off); g.c(e.V[0], e.V[1], 1.9); if (down > 0.98) g.c(e.L[0], e.L[1], 1.9);
      // 从视图向上，穿过策略的口，收成一点
      const hx = hole[0] + (i / set.length - 0.5) * rx * 1.25, a = strand(e.V, [hx, hole[1]], i + tp * 17, hx, 12, t), top = 0.34;
      const rise = (s) => (s < 1 - top ? a(s / (1 - top)) : ((k) => [mix(hx, dec[0], ss(0, 1, k) ** 0.8), mix(hole[1], dec[1], k)])((s - 1 + top) / top));
      if (up > 0) { g.pen(g.acc, 0.7 * off); g.fil(rise, 0.8, 44, up); }
      if (up > 0.98) { const s = mod(t * 0.3 + hash(i, tp), 1), q = rise(s); g.pen(g.acc, off); g.c(q[0], q[1], 1.5); }
    });
    g.pen(g.acc); g.c(dec[0], dec[1], 5);
    const m = n % room, to = slot(N + m), wr = hold ? 0 : ss(0.64, 0.88, p);
    g.pen(g.acc); for (let i = 0; i < m; i++) g.d(...slot(N + i), 2.6); // 已经写进去的
    g.pen(g.acc, 0.7); g.fil((s) => back(to, s), 0.8, 50); g.pen(g.bg); g.c(to[0], to[1], 2.8); g.pen(g.acc); wr >= 1 ? g.c(to[0], to[1], 2.6) : g.o(to[0], to[1], 2.4, 0.7);
    if (wr > 0 && wr < 1) range(7, (i) => { const q = wr - i * 0.022; if (q > 0) { const [x, y] = back(to, q); g.pen(g.acc, 1 - i * 0.13); g.c(x, y, 2.7 - i * 0.3); } });
    if (wr >= 1 && p < 0.99) { const e = clamp((p - 0.88) / 0.11); g.pen(g.acc, 1 - e); g.o(to[0], to[1], 4 + e * 11, 0.7); }
  } };
};

/* ---------- M2 双时态：平面上每一颗都是一次查询，由下面的 asOf 当场回答 ---------- */
const DAY = (m, d) => [0, 31, 59, 90, 120, 151, 181, 212][m - 1] + d;
const FACTS = [ // 只追加：第二条不覆盖第一条
  { tx: DAY(3, 1), from: DAY(3, 1), city: 1 },
  { tx: DAY(5, 10), from: DAY(4, 1), city: 2 },
];
const asOf = (valid, tx) => { let a = 0; for (const f of FACTS) if (f.tx <= tx && f.from <= valid) a = f.city; return a; };
const CITY = ['还没有记录', '杭州', '上海'];
const dateOf = (n) => { let m = 1; while (m < 7 && DAY(m + 1, 1) <= n) m++; return `${m} 月 ${floor(n - DAY(m, 1)) + 1} 日`; };
S.bitemp = (g, { l, t: tt, d0, d1 }) => {
  const { w, h } = g, L = w * l, T = h * tt, st = w < 420 ? 5.2 : 6.6, r = rng(3);
  const X = (d) => L + ((d - d0) / (d1 - d0)) * (w - L), Y = (d) => T + ((d - d0) / (d1 - d0)) * (h - T);
  const iX = (x) => d0 + ((x - L) / (w - L)) * (d1 - d0), iY = (y) => d0 + ((y - T) / (h - T)) * (d1 - d0);
  const cells = [];
  for (let y = T + st / 2; y < h; y += st) for (let x = L + st / 2; x < w; x += st) cells.push([x, y, asOf(iX(x), iY(y)), r()]);
  const bg = g.layer(() => {
    cells.forEach(([x, y, a, k]) => { g.pen([g.ink3, g.ink, g.acc][a], [0.4, 0.62 + 0.25 * k, 0.95][a]); g.d(x, y, [1, 1.7 + k * 0.7, st * 0.6][a]); });
    g.pen(g.bg, 0.9); g.ln([[X(d0), Y(d0)], [X(d1), Y(d1)]], 5); g.pen(g.ink); g.hair([X(d0), Y(d0)], [X(d1), Y(d1)], { gap: 3, s: 1.1, al: 0.95 }); // 现在
  });
  const tour = [[DAY(3, 20), DAY(4, 14)], [DAY(4, 22), DAY(4, 30)], [DAY(4, 22), DAY(5, 28)], [DAY(3, 14), DAY(6, 8)], [DAY(6, 14), DAY(6, 14)]];
  let held = null;
  return { still: 6.5, hover(x, y) { held = x > L && y > T ? [iX(x), iY(y)] : null; }, leave() { held = null; }, draw(t) {
    bg();
    const D = 3, n = floor(t / D), k = ss(0, 0.28, (t % D) / D), a = tour[(n + tour.length - 1) % tour.length], b = tour[n % tour.length];
    const [v, q] = held ?? [mix(a[0], b[0], k), mix(a[1], b[1], k)], c = asOf(v, q), x = X(v), y = Y(q);
    g.pen(g.bg, 0.85); g.ln([[x, T], [x, h]], 4); g.ln([[L, y], [w, y]], 4);
    g.pen(g.ink); g.hair([x, T - 6], [x, h], { c: [x, y], s: 1.2 }); g.hair([L - 6, y], [w, y], { c: [x, y], s: 1.2 });
    g.pen(g.bg); g.c(x, y, 9); g.pen(c === 2 ? g.acc : g.ink); c ? g.c(x, y, 5.5) : g.o(x, y, 5.5, 0.9);
    g.say(`${dateOf(q)}问「${dateOf(v)}住哪？」 → ${CITY[c]}`);
  } };
};

/* ---------- M2 检索：横带是语义，竖线是时间 ---------- */
S.slice = (g, { rows, hot }) => {
  const { w, h } = g, r = rng(21), rh = h / rows, facts = [], st = w < 420 ? 3 : 3.6;
  for (let i = 0; i < rows; i++) { let a = -r() * 0.2, v = 0; while (a < 1) { const len = 0.05 + r() ** 1.5 * 0.34; facts.push({ i, a: max(0, a), b: min(1, a + len), v: v++ }); a += len + 0.016; } }
  const inBand = (f) => f.i >= hot[0] && f.i <= hot[1], cand = facts.filter(inBand), Y = (f) => (f.i + 0.5) * rh;
  const line = (f, s) => { for (let x = f.a * w + st / 2; x < f.b * w; x += st) g.d(x, Y(f), s); };
  const bg = g.layer(() => facts.forEach((f) => { const b = inBand(f); g.pen(b ? g.acc : g.ink, b ? 0.5 : f.v % 2 ? 0.26 : 0.5); line(f, b ? 2.4 : 1.9); g.pen(b ? g.acc : g.ink, b ? 0.8 : 0.7); if (f.a > 0) g.x.fillRect(f.a * w - 1, Y(f) - rh * 0.24, 1.4, rh * 0.48); }));
  let held = null;
  return { still: 2.4, hover(x) { held = clamp(x / w, 0.01, 0.99); }, leave() { held = null; }, draw(t) {
    bg();
    const u = held ?? 0.5 + 0.42 * sin(t * 0.33 + 0.4), x = u * w, y0 = hot[0] * rh, y1 = (hot[1] + 1) * rh, live = cand.filter((f) => f.a <= u && f.b >= u);
    g.pen(g.acc); g.hair([0, y0], [w, y0], { gap: 2.6 }); g.hair([0, y1], [w, y1], { gap: 2.6 });
    live.forEach((f) => { g.pen(g.bg); g.x.fillRect(f.a * w, Y(f) - rh * 0.3, (f.b - f.a) * w, rh * 0.6); g.pen(g.acc); g.fil((s) => [mix(f.a, f.b, s) * w, Y(f)], rh * 0.24, 24); });
    g.pen(g.bg, 0.9); g.x.fillRect(x - 5, 0, 10, h); g.pen(g.ink); g.hair([x, 0], [x, h], { gap: 2.6, s: 1.1 });
    facts.forEach((f) => { if (f.a <= u && f.b >= u) { g.pen(inBand(f) ? g.acc : g.ink); g.c(x, Y(f), inBand(f) ? 3.4 : 1.9); } });
    g.say(`只按语义：召回 ${cand.length} 条，${cand.length - live.length} 条在这个时间不为真。先切时间：剩 ${live.length} 条，都为真。`);
  } };
};

/* ---------- M3 写入成本落在哪里：沙堆的位置 ---------- */
S.piles = (g) => {
  const { w, h } = g, R = 17, cols = [1 / 6, 1 / 2, 5 / 6];
  const land = [[1, 0, 0], [0, 0.55, 0.62]], base = [h * 0.45, h * 0.93], amp = h * 0.255, dz = h * 0.0062 + 0.6;
  const hgt = (k, z, x) => { let s = 0; land[k].forEach((a, i) => { if (a) s += a * bell(x, cols[i] + (noise(z * 0.7, i * 9 + k) - 0.5) * 0.04, 0.062) * bell(z, R / 2, R * 0.27); }); return s * (0.8 + 0.42 * noise(x * 26 + k * 40, z * 0.8)) + 0.012 * noise(x * 70, z * 3 + k * 9); };
  const st = w < 420 ? 1.7 : 1.9, nX = floor(w / st);
  const H = land.map((_, k) => range(R, (z) => Float32Array.from({ length: nX + 1 }, (_, i) => hgt(k, z, i / nX))));
  const sand = (grow) => land.forEach((q, k) => {
      const c = g.acc, r = rng(77 + k);
      for (let z = 0; z < R; z++) {
        const y0 = base[k] - (R - 1 - z) * dz, a = H[k][z], sx = (R / 2 - z) * -0.9;
        const Y = (i) => y0 - a[i] * amp * grow;
        g.pen(g.bg); g.x.beginPath(); g.x.moveTo(0, y0 + 3); for (let i = 0; i <= nX; i += 2) g.x.lineTo(i * st + sx, Y(i)); g.x.lineTo(w, y0 + 3); g.x.fill();
        g.pen(c, 0.5 + 0.5 * (z / R));
        for (let i = 0; i <= nX; i++) { const e = a[i]; g.d(i * st + sx, Y(i), e > 0.05 ? 1.35 : 0.95); const sl = e - (a[min(nX, i + 3)] || 0); if (r() < sl * 9 && e > 0.06) g.d(i * st + sx, Y(i) + r() * 9, 1.15); }
      }
  });
  let full = null;
  return { still: 9, draw(t) {
    const grow = 0.04 + 0.96 * ss(0, 2.6, t);
    if (grow < 1) sand(grow); else (full ??= g.layer(() => sand(1)))(); // 堆好以后不再重画
    land.forEach((q, k) => {
      const c = g.acc;
      q.forEach((a, i) => { if (!a) return; for (let n = 0; n < 26; n++) { const s = mod(t * 0.42 + hash(n, i + k * 7), 1), spread = (hash(n, 4) - 0.5) * w * 0.1; g.pen(c, 0.9); g.d(cols[i] * w + spread * (0.3 + 0.7 * s), base[k] - R * dz * 0.5 - amp * a * grow - (1 - s * s) * h * 0.09 + abs(spread) * 0.9, 1.7); } });
    });
  } };
};

/* ---------- M4 遗忘：同一页文字，真的按倍数丢掉像素 ---------- */
S.fade = (g, { text, k: ks, crop }) => {
  const { w, h } = g, base = 300, asp = 1.3, F = 25, per = floor((base - 20) / F);
  const src = document.createElement('canvas'); src.width = base; src.height = base * asp;
  const sx = src.getContext('2d', { willReadFrequently: true });
  sx.fillStyle = '#000'; sx.font = `600 ${F}px ${getComputedStyle(g.el).fontFamily}`; sx.textBaseline = 'top';
  const lines = []; for (let i = 0; i < text.length; i += per) lines.push(text.slice(i, i + per));
  lines.slice(0, 12).forEach((s, i) => sx.fillText(s, 10, 12 + i * 32));
  const full = sx.getImageData(0, 0, src.width, src.height).data;
  // 压缩 k 倍 = 像素的总数除以 k，边长除以根号 k
  const levels = ks.map((k) => {
    const f = sqrt(k) * 1.25, W = floor(base / f), Hh = floor((base * asp) / f), a = new Float32Array(W * Hh);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let v = floor(y * f); v < (y + 1) * f && v < src.height; v++) for (let u = floor(x * f); u < (x + 1) * f && u < base; u++) { s += full[(v * base + u) * 4 + 3]; n++; } a[y * W + x] = s / n / 255; }
    return { W, H: Hh, a, f };
  });
  const cw = w / ks.length, big = cw * 0.86, floorY = big * asp + 1, zoomY = floorY + 38, zs = min(big, h - zoomY - 1);
  let foc = null;
  const page = (L, i) => { const s = big / sqrt(ks[i]) * (i ? 1.18 : 1), px = i * cw, x0 = px, y0 = floorY - s * asp, c = s / L.W; return { x0, y0, s, c }; };
  return { still: 0, quiet: true, hover(x, y) { const i = clamp(floor(x / cw), 0, ks.length - 1), p = page(levels[i], i); if (y < floorY + 4) foc = [clamp((x - p.x0) / p.s, 0.12, 0.88), clamp((y - p.y0) / (p.s * asp), 0.1, 0.9)]; }, leave() { foc = null; }, draw() {
    const [fx, fy] = foc ?? crop, win = 0.18; // 放大镜看的范围，占页宽的比例
    levels.forEach((L, i) => {
      const p = page(L, i);
      g.pen(g.acc, 1); for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) { const v = L.a[y * L.W + x]; if (v > 0.08) { g.x.globalAlpha = clamp(v * 1.5); g.x.fillRect(p.x0 + x * p.c, p.y0 + y * p.c, p.c, p.c); } }
      g.pen(g.acc, 0.3); g.x.lineWidth = 0.6; g.x.strokeRect(p.x0 + 0.5, p.y0 + 0.5, p.s, p.s * asp);
      const zx = i * cw, z = zs / (win * L.W), cx = fx * L.W, cy = fy * L.H, half = (win * L.W) / 2;
      g.pen(g.ink, 0.9); g.x.lineWidth = 0.7; g.x.strokeRect(p.x0 + (fx - win / 2) * p.s, p.y0 + fy * p.s * asp - (win / 2) * p.s, win * p.s, win * p.s);
      g.x.save(); g.x.beginPath(); g.x.rect(zx, zoomY, zs, zs); g.x.clip(); g.pen(g.acc);
      for (let y = floor(cy - half) - 1; y <= cy + half + 1; y++) for (let x = floor(cx - half) - 1; x <= cx + half + 1; x++) { if (x < 0 || y < 0 || x >= L.W || y >= L.H) continue; const v = L.a[y * L.W + x]; if (v > 0.03) g.c(zx + (x + 0.5 - cx + half) * z, zoomY + (y + 0.5 - cy + half) * z, z * 0.56 * sqrt(v)); }
      g.x.restore(); g.pen(g.ink, 0.6); g.x.lineWidth = 0.6; g.x.strokeRect(zx + 0.5, zoomY + 0.5, zs - 1, zs - 1);
    });
  } };
};
