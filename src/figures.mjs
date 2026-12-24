// SVG 图。说明图按 360 宽设计：手机上约 1:1 显示，桌面上放大。
// 颜色全部来自 CSS 变量。蓝色只表示「记忆」，红色只表示「RSI / 验证」，其余用墨色。
// 所以每张图的强调色由它所在的节决定（--accent），需要跨主题时用 c-mem / c-rsi。

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const f = (n) => +n.toFixed(1);
const pts = (a) => a.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L');

const svg = (w, h, title, desc, body, cls = '') =>
  `<svg class="fig ${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg"><title>${esc(title)}</title><desc>${esc(desc)}</desc>${body.join('')}</svg>`;

const t = (x, y, s, cls = '', anchor = 'start') =>
  `<text x="${f(x)}" y="${f(y)}"${cls ? ` class="${cls}"` : ''}${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;

const path = (a, cls = 'l') => `<path class="${cls}" d="M${pts(a)}"/>`;
const circ = (x, y, r, cls) => `<circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${r}"/>`;
const rect = (x, y, w, h, cls, r = 0) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ''}/>`;

// 箭头的头：方向由最后一段决定。线的类名决定头的颜色。
const headCls = (cls) => (cls.includes('la') ? 'ha' : cls.includes('l2') ? 'h2' : 'h');
function head(x1, y1, x2, y2, cls) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 6.5, w = 3.1;
  const bx = x2 - s * Math.cos(a), by = y2 - s * Math.sin(a);
  return `<path class="${cls}" d="M${pts([[x2, y2], [bx - w * Math.sin(a), by + w * Math.cos(a)], [bx + w * Math.sin(a), by - w * Math.cos(a)]])}Z"/>`;
}
function arrow(a, cls = 'l') {
  const [x2, y2] = a[a.length - 1], [x1, y1] = a[a.length - 2];
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const body = a.slice(0, -1).concat([[x2 - 4 * Math.cos(ang), y2 - 4 * Math.sin(ang)]]);
  return path(body, cls) + head(x1, y1, x2, y2, headCls(cls));
}

// 沿路径移动的点：表示过程的方向和先后。静态的图已经完整，所以关掉动画时它不显示。
const run = (d, cls = 'fi', dur = 5, delay = 0, r = 3.6) =>
  `<circle class="run ${cls}" r="${r}" style="offset-path:path('${typeof d === 'string' ? d : `M${pts(d)}`}');--d:${dur}s;--w:${f(delay)}s"/>`;

/* ---------- 开源：GitHub 贡献热图 ---------- */
// 一格是一天，一列是一周（周日在上，和 GitHub 页面一样）。
// 分档用固定的阈值。GitHub 自己的分档按最大值取四分位：这份数据的最大值是 644，
// 那样分的话 1 次和 150 次是同一个颜色，所以这里不用。
export const CONTRIB_BINS = [1, 10, 30, 100];
export const contribLevel = (c) => CONTRIB_BINS.filter((v) => c >= v).length;
const dayAt = (from, i) => new Date(Date.parse(from + 'T00:00:00Z') + i * 864e5);
export function contribStats(d) {
  let max = 0, maxI = 0, active = 0;
  d.counts.forEach((c, i) => { if (c > max) { max = c; maxI = i; } if (c > 0) active++; });
  return { max, maxDate: dayAt(d.from, maxI).toISOString().slice(0, 10), active, days: d.counts.length };
}
export function contribMap(d) {
  const W = 1080, L = 30, BARS = 84, TOP = BARS + 48, CELL = 13;
  const dow0 = dayAt(d.from, 0).getUTCDay();
  const cols = Math.ceil((dow0 + d.counts.length) / 7);
  const P = (W - L - CELL - 1.5) / (cols - 1);
  const cells = [[], [], [], [], []], weeks = Array(cols).fill(0);
  const months = [];
  d.counts.forEach((c, i) => {
    const col = Math.floor((dow0 + i) / 7), row = (dow0 + i) % 7;
    const x = L + col * P, y = TOP + row * P, lv = contribLevel(c);
    // 没有贡献的日子只画一个小点，让有贡献的日子从纸面上跳出来
    const day = dayAt(d.from, i);
    weeks[col] += c;
    // 有贡献的日子各自成格，鼠标停上去能看到日期和次数
    cells[lv].push(lv ? `<path d="M${f(x)} ${f(y)}h${CELL}v${CELL}h-${CELL}z"><title>${day.toISOString().slice(0, 10)}：${c} 次</title></path>` : `M${f(x + CELL / 2 - 1)} ${f(y + CELL / 2 - 1)}h2v2h-2z`);
    if (day.getUTCDate() === 1) months.push([col, `${day.getUTCMonth() + 1}月`]);
  });
  if (months[0][0] >= 3) months.unshift([0, `${dayAt(d.from, 0).getUTCMonth() + 1}月`]);
  const BOT = TOP + 6 * P + CELL;
  const b = [];
  // 最后一个月离右边太近时靠右对齐，手机上放大后才不会出界
  months.forEach(([col, s]) => b.push(col > cols - 5 ? t(W, TOP - 10, s, 'hm-m', 'end') : t(L + col * P - 1.5, TOP - 10, s, 'hm-m')));
  [['一', 1], ['三', 3], ['五', 5]].forEach(([s, row]) => b.push(t(L - 12, TOP + row * P + CELL / 2 + 4, s, 'hm-w', 'end')));
  // 上面的条形：每周合计，和下面的列对齐。颜色分档看不出的量级，由它表示。
  const wmax = Math.max(...weeks), wi = weeks.indexOf(wmax);
  b.push(`<path class="hm-base" d="M${L - 1.5} ${BARS + 1.5} H${W}"/>`);
  b.push(`<g class="rise hm-w-bars">${weeks.map((n, i) => (n ? `<path d="M${f(L + i * P)} ${BARS} h${CELL} v-${f(Math.max(1, (n / wmax) * (BARS - 20)))} h-${CELL}z"><title>这一周：${n} 次</title></path>` : '')).join('')}</g>`);
  b.push(t(L + wi * P - 8, 30, `最多的一周 ${wmax.toLocaleString('en-US')} 次`, 'hm-p', 'end'), t(L - 1.5, 30, '每周合计', 'hm-p'));
  b.push(`<g class="wipe">${cells.map((c, lv) => (!c.length ? '' : lv ? `<g class="hm-${lv}">${c.join('')}</g>` : `<path class="hm-0" d="${c.join('')}"/>`)).join('')}</g>`);
  const li = dow0 + d.counts.length - 1;
  b.push(`<rect class="hm-now" x="${f(L + Math.floor(li / 7) * P - 4)}" y="${f(TOP + (li % 7) * P - 4)}" width="${CELL + 8}" height="${CELL + 8}" rx="3"/>`);
  b.push(`<text class="hm-d" x="${L - 1.5}" y="${f(BOT + 8)}" dy="1em">${d.from}</text>`);
  b.push(`<text class="hm-d" x="${W}" y="${f(BOT + 8)}" dy="1em" text-anchor="end">${d.to}</text>`);
  return svg(W, Math.ceil(BOT + 44), `${d.from} 到 ${d.to} 的 GitHub 贡献热图`,
    `上面的条形是每周合计。下面每格一天，颜色越深贡献越多。这段时间一共 ${d.total} 次贡献，最多的一周 ${wmax} 次。`, b, 'fig-hm');
}
export const contribKey = (lv) => `<svg class="hm-key" viewBox="0 0 16 16" aria-hidden="true"><path class="hm-${lv}" d="${lv ? 'M2 2h12v12h-12z' : 'M7 7h2v2h-2z'}"/></svg>`;

/* ---------- 轨迹盘 ---------- */
// 一圈是一条主题线，顺时针是时间。隆起表示那段时间有公开的工作。
// 高度只表示「有」或「没有」，所有隆起一样高。

const ORBIT_RINGS = [ // 由内到外
  { lane: 'graph', row: 0, r: 0.46 },
  { lane: 'agt', row: 1, r: 0.56 },
  { lane: 'agt', row: 0, r: 0.64 },
  { lane: 'mem', row: 1, r: 0.74 },
  { lane: 'mem', row: 0, r: 0.82 },
  { lane: 'rsi', row: 0, r: 0.92 },
];
const ORBIT_T0 = 2022, ORBIT_T1 = 2027.15, ORBIT_NOW = 2026.96;

// 条形默认画满 from 到 to 的整年。t0 / t1 给出更细的起止（小数年）。open 表示一直到现在。
const itemSpan = (it) => (it.kind === 'bar' ? [it.t0 ?? it.from, it.t1 ?? it.to + 1] : [it.at[0] + (it.at[1] - 0.5) / 12, null]);

// 图上编号的条目：四条主题线上的工作，按开始时间排序。时间线用同一组编号。
export function orbitItems(tl) {
  return tl.items
    .filter((it) => ['mem', 'agt', 'graph', 'rsi'].includes(it.lane) && it.kind !== 'now')
    .map((it) => ({ ...it, t0: itemSpan(it)[0], t1: itemSpan(it)[1] }))
    .sort((a, b) => a.t0 - b.t0)
    .map((it, i) => ({ ...it, n: i + 1 }));
}

export function orbit(tl) {
  const W = 760, H = 398, cx = 380, cy = 190, S = 290;
  const E = (28 * Math.PI) / 180, D = 5.2, HZ = 0.16, SIG = 0.05;
  // 2022 年从左侧开始，顺时针转 310°。现在落在最靠近读者的一侧，因为近处画得最大。
  const ang = (tt) => ((161 + ((tt - ORBIT_T0) / (ORBIT_T1 - ORBIT_T0)) * 310) * Math.PI) / 180;
  const P = (r, a, z = 0) => {
    const x = r * Math.cos(a), y = r * Math.sin(a);
    const k = D / (D - y * Math.cos(E) - z * Math.sin(E));
    return [cx + S * x * k, cy + S * (y * Math.sin(E) - z * Math.cos(E)) * k];
  };
  const ring = (r, cls) => {
    const a = [];
    for (let i = 0; i < 72; i++) a.push(P(r, (i / 72) * 2 * Math.PI));
    return `<path class="${cls}" d="M${pts(a)}Z"/>`;
  };
  const arc = (r, t0, t1, z = 0) => {
    const n = Math.max(6, Math.ceil((t1 - t0) / 0.04)), a = [];
    for (let i = 0; i <= n; i++) a.push(P(r, ang(t0 + ((t1 - t0) * i) / n), z));
    return a;
  };
  const b = [];

  // 盘面和网格
  b.push(ring(1.045, 'o-floor'), ring(1.0, 'o-rim'));
  [0.36, ...ORBIT_RINGS.map((q) => q.r)].forEach((r) => b.push(ring(r, 'o-ring')));
  for (let yr = ORBIT_T0; yr <= 2027; yr++) b.push(path([P(0.36, ang(yr)), P(1.045, ang(yr))], 'o-spoke'));

  // 外圈：工作经历是断开的弧线，奖项是菱形
  tl.items.filter((it) => it.lane === 'work' && it.kind === 'bar')
    .forEach((it) => b.push(path(arc(1.0, itemSpan(it)[0] + 0.02, it.open ? ORBIT_NOW : itemSpan(it)[1] - 0.02), 'o-work')));
  const byYear = {};
  tl.items.filter((it) => it.lane === 'award').forEach((it) => (byYear[it.year] ??= []).push(it));
  Object.entries(byYear).forEach(([yr, its]) => its.forEach((it, i) => {
    const [x, y] = P(1.045, ang(+yr + 0.5 + (i - (its.length - 1) / 2) * 0.16));
    b.push(`<path class="o-award" d="M${f(x)} ${f(y - 4.6)} l4.6 4.6 l-4.6 4.6 l-4.6 -4.6Z"/>`);
  }));

  // 圆心先画，这样靠近读者的隆起可以挡住它的边
  b.push(ring(0.26, 'o-core'));

  // 隆起。远处的先画。
  const smooth = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
  const shapes = orbitItems(tl).map((it) => {
    const { r } = ORBIT_RINGS.find((q) => q.lane === it.lane && q.row === (it.orbitRow ?? it.row));
    const bar = it.kind === 'bar';
    const [a0, a1] = bar ? [it.t0, it.t1] : [it.t0 - 3 * SIG, it.t0 + 3 * SIG];
    const hOf = bar
      ? (tt) => Math.min(smooth((tt - a0) / 0.22), smooth((a1 - tt) / 0.22))
      : (tt) => Math.exp(-((tt - it.t0) ** 2) / (2 * SIG * SIG));
    const n = Math.max(14, Math.ceil((a1 - a0) / 0.03)), top = [], base = [];
    for (let i = 0; i <= n; i++) {
      const tt = a0 + ((a1 - a0) * i) / n;
      top.push(P(r, ang(tt), HZ * hOf(tt)));
      base.push(P(r, ang(tt)));
    }
    const tm = bar ? (a0 + a1) / 2 : it.t0;
    const band = arc(r + 0.04, a0, a1).concat(arc(r - 0.04, a0, a1).reverse());
    return { it, r, top, base, band, tm, depth: r * Math.sin(ang(tm)) };
  }).sort((p, q) => p.depth - q.depth);

  shapes.forEach((s) => b.push(`<path class="o-band lane-${s.it.lane}" d="M${pts(s.band)}Z"/>`));
  shapes.forEach((s) => {
    const [nx, ny] = P(s.r, ang(s.tm), HZ + 0.035);
    b.push(`<g class="o-hill o-h${s.it.n} lane-${s.it.lane}" style="--i:${s.it.n}">`
      + `<path class="o-fill" d="M${pts(s.top)} L${pts(s.base.slice().reverse())}Z"/>`
      + `<path class="o-base" d="M${pts(s.base)}"/>`
      + `<path class="o-top" d="M${pts(s.top)}"/>`
      + t(nx, ny, String(s.it.n).padStart(2, '0'), 'o-n', 'middle')
      + `</g>`);
  });

  // 年份。盘后侧的年份抬高一些，避开隆起。
  for (let yr = ORBIT_T0; yr <= 2026; yr++) {
    const a = ang(yr + 0.5), c = Math.cos(a);
    const [x, y] = P(1.13, a, HZ * 1.3 * Math.max(0, -Math.sin(a)));
    b.push(t(x, y + 4, String(yr), 'o-yr', c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle'));
  }

  // 现在
  b.push(path([P(0.36, ang(ORBIT_NOW)), P(1.045, ang(ORBIT_NOW))], 'o-nowline'));
  // 一条线上只画一个点，即使它有两件「现在」的事。
  tl.items.filter((it, i, all) => (it.kind === 'now' || it.open) && all.findIndex((q) => (q.kind === 'now' || q.open) && q.lane === it.lane) === i).forEach((it) => {
    const r = it.lane === 'work' ? 1.0 : ORBIT_RINGS.filter((q) => q.lane === it.lane).pop().r;
    const [x, y] = P(r, ang(ORBIT_NOW));
    b.push(`<circle class="o-pulse lane-${it.lane}" cx="${f(x)}" cy="${f(y)}" r="4.5"/><circle class="o-now lane-${it.lane}" cx="${f(x)}" cy="${f(y)}" r="4.5"/>`);
  });
  const [nx, ny] = P(1.13, ang(ORBIT_NOW));
  b.push(t(nx, ny + 6, '现在', 'o-nowt', 'middle'));

  // 缺口里的圈名
  const gap = (136 * Math.PI) / 180;
  [['LLM × Graph', 0.46, 'graph'], ['智能体', 0.6, 'agt'], ['记忆', 0.78, 'mem'], ['RSI', 0.92, 'rsi']].forEach(([s, r, lane]) => {
    const [x, y] = P(r, gap);
    b.push(`<g class="lane-${lane}">${t(x, y + 4, s, 'o-lane', 'middle')}</g>`);
  });

  // 圆心的读数
  b.push(t(cx, cy - 19, '2022–2026', 'o-c1', 'middle'));
  b.push(t(cx, cy + 9, String(shapes.length), 'o-c2', 'middle'));
  b.push(t(cx, cy + 25, '项公开工作', 'o-c3', 'middle'));

  const near = (a) => a.map(([x, y]) => [f(x), f(y)]);
  const hills = shapes.map((q) => ({ n: q.it.n, lane: q.it.lane, t: near(q.top), b: near(q.base) }));
  const rings = ORBIT_RINGS.map((q) => near(arc(q.r, ORBIT_T0, ORBIT_NOW).filter((_, i) => i % 3 === 0)));
  return { hills, rings, svg: svg(W, H, '2022 到 2026 年的轨迹盘',
    `一张倾斜的圆盘。由内到外有四圈：LLM 乘 Graph、智能体、记忆、RSI。时间沿顺时针方向从 2022 年走到现在。盘上有 ${shapes.length} 处隆起，每一处是一项公开的工作，下面的列表按编号列出它们。`, b, 'fig-orbit') };
}

/* ---------- RSI：一次版本验证的结果 ---------- */
// 三项检查的结果。没有文字，数字和说明写在旁边的 HTML 里。
const grid = (n, cols, gap, r, cls) => {
  let d = '';
  for (let i = 0; i < n; i++) d += `M${f(r + (i % cols) * gap)} ${f(r + Math.floor(i / cols) * gap)}m-${r} 0a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 -${r * 2} 0`;
  return `<path class="${cls}" d="${d}"/>`;
};
export const proofs = {
  cover: () => svg(330, 58, '362 个覆盖项全部命中', '362 个点，每个点是一个覆盖项，全部是实心。', [`<g class="wipe">${grid(362, 52, 6.35, 1.9, 'fs')}</g>`]),
  mutants: () => {
    const b = [];
    for (let i = 0; i < 96; i++) b.push(circ(4 + (i % 32) * 10.35, 5 + Math.floor(i / 32) * 13, i < 92 ? 3.5 : 3, i < 92 ? 'fs' : 'fp sa'));
    return svg(330, 36, '96 处变异，抓住 92 处', '96 个点。92 个实心点是抓住的变异，4 个空心点是被证明等价的变异。', [`<g class="wipe">${b.join('')}</g>`]);
  },
  diff: () => {
    const on = [1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1], b = [];
    on.forEach((v, i) => { const x = 40 + i * 10.4; b.push(rect(f(x), 4.5, 7, 7, v ? 'fi' : 'fp s3', 1), rect(f(x), 19.5, 7, 7, v ? 'fi' : 'fp s3', 1)); });
    b.push(t(1, 12, '旧版', 's'), t(1, 27, '新版', 's'), t(1, 45, '差异', 's'), path([[40, 41], [328, 41]], 'la la-b'));
    return svg(330, 50, '旧域差分为 0', '新旧两版在旧的输入上输出完全相同，差异是一条平的线。', b);
  },
};

/* ---------- RSI：重评的结果。一个点是一道题 ---------- */
export function verdict() {
  const b = [], X = (i) => 7 + (i % 12) * 16.4, row = (y, n, old) => { for (let i = 0; i < n; i++) b.push(circ(X(i), y + Math.floor(i / 12) * 16.4, 5.4, i < old ? 'fw' : 'fs')); };
  b.push(t(2, 11, '归到错的人名下的题', 'b'));
  row(32, 16, 16); row(82, 24, 16);
  b.push(t(214, 37, '训练前', 's'), t(358, 42, '16', 'num big', 'end'), t(214, 87, '训练后', 's'), t(358, 92, '24', 'num big acc', 'end'));
  b.push(path([[0, 122], [360, 122]], 'hair'), t(2, 146, '净多答对的题', 'b'));
  for (let i = 0; i < 5; i++) b.push(circ(X(i), 167, 5.4, 'fi'));
  b.push(t(358, 173, '+5', 'num big', 'end'), path([[0, 192], [360, 192]], 'hair'), t(2, 215, '答对得更多，但记错人更多：没有通过', 'b acc'));
  return svg(360, 222, '重评的结果：错记多了 8 道，净多答对 5 道，没有通过', '归到错的人名下的题从 16 道增到 24 道。净多答对 5 道。这个版本没有通过。', b);
}

/* ---------- 时间线（桌面） ---------- */

export function timelineSvg(tl) {
  const X0 = 96, YW = 156, Y0 = tl.years[0], NY = tl.years.length;
  const XE = X0 + NY * YW, NOW0 = XE + 12, W = 1080;
  const ROW = 30, PAD = 10, TOP = 34;
  const b = [], numbered = orbitItems(tl), T = t;
  const laneY = {};
  let y = TOP;
  tl.lanes.forEach((l) => { laneY[l.id] = y; y += l.rows * ROW + PAD * 2; });
  const BOT = y;
  const xOf = (yr, mo = 1) => X0 + (yr - Y0) * YW + ((mo - 1) / 12) * YW;

  b.push(`<rect class="tl-now" x="${NOW0}" y="${TOP}" width="${W - NOW0}" height="${BOT - TOP}"/>`);
  b.push(t(NOW0 + 12, 20, '现在', 'tl-year tl-yb'));
  tl.years.forEach((yr, i) => {
    const x = X0 + i * YW;
    b.push(`<path class="tl-grid" d="M${x} ${TOP - 8} V${BOT}"/>`);
    b.push(t(x + 6, 20, String(yr), 'tl-year'));
  });
  b.push(`<path class="tl-grid" d="M${XE} ${TOP - 8} V${BOT}"/>`);

  tl.lanes.forEach((l, i) => {
    const ly = laneY[l.id], lh = l.rows * ROW + PAD * 2;
    if (i > 0) b.push(`<path class="tl-sep" d="M0 ${ly} H${W}"/>`);
    b.push(`<g class="lane-${l.id}">` + t(0, ly + lh / 2 + 4.5, l.name, 'tl-lane') + `</g>`);
  });
  b.push(`<path class="tl-edge" d="M0 ${TOP} H${W}"/>`, `<path class="tl-sep" d="M0 ${BOT} H${W}"/>`);

  tl.items.forEach((it) => {
    const ly = laneY[it.lane] + PAD;
    const cy = ly + it.row * ROW + ROW / 2;
    const g = [];
    // 和轨迹盘上相同的编号
    const no = numbered.find((q) => q.label === it.label && q.lane === it.lane)?.n;
    const t = (x, y, s, cls, an) => (no ? T(x, y, s, cls, an).replace('>', `><tspan class="tl-n">${String(no).padStart(2, '0')}</tspan> `) : T(x, y, s, cls, an));
    if (it.kind === 'bar') {
      const [t0, t1] = itemSpan(it);
      const x1 = f(xOf(t0) + 2), x2 = it.open ? W : f(xOf(t1) - 2); // 还在做的工作一直画到「现在」一栏的右边
      g.push(`<rect class="tl-bar" x="${x1}" y="${cy - 11}" width="${f(x2 - x1)}" height="22"/>`);
      g.push(`<path class="tl-cap" d="M${x1} ${cy - 11} V${cy + 11}"/>`);
      g.push(t(x1 + 10, cy + 4.5, it.label, it.open ? 'tl-t tl-tb' : 'tl-t'));
    } else if (it.kind === 'point' || it.kind === 'post') {
      const cx = f(xOf(it.at[0], it.at[1]));
      g.push(`<circle class="${it.kind === 'post' ? 'tl-ring' : 'tl-dot'}" cx="${cx}" cy="${cy}" r="4.5"/>`);
      g.push(it.side === 'l' ? t(cx - 10, cy + 4.5, it.label, 'tl-t', 'end') : t(cx + 10, cy + 4.5, it.label, 'tl-t'));
    } else if (it.kind === 'chip') {
      const x = xOf(it.year) + 10;
      g.push(`<path class="tl-dia" d="M${x} ${cy - 5} l5 5 l-5 5 l-5 -5Z"/>`);
      g.push(t(x + 11, cy + 4.5, it.label, 'tl-t'));
    } else if (it.kind === 'now') {
      g.push(`<circle class="tl-dot" cx="${NOW0 + 14}" cy="${cy}" r="4.5"/>`);
      g.push(t(NOW0 + 25, cy + 4.5, it.label, 'tl-t tl-tb'));
    }
    b.push(`<g class="tl-i lane-${it.lane}"${no ? ` data-n="${no}"` : ''}>${g.join('')}</g>`);
  });

  const ky = BOT + 24;
  b.push(`<g class="lane-work">` +
    `<rect class="tl-bar" x="${X0}" y="${ky - 9}" width="26" height="14"/><path class="tl-cap" d="M${X0} ${ky - 9} v14"/>` + t(X0 + 34, ky + 2.5, '一段时间', 'tl-t tl-k') +
    `<circle class="tl-dot" cx="${X0 + 116}" cy="${ky - 2}" r="4.5"/>` + t(X0 + 127, ky + 2.5, '项目或贡献', 'tl-t tl-k') +
    `<circle class="tl-ring" cx="${X0 + 222}" cy="${ky - 2}" r="4.5"/>` + t(X0 + 233, ky + 2.5, '文章或论文', 'tl-t tl-k') +
    `<path class="tl-dia" d="M${X0 + 322} ${ky - 7} l5 5 l-5 5 l-5 -5Z"/>` + t(X0 + 333, ky + 2.5, '奖项', 'tl-t tl-k') +
    `</g>`);

  return svg(W, BOT + 36, '2022 到 2026 年的轨迹，按主题分成六条线',
    '横向是时间，纵向是六条线：工作、奖项、记忆与检索、智能体、LLM 乘 Graph、RSI。下面的列表有同样的内容。', b, 'fig-tl');
}
