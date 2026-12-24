/* ---------- 首屏：一次回答是一项任务里的一颗，一项任务是一个系统里的一颗 ---------- */
// 三层的形状相同：颗粒是过去的经验，细丝穿过中间的口，收成一点，就是下一次决策。
// 镜头从一次回答往后退两次，看到整个系统；然后带着留下来的规则，回到下一次回答。
S.zoom = (g, o) => {
  const { w, h } = g, cx = w / 2, cy = h / 2, Rm = min(w, h) / 2, R = Rm * 0.95, s = 0.056, IN = 0.25, GA = PI * (3 - sqrt(5)), small = w < 420;
  const seeds = (n, edge = 1) => range(n, (i) => { const q = sqrt(IN * IN + (1 - IN * IN) * ((i + 0.5) / n)) * edge, a = i * GA; return [cos(a) * q, sin(a) * q, hash(i, 1), hash(i, 2), q, a]; });
  const kids = seeds(170, 0.955), fine = seeds(small ? 1500 : 2600), mid = seeds(620), few = seeds(150), dust = seeds(46), mote = seeds(16);
  const near = (x, y) => kids.reduce((b, k, i) => { const d = hypot(k[0] - x, k[1] - y); return d < b[1] ? [i, d] : b; }, [0, 9])[0];
  const F = [near(0.5, -0.5), near(0.56, -0.44)]; // 镜头是从哪一颗里退出来的
  // 被选中的颗粒：角度均匀，远近不一
  const pick = (n, set) => range(n, (j) => { const a = ((j + (hash(j, 6) - 0.5) * 0.7) / n) * TAU, q = 0.42 + 0.55 * sqrt(hash(j, 7)), x = cos(a) * q, y = sin(a) * q; return set.reduce((b, k) => (hypot(k[0] - x, k[1] - y) < hypot(b[0] - x, b[1] - y) ? k : b)); });
  const ins = [pick(34, fine), pick(26, kids), pick(26, kids)];
  const hx = (c) => /^#?(..)(..)(..)$/.exec(c).slice(1).map((v) => parseInt(v, 16)), rgb = [g.blue, g.ink, g.red].map(hx);
  const tint = (a, b, k) => (k <= 0 ? [g.blue, g.ink, g.red][a] : `rgb(${rgb[a].map((v, i) => round(mix(v, rgb[b][i], k))).join()})`);
  const out = (x, y, r) => hypot(x - cx, y - cy) > Rm + r;
  // 镜头移动时，靠近边缘的颗粒随机地少下去，所以画面没有硬边
  // part：1 只画颗粒，2 只画其余的，0 全画。镜头停住时颗粒不动，存成一张图，每帧只画细丝。
  let edge = 1, part = 0;
  const sow = (set, x, y, r, size, al) => {
    if (part === 2 || al < 0.04) return;
    for (const k of set) { const px = x + k[0] * r, py = y + k[1] * r, dx = px - cx, dy = py - cy; if (dx * dx + dy * dy > Rm * Rm * mix(edge, 1, k[2] * k[2])) continue; g.x.globalAlpha = al * (0.4 + 0.6 * k[3]); g.d(px, py, size * (0.65 + 0.7 * k[2])); }
  };
  const heart = (x, y, r, col, min0 = 1) => { if (part === 1) return; const d = hypot(x - cx, y - cy) / Rm, a = edge < 0.95 ? 1 - ss(0.72, 0.96, d) : 1; if (d < 1 && a > 0.02) { g.pen(col, a); g.c(x, y, max(min0, r)); } };
  // 细丝：从被选中的颗粒出发，转一个弯，穿过口，到圆心
  const iris = (k, x, y, r, col, al, t) => {
    if (part === 1 || al < 0.06) return;
    const path = (q, i) => (u) => { const e = mix(q[4] - (k ? s : 0), 0.045, u ** 0.85), a = q[5] + 1.15 * u * u + 0.05 * sin(t * 0.6 + i * 1.9) * sin(u * PI); return [x + cos(a) * e * r, y + sin(a) * e * r]; };
    ins[k].forEach((q, i) => {
      const f = path(q, i); g.pen(col, 0.8 * al); g.fil(f, 1, 26);
      const p = f(mod(t * 0.2 + hash(i, 8), 1)); g.pen(col, al); g.c(p[0], p[1], 1.7);
      if (!k) { const b = f(0); g.c(b[0], b[1], 2.3); }
    });
    g.pen(col, 0.85 * al); g.o(x, y, r * 0.15, 0.7);
  };
  // 一次回答。离得越远，画得越简单，最后只剩一颗。
  const answer = (x, y, r, full, col, t) => {
    if (out(x, y, r)) return;
    g.pen(g.blue);
    if (r < 4.5) return;
    const a = full ? ss(R * 0.32, R * 0.55, r) : 0, b = ss(34, 60, r) * (1 - a), c = ss(16, 28, r) * (1 - ss(34, 60, r)), d = 1 - ss(16, 28, r);
    if (a > 0) sow(fine, x, y, r, clamp(r * 0.0105, 1.1, 3), a);
    if (b > 0) sow(mid, x, y, r, clamp(r * 0.018, 1, 3), b);
    if (c > 0) sow(few, x, y, r, clamp(r * 0.045, 0.9, 2.2), c);
    const e = d * ss(s * R * 0.7, s * R * 0.92, r); // 比停住时更小的，再省一层
    sow(dust, x, y, r, clamp(r * 0.09, 0.9, 1.8), e); sow(mote, x, y, r, clamp(r * 0.17, 1, 2.2), d - e);
    if (full) iris(0, x, y, r, col, ss(R * 0.3, R * 0.75, r), t);
    heart(x, y, r * mix(0.1, 0.034, ss(14, 80, r)), full ? col : g.blue);
  };
  // 一项任务，由很多次回答组成
  const task = (x, y, r, full, col, t) => {
    if (out(x, y, r)) return;
    const k = r * s;
    g.pen(g.blue);
    if (r < 34) sow(dust, x, y, r, clamp(r * 0.105, 0.9, 1.9), 1 - ss(20, 34, r));
    if (r > 20 && k < 7) sow(kids, x, y, r, clamp(k * 1.1, 1, small ? 3.6 : 5), ss(20, 34, r) * (1 - ss(4.5, 7, k)));
    if (k > 4.5) kids.forEach((q, i) => { if (!full || i !== F[0] || r < R * 0.9) answer(x + q[0] * r, y + q[1] * r, k, false, g.blue, t); });
    if (full) iris(1, x, y, r, col, ss(R * 0.3, R * 0.75, r) * ss(R * 2.6, R * 1.25, r), t);
    heart(x, y, r * mix(0.17, 0.036, ss(14, 90, r)), col, 1.6);
  };
  // 镜头：z = 0 是一次回答，1 是一项任务，2 是一个系统
  const D = 17.5, plan = (p) => (p < 14.6 ? ss(3.4, 5.8, p) + ss(8.8, 11.2, p) : 2 * (1 - ss(14.6, 17.5, p)));
  const box = (q, m) => [cx - (q[0] / (1 - s)) * R * (m - 1), cy - (q[1] / (1 - s)) * R * (m - 1), R * m];
  let zc = 0, last = 0, follow = true; const lay = [];
  if (!g.el._key) { g.el._key = { on: null }; g.root.querySelectorAll('.scale-key li').forEach((li, i) => { li.addEventListener('pointerenter', () => { g.el._key.on = i; g.poke(); }); li.addEventListener('pointerleave', () => { g.el._key.on = null; g.poke(); }); }); }
  return { still: 14.2, draw(t, go) {
    const p = t % D, n = floor(t / D), held = g.el._key.on, dt = clamp(t - last, 0, 0.1), want = held ?? plan(p); last = t;
    // 指向一行时，镜头平滑地走到那一层
    if (held !== null) follow = false;
    zc = !go || follow ? want : zc + (want - zc) * (1 - exp(-dt * 5));
    if (abs(want - zc) < 0.003) { zc = want; follow = held === null; }
    const z = clamp(zc, 0, 2), off = abs(z - round(z)); edge = mix(1, 0.3, ss(0, 0.2, off)); const dive = held === null && p >= 14.6, back = held === null && n > 0 ? 1 - ss(0.4, 2.4, p) : 0;
    const wave = held === null ? ss(11.4, 14.2, p) * 1.1 : 1.1; // 规则从圆心传开，传到每一项任务
    const c0 = tint(0, 2, dive ? 1 : p < 3.4 ? back : 0), c1 = tint(1, 2, dive ? 1 : 0);
    g.x.save(); g.x.beginPath(); g.x.arc(cx, cy, Rm, 0, TAU); g.x.clip();
    const scene = () => { if (z <= 1) {
      const [x, y, r] = box(kids[F[0]], s ** (z - 1));
      if (z > 0.001) task(x, y, r, true, c1, t);
      const q = kids[F[0]]; answer(x + q[0] * r, y + q[1] * r, r * s, true, c0, t);
    } else {
      const [x, y, r] = box(kids[F[1]], s ** (z - 2));
      kids.forEach((q, i) => { if (i !== F[1]) task(x + q[0] * r, y + q[1] * r, r * s, false, q[4] < wave && r < R * 1.4 ? g.red : g.ink, t); });
      iris(2, x, y, r, g.red, ss(R * 2.6, R * 1.25, r), t); heart(x, y, r * 0.04, g.red);
      const q = kids[F[1]]; task(x + q[0] * r, y + q[1] * r, r * s, true, z > 1.9 && q[4] < wave ? g.red : c1, t);
    } };
    if (off) scene(); else {
      lay[z] ??= g.layer(() => { part = 1; scene(); part = 0; });
      lay[z](); part = 2; scene(); part = 0;
    }
    g.x.restore();
    // 圈出刚才的那一颗，用一根丝连到标签
    const at = z > 0.985 && z < 1.015 ? 0 : z > 1.985 ? 1 : -1;
    if (at >= 0 && !o.plain) { const q = kids[F[at]], x = cx + q[0] * R, y = cy + q[1] * R, r = s * R * 1.12, ex = w * 0.985, ey = h * 0.085; g.pen(g.ink); g.o(x, y, r, 0.9); const a = -0.75, x0 = x + cos(a) * r, y0 = y + sin(a) * r; g.fil((u) => [bez(x0, mix(x0, ex, 0.35), ex, ex, u), bez(y0, mix(y0, ey, 0.4), mix(y0, ey, 0.4), ey, u)], 1, 24); }
    g.el.dataset.at = at;
    g.step(z < 0.5 ? 0 : z < 1.5 ? 1 : 2);
  } };
};
