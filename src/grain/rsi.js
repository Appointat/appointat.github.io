/* ---------- R1 全部 188,364 种合法输入，一颗是一种 ---------- */
// 字段和取值来自文章。候选成员 N = 0、1、2。每位成员：姓名 4 种、性别 3 种、年龄 3 种。
// 再乘上咨询人选择 N+1、绑定子集 2^N、额外冲突 2、回指歧义 2、档案外标签 3。
const NAME = ['一致', '冲突', '弱匹配', '未知'], TRI = ['一致', '冲突', '未知'];
const badM = (k) => floor(k / 9) === 1 || floor(k / 3) % 3 === 1 || k % 3 === 1;
const clash = (ks, bind, flag) => flag || bind === 3 || ks.some((k, i) => (bind >> i) & 1 && badM(k));
S.carpet = (g) => {
  const { w, h } = g, side = 432, gap = 5, all = side + gap, fit = min(w, h - 16) * g.dpr / all;
  const px = floor(fit) * all / g.dpr > min(w, h - 16) * 0.76 ? floor(fit) : min(fit, g.dpr), u = px / g.dpr, W = all * u, crisp = px === floor(px);
  const hx = (c) => /^#?(..)(..)(..)$/.exec(c).slice(1).map((v) => parseInt(v, 16)), fg = hx(g.acc), bg = hx(g.bg), H = all + 12;
  const im = new ImageData(all, H), D = im.data; let n = 0, bad = 0;
  const put = (x, y, c, dim) => { const q = (y * all + x) * 4, k = c ? 0.96 - dim : 0.13; for (let i = 0; i < 3; i++) D[q + i] = round(mix(bg[i], fg[i], k)); D[q + 3] = 255; n++; bad += c ? 1 : 0; };
  // 横向：乙有没有被绑定，乙的 36 种比对结果，回指歧义，咨询人。纵向：甲同样，再加额外冲突和标签。
  const cell = (x, y) => ({ bx: floor(x / 216), kx: floor((x % 216) / 6), ana: floor((x % 6) / 3), who: x % 3, by: floor(y / 216), ky: floor((y % 216) / 6), flag: floor((y % 6) / 3), tag: y % 3 });
  const isBad = (e) => clash([e.ky, e.kx], e.by + e.bx * 2, e.flag), off = (v) => v + (v >= 216 ? gap : 0);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const e = cell(x, y); put(off(x), off(y), isBad(e), 0.1 * e.ana + 0.05 * e.tag); }
  for (let i = 0; i < 1728; i++) { const k = floor(i / 48), m = i % 48; put(off(i % side), all + 4 + floor(i / side), clash([k], floor(m / 24), floor(m / 12) % 2), 0.05 * (m % 3)); } // 一位候选成员
  for (let i = 0; i < 12; i++) put(i, all + 10, i >= 6, 0); // 没有候选成员
  g.el.dataset.count = `${n}/${bad}`;
  const c = document.createElement('canvas'); c.width = all; c.height = H; c.getContext('2d').putImageData(im, 0, 0);
  let held = null;
  const mem = (k) => `姓名${NAME[floor(k / 9)]}、性别${TRI[floor(k / 3) % 3]}、年龄${TRI[k % 3]}`, raw = (v) => (v < 216 ? v : v < 216 + gap ? 215 : v - gap);
  const z = w - W > 100 ? floor((w - W - 14) / 13) : 8, zs = 13 * z, half = 6, aside = w - W > 100;
  return { still: 5.1, hover(x, y) { const a = floor(x / u), b = floor(y / u); held = a >= 0 && a < all && b >= 0 && b < all ? [raw(a), raw(b)] : null; }, leave() { held = null; }, draw(t) {
    g.x.imageSmoothingEnabled = !crisp; g.x.imageSmoothingQuality = 'high'; g.x.drawImage(c, 0, 0, W, H * u);
    const p = (t % 16) / 16, row = floor(p * side), sy = off(row) * u; // 脚本一行一行往下检查
    if (!held) { g.pen(g.bg, 0.5); g.x.fillRect(0, sy, W, H * u - sy); g.pen(g.ink); g.x.fillRect(0, sy - 0.4, W, 0.8); }
    const [a, b] = held ?? [floor(mod(p * 5.3, 1) * side), row], e = cell(a, b), ax = off(a) * u, ay = off(b) * u;
    const lx = aside ? w - zs - 2 : clamp(ax + (ax > W / 2 ? -zs - 20 : 20), 2, w - zs - 2), ly = clamp(ay - zs / 2, 2, W - zs - 2);
    const jx = lx > ax ? ax + 7 * u : ax - 7 * u, kx = lx > ax ? lx : lx + zs; g.pen(g.ink, 0.9); g.fil((s) => [bez(jx, mix(jx, kx, 0.5), mix(jx, kx, 0.5), kx, s), bez(ay, ay, ly + zs * 0.5, ly + zs * 0.5, s)], 0.9, 24);
    g.pen(g.bg); g.x.fillRect(lx, ly, zs, zs);
    for (let j = -half; j <= half; j++) for (let i = -half; i <= half; i++) { const x = a + i, y = b + j; if (x < 0 || y < 0 || x >= side || y >= side) continue; g.pen(g.acc, isBad(cell(x, y)) ? 0.95 : 0.2); g.c(lx + (i + half + 0.5) * z, ly + (j + half + 0.5) * z, z * 0.4); }
    g.pen(g.ink); g.x.lineWidth = 0.7; g.x.strokeRect(lx, ly, zs, zs); g.x.strokeRect(lx + half * z, ly + half * z, z, z); g.x.strokeRect(ax - half * u, ay - half * u, 13 * u, 13 * u);
    g.say(`甲：${mem(e.ky)}。乙：${mem(e.kx)}。绑定${['无', '甲', '乙', '甲和乙'][e.by + e.bx * 2]}${e.flag ? '，另有冲突' : ''}。→ ${isBad(e) ? '有未解的冲突' : '没有冲突'}`);
  } };
};

/* ---------- R2 沉淀：从散的，到有序的 ---------- */
S.strata = (g, { stops }) => {
  const { w, h } = g, a = w < 420 ? 5.2 : w < 800 ? 6.4 : 7.4, rows = floor(h / a) - 1, colsN = ceil((w + a * 4) / a), y0 = (h - (rows - 1) * a) / 2;
  const gate = stops[3], out = stops[4], cut = [];
  for (let c = 0; c < colsN; c++) for (let r = 0; r < rows; r++) cut.push([c, r, hash(c, r), hash(r, c + 50) * TAU, hash(c + 9, r + 3)]);
  return { still: 6, draw(t) {
    const v = t * 9;
    for (const [c, r, q, ph, k] of cut) {
      const x = mod(c * a + v, colsN * a) - a, s = x / w, lap = floor((c * a + v) / (colsN * a));
      const dens = 0.3 + 0.7 * ss(0, gate, s) ** 1.3, q2 = mod(q + lap * 0.37, 1);
      if (q2 > dens) continue;
      const dis = s < gate ? (1 - ss(0, gate * 0.99, s)) ** 1.15 : 0, amp = dis * h * 0.24;
      let px = x + cos(ph + t * 0.5 + q * 9) * amp * (0.4 + k), py = y0 + r * a + sin(ph * 1.7 + t * 0.42 + k * 7) * amp * (0.4 + k), size, al, col;
      if (s >= gate && s < out) { col = g.acc; al = 1; size = a * 0.62; }
      else if (s >= out) { const e = (s - out) / (1 - out); if (q2 < e * 1.15) continue; col = g.ink3; al = 0.85 * (1 - e); size = a * 0.4; px += (k - 0.5) * e * 26; py += e * e * 46 * k + (q - 0.5) * e * 22; }
      else { col = g.ink; al = 0.32 + 0.55 * (1 - dis); size = 1.1 + (1 - dis) * a * 0.27; }
      if (py < 1 || py > h - 1) continue;
      g.pen(col, al); g.d(px, py, size);
    }
    const y = h / 2, p = mod(t, 5) / 5; // 人只在最左端出手一次
    g.pen(g.bg, 0.92); g.c(w * 0.028, y, 12); g.pen(g.ink); g.c(w * 0.028, y, 5); g.pen(g.ink, 1 - p); g.o(w * 0.028, y, 6 + p * 26, 0.7);
  } };
};

/* ---------- R2 例子：一次题库修订 ---------- */
S.bank = (g, { cols, rows, cases }) => {
  const { w, h } = g, ax = w * 0.075, cy = h * 0.56, wx = w * 0.255, x0 = w * 0.36, y0 = h * 0.2, sx = (w * 0.985 - x0) / (cols - 1), sy = (h * 0.95 - y0) / (rows - 1), me = [w * 0.67, h * 0.055];
  const at = (n) => [x0 + (n % cols) * sx, y0 + floor(n / cols) * sy];
  const hot = cases.flat(), first = at(hot[0]), rad = min(sx, sy) * 0.3, D = 13;
  const isHot = new Map(hot.map((n, i) => [n, i])), slab = range(1500, () => [(rnd() - 0.5) * 12, h * (0.1 + 0.9 * rnd()), rnd()]);
  const far = hot.map((n) => { const p = at(n); return hypot(p[0] - first[0], p[1] - first[1]) / (w * 0.6); });
  const bg = g.layer(() => { g.pen(g.ink, 0.42); for (let n = 0; n < cols * rows; n++) if (!isHot.has(n)) g.c(...at(n), rad * 0.72); g.pen(g.acc, 0.85); slab.forEach(([e, y, k]) => { if (abs(y - cy) > 13) g.d(wx + e, y, 1 + k); }); });
  return { still: 12.2, draw(t) {
    bg(); const p = t % D, slit = (s, y1) => [mix(ax + 10, first[0], s), bez(cy, cy, cy, y1, s)];
    if (p < 2) range(90, (i) => { const s = p / 1.6 - hash(i, 1) * 0.5; if (s < 0) return; const ang = (hash(i, 2) - 0.5) * 1.5, y = cy - h * 0.2 + ang * 60, hit = min(s, 0.55) / 0.55, back = max(0, s - 0.55); g.pen(g.ink, 1 - back * 1.4); g.d(mix(ax, wx - 8, hit) - back * w * 0.17, mix(cy, y, hit) + (hash(i, 3) - 0.5) * 90 * back, 2); });
    if (p > 1.9 && p < 3.6) range(46, (i) => { const s = (p - 1.9) / 1.2 - i * 0.008; if (s > 0 && s < 1) { const q = slit(s, first[1]); g.pen(g.ink); g.d(q[0], q[1] + (hash(i, 1) - 0.5) * 4, 2.4); } });
    hot.forEach((n, i) => { const [x, y] = at(n), seen = p > 3.1 + far[i] * 1.7, ok = p > 6.1 + hash(i, 4) * 0.5; g.pen(g.bg); g.c(x, y, rad + 1.4); if (!seen) { g.pen(g.ink, 0.42); g.c(x, y, rad * 0.72); return; } g.pen(g.acc); ok ? g.c(x, y, rad * 1.35) : g.o(x, y, rad * 1.15, 0.8); });
    if (p > 5 && p < 7) hot.forEach((n, i) => { const s = clamp((p - 5 - hash(i, 2) * 0.4) / 1.1), [x, y] = at(n); if (s > 0 && s < 1) { g.pen(g.ink); g.d(bez(me[0], me[0], x, x, s), mix(me[1], y, s), 2.6); } });
    if (p > 7 && p < 10) hot.forEach((n, i) => { const s = clamp((p - 7 - hash(i, 5) * 0.7) / 1.7), [x, y] = at(n); if (s > 0 && s < 1) { g.pen(g.acc); g.c(bez(x, mix(x, wx, 0.6), wx + 30, ax, s), bez(y, y, cy, cy, clamp(s * 1.5)), 2.5); } });
    g.pen(g.ink); g.c(ax, cy, 5.5); g.c(me[0], me[1], 5);
    if (p > 5 && p < 5.8) { g.pen(g.ink, 1 - (p - 5) / 0.8); g.o(me[0], me[1], 6 + (p - 5) * 22, 0.7); }
    if (p > 9.6) { g.pen(g.bg); g.c(ax, cy, 12); g.pen(g.acc); g.o(ax, cy, 9, 0.9); g.ln([[ax - 3.4, cy - 3.4], [ax + 3.4, cy + 3.4]], 1.1); g.ln([[ax + 3.4, cy - 3.4], [ax - 3.4, cy + 3.4]], 1.1); }
    g.step(p < 3.1 ? 0 : p < 5 ? 1 : p < 7 ? 2 : p < 9.6 ? 3 : 4);
  } };
};
const rnd = rng(4);

/* ---------- R3 一次裁决，每个 agent 都执行 ---------- */
S.ripple = (g) => {
  const { w, h } = g, a = w < 300 ? 7 : 8, dots = []; for (let j = 0; j * a * 0.87 < h + a; j++) for (let i = 0; i * a < w + a; i++) dots.push([i * a + (j % 2) * a / 2, j * a * 0.87]);
  let at = null, t0 = 0, now = 0; const home = [w * 0.5, h * 0.5];
  return { still: 1.5, hover(x, y, type) { if (type === 'pointerdown' || !at || hypot(at[0] - x, at[1] - y) > 60) { at = [x, y]; t0 = now; } }, leave() { at = null; t0 = now; }, draw(t) {
    now = t; const c = at ?? home, e = mod(t - t0, 5.2), R = e * w * 0.24;
    dots.forEach(([x, y]) => { const dx = x - c[0], dy = y - c[1], m = hypot(dx, dy), b = bell(m, R, 15), done = m < R; g.pen(done || b > 0.3 ? g.acc : g.ink3, done ? 1 - ss(4.4, 5.2, e) * 0.6 : 0.55); const k = (b * 5.5) / (m + 1); g.d(x + dx * k, y + dy * k, done ? 2.5 + b * 3 : 1.4 + b * 3); });
    g.pen(g.bg); g.c(c[0], c[1], 9); g.pen(g.ink); g.c(c[0], c[1], 5);
  } };
};

/* ---------- R4 靶子跟着箭走，还是箭跟着靶子走 ---------- */
// 图越大，颗粒越多，疏密不变
const more = (w, h) => clamp((w * h) / 45000, 1, 3.2);
S.target = (g) => {
  const { w, h } = g, R = min(w * 0.205, h * 0.32), c = [[w * 0.25, h * 0.52], [w * 0.75, h * 0.52]], n = round(210 * more(w, h));
  const shots = range(n, (i) => [hash(i, 1) * TAU, sqrt(hash(i, 2)), hash(i, 3)]), off = [R * 0.5, -R * 0.42];
  const rings = (x, y, k, al) => range(4, (j) => { const q = (j + 1) / 4 * R * k, m = floor(q * TAU / 2.6); g.pen(g.acc, al); for (let i = 0; i < m; i++) g.d(x + cos((i / m) * TAU) * q, y + sin((i / m) * TAU) * q, j ? 1.3 : 1.9); });
  return { still: 5, draw(t) {
    const p = t % 7, k = ss(0.8, 4, p) * (1 - ss(6.4, 7, p));
    const l = [c[0][0] - off[0], c[0][1] - off[1]], cl = [l[0] + off[0], l[1] + off[1]]; // 左：箭不动，靶子搬过去、放大
    rings(mix(l[0], cl[0], k), mix(l[1], cl[1], k), mix(0.5, 0.98, k), 0.95);
    shots.forEach(([a, m, q]) => { g.pen(g.ink, 0.85); g.d(cl[0] + cos(a) * m * R * 0.9, cl[1] + sin(a) * m * R * 0.9, 1.5 + q * 0.6); });
    rings(c[1][0], c[1][1], 0.9, 0.95); // 右：靶子不动，箭一步一步靠拢
    shots.forEach(([a, m, q]) => { const s = mix(1, 0.27, k), ox = off[0] * (1 - k), oy = off[1] * (1 - k); g.pen(g.ink, 0.85); g.d(c[1][0] + ox + cos(a) * m * R * 0.9 * s, c[1][1] + oy + sin(a) * m * R * 0.9 * s, 1.5 + q * 0.6); });
    g.pen(g.ink3); g.hair([w / 2, h * 0.08], [w / 2, h * 0.95], { gap: 4, al: 0.6 });
  } };
};

/* ---------- R5 加一个，退一个：总数不变 ---------- */
S.tube = (g) => {
  const { w, h } = g, n = 6, bw = w * 0.86 / n, x0 = w * 0.07, y0 = h * 0.2, bh = h * 0.6, gap = max(4, bw * 0.09), dots = range(400, (i) => [hash(i, 1), hash(i, 2), hash(i, 3)]);
  const wall = g.layer(() => { const W = bw * n, P = 2 * (W + bh), m = floor(P * 1.7); g.pen(g.ink, 0.85); for (let i = 0; i < m; i++) { const s = hash(i, 11) * P, o = hash(i, 12) ** 3 * 4; const [x, y] = s < W ? [s, -o] : s < W + bh ? [W + o, s - W] : s < 2 * W + bh ? [s - W - bh, bh + o] : [-o, s - 2 * W - bh]; g.d(x0 + x, y0 + y, 1); } });
  return { still: 1.2, draw(t) {
    const D = 3, k = floor(t / D), e = ss(0, 0.42, (t % D) / D);
    for (let i = -1; i <= n; i++) {
      const id = k - i, x = x0 + (i - 1 + e) * bw, m = (90 + hash(id, 7) * 260) * more(w, h), fresh = i <= 0;
      const a = i === n ? 1 - e : i === -1 ? 0 : 1; if (a <= 0 || i === -1) continue;
      const yy = i === n ? e * h * 0.2 : i === 0 ? (1 - e) * -h * 0.1 : 0;
      g.pen(fresh ? g.acc : g.ink, (fresh ? 1 : 0.8) * (i === 0 ? e : a));
      for (let j = 0; j < m; j++) { const q = dots[floor(hash(id, j) * 400)]; g.d(x + gap + hash(id + 0.5, j) * (bw - 2 * gap), y0 + yy + 5 + hash(j, id) * (bh - 10), 1.2 + q[2] * 0.9); }
    }
    wall();
  } };
};

/* ---------- R6 稀释：同样多的颗粒，布朗运动 ---------- */
S.diffuse = (g) => {
  const { w, h } = g, n = round(1700 * more(w, h)), r = rng(31), c = [w * 0.5, h * 0.5], ang = range(n, () => [gauss(r), gauss(r), r()]);
  return { still: 4.4, draw(t) {
    const p = t % 8, s = 4 + sqrt(max(0, p - 0.7)) * min(w, h * 1.5) * 0.088, a = 1 - ss(7.3, 8, p) + ss(0.4, 0, p) * 0;
    ang.forEach(([x, y, k], i) => { const jx = noise(i * 0.37, t * 1.6) - 0.5, jy = noise(i * 0.53 + 90, t * 1.6) - 0.5; const px = c[0] + x * s + jx * s * 0.35, py = c[1] + y * s * 0.8 + jy * s * 0.35; if (px < 1 || px > w - 1 || py < 1 || py > h - 1) return; g.pen(g.acc, a * 0.95); g.d(px, py, 1.5 + k * 0.6); });
  } };
};

/* ---------- 四种决定 ---------- */
S.choice = (g, { k }) => {
  const { w, h } = g, a = 6, C = floor(w / a), Rr = floor(h / a), ox = (w - (C - 1) * a) / 2, oy = (h - (Rr - 1) * a) / 2, mid = k === 'veto' ? C - 2 : floor(C / 2);
  return { still: 2.2, draw(t) {
    for (let r = 0; r < Rr; r++) for (let c = 0; c < C; c++) {
      const x = ox + c * a, y = oy + r * a, q = hash(c, r);
      if (k === 'pick') { const m = floor(t / 1.6), pc = floor(hash(m, 1) * C), pr = floor(hash(m, 2) * Rr), on = c === pc && r === pr; g.pen(on ? g.acc : g.ink3, on ? 1 : 0.55); on ? g.c(x, y, 5) : g.d(x, y, 1.6); }
      else if (k === 'retire') { const p = mod(t * 0.3, 1.25), e = clamp((p - q * 0.7) * 3); g.pen(g.acc, 1 - e); g.d(x + e * 5 * (q - 0.5), y + e * 9, 3.4 * (1 - e * 0.5)); }
      else { // 否决：流到墙就停；放行：穿过去
        const s = mod(c + t * 5 * (0.8 + 0.3 * hash(r, 3)), C), px = ox + s * a, wall = ox + mid * a;
        if (k === 'veto') { if (c > mid) continue; g.pen(g.ink, 0.35 + 0.5 * (c / mid)); g.d(ox + c * a + (c < mid ? sin(t * 3 + q * 9) * 1.2 : 0), y, 2 + (c / mid) * 1.2); if (c === mid) { g.pen(g.acc); g.x.fillRect(wall + 2, 0, 1.6, h); } }
        else { const open = r > 1 && r < Rr - 2; if (c === mid && !open) { g.pen(g.acc); g.x.fillRect(wall + 2, y - a / 2, 1.6, a + 0.5); } if (open) { g.pen(px > wall ? g.acc : g.ink, 0.9); g.d(px, y, 2.4); } }
      }
    }
  } };
};

/* ---------- 现状：逐条读，还是成对比 ---------- */
S.read = (g, { pairs }) => {
  const { w, h } = g, C = w < 420 ? 10 : 14, R = w < 420 ? 6 : 7, cw = w / C, ch = h / R, L = 6, pw = cw * 0.74, ph = ch * 0.72;
  const page = (c, r) => { const id = pairs ? r * C + floor(c / 2) * 2 : r * C + c, diff = floor(hash(id, 77) * L); return range(L, (l) => ({ m: 0.35 + 0.65 * hash(id, l + 1), hot: pairs && l === diff })); };
  const all = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) all.push({ c, r, x: c * cw + (pairs ? (c % 2 ? -cw * 0.05 : cw * 0.1) : cw * 0.13), y: r * ch + ch * 0.14, ls: page(c, r), odd: c % 2 });
  const draw1 = (p, col, al, s) => p.ls.forEach((l, i) => { const m = l.hot && p.odd ? clamp(l.m * 0.55 + 0.42) : l.m; g.pen(l.hot && p.odd ? g.acc : col, l.hot && p.odd ? 1 : al); for (let x = 0; x < pw * m; x += s) g.d(p.x + x, p.y + (i + 0.5) * (ph / L), l.hot && p.odd ? s * 0.92 : s * 0.72); });
  const bg = g.layer(() => all.forEach((p) => draw1(p, g.ink3, 0.55, 2.3)));
  return { still: 5.3, draw(t) {
    bg();
    if (!pairs) { // 人：一次只能读一段
      const n = floor(t / 1.5) % all.length, p = all[n], e = (t % 1.5) / 1.5;
      for (let i = 0; i < n; i++) draw1(all[i], g.ink, 0.95, 2.3);
      g.pen(g.bg); g.x.fillRect(p.x - 4, p.y - 4, pw + 8, ph + 8); draw1(p, g.ink, 0.95, 2.3); g.pen(g.ink); g.x.lineWidth = 0.7; g.x.strokeRect(p.x - 5, p.y - 5, pw + 10, ph + 10);
      const q = floor(e * L); g.x.fillRect(p.x - 5, p.y + (q + 0.5) * (ph / L) + 2.5, pw + 10, 0.7);
    } else { // 状态机：整列一起核对
      const p = mod(t, 6.5) / 5.4, x = p * w; all.forEach((q) => { if (q.x + pw < x) draw1(q, g.ink, 0.95, 2.3); });
      if (x < w) { g.pen(g.acc); g.x.fillRect(x, 0, 0.9, h); }
    }
  } };
};

/* ---------- 轨迹盘的颗粒。坐标由构建脚本按同一份数据算好 ---------- */
S.orbit = (g, { hills, rings }) => {
  const k = g.w / 760, r = rng(8), q = clamp(g.w / 700, 0.5, 1); let hot = 0;
  const lerp = (a, s) => { const m = (a.length - 1) * clamp(s), i = min(a.length - 2, floor(m)), e = m - i; return [mix(a[i][0], a[i + 1][0], e) * k, mix(a[i][1], a[i + 1][1], e) * k]; };
  const col = (l) => (l === 'mem' ? g.blue : l === 'rsi' ? g.red : g.ink);
  const H = hills.map((o) => { const len = o.b.reduce((s, p, i, a) => (i ? s + hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0); return { ...o, dust: range(floor((260 + len * 6.5) * q), () => [r(), r() ** 0.72, r()]), skirt: range(floor(len * 2.2 * q), () => [r(), abs(gauss(r)), r()]) }; });
  const flow = rings.map((a, i) => range(floor((150 + i * 48) * q), () => [r(), gauss(r), r()]));
  // 指向时间线里的一条，盘上只亮这一项
  document.querySelectorAll('#path [data-n]').forEach((li) => { li.addEventListener('pointerenter', () => { hot = +li.dataset.n; g.poke(); }); li.addEventListener('pointerleave', () => { hot = 0; g.poke(); }); });
  return { still: 3, draw(t) {
    rings.forEach((a, i) => flow[i].forEach(([s, e, z]) => { const p = lerp(a, mod(s + t * 0.006 * (1.5 - i * 0.12), 1)); g.pen(g.ink, 0.16 + 0.3 * z); g.d(p[0], p[1] + e * 1.7, 1 + z * 0.5); }));
    H.forEach((o) => {
      const dim = hot && hot !== o.n ? 0.14 : 1; g.pen(col(o.lane), 1);
      o.skirt.forEach(([s, e, z]) => { const b = lerp(o.b, s); g.x.globalAlpha = dim * 0.4 * (1 - min(1, e / 2.4)); g.d(b[0], b[1] + e * 5.5 * k, 1 + z * 0.4); });
      g.pen(g.bg, dim < 1 ? 0.2 : 0.62); g.x.beginPath(); o.t.concat(o.b.slice().reverse()).forEach((p, i) => (i ? g.x.lineTo(p[0] * k, p[1] * k) : g.x.moveTo(p[0] * k, p[1] * k))); g.x.fill();
      g.pen(col(o.lane), 1);
      o.dust.forEach(([s, v, z], i) => { const u = mod(s + t * 0.012, 1), a = lerp(o.b, u), b = lerp(o.t, u), rise = hypot(a[0] - b[0], a[1] - b[1]); if (rise < 1.2) return; const y = clamp(v + 0.04 * sin(t * 1.3 + i)); g.x.globalAlpha = dim * (0.3 + 0.65 * y * y); g.d(mix(a[0], b[0], y), mix(a[1], b[1], y), 0.95 + z * 0.75); });
    });
  } };
};

start();
