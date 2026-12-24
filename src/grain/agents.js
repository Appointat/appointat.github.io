/* ---------- A1 慢思考和快思考：两种频率 ---------- */
S.weave = (g, { l }) => {
  const { w, h } = g, L = w * l, D = clamp((w - L) / 2.7, 118, 190), y1 = h * 0.4, y2 = h * 0.66, y3 = h * 0.93;
  const spikes = [0.4, 0.47, 0.54, 0.61, 0.68], big = h * 0.31, small = h * 0.085;
  const hump = (u) => 0.86 * bell(u, 0.14, 0.062) + 0.4 * bell(u, 0.245, 0.03);
  const seed = range(7, (k) => { const r = rng(300 + k), q = w < 420 ? 0.6 : 1; return {
    think: range(floor(1150 * q), () => [r() * 0.36 - 0.03, r() ** 0.62, r()]), act: range(floor(420 * q), () => [spikes[floor(r() * 5)] + gauss(r) * 0.011, r() ** 0.7, r()]),
    down: range(floor(110 * q), () => [r(), gauss(r)]), up: range(floor(110 * q), () => [r(), gauss(r)]), tool: range(floor(240 * q), () => [floor(r() * 5), r(), gauss(r)]) }; });
  return { still: 4, draw(t) {
    const off = t * 15, vis = (x) => ss(L - 2, L + 26, x) * ss(w, w - 26, x);
    const put = (x, y, s, a) => { const v = vis(x); if (v > 0.02) { g.x.globalAlpha = a * v; g.d(x, y, s); } };
    g.pen(g.ink); [y1, y2, y3].forEach((y, i) => { for (let x = L; x < w; x += 4) put(x, y, i ? 1 : 1.2, 0.35); });
    const n0 = floor(off / D);
    for (let k = n0 - 1; k < n0 + 5; k++) {
      const s = seed[mod(k, 7)], X = (u) => L + (k + u) * D - off;
      if (X(1.1) < L || X(0) > w) continue;
      g.pen(g.ink);
      s.think.forEach(([u, v, q]) => { const m = hump(u) * big; if (m * v > 1.5) put(X(u), y1 - m * v, 0.9 + q * 0.8, 0.35 + 0.6 * v); });
      for (let u = -0.03; u < 0.36; u += 1.2 / D) put(X(u), y1 - hump(u) * big, 1.7, 1);
      s.down.forEach(([a, e]) => { const m = mod(a + t * 0.22, 1); put(X(bez(0.27, 0.34, 0.3, 0.38, m)), bez(y1, y1 + 10, y2 - 20, y2, m) + e * 1.6, 1.8, 0.85); });
      s.act.forEach(([u, v, q]) => { const c = spikes.reduce((p, z) => max(p, bell(u, z, 0.0105)), 0); put(X(u), y2 - c * small * v, 1 + q * 0.7, 0.8); });
      s.tool.forEach(([i, a, e]) => { const m = mod(a + t * 0.5, 1), u = spikes[i] + (m < 0.5 ? -0.013 : 0.013) * sin(m * PI); put(X(u + 0.004), mix(y2, y3, sin(m * PI)) + e * 0.6, 1.3, 0.75); });
      spikes.forEach((u) => { g.x.globalAlpha = vis(X(u)); g.d(X(u), y3, 4.4); });
      s.up.forEach(([a, e]) => { const m = mod(a + t * 0.22, 1); put(X(bez(0.71, 0.84, 0.86, 0.99, m)), bez(y2, y2, y1 + 14, y1, m) + e * 1.6, 1.8, 0.85); });
    }
  } };
};

/* ---------- A2 群聊和 Leader：同样 24 个 agent ---------- */
S.mesh = (g, { layers, edges }) => {
  const { w, h } = g, N = layers.reduce((a, b) => a + b), cx = w * 0.23, cy = h * 0.47, R = min(w * 0.205, h * 0.4);
  const P = range(N, (i) => [cx + cos((i / N) * TAU - PI / 2) * R, cy + sin((i / N) * TAU - PI / 2) * R]);
  const pairs = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) pairs.push([i, j]);
  const on = ([a, b], k) => { const c = 0.32, qx = mix((P[a][0] + P[b][0]) / 2, cx, c), qy = mix((P[a][1] + P[b][1]) / 2, cy, c), m = 1 - k; return [m * m * P[a][0] + 2 * m * k * qx + k * k * P[b][0], m * m * P[a][1] + 2 * m * k * qy + k * k * P[b][1]]; };
  const x0 = w * 0.55, x1 = w * 0.985, lead = [(x0 + x1) / 2, h * 0.075], Q = [];
  layers.forEach((n, l) => range(n, (i) => Q.push({ l, x: mix(x0, x1, (i + 0.5) / n) + (l % 2 ? 4 : -4), y: h * (0.25 + 0.155 * l) })));
  const ribbon = (a, b, k) => [bez(a.x, a.x, b.x, b.x, k), bez(a.y, mix(a.y, b.y, 0.5), mix(a.y, b.y, 0.5), b.y, k)];
  const L0 = { x: lead[0], y: lead[1] };
  const bg = g.layer(() => {
    g.pen(g.ink, 0.17); pairs.forEach((p) => g.ln(range(14, (i) => on(p, i / 13)), 0.7));
    g.pen(g.ink, 0.12); Q.forEach((q) => g.ln(range(20, (i) => ribbon(L0, q, i / 19)), 0.6));
    g.pen(g.ink, 0.55); edges.forEach(([a, b]) => g.ln(range(20, (i) => ribbon(Q[a], Q[b], i / 19)), 1.1));
  });
  return { still: 4.6, draw(t) {
    bg();
    for (let i = 0; i < 330; i++) { const s = t * 0.5 + hash(i, 1), p = pairs[floor(hash(i, floor(s) + 2) * pairs.length)], [x, y] = on(p, s % 1); g.pen(g.ink, 0.9); g.d(x, y, 1.8); }
    g.pen(g.ink); P.forEach((p) => g.c(p[0], p[1], 3.4));
    const D = 8, p = (t % D) / D * (layers.length + 2.2); // 同一层并行，一层做完才到下一层
    Q.forEach((q) => { const k = p - 0.8 - q.l; if (k > -0.8 && k < 0) for (let i = 0; i < 9; i++) { const [x, y] = ribbon(L0, q, clamp((k + 0.8) / 0.8 - i * 0.03)); g.pen(g.ink, 0.35); g.d(x, y, 1.4); } });
    edges.forEach(([a, b], n) => { const k = p - 0.6 - Q[b].l; if (k > -0.25 && k < 0.35) for (let i = 0; i < 16; i++) { const [x, y] = ribbon(Q[a], Q[b], clamp((k + 0.25) / 0.6 + (hash(i, n) - 0.5) * 0.3)); g.pen(g.ink, 1); g.d(x + (hash(n, i) - 0.5) * 3, y, 2); } });
    Q.forEach((q, n) => {
      const k = p - 0.8 - q.l; g.pen(g.bg); g.c(q.x, q.y, 7.6); g.pen(g.ink); g.o(q.x, q.y, 5.4, 1.2);
      const fill = k < 0 ? 0 : k > 0.75 ? 1 : k / 0.75;
      if (fill >= 1) g.c(q.x, q.y, 5.4); else if (fill > 0) for (let i = 0; i < 40 * fill; i++) { const a = hash(i, n) * TAU, m = sqrt(hash(n, i)) * 4.6; g.d(q.x + cos(a) * m, q.y + sin(a) * m, 1.2); }
    });
    g.pen(g.ink); g.c(lead[0], lead[1], 8);
  } };
};

/* ---------- A3 MCTS：真的在一个玩具问题上搜索 ---------- */
// 一份「配置」是 8 个选择，每个选择有 4 种。得分由一张随机的表决定，搜索事先不知道它。
function uct(seed, iters) {
  const r = rng(seed), Dp = 8, B = 4, tab = range(Dp, () => range(B, () => range(B, () => gauss(r))));
  const score = (c) => { let s = 0; for (let d = 0; d < Dp; d++) s += tab[d][d ? c[d - 1] : 0][c[d]]; return 1 / (1 + exp(-s / 2.6)); };
  const mk = (p, a, born) => ({ p, a, born, d: p ? p.d + 1 : 0, n: 0, s: 0, kids: [] });
  const root = mk(null, -1, 0), all = [root];
  let best = { v: 0 }; const hist = [];
  for (let it = 1; it <= iters; it++) {
    let q = root; const c = [];
    while (q.d < Dp) {
      if (q.kids.length < min(B, 1 + floor(q.n ** 0.42))) { // 先试没试过的改法
        const used = q.kids.map((k) => k.a); let a; do a = floor(r() * B); while (used.includes(a));
        const k = mk(q, a, it); q.kids.push(k); all.push(k); q = k; c.push(a); break;
      }
      const m = q; q = m.kids.reduce((b, k) => { const u = k.s / k.n + 0.42 * sqrt(Math.log(m.n + 1) / k.n); return u > b.u ? { k, u } : b; }, { u: -1 }).k; c.push(q.a);
    }
    const roll = c.slice(); while (roll.length < Dp) roll.push(floor(r() * B));
    const v = score(roll); if (v > best.v) best = { v, node: q };
    hist.push([best.v, all.length]);
    for (let b = q; b; b = b.p) { b.n++; b.s += v; } // 反馈传回父节点
  }
  return { root, all, best, hist };
}
S.tree = (g, { iters }) => {
  const { w, h } = g, cx = w / 2, cy = h * 0.03, span = PI * 0.97, sx = min(w * 0.5, h * 1.02), sy = h * 0.94;
  let run = -1, T = null, hot = null;
  const grow = (n) => {
    run = n; T = uct(40 + n * 17, w < 420 ? floor(iters * 0.6) : iters);
    const leaf = (q) => (q.lf = q.kids.length ? q.kids.reduce((a, k) => a + leaf(k), 0) : 1); leaf(T.root);
    const put = (q, a0, a1) => { const a = (a0 + a1) / 2, R = (q.d / 8) ** 0.86 * (1 + (hash(q.born, 2) - 0.5) * 0.07); q.a_ = a; q.R = R; q.x = cx + cos(a) * R * sx; q.y = cy + sin(a) * R * sy; q.kids.sort((x, y) => x.a - y.a); let s = a0; const tot = q.kids.reduce((m, k) => m + k.lf ** 0.8, 0); q.kids.forEach((k) => { const e = s + ((a1 - a0) * k.lf ** 0.8) / tot; put(k, s, e); s = e; }); };
    put(T.root, (PI - span) / 2 + span, (PI - span) / 2);
    T.path = new Set(); let b = T.root; while (b) { T.path.add(b); b = b.kids.length ? b.kids.reduce((m, k) => (k.n > m.n ? k : m)) : null; }
    T.N = T.hist.length;
  };
  const edge = (q, lw, a, c = g.ink) => { const p = q.p, m = (p.R + q.R) / 2; g.pen(c, a); g.x.lineWidth = lw; g.x.beginPath(); g.x.moveTo(p.x, p.y); g.x.quadraticCurveTo(cx + cos(p.a_) * m * sx, cy + sin(p.a_) * m * sy, q.x, q.y); g.x.stroke(); };
  return { still: 9, hover(x, y) { let b = 260; hot = null; T && T.all.forEach((q) => { const k = (q.x - x) ** 2 + (q.y - y) ** 2; if (k < b && q.p) { b = k; hot = q; } }); }, leave() { hot = null; }, draw(t) {
    const D = 17, n = floor(t / D); if (n !== run) { grow(n); hot = null; }
    const it = max(1, floor(T.N * ss(0, 1, clamp((t % D) / 8.5)))), done = it >= T.N;
    T.all.forEach((q) => { if (!q.p || q.born > it) return; const v = max(1, q.n * ((it - q.born + 1) / (T.N - q.born + 1))); edge(q, 0.45 + 0.17 * sqrt(v), hot ? 0.22 : 0.5 + 0.4 * clamp(q.s / q.n)); });
    g.pen(g.ink, hot ? 0.3 : 0.95); T.all.forEach((q) => { if (q.born <= it && !q.kids.length) g.d(q.x, q.y, 1.9); });
    if (!done) { g.pen(g.ink); T.all.forEach((q) => { if (q.p && q.born <= it && q.born > it - 14) g.c(q.x, q.y, 3); }); }
    const line = new Set(hot ? [] : done ? T.path : []); for (let q = hot; q; q = q.p) line.add(q);
    line.forEach((q) => { if (q.p) edge(q, 2.6, 1); g.pen(g.ink); g.c(q.x, q.y, 3.6); });
    g.pen(g.ink); g.c(T.root.x, T.root.y, 6);
    const [bv, cnt] = T.hist[it - 1];
    g.say(hot ? `这份配置：改了 ${hot.d} 处，试过 ${num(hot.n)} 次，平均得分 ${(hot.s / hot.n).toFixed(2)}` : `第 ${num(it)} 次搜索，${num(cnt)} 份配置，最好的得分 ${bv.toFixed(2)}`);
  } };
};

/* ---------- A4 研究的循环：一圈是一轮，失败的实验留在圈上 ---------- */
S.spiral = (g) => {
  const { w, h } = g, cx = w / 2, cy = h * 0.5, R0 = min(w * 0.34, h * 0.4), r = rng(9), N = 10, err = [];
  // 玩具问题：猜一个目标。没有变好就是失败；失败的位置会被记住，下一轮避开它附近。
  const goal = [0.63, 0.37], tried = []; let best = 1;
  for (let i = 0; i < N; i++) { let p, k = 0; do { const b = tried.filter((q) => q.ok).pop(); p = b ? [b.p[0] + gauss(r) * best * 0.62, b.p[1] + gauss(r) * best * 0.62] : [r(), r()]; k++; } while (k < 60 && tried.some((q) => !q.ok && hypot(q.p[0] - p[0], q.p[1] - p[1]) < best * 0.26)); const e = hypot(p[0] - goal[0], p[1] - goal[1]); const ok = e < best * 0.97; if (ok) best = e; tried.push({ p, ok }); err.push(best); }
  const rad = (s) => { const i = clamp(s, 0, N), a = (k) => R0 * (0.2 + 0.8 * (1 - k / N) ** 1.05); return a(i); };
  const at = (s, e = 0) => { const a = s * TAU - PI / 2, q = rad(s) + e; return [cx + cos(a) * q * 1.12, cy + sin(a) * q]; };
  const dust = range(w < 420 ? 4200 : 9000, () => [N * (1 - sqrt(1 - r() * 0.94)), gauss(r), r()]).sort((a, b) => a[0] - b[0]);
  return { still: 15.5, draw(t) {
    const D = 21, head = min(N, ((t % D) / 15) * N), gap = R0 * 0.8 / N;
    dust.forEach(([s, e, k]) => { if (s > head) return; const near = ss(1.2, 0, head - s), [x, y] = at(s, e * gap * 0.13); g.pen(g.ink, 0.42 + 0.4 * k + 0.2 * near); g.d(x, y, 1 + 0.6 * near + k * 0.4); });
    for (let i = 1; i < N; i++) { // 失败的实验在后面的假设里回放
      if (i > head) break;
      const top = at(i);
      tried.forEach((q, j) => { if (q.ok || j + 0.5 > i - 0.4 || i - j > 3) return; const f = at(j + 0.5), a = ss(0, 0.35, head - i); g.pen(g.blue, 0.5 + 0.5 * ss(1, 0, head - i)); const m = range(24, (z) => { const u = (z / 23) * a; const out = R0 * (0.42 + 0.3 * (i - j)); return [bez(f[0], f[0] - out, top[0] - out, top[0], u), bez(f[1], mix(f[1], cy, 0.25), mix(top[1], cy, 0.25), top[1], u)]; }); g.ln(m, 1.3); });
    }
    tried.forEach((q, j) => { if (j + 0.5 > head) return; const [x, y] = at(j + 0.5); g.pen(g.bg); g.c(x, y, 5.4); g.pen(g.red); q.ok ? g.c(x, y, 3.7) : g.o(x, y, 3.3, 1.3); });
    range(ceil(min(N - 0.01, head)), (j) => { const [x, y] = at(j); g.pen(g.bg); g.c(x, y, 4.4); g.pen(g.ink); g.c(x, y, 2.8); });
    const [x, y] = at(head); g.pen(g.ink); g.c(x, y, 5.4);
  } };
};
