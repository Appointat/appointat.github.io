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

/* ---------- 首屏：轨迹盘 ---------- */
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

// 图上编号的条目：四条主题线上的工作，按开始时间排序。首屏的图例用同一份数据。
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

  // 外圈：工作经历是粗线，奖项是菱形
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

  return svg(W, H, '2022 到 2026 年的轨迹盘',
    `一张倾斜的圆盘。由内到外有四圈：LLM 乘 Graph、智能体、记忆、RSI。时间沿顺时针方向从 2022 年走到现在。盘上有 ${shapes.length} 处隆起，每一处是一项公开的工作，下面的列表按编号列出它们。`, b, 'fig-orbit');
}

/* ---------- 记忆 ---------- */

export function memoryLoop() {
  const b = [];
  const X = 22, PW = 140, SK = 34, DH = 34;
  const pl = (y) => [[X, y], [X + PW, y], [X + PW + SK, y - DH], [X + SK, y - DH]];
  const on = (y, u, v) => [X + u * PW + v * SK, y - v * DH];
  const C = X + PW / 2 + SK / 2; // 平面中心的 x
  const YL = 262, YV = 180, YP = 98;

  // 账本
  b.push(`<path class="pl-0" d="M${pts(pl(YL))}Z"/>`);
  for (let i = 0; i < 10; i++) b.push(path([on(YL, 0.1 + i * 0.075, 0.3), on(YL, 0.1 + i * 0.075, 0.7)], 'l2'));
  b.push(path([on(YL, 0.87, 0.24), on(YL, 0.87, 0.76)], 'la la-b'));
  // 账本 → 视图
  b.push(arrow([[C - 20, YL - 17], [C - 20, YV + 4]], 'la'), t(C - 28, 222, '派生', 's', 'end'));
  b.push(arrow([[C + 22, YV + 2], [C + 22, YL - 19]], 'la dash'), t(C + 30, 222, '可指回', 's'));
  // 视图
  b.push(`<path class="pl-1" d="M${pts(pl(YV))}Z"/>`);
  [[0.14, 0.32], [0.14, 0.68], [0.22, 0.32], [0.22, 0.68], [0.3, 0.32], [0.3, 0.68]].forEach(([u, v]) => b.push(circ(...on(YV, u, v), 1.8, 'fs')));
  b.push(path([on(YV, 0.42, 0.5), on(YV, 0.66, 0.5)], 'la'));
  [0.42, 0.54, 0.66].forEach((u) => b.push(circ(...on(YV, u, 0.5), 2.2, 'fs')));
  b.push(path([on(YV, 0.78, 0.3), on(YV, 0.86, 0.72), on(YV, 0.93, 0.36), on(YV, 0.78, 0.3)], 'la'));
  [[0.78, 0.3], [0.86, 0.72], [0.93, 0.36]].forEach(([u, v]) => b.push(circ(...on(YV, u, v), 2.4, 'fp sa')));
  // 视图 → 策略
  b.push(arrow([[C, YV - 17], [C, YP + 4]], 'la'), t(C + 8, 141, '取证据', 's'));
  // 策略
  b.push(`<path class="pl-2" d="M${pts(pl(YP))}Z"/>`);
  b.push(`<ellipse class="fp sa" cx="${C}" cy="${YP - 17}" rx="17" ry="6.5"/>`);
  // 策略 → 决策
  b.push(arrow([[C, YP - 17], [C, 38]], 'la'), t(C + 8, 56, '注入', 's'));
  b.push(rect(C - 46, 8, 92, 26, 'fs', 13), t(C, 25.5, '当前决策', 'b inv', 'middle'));
  // 回写
  b.push(arrow([[X + SK / 2, YP - 17], [8, YP - 17], [8, YL - 17], [X + SK / 2 - 2, YL - 17]], 'la'), t(13, 128, '回写', 's'));
  // 事件
  b.push(arrow([[X + 26, 296], [X + 26, YL + 3]], 'l'), t(X + 36, 294, '事件：对话、动作、反馈', 's'));

  // 一条事件的路：进账本，派生成视图，被策略取出，注入决策；策略再把变更回写
  b.push(run([[X + 26, 292], [X + 26, YL - 17], [C - 20, YL - 17], [C - 20, YV - 17], [C, YV - 17], [C, 36]], 'fs', 6), run([[C, YP - 17], [8, YP - 17], [8, YL - 17], [X + SK / 2, YL - 17]], 'fs', 6, -2.6, 2.8));

  // 右侧的说明
  const lab = (y, name, l1, l2) => {
    b.push(path([[X + PW + SK / 2 + 6, y - 17], [200, y - 17]], 'hair'));
    b.push(t(208, y - 20, name, 'b'), t(208, y - 4, l1, 's'));
    if (l2) b.push(t(208, y + 11, l2, 's'));
  };
  lab(YP, '策略 Policy', '何时读、读多少', '何时写、何时忘');
  lab(YV, '视图 Views', '索引、时间线、图谱、技能', '可以有损');
  lab(YL, '账本 Ledger', '只追加，记下发生过什么');

  return svg(360, 304, '记忆系统的三层：账本、视图、策略',
    '三层自下而上叠放。事件写入最下面的账本。视图从账本派生，并且可以指回账本。策略从视图取证据，把它注入当前决策，再把新的变更回写到账本。', b);
}

export function bitemporal() {
  const b = [];
  const m = { 3: 92, 4: 160, 5: 228, 6: 296 }, XE = 350;
  b.push(t(92, 11, '世界里何时为真（valid time）', 's b'));
  Object.entries(m).forEach(([k, x]) => {
    b.push(path([[x, 34], [x, 128]], 'hair dash'));
    b.push(t(x + 3, 29, `${k}月`, 'k'));
  });
  b.push(t(8, 29, '记录时间', 'k'));

  // 第 1 条记录
  b.push(t(8, 55, '3月1日', 'b'), t(8, 70, '写入', 's'));
  b.push(`<path class="bar-0" d="M${XE} 42 H92 V68 H${XE}"/>`, t(100, 59.5, '住杭州', 's'));
  // 追加
  b.push(arrow([[40, 76], [40, 90]], 'la'), t(92, 86, '追加一条更正，不覆盖上面这条', 'acc halo'));
  // 第 2 条记录
  b.push(t(8, 107, '5月10日', 'b'), t(8, 122, '更正', 's'));
  b.push(rect(92, 94, 68, 26, 'bar-0'), t(100, 111.5, '住杭州', 's'));
  b.push(`<path class="bar-1" d="M${XE} 94 H160 V120 H${XE}"/>`, t(168, 111.5, '住上海', 'b'));

  // 两次查询
  b.push(path([[8, 138], [352, 138]], 'hair'));
  b.push('<path class="cursor" d="M100 38 V126"/>');
  const q = (x, anchor, tx, ask, ans, cls) => {
    b.push(`<g class="${cls}">`);
    b.push(path([[x, 107], [x, 150]], 'la dash'), circ(x, 107, 4, 'fs ring'));
    b.push(t(tx, 164, ask, 's', anchor), t(tx, 181, ans, 'b', anchor), '</g>');
  };
  q(146, 'start', 92, '问「3 月住哪？」', '取 3 月的切片：杭州', 'q-old');
  q(324, 'end', 350, '问「现在住哪？」', '取当前的切片：上海', 'q-new');

  return svg(360, 190, '双时态的例子：住址的变更和更正',
    '横向是事实在世界里为真的时间。每一行是系统在某一天记下的内容。3 月 1 日写入「住杭州」。5 月 10 日追加一条更正：4 月以前住杭州，4 月起住上海。更正没有覆盖第一条。问 3 月住哪，取 3 月的切片，得到杭州。问现在住哪，取当前的切片，得到上海。', b);
}

export function writeCost() {
  const b = [];
  const cols = [[158, '训练时'], [238, '写入时'], [318, '检索并注入时']];
  cols.forEach(([x, name]) => { b.push(t(x, 13, name, 's', 'middle')); b.push(path([[x, 22], [x, 110]], 'hair dash')); });
  const row = (y, name, on) => {
    b.push(t(8, y + 4, name, 'b'));
    b.push(path([[96, y], [350, y]], 'l2'));
    cols.forEach(([x], i) => b.push(on[i] ? circ(x, y, 9.5, 'fs') : circ(x, y, 4, 'fp s3')));
  };
  row(46, '参数化', [1, 0, 0]);
  row(88, '非参数化', [0, 1, 1]);
  b.push(run([[96, 46], [350, 46]], 'fi', 4, 0, 3), run([[96, 88], [350, 88]], 'fi', 4, 0, 3));
  b.push(circ(14, 124, 5, 'fs'), t(25, 128, '在这个时刻付成本', 's'));
  b.push(circ(140, 124, 4, 'fp s3'), t(150, 128, '不付', 's'));
  b.push(path([[8, 142], [352, 142]], 'hair'));
  b.push(t(8, 162, '非参数化记忆的上限，由三件事决定', 's'));
  [[8, 70, '接口带宽'], [86, 110, '检索与聚合误差'], [204, 84, '策略的学习']].forEach(([x, w, s]) => {
    b.push(rect(x, 172, w, 26, 'chip', 13), t(x + w / 2, 189.5, s, '', 'middle'));
  });
  return svg(360, 204, '两种记忆的写入成本落在哪里',
    '参数化记忆在训练时付成本。非参数化记忆在写入时和检索并注入时付成本。非参数化记忆的上限由接口带宽、检索与聚合误差、策略的学习决定。', b);
}

export function forgetting() {
  const b = [];
  const pages = [
    { x: 14, w: 88, h: 108, base: 132, lines: 8, name: '刚才', k: '1×', o: 1 },
    { x: 132, w: 62, h: 76, base: 124, lines: 5, name: '较早', k: '5×', o: 0.7 },
    { x: 222, w: 44, h: 54, base: 118, lines: 3, name: '更早', k: '10×', o: 0.48 },
    { x: 294, w: 30, h: 36, base: 114, lines: 2, name: '很久以前', k: '20×', o: 0.3 },
  ];
  b.push(t(352, 12, '越旧，缩得越小', 'k', 'end'));
  b.push(path([[6, 134.5], [354, 111]], 'hair'));
  pages.forEach((p) => {
    const y = p.base - p.h;
    b.push(rect(p.x + 4, y - 4, p.w, p.h, 'pg-back', 2), rect(p.x, y, p.w, p.h, 'pg', 2));
    const pad = Math.max(5, p.w * 0.13), gap = (p.h - pad * 2) / p.lines;
    for (let k = 0; k < p.lines; k++) {
      const ly = y + pad + gap * (k + 0.5);
      const lw = (p.w - pad * 2) * (k === p.lines - 1 && p.lines > 2 ? 0.55 : 1);
      b.push(`<path class="la" style="opacity:${p.o};stroke-width:${Math.max(1.2, gap * 0.26).toFixed(1)}" d="M${f(p.x + pad)} ${f(ly)} h${f(lw)}"/>`);
    }
    const cx = p.x + p.w / 2;
    b.push(t(cx, 154, p.name, 's', 'middle'), t(cx, 172, p.k, 'num acc', 'middle'));
  });
  return svg(360, 180, '记忆分层：越旧的上下文，压缩得越多',
    '四页上下文从左到右越来越旧，也越来越小：刚才是 1 倍，较早是 5 倍压缩，更早是 10 倍，很久以前是 20 倍。', b);
}

/* ---------- 智能体 ---------- */

export function thinkerActor() {
  const b = [];
  const XT = 92, XA = 218, XO = 320, Y0 = 46, Y1 = 206;
  b.push(t(XT, 14, 'Thinker', 'b', 'middle'), t(XT, 30, '规划，评估', 's', 'middle'));
  b.push(t(XA, 14, 'Actor', 'b', 'middle'), t(XA, 30, '更便宜的模型', 's', 'middle'));
  b.push(t(XO, 14, '工具', 'b', 'middle'));
  b.push(path([[XT, Y0], [XT, Y1]], 'l l-heavy'), path([[XA, Y0], [XA, Y1]], 'l'), path([[XO, Y0], [XO, Y1]], 'l2 dash'));
  const msg = (y, x1, x2, s, cls = 'l') => {
    b.push(arrow([[x1, y], [x2, y]], cls), t((x1 + x2) / 2, y - 6, s, 's', 'middle'));
    b.push(circ(x1, y, 2.6, 'fi'));
  };
  b.push(arrow([[10, 64], [XT - 3, 64]], 'l'), t(12, 58, '任务', 's'));
  msg(92, XT, XA - 2, '指令');
  msg(120, XA, XO - 2, '调用');
  msg(148, XO, XA + 2, '返回', 'l dash');
  msg(176, XA, XT + 3, '结果', 'l dash');
  // 评估后，再写下一条指令
  b.push(`<path class="l" d="M${XT - 4} 180 C${XT - 44} 180 ${XT - 44} 96 ${XT - 10} 93"/>`, head(XT - 20, 94, XT - 4, 92, 'h'));
  b.push(t(10, 131, '评估，', 's'), t(10, 146, '再写', 's'));
  b.push(run(`M${XT} 92 L${XA} 92 L${XA} 120 L${XO} 120 L${XO} 148 L${XA} 148 L${XA} 176 L${XT - 4} 180 C${XT - 44} 180 ${XT - 44} 96 ${XT} 92`, 'fi', 7, 0, 4.6));
  b.push(t(180, 226, 'Thinker 不直接调用工具', 's', 'middle'));
  return svg(360, 234, '双模型推理机：Thinker 和 Actor 的一轮往返',
    '任务先到 Thinker。Thinker 给 Actor 写指令。Actor 是更便宜的模型，它调用工具，拿到返回，再把结果交回 Thinker。Thinker 评估结果，然后写下一条指令。Thinker 不直接调用工具。', b);
}

export function leaderDag() {
  const b = [];
  // 左：扁平群聊
  b.push(t(62, 13, '扁平群聊', 'b', 'middle'));
  const cx = 62, cy = 94, r = 44;
  const ns = [0, 1, 2, 3, 4].map((i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) b.push(path([ns[i], ns[j]], 'l2'));
  [[0, 2, 1], [3, 1, 4], [4, 0, 3], [2, 4, 1], [1, 3, 0]].forEach((o, i) => b.push(run([...o.map((k) => ns[k]), ns[o[0]]], 'fg', 2.6 + i * 0.35, -i * 0.7, 2.6)));
  ns.forEach(([x, y]) => b.push(circ(x, y, 7, 'fp s3')));
  b.push(t(62, 172, '谁都能对谁说话', 's', 'middle'));
  b.push(path([[134, 4], [134, 206]], 'hair dash'));

  // 右：Leader + 子任务 DAG
  b.push(t(248, 13, 'Leader 和子任务 DAG', 'b', 'middle'));
  b.push(circ(248, 40, 11, 'fi'), t(248, 43.8, 'L', 'k inv', 'middle'));
  b.push(arrow([[248, 51], [248, 72]], 'l'), t(256, 66, '拆解', 's'));
  b.push(rect(158, 74, 180, 92, 'frame', 8));
  const node = (x, y, c) => b.push(circ(x, y, 11, 'fp si'), t(x, y + 3.8, c, 'k k-ink', 'middle'));
  b.push(arrow([[211, 113], [240, 138]], 'l'), arrow([[285, 113], [256, 138]], 'l'));
  node(204, 106, 'A'); node(292, 106, 'B'); node(248, 146, 'C');
  b.push(t(204, 90, 'Expert 1', 's', 'middle'), t(292, 90, 'Expert 2', 's', 'middle'), t(265, 150, 'Expert 3', 's'));
  b.push(arrow([[338, 120], [351, 120], [351, 40], [261, 40]], 'l dash'));
  b.push(run([[248, 44], [248, 72], [204, 106], [248, 146]], 'fi', 4, 0, 4), run([[248, 44], [248, 72], [292, 106], [248, 146]], 'fi', 4, 0, 4));
  b.push(t(248, 184, 'A、B 并行，C 等它们完成', 's', 'middle'));
  b.push(t(248, 201, '虚线：出错或太复杂，回到 Leader', 's', 'middle'));

  return svg(360, 208, '扁平群聊和 Leader 加子任务 DAG 的对比',
    '左边是扁平群聊，五个 agent 两两相连。右边是一个 Leader 把任务拆成三个子任务：A 和 B 并行，C 依赖它们。每个子任务交给一个 Expert。出错或太复杂时，子任务回到 Leader。', b);
}

export function mctsSearch() {
  const b = [];
  const N = { root: [180, 20], a: [84, 76], b: [180, 76], c: [276, 76], b1: [132, 132], b2: [228, 132] };
  const edge = (p, q, hot) => b.push(path([N[p], N[q]], hot ? 'l l-hot' : 'l2'));
  edge('root', 'a'); edge('root', 'c'); edge('b', 'b1'); edge('root', 'b', 1); edge('b', 'b2', 1);
  const node = (k, cls) => b.push(circ(...N[k], 8, cls));
  node('root', 'fp si'); node('a', 'fp s3'); node('c', 'fp s3'); node('b1', 'fp s3'); node('b', 'fp si'); node('b2', 'fi');
  b.push(run([N.root, N.b, N.b2, N.b, N.root], 'fi', 5, 0, 4), run([N.root, N.a, N.root], 'fg', 5, -1.2, 3), run([N.root, N.c, N.root], 'fg', 5, -2.6, 3), run([N.root, N.b, N.b1, N.b, N.root], 'fg', 5, -3.7, 3));
  b.push(t(194, 24, '初始配置', 's'));
  b.push(t(84, 100, '配置 a', 's', 'middle'), t(194, 80, '配置 b', 's'), t(276, 100, '配置 c', 's', 'middle'));
  b.push(t(132, 156, '配置 b1', 's', 'middle'), t(242, 130, '配置 b2', 'b'), t(242, 146, '得分最高', 's'));
  b.push(path([[8, 172], [352, 172]], 'hair'));
  b.push(t(180, 192, '每个节点是一份完整的声明式配置', 's', 'middle'));
  b.push(t(180, 212, '选择 → 改写 → 执行 → 评估 → 反馈', 'b', 'middle'));
  return svg(360, 220, '在声明式配置上做蒙特卡洛树搜索',
    '搜索树的每个节点是一份完整的声明式配置。系统从初始配置出发，循环做五步：选择一个节点，让 LLM 改写它，在数据集上执行，评估，把反馈传回父节点。最后输出得分最高的配置。', b);
}

export function researchLoop() {
  const b = [];
  const cx = 180, cy = 124, R = 80;
  const at = (deg, r = R) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  b.push(circ(cx, cy, R, 'hair'));
  // 四段顺时针的弧
  [-90, 0, 90, 180].forEach((a0) => {
    const p0 = at(a0 + 10), p1 = at(a0 + 80), pe = at(a0 + 77);
    b.push(`<path class="l" d="M${f(p0[0])} ${f(p0[1])} A${R} ${R} 0 0 1 ${f(pe[0])} ${f(pe[1])}"/>`, head(...at(a0 + 72), ...p1, 'h'));
  });
  b.push(circ(...at(-90), 6, 'fi'), circ(...at(0), 6, 'fi'), circ(...at(180), 6, 'fi'));
  b.push(`<g class="c-rsi">${circ(...at(90), 6, 'fs')}${t(cx, 228, 'judge + verifier 判定', 'b acc', 'middle')}</g>`);
  b.push(t(cx, 28, '可证伪的假设', 'b', 'middle'), t(274, 128, '实验', 'b'), t(86, 128, '归因', 'b', 'end'));
  // 圆心：记忆
  b.push(`<g class="c-mem">`
    + rect(134, 102, 92, 44, 'fa sa', 22)
    + t(cx, 121, '记忆', 'b acc', 'middle') + t(cx, 136.5, '含失败的实验', 's', 'middle')
    + arrow([[108, 124], [132, 124]], 'la dash')
    + arrow([[cx, 102], [cx, 53]], 'la dash')
    + t(cx + 8, 80, '经验回放', 's')
    + `</g>`);
  b.push(run(`M${cx} ${cy - R} A${R} ${R} 0 0 1 ${cx} ${cy + R} A${R} ${R} 0 0 1 ${cx} ${cy - R}`, 'fi', 7, 0, 4.6));
  return svg(360, 240, '研究循环：假设、实验、判定、归因',
    '一轮研究从可证伪的假设开始，然后做实验，由 judge 和 verifier 判定，再做归因。归因的结果进入记忆，失败的实验也在里面。记忆通过经验回放影响下一轮假设。', b);
}

/* ---------- RSI ---------- */

export function asymmetry() {
  const b = [];
  b.push(t(16, 11, '生成：难', 'k'), t(344, 11, '验证：容易', 'k', 'end'));
  // 状态机：一团互相牵连的状态
  b.push(rect(16, 20, 160, 68, 'frame', 6));
  const ns = [[36, 40], [70, 32], [108, 44], [150, 36], [50, 72], [92, 70], [132, 76], [160, 62]];
  [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6], [6, 7], [3, 7], [1, 5], [2, 5], [2, 6], [0, 5], [1, 4], [3, 6], [2, 7]].forEach(([i, j]) => b.push(path([ns[i], ns[j]], 'l2')));
  ns.forEach(([x, y]) => b.push(circ(x, y, 3.6, 'fp si')));
  b.push(t(16, 106, '状态机：agent 生成，很难一次写对', 's'));
  // 验证脚本
  b.push(rect(270, 34, 74, 40, 'fs', 5));
  [[282, 46, 30], [282, 54, 44], [282, 62, 22]].forEach(([x, y, w]) => b.push(`<path class="code" d="M${x} ${y} h${w}"/>`));
  b.push(arrow([[270, 54], [178, 54]], 'la'), t(224, 47, '检查', 's', 'middle'));
  b.push(t(344, 106, '验证脚本：独立编写', 's', 'end'));

  b.push(run([[270, 54], [180, 54]], 'fs', 2.2, 0, 3.2));
  return svg(360, 112, '生成与验证的不对称：用小的验证脚本检查大的状态机',
    '左边是 agent 生成的状态机，状态互相牵连，很难一次写对。右边是独立编写的验证脚本，它很小。脚本检查状态机。', b);
}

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

// 输入空间：一个点是 500 种合法输入。深色的点至少有一处未解的身份冲突（148,902 种，79.1%）。
export function inputSpace() {
  const b = [], N = 376, HOT = 298, C = 47;
  const g = [[], []];
  for (let i = 0; i < N; i++) g[i < HOT ? 0 : 1].push(`M${f(3 + (i % C) * 7.68)} ${f(23 + Math.floor(i / C) * 7.68)}h.01`);
  b.push(t(1, 11, '18.8 万种合法输入，一个点是 500 种', 'b'));
  b.push(`<g class="wipe"><path class="in-1" d="${g[0].join('')}"/><path class="in-0" d="${g[1].join('')}"/></g>`);
  b.push(circ(4, 98, 3, 'fs'), t(13, 102, '79.1% 至少有一处未解的身份冲突', 's'));
  return svg(360, 107, '单步判定的 18.8 万种合法输入', '376 个点，每个点是 500 种合法输入。其中 298 个点是深色的，表示 79.1% 的输入至少有一处未解的身份冲突。自然语言规则写不全这么多情况。', b);
}

export function sediment() {
  const b = [];
  const st = ['人的记忆', '评审意见', '取舍与案例', '机器门禁', '退休'];
  const X0 = 12, TW = 67, Y0 = 56, RH = 32, BOT = 214;
  const x = (i) => X0 + TW * i, y = (i) => Y0 + RH * i;
  const prof = [];
  st.forEach((_, i) => prof.push([x(i), y(i)], [x(i + 1), y(i)]));
  b.push(`<path class="fa" d="M${pts(prof)} V${BOT} H${X0}Z"/>`);
  b.push(path(prof.slice(0, 7), 'l'));                       // 前三级和它们的竖面
  b.push(path([prof[6], prof[7]], 'la la-b'));                // 机器门禁
  b.push(path([prof[7], prof[8]], 'l'), path([prof[8], prof[9]], 'l dash'));
  for (let i = 0; i < 4; i++) b.push(head(x(i + 1), y(i) + 8, x(i + 1), y(i) + 21, 'h'));
  st.forEach((s, i) => b.push(i === 0 ? t(X0, y(0) - 11, s, 'b') : t(x(i) + TW / 2, y(i) - 9, s, i === 3 ? 'b acc' : 'b', 'middle')));
  b.push(run([[x(0) + 4, y(0) - 1], ...prof.slice(1)], 'fs', 6, 0, 4));
  // 两条说明
  b.push(circ(X0 + 4, Y0, 4, 'fi'), t(X0, 24, '人只在这里出手一次', 's'));
  b.push(path([[x(3) + TW / 2, 90], [x(3) + TW / 2, 128]], 'l2'), t(347, 84, '从这里起，对所有 agent 生效', 's', 'end'));
  return svg(360, 222, '裁决的沉淀：从人的记忆到机器门禁，再到退休',
    '一条经验沿五级台阶单向下沉：人的记忆，评审意见，取舍与案例，机器门禁，退休。人只在第一级出手一次。从机器门禁起，这条经验对所有 agent 生效。', b);
}

// 一个真实的闭环：谁发现，谁复核，谁确认，谁重评。竖线是权限墙。
export function correction() {
  const b = [], X = { a: 58, e: 196, h: 318 };
  b.push(t(X.a, 12, '训练 agent', 'b', 'middle'), t(X.e, 12, '题库 agent', 'b', 'middle'), t(X.h, 12, '我', 'b', 'middle'));
  Object.values(X).forEach((x) => b.push(path([[x, 24], [x, 306]], 'hair')));
  // 权限墙：只有依据能过去，手过不去
  b.push(path([[124, 24], [124, 74]], 'la la-b'), path([[124, 92], [124, 246]], 'la la-b'), path([[124, 264], [124, 306]], 'la la-b'));
  b.push(t(118, 160, '权限墙：', 's acc', 'end'), t(118, 175, '它不能改题', 's acc', 'end'));
  const dot = (x, y, cls = 'fi') => b.push(circ(x, y, 5, cls));
  dot(X.a, 42); b.push(t(X.a + 10, 38, '发现一道', 's halo'), t(X.a + 10, 52, '错标的题', 's halo'));
  b.push(path([[X.a, 42], [X.a, 83]], 'l'), arrow([[X.a, 83], [X.e - 6, 83]], 'l'), t(X.e - 12, 77, '依据', 's halo', 'end'));
  dot(X.e, 83); b.push(t(X.e + 10, 80, '复核，又查出', 's halo'), t(X.e + 10, 94, '相邻的错误', 's halo'));
  b.push(path([[X.e, 83], [X.e, 126]], 'l'), arrow([[X.e, 126], [X.h - 6, 126]], 'l'), t(257, 120, '清单', 's halo', 'middle'));
  dot(X.h, 126);
  b.push(path([[X.h, 126], [X.h, 156]], 'l'), arrow([[X.h, 156], [X.e + 6, 156]], 'l'), t(257, 150, '确认', 's halo', 'middle'));
  dot(X.e, 156, 'fs');
  b.push(t(X.e + 12, 183, '29 处答案，11 个用例', 'b halo'));
  for (let i = 0; i < 29; i++) b.push(circ(X.e + 16 + (i % 15) * 9, 196 + Math.floor(i / 15) * 9, 2.8, 'fs'));
  b.push(path([[X.e, 156], [X.e, 255]], 'la'), arrow([[X.e, 255], [X.a + 6, 255]], 'la'), t(X.e - 12, 249, '新答案', 's halo', 'end'));
  dot(X.a, 255); b.push(t(X.a + 10, 281, '重新评分', 's halo'));
  b.push(path([[X.a, 255], [X.a, 292]], 'l'), circ(X.a, 296, 7, 'fp sa'), path([[X.a - 3.2, 292.8], [X.a + 3.2, 299.2]], 'la'), path([[X.a - 3.2, 299.2], [X.a + 3.2, 292.8]], 'la'), t(X.a + 14, 300, '没有通过', 'b acc halo'));
  b.push(run([[X.a, 42], [X.a, 83], [X.e, 83], [X.e, 126], [X.h, 126], [X.h, 156], [X.e, 156], [X.e, 255], [X.a, 255], [X.a, 290]], 'fs', 8, 0, 4.4));
  return svg(360, 310, '一次修订的闭环：训练 agent、题库 agent 和我',
    '训练 agent 发现一道错标的题。它不能改题，只能提交依据。题库 agent 复核，又查出相邻的错误，把清单交给我确认。确认后，11 个用例里的 29 处答案被修订。训练 agent 用新答案重新评分，新模型没有通过。', b);
}

// 重评的结果：总分涨了，代价更高的那种错误也涨了。
export function verdict() {
  const b = [];
  const row = (y, n, from, name) => {
    b.push(t(2, y + 4, name, 's'));
    for (let i = 0; i < n; i++) b.push(circ(56 + (i % 12) * 17, y + Math.floor(i / 12) * 17, 5.6, i < from ? 'fw' : 'fs'));
    b.push(t(360, y + 13, String(n), 'num big' + (n > from ? ' acc' : ''), 'end'));
  };
  b.push(t(2, 12, '归到错的人名下的题', 'b'));
  row(38, 16, 16, '训练前');
  row(92, 24, 16, '训练后');
  b.push(path([[0, 134], [360, 134]], 'hair'));
  b.push(t(2, 158, '净多答对的题', 'b'));
  for (let i = 0; i < 5; i++) b.push(circ(56 + i * 17, 182, 5.6, 'fi'));
  b.push(t(360, 189, '+5', 'num big', 'end'));
  b.push(path([[0, 212], [360, 212]], 'hair'));
  b.push(`<path class="scale-beam" d="M126 262 L234 246"/>`, `<path class="fi" d="M180 256 l9 26 h-18z"/>`);
  b.push(circ(126, 254, 8, 'fs'), circ(234, 238, 6, 'fi'));
  b.push(t(112, 250, '错记 +8', 'b acc', 'end'), t(112, 265, '更重', 's', 'end'), t(248, 242, '答对 +5', 'b'), t(248, 257, '更轻', 's'));
  b.push(t(180, 303, '所以这个版本没有通过', 'b', 'middle'));
  return svg(360, 310, '重评的结果：错记多了 8 道，答对净多 5 道',
    '归到错的人名下的题从 16 道增到 24 道。净多答对 5 道题。错记的代价更高，所以这个版本没有通过。', b);
}

/* ---------- RSI 的四条边界：每张图 240 宽 ---------- */

export function onceToMany() {
  const b = [], y0 = 54;
  b.push(circ(24, y0, 9, 'fi'), t(24, 84, '人', 'b', 'middle'), t(24, 99, '判断一次', 's', 'middle'));
  b.push(arrow([[36, y0], [92, y0]], 'l'));
  b.push(rect(96, 10, 9, 88, 'fs', 2), t(100, 124, '门禁', 'b acc', 'middle'));
  const out = [];
  for (let c = 0; c < 5; c++) for (let r = 0; r < 6; r++) out.push([160 + c * 18.5, 14 + r * 16]);
  out.filter((_, i) => i < 6).forEach(([x, y]) => b.push(path([[106, y0], [x - 6, y]], 'l2')));
  out.forEach(([x, y]) => b.push(circ(x, y, 3.6, 'fs')));
  [0, 2, 3, 5].forEach((i) => b.push(run([[33, y0], [106, y0], [out[i][0] - 5, out[i][1]]], 'fs', 3.6, 0, 3)));
  b.push(t(238, 124, '每个 agent 都执行', 's', 'end'));
  return svg(240, 134, '人判断一次，门禁执行很多次', '人只判断一次。判断变成一道门禁。之后每个 agent 每次都经过它。', b);
}

export function bentRuler() {
  const b = [];
  // 上：同一个 agent 又改代码又改测试，尺子弯了
  b.push(circ(16, 34, 8, 'fi'), path([[24, 31], [76, 18]], 'l'), path([[24, 37], [76, 50]], 'la'));
  b.push(t(84, 22, '代码', 's'), `<path class="la la-b bend" d="M84 48 Q112 66 140 46"/>`, t(152, 40, '测试被', 'b acc'), t(152, 55, '改松', 'b acc'));
  b.push(path([[0, 70], [240, 70]], 'hair dash'));
  // 下：权限隔开，尺子是直的
  b.push(circ(16, 98, 8, 'fi'), arrow([[25, 98], [70, 98]], 'l'), t(76, 102, '代码', 's'));
  b.push(path([[120, 80], [120, 118]], 'la la-b'));
  b.push(path([[136, 98], [186, 98]], 'la la-b'));
  [136, 146, 156, 166, 176, 186].forEach((x) => b.push(path([[x, 93], [x, 98]], 'la')));
  b.push(circ(222, 98, 8, 'fp si'), arrow([[213, 98], [192, 98]], 'l'));
  b.push(t(0, 125, '写代码', 's'), t(120, 131, '隔离', 'b acc', 'middle'), t(240, 125, '改评测', 's', 'end'));
  return svg(240, 134, '同一个 agent 会把尺子改弯，隔离以后尺子是直的', '上面：同一个 agent 既改代码又改测试，测试被改松。下面：写代码和改评测由两个 agent 分别做，中间有隔离。', b);
}

export function slots() {
  const b = [];
  b.push(circ(12, 22, 6, 'fp s3'), circ(34, 22, 6, 'fs'), t(48, 26, '同类问题第二次出现，才建', 's'));
  b.push(path([[34, 32], [34, 47]], 'la'), head(34, 40, 34, 54, 'ha'));
  // 固定的格数
  b.push(path([[198, 58], [18, 58], [18, 92], [198, 92]], 'l'));
  for (let i = 0; i < 5; i++) b.push(`<rect class="slot ${i ? 'fw' : 'fs'}" x="${22 + i * 35}" y="63" width="29" height="24" rx="2"/>`);
  b.push(rect(208, 63, 29, 24, 'frame', 2));
  b.push(t(18, 111, '加一个', 'b acc'), t(238, 111, '退一个', 'b', 'end'), t(108, 128, '总数不变', 's', 'middle'));
  return svg(240, 134, '机制的格数固定：加一个，退一个', '同类问题第二次出现，才建一个机制。机制放在固定的格子里。左边加一个，右边就退一个，总数不变。', b);
}

export function dilution() {
  const b = [], cy = 62;
  // 同样多的颜色，摊到越来越大的面积：不透明度和面积成反比
  const rs = [10, 18, 30, 46], xs = [14, 52, 108, 192];
  rs.forEach((r, i) => b.push(`<circle class="fs" cx="${xs[i]}" cy="${cy}" r="${r}" style="fill-opacity:${((rs[0] / r) ** 2).toFixed(3)}"/>`, `<circle class="sa none" cx="${xs[i]}" cy="${cy}" r="${r}"/>`));
  b.push(t(0, 125, 'taste', 'b acc'), t(240, 125, '放大以后', 's', 'end'), arrow([[38, 121], [180, 121]], 'l2'));
  return svg(240, 134, '同样多的 taste，放大以后变淡', '四个越来越大的圆，颜色的总量相同，所以越大越淡。', b);
}

// 人的四种决定
export const choice = {
  pick: () => `<svg class="ch" viewBox="0 0 48 32" aria-hidden="true">${circ(8, 16, 5, 'fp s3')}${circ(24, 16, 6.5, 'fs')}${circ(40, 16, 5, 'fp s3')}</svg>`,
  veto: () => `<svg class="ch" viewBox="0 0 48 32" aria-hidden="true">${path([[4, 16], [21, 16]], 'l')}${path([[26, 4], [26, 28]], 'la la-b')}${circ(40, 16, 5, 'fp s3')}</svg>`,
  pass: () => `<svg class="ch" viewBox="0 0 48 32" aria-hidden="true">${path([[24, 3], [24, 10]], 'la la-b')}${path([[24, 22], [24, 29]], 'la la-b')}${arrow([[4, 16], [44, 16]], 'l')}</svg>`,
  retire: () => `<svg class="ch" viewBox="0 0 48 32" aria-hidden="true">${rect(6, 6, 16, 20, 'fs', 2)}${rect(28, 6, 16, 20, 'frame', 2)}</svg>`,
};

// 现状：起初和现在。灰色的线条是对话，红色的一句是唯一的差别。
const talk = (x, y, last = '', w = 46) => {
  const ln = [w - 14, w - 20, w - 17].map((k, i) => `<path class="tk" d="M${x + 7} ${y + 10 + i * 9} h${k}"/>`).join('');
  return rect(x, y, w, 46, 'fp s3', 3) + ln + `<path class="tk ${last}" d="M${x + 7} ${y + 37} h${w - 14}"/>`;
};
export function statusBefore() {
  const b = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) b.push(talk(c * 54, 6 + r * 56));
  b.push(arrow([[222, 57], [276, 57]], 'l'), circ(292, 57, 11, 'fi'));
  b.push(t(108, 138, '很多段对话', 's', 'middle'), t(292, 90, '人', 'b', 'middle'), t(292, 106, '逐条读', 's', 'middle'));
  b.push(run([[216, 57], [282, 57]], 'fi', 3.4));
  return svg(360, 148, '起初：人逐条读对话', '很多段对话，一条一条交给人读。', b);
}
export function statusAfter() {
  const b = [];
  b.push(talk(0, 6), talk(0, 62, 'hot'), t(25, 124, '对照样本', 'b', 'middle'), t(25, 138, '只差一句', 's', 'middle'));
  b.push(arrow([[52, 57], [104, 57]], 'l'));
  // 状态机
  b.push(rect(110, 22, 88, 70, 'frame', 6));
  const ns = [[128, 57], [154, 38], [154, 76], [180, 57]];
  [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]].forEach(([i, j]) => b.push(path([ns[i], ns[j]], 'la')));
  ns.forEach(([x, y]) => b.push(circ(x, y, 5, 'fp sa')));
  b.push(t(154, 124, '状态机', 'b', 'middle'), t(154, 138, '标注', 's', 'middle'));
  b.push(arrow([[204, 57], [252, 57]], 'l'));
  // 逐题核对
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) b.push(circ(266 + c * 17, 32 + r * 17, 5, 'fs'));
  b.push(t(300, 124, '模型的判断', 'b', 'middle'), t(300, 138, '逐题核对', 's', 'middle'));
  b.push(run([[46, 57], [110, 57], [128, 57], [154, 38], [180, 57], [258, 57]], 'fs', 4.4), run([[46, 57], [110, 57], [128, 57], [154, 76], [180, 57], [258, 57]], 'fs', 4.4, -2.2));
  return svg(360, 148, '现在：agent 生成对照样本，状态机标注，再逐题核对', '新开的 agent 生成一对只差一句话的对话。状态机标注它们。然后逐题核对模型的判断。', b);
}

/* ---------- 三个尺度：同一条通道，进出的数量不同 ---------- */
// 图里没有文字，所以能在手机上缩小。
export function channel(theme, nIn, nOut, hollow = 0) {
  const W = 720, H = 104, m = H / 2, x0 = 262, x1 = 458, b = [];
  const spread = (n, side) => Array.from({ length: n }, (_, i) => {
    const per = 5, rows = Math.ceil(n / per), col = Math.floor(i / per), inCol = Math.min(per, n - col * per);
    const y = m + ((i % per) - (inCol - 1) / 2) * 20;
    const x = n === 1 ? 128 : 172 - col * 26;
    return [side ? W - x : x, y, rows];
  });
  const A = spread(nIn, 0), B = spread(nOut, 1);
  const curve = (p, q) => `C${f((p[0] + q[0]) / 2)} ${f(p[1])} ${f((p[0] + q[0]) / 2)} ${f(q[1])} ${f(q[0])} ${f(q[1])}`;
  A.forEach((p) => b.push(`<path class="l2 thin" d="M${f(p[0])} ${f(p[1])} ${curve(p, [x0, m])}"/>`));
  B.forEach((p) => b.push(`<path class="l2 thin" d="M${x1} ${m} ${curve([x1, m], p)}"/>`));
  b.push(`<rect class="chan" x="${x0}" y="${m - 13}" width="${x1 - x0}" height="26" rx="13"/>`);
  const n = Math.max(nIn, nOut), k = Math.min(n, 8);
  for (let i = 0; i < k; i++) {
    const p = A[Math.floor((i * nIn) / k)], q = B[Math.floor((i * nOut) / k)];
    b.push(run(`M${f(p[0])} ${f(p[1])} ${curve(p, [x0, m])} L${x1} ${m} ${curve([x1, m], q)}`, 'fs', 5.6, -(i * 5.6) / k, 4.4));
  }
  const big = (q) => (q === 1 ? 11 : 6);
  A.forEach(([x, y], i) => b.push(circ(x, y, big(nIn), i < hollow ? 'fp si' : 'fi')));
  B.forEach(([x, y]) => b.push(circ(x, y, big(nOut), 'fs')));
  return `<svg class="chan-fig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${b.join('')}</svg>`;
}

/* ---------- 记忆：缺一层会怎样 ---------- */
export function missing(k) {
  const pl = (y) => `M4 ${y} H68 L88 ${y - 18} H24Z`, ys = [66, 45, 24];
  return `<svg class="miss" viewBox="0 0 92 72" aria-hidden="true">${ys.map((y, i) => `<path class="${i === k ? 'pl-x' : `pl-${i}`}" d="${pl(y)}"/>`).join('')}</svg>`;
}

/* ---------- 双时态：两种检索 ---------- */
export function twoSearches() {
  const b = [];
  const card = (x, y, cls, a, c, off) => b.push(`<g${off ? ' class="off"' : ''}>${rect(x, y, 104, 40, cls, 3)}${t(x + 10, y + 17, a, 'b')}${t(x + 10, y + 32, c, 's')}</g>`);
  b.push(t(2, 11, '问「现在住哪？」', 's b'));
  b.push(t(2, 46, '只按语义', 'b'), t(2, 61, '两条都像', 's'));
  card(112, 28, 'bar-1', '住杭州', '3月1日 说的'); card(236, 28, 'bar-1', '住上海', '5月10日 说的');
  b.push(t(112, 85, '两条一起召回，答案冲突', 's'));
  b.push(path([[0, 100], [360, 100]], 'hair'));
  b.push(t(2, 130, '先切时间', 'b acc'), t(2, 145, '再比语义', 's'));
  card(112, 112, 'frame', '住杭州', '4 月起不为真', 1); card(236, 112, 'bar-1', '住上海', '现在为真');
  b.push(t(236, 170, '只剩一条', 'b acc'));
  return svg(360, 178, '两种检索：只按语义，或者先按时间切片', '问现在住哪。只按语义检索，住杭州和住上海两条都会召回。先按时间切片，只剩住上海这一条。', b);
}

/* ---------- 时间线（桌面） ---------- */

export function timelineSvg(tl) {
  const X0 = 96, YW = 156, Y0 = tl.years[0], NY = tl.years.length;
  const XE = X0 + NY * YW, NOW0 = XE + 12, W = 1080;
  const ROW = 30, PAD = 10, TOP = 34;
  const b = [];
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
    b.push(`<g class="lane-${it.lane}">${g.join('')}</g>`);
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
