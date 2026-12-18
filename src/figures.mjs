// SVG 图。说明图按 360 宽设计：手机上约 1:1 显示，桌面上放大。
// 颜色全部来自 CSS 变量（--accent、--tint、--ink…），所以深色模式不用改图。

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const svg = (w, h, title, desc, body, cls = '') =>
  `<svg class="fig ${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg"><title>${esc(title)}</title><desc>${esc(desc)}</desc>${body.join('')}</svg>`;

const t = (x, y, s, cls = '', anchor = 'start') =>
  `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ''}${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;

const box = (x, y, w, h, cls = 'bx', r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;

const DIR = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1] };

function head(x, y, dir, cls = 'hd') {
  const [dx, dy] = DIR[dir];
  const s = 7, h = 3.8;
  const bx = x - dx * s, by = y - dy * s;
  const p = [[x, y], [bx - dy * h, by + dx * h], [bx + dy * h, by - dx * h]];
  return `<polygon class="${cls}" points="${p.map((q) => q.map((n) => +n.toFixed(1)).join(',')).join(' ')}"/>`;
}

// 折线箭头。最后一段必须是水平或垂直的，dir 是箭头的方向。
function arr(pts, dir, cls = 'ln', hcls = 'hd') {
  const [dx, dy] = DIR[dir];
  const last = pts[pts.length - 1];
  const body = pts.slice(0, -1).concat([[last[0] - dx * 5, last[1] - dy * 5]]);
  return `<path class="${cls}" d="M${body.map((p) => p.join(' ')).join(' L')}"/>` + head(last[0], last[1], dir, hcls);
}

// 曲线箭头：二次贝塞尔，控制点在拐角上，所以终点处的方向是水平或垂直的。
function curve(from, ctrl, to, dir, cls = 'ln', hcls = 'hd') {
  const [dx, dy] = DIR[dir];
  const end = [to[0] - dx * 5, to[1] - dy * 5];
  return `<path class="${cls}" d="M${from.join(' ')} Q${ctrl.join(' ')} ${end.join(' ')}"/>` + head(to[0], to[1], dir, hcls);
}

/* ---------- 记忆 ---------- */

export function memoryLoop() {
  const b = [];
  b.push(t(151, 14, '事件：对话、动作、反馈', 't-s', 'middle'));
  b.push(arr([[151, 20], [151, 34]], 'd'));

  b.push(box(16, 34, 270, 50));
  b.push(t(30, 55, '账本 Ledger', 't-b'));
  b.push(t(30, 73, '只追加。记下发生过什么。', 't-s'));

  b.push(arr([[96, 84], [96, 112]], 'd'), t(105, 102, '派生', 't-s'));
  b.push(arr([[196, 112], [196, 84]], 'u', 'ln dash'), t(205, 102, '可指回', 't-s'));

  b.push(box(16, 112, 270, 50));
  b.push(t(30, 133, '视图 Views', 't-b'));
  b.push(t(30, 151, '索引、时间线、图谱、技能。可以有损。', 't-s'));

  b.push(arr([[151, 162], [151, 190]], 'd'), t(160, 180, '取证据', 't-s'));

  b.push(box(16, 190, 270, 50));
  b.push(t(30, 211, '策略 Policy', 't-b'));
  b.push(t(30, 229, '决定何时读、读多少、何时写、何时忘。', 't-s'));

  b.push(arr([[151, 240], [151, 266]], 'd'), t(160, 257, '注入', 't-s'));
  b.push(box(81, 266, 140, 28, 'bx-solid', 14), t(151, 285, '当前决策', 't-b on-solid', 'middle'));

  b.push(arr([[286, 215], [320, 215], [320, 59], [286, 59]], 'l'), t(327, 141, '回写', 't-s'));

  return svg(360, 300, '记忆系统的闭环：账本、视图、策略',
    '事件写入账本。视图从账本派生，并且可以指回账本。策略从视图取证据，把它注入当前决策，再把新的变更回写到账本。', b);
}

export function bitemporal() {
  const b = [];
  b.push(t(16, 13, '世界里何时为真（valid time）', 't-s t-b'));
  [['3月', 16], ['4月', 116], ['5月', 216], ['6月', 316]].forEach(([m, x]) => {
    b.push(t(x, 30, m, 't-xs'));
    b.push(`<path class="ln-mute" d="M${x} 34 V66"/>`);
  });
  b.push(box(16, 38, 100, 24, 'bx-plain', 4), t(66, 55, '住杭州', 't-s', 'middle'));
  b.push(box(116, 38, 214, 24, 'bx', 4), t(223, 55, '住上海', 't-b', 'middle'));
  b.push(arr([[330, 50], [348, 50]], 'r'));

  b.push(t(16, 90, '系统何时记下（transaction time）', 't-s t-b'));
  b.push(`<path class="ln-mute" d="M16 106 H344"/>`);
  b.push(`<circle class="dot" cx="18" cy="106" r="4.5"/>`, t(16, 125, '3月1日 写入「住杭州」', 't-s'));
  b.push(`<circle class="dot" cx="248" cy="106" r="4.5"/>`, t(344, 142, '5月10日 追加更正「4月起住上海」', 't-s', 'end'));
  b.push(`<path class="ln-mute dash" d="M248 111 V130"/>`);

  b.push(`<path class="ln-mute" d="M16 158 H344"/>`);
  b.push(t(16, 180, '问「现在住哪？」', 't-s'), arr([[122, 176], [150, 176]], 'r'), t(158, 180, '取当前切片：上海', 't-b'));
  b.push(t(16, 204, '问「3月住哪？」', 't-s'), arr([[122, 200], [150, 200]], 'r'), t(158, 204, '取 3 月切片：杭州', 't-b'));

  return svg(360, 214, '双时态的例子：住址的变更和更正',
    '上面一条轴是事实在世界里为真的时间：4 月以前住杭州，4 月起住上海。下面一条轴是系统记下它的时间：3 月 1 日写入住杭州，5 月 10 日追加更正。查询现在住哪，取当前切片，得到上海。查询 3 月住哪，取 3 月切片，得到杭州。', b);
}

export function writeCost() {
  const b = [];
  const cols = [[92, '训练时'], [182, '写入时'], [272, '检索并注入时']];
  cols.forEach(([x, name]) => b.push(t(x + 40, 14, name, 't-s', 'middle')));
  const row = (y, name, on) => {
    b.push(t(8, y + 20, name, 't-b'));
    cols.forEach(([x], i) => {
      if (on[i]) b.push(box(x, y, 80, 30, 'bx-solid', 4), t(x + 40, y + 20, '付成本', 't-s on-solid', 'middle'));
      else b.push(box(x, y, 80, 30, 'bx-empty', 4));
    });
  };
  row(24, '参数化', [1, 0, 0]);
  row(62, '非参数化', [0, 1, 1]);
  b.push(`<path class="ln-mute" d="M8 108 H352"/>`);
  b.push(t(8, 130, '非参数化记忆的上限，由三件事决定', 't-s'));
  [[8, 70, '接口带宽'], [86, 110, '检索与聚合误差'], [204, 84, '策略的学习']].forEach(([x, w, s]) => {
    b.push(box(x, 140, w, 28, 'bx', 14), t(x + w / 2, 159, s, 't-s t-ink', 'middle'));
  });
  return svg(360, 176, '两种记忆的写入成本落在哪里',
    '参数化记忆在训练时付成本。非参数化记忆在写入时和检索并注入时付成本。非参数化记忆的上限由接口带宽、检索与聚合误差、策略的学习决定。', b);
}

export function forgetting() {
  const b = [];
  const base = 118;
  const pages = [
    { x: 14, w: 86, h: 106, lines: 8, name: '刚才', k: '1×', o: 1 },
    { x: 128, w: 64, h: 78, lines: 5, name: '较早', k: '5×', o: 0.75 },
    { x: 220, w: 46, h: 56, lines: 3, name: '更早', k: '10×', o: 0.5 },
    { x: 294, w: 30, h: 36, lines: 2, name: '很久以前', k: '20×', o: 0.32 },
  ];
  pages.forEach((p, i) => {
    const y = base - p.h;
    b.push(box(p.x, y, p.w, p.h, 'bx', 4));
    const pad = Math.max(5, p.w * 0.12), gap = (p.h - pad * 2) / p.lines;
    for (let k = 0; k < p.lines; k++) {
      const ly = y + pad + gap * (k + 0.5);
      const lw = (p.w - pad * 2) * (k === p.lines - 1 && p.lines > 2 ? 0.6 : 1);
      b.push(`<path class="ln" style="opacity:${p.o};stroke-width:${Math.max(1.2, gap * 0.28).toFixed(1)}" d="M${(p.x + pad).toFixed(1)} ${ly.toFixed(1)} h${lw.toFixed(1)}"/>`);
    }
    const cx = p.x + p.w / 2;
    b.push(t(cx, 138, p.name, 't-s', 'middle'), t(cx, 156, p.k, 't-b t-acc', 'middle'));
    if (i < pages.length - 1) {
      const nx = pages[i + 1].x;
      b.push(arr([[p.x + p.w + 6, base - 14], [nx - 6, base - 14]], 'r', 'ln-mute', 'hd-mute'));
    }
  });
  return svg(360, 164, '记忆分层：越旧的上下文，压缩得越多',
    '四页上下文从左到右越来越旧，也越来越小：刚才是 1 倍，较早是 5 倍压缩，更早是 10 倍，很久以前是 20 倍。', b);
}

/* ---------- 智能体 ---------- */

export function thinkerActor() {
  const b = [];
  b.push(t(86, 13, '任务', 't-s', 'middle'), arr([[86, 18], [86, 32]], 'd'));
  b.push(box(16, 32, 140, 78), t(86, 56, 'Thinker', 't-b', 'middle'), t(86, 76, '规划、推理', 't-s', 'middle'), t(86, 94, '评估返回的结果', 't-s', 'middle'));
  b.push(box(204, 32, 140, 78), t(274, 56, 'Actor', 't-b', 'middle'), t(274, 76, '更便宜的模型', 't-s', 'middle'), t(274, 94, '执行工具调用', 't-s', 'middle'));
  b.push(arr([[156, 58], [204, 58]], 'r'), t(180, 51, '指令', 't-s', 'middle'));
  b.push(arr([[204, 86], [156, 86]], 'l'), t(180, 103, '结果', 't-s', 'middle'));
  b.push(arr([[254, 110], [254, 142]], 'd'), t(247, 131, '调用', 't-s', 'end'));
  b.push(arr([[294, 142], [294, 110]], 'u'), t(301, 131, '返回', 't-s'));
  b.push(box(214, 142, 120, 28, 'bx-plain', 14), t(274, 161, '工具', 't-s', 'middle'));
  return svg(360, 178, '双模型推理机：Thinker 和 Actor',
    '任务先到 Thinker。Thinker 规划并给 Actor 写指令。Actor 是更便宜的模型，它调用工具，再把结果交回 Thinker 评估。', b);
}

export function leaderDag() {
  const b = [];
  // 左：扁平群聊
  b.push(t(62, 14, '扁平群聊', 't-s t-b', 'middle'));
  const cx = 62, cy = 92, r = 44;
  const ns = [0, 1, 2, 3, 4].map((i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return [+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)];
  });
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) b.push(`<path class="ln-mute" d="M${ns[i].join(' ')} L${ns[j].join(' ')}"/>`);
  ns.forEach(([x, y]) => b.push(`<circle class="node-mute" cx="${x}" cy="${y}" r="9"/>`));
  b.push(t(62, 166, '谁都能对谁说话', 't-s', 'middle'));

  b.push(`<path class="ln-mute dash" d="M134 6 V190"/>`);

  // 右：Leader + 子任务 DAG
  b.push(t(248, 14, 'Leader 和子任务 DAG', 't-s t-b', 'middle'));
  b.push(box(213, 24, 70, 26, 'bx-solid', 6), t(248, 42, 'Leader', 't-b on-solid', 'middle'));
  b.push(arr([[248, 50], [248, 70]], 'd'), t(256, 65, '拆解', 't-s'));
  b.push(box(152, 70, 192, 80, 'bx-frame', 8));
  b.push(box(160, 78, 84, 26), t(202, 96, 'A · Expert 1', 't-s t-ink', 'middle'));
  b.push(box(252, 78, 84, 26), t(294, 96, 'B · Expert 2', 't-s t-ink', 'middle'));
  b.push(box(206, 118, 84, 26), t(248, 136, 'C · Expert 3', 't-s t-ink', 'middle'));
  b.push(arr([[202, 104], [202, 131], [206, 131]], 'r'));
  b.push(arr([[294, 104], [294, 131], [290, 131]], 'l'));
  b.push(arr([[344, 110], [354, 110], [354, 37], [283, 37]], 'l', 'ln dash'));
  b.push(t(248, 166, 'A、B 并行，C 等它们完成', 't-s', 'middle'));
  b.push(t(248, 184, '虚线：出错或太复杂，回到 Leader', 't-s', 'middle'));

  return svg(360, 194, '扁平群聊和 Leader 加子任务 DAG 的对比',
    '左边是扁平群聊，五个 agent 两两相连。右边是一个 Leader 把任务拆成三个子任务：A 和 B 并行，C 依赖它们。每个子任务交给一个 Expert。出错或太复杂时，子任务回到 Leader。', b);
}

export function mctsSearch() {
  const b = [];
  const node = (cx, y, s, cls = 'bx') => {
    b.push(box(cx - 40, y, 80, 26, cls, 5), t(cx, y + 18, s, cls === 'bx-solid' ? 't-s on-solid' : 't-s t-ink', 'middle'));
  };
  const edge = (x1, y1, x2, y2, cls = 'ln-mute') => b.push(`<path class="${cls}" d="M${x1} ${y1} V${(y1 + y2) / 2} H${x2} V${y2}"/>`);
  edge(180, 34, 60, 62); edge(180, 34, 300, 62); edge(180, 34, 180, 62, 'ln');
  edge(180, 88, 120, 116); edge(180, 88, 240, 116, 'ln');
  node(180, 8, '初始配置', 'bx-plain');
  node(60, 62, '配置 a', 'bx-plain'); node(180, 62, '配置 b'); node(300, 62, '配置 c', 'bx-plain');
  node(120, 116, '配置 b1', 'bx-plain'); node(240, 116, '配置 b2', 'bx-solid');
  b.push(t(288, 134, '得分最高', 't-s t-acc'));
  b.push(`<path class="ln-mute" d="M16 158 H344"/>`);
  b.push(t(180, 178, '每个节点是一份完整的声明式配置', 't-s', 'middle'));
  b.push(t(180, 197, '循环：选择 → 改写 → 执行 → 评估 → 反馈', 't-s t-ink', 'middle'));
  return svg(360, 206, '在声明式配置上做蒙特卡洛树搜索',
    '搜索树的每个节点是一份完整的声明式配置。系统从初始配置出发，循环做五步：选择一个节点，让 LLM 改写它，在数据集上执行，评估，把反馈传回父节点。最后输出得分最高的配置。', b);
}

export function researchLoop() {
  const b = [];
  b.push(box(128, 14, 104, 36), t(180, 37, '可证伪的假设', 't-b', 'middle'));
  b.push(box(262, 86, 84, 36), t(304, 109, '实验', 't-b', 'middle'));
  b.push(box(101, 164, 158, 36), t(180, 187, 'judge + verifier 判定', 't-b', 'middle'));
  b.push(box(14, 86, 84, 36), t(56, 109, '归因', 't-b', 'middle'));

  b.push(curve([232, 32], [304, 32], [304, 86], 'd'));
  b.push(curve([304, 122], [304, 182], [259, 182], 'l'));
  b.push(curve([101, 182], [56, 182], [56, 122], 'u'));
  b.push(curve([56, 86], [56, 32], [128, 32], 'r'));

  b.push(box(124, 84, 112, 40, 'bx-plain', 6), t(180, 101, '记忆', 't-b', 'middle'), t(180, 117, '含失败的实验', 't-s', 'middle'));
  b.push(arr([[98, 104], [124, 104]], 'r', 'ln dash'));
  b.push(arr([[180, 84], [180, 50]], 'u', 'ln dash'), t(188, 71, '经验回放', 't-s'));

  return svg(360, 208, '研究循环：假设、实验、判定、归因',
    '一轮研究从可证伪的假设开始，然后做实验，由 judge 和 verifier 判定，再做归因。归因的结果进入记忆，失败的实验也在里面。记忆通过经验回放影响下一轮假设。', b);
}

/* ---------- RSI ---------- */

export function asymmetry() {
  const b = [];
  b.push(t(16, 13, '生成：难', 't-s t-b'), t(344, 13, '验证：容易', 't-s t-b', 'end'));
  b.push(box(16, 22, 196, 88, 'bx-plain', 6));
  b.push(t(30, 46, '被测对象：状态机', 't-b'));
  b.push(t(30, 66, 'agent 生成，逻辑复杂', 't-s'));
  b.push(t(30, 84, '很难一次写对', 't-s'));
  b.push(box(262, 40, 82, 52, 'bx-solid', 6));
  b.push(t(303, 62, '验证脚本', 't-b on-solid', 'middle'), t(303, 80, '独立编写', 't-s on-solid', 'middle'));
  b.push(arr([[262, 66], [212, 66]], 'l'), t(237, 59, '检查', 't-s', 'middle'));

  const rows = [
    ['穷举', '2,233,585 次检查，362 个覆盖项全部命中'],
    ['旧域零差分', '计划范围之外的差异，必须是 0'],
    ['变异测试', '注入 96 处变异，抓住 92 处；另 4 处证明等价'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 134 + i * 40;
    b.push(`<path class="ln" d="M18 ${y - 3} l4 4 l8 -9"/>`);
    b.push(t(38, y, k, 't-b'), t(38, y + 17, v, 't-s'));
  });
  return svg(360, 242, '生成与验证的不对称：用小的验证脚本检查大的状态机',
    '被测对象是 agent 生成的状态机，逻辑复杂，很难一次写对。验证脚本是独立编写的，它做三种检查。穷举：2,233,585 次检查，362 个覆盖项全部命中。旧域零差分：计划范围之外的差异必须是 0。变异测试：注入 96 处变异，抓住 92 处，另外 4 处被证明是等价变换。', b);
}

export function sediment() {
  const b = [];
  const st = [
    { x: 8, y: 26, w: 76, s: '人的记忆', cls: 'bx-plain' },
    { x: 74, y: 60, w: 76, s: '评审意见', cls: 'bx' },
    { x: 140, y: 94, w: 90, s: '取舍与案例', cls: 'bx' },
    { x: 220, y: 128, w: 76, s: '机器门禁', cls: 'bx-solid' },
    { x: 298, y: 162, w: 54, s: '退休', cls: 'bx-empty' },
  ];
  st.forEach((p, i) => {
    b.push(box(p.x, p.y, p.w, 26, p.cls, 5));
    b.push(t(p.x + p.w / 2, p.y + 18, p.s, p.cls === 'bx-solid' ? 't-b on-solid' : 't-b', 'middle'));
    if (i < st.length - 1) {
      const n = st[i + 1];
      const vx = p.x + p.w / 2 - 4;
      b.push(arr([[vx, p.y + 26], [vx, n.y + 13], [n.x, n.y + 13]], 'r'));
    }
  });
  b.push(t(92, 43, '人只在这里出手一次', 't-s'));
  b.push(`<path class="ln-mute" d="M232 154 V186"/>`);
  b.push(t(238, 200, '从这里起，对所有 agent 生效', 't-s', 'end'));
  return svg(360, 208, '裁决的沉淀：从人的记忆到机器门禁，再到退休',
    '一条经验沿五级台阶单向下沉：人的记忆，评审意见，取舍与案例，机器门禁，退休。人只在第一级出手一次。从机器门禁起，这条经验对所有 agent 生效。', b);
}

/* ---------- 时间线（桌面） ---------- */

export function timelineSvg(tl) {
  const X0 = 88, YW = 158, Y0 = tl.years[0], NY = tl.years.length;
  const XE = X0 + NY * YW, NOW0 = XE + 12, W = 1080;
  const ROW = 30, PAD = 9, TOP = 34;
  const b = [];
  const laneY = {};
  let y = TOP;
  tl.lanes.forEach((l) => { laneY[l.id] = y; y += l.rows * ROW + PAD * 2; });
  const BOT = y;
  const xOf = (yr, m = 1) => X0 + (yr - Y0) * YW + ((m - 1) / 12) * YW;

  b.push(`<rect class="tl-now" x="${NOW0}" y="6" width="${W - NOW0}" height="${BOT - 6}" rx="6"/>`);
  b.push(t(NOW0 + (W - NOW0) / 2, 22, '现在', 'tl-year t-b', 'middle'));
  tl.years.forEach((yr, i) => {
    const x = X0 + i * YW;
    b.push(`<path class="tl-grid" d="M${x} ${TOP - 6} V${BOT}"/>`);
    b.push(t(x + YW / 2, 22, String(yr), 'tl-year', 'middle'));
  });
  b.push(`<path class="tl-grid" d="M${XE} ${TOP - 6} V${BOT}"/>`);

  tl.lanes.forEach((l, i) => {
    const ly = laneY[l.id], lh = l.rows * ROW + PAD * 2;
    if (i > 0) b.push(`<path class="tl-sep" d="M0 ${ly} H${W}"/>`);
    b.push(`<g class="lane-${l.id}">` + `<rect class="tl-key" x="0" y="${ly + lh / 2 - 5}" width="4" height="10" rx="2"/>` + t(10, ly + lh / 2 + 4.5, l.name, 'tl-lane') + `</g>`);
  });
  b.push(`<path class="tl-sep" d="M0 ${TOP} H${W}"/>`, `<path class="tl-sep" d="M0 ${BOT} H${W}"/>`);

  tl.items.forEach((it) => {
    const ly = laneY[it.lane] + PAD;
    const cy = ly + it.row * ROW + ROW / 2;
    const g = [];
    if (it.kind === 'bar') {
      const x1 = xOf(it.from) + 2, x2 = xOf(it.to + 1) - 2;
      g.push(`<rect class="tl-bar" x="${x1}" y="${cy - 11}" width="${x2 - x1}" height="22" rx="4"/>`);
      g.push(`<rect class="tl-edge" x="${x1}" y="${cy - 11}" width="3.5" height="22" rx="1.5"/>`);
      g.push(t(x1 + 11, cy + 4.5, it.label, 'tl-t'));
    } else if (it.kind === 'point' || it.kind === 'post') {
      const cx = +xOf(it.at[0], it.at[1]).toFixed(1);
      g.push(`<circle class="${it.kind === 'post' ? 'tl-ring' : 'tl-dot'}" cx="${cx}" cy="${cy}" r="4.5"/>`);
      g.push(it.side === 'l' ? t(cx - 10, cy + 4.5, it.label, 'tl-t', 'end') : t(cx + 10, cy + 4.5, it.label, 'tl-t'));
    } else if (it.kind === 'chip') {
      const x = xOf(it.year) + 10;
      g.push(`<rect class="tl-dia" x="${x - 3.5}" y="${cy - 3.5}" width="7" height="7" transform="rotate(45 ${x} ${cy})"/>`);
      g.push(t(x + 10, cy + 4.5, it.label, 'tl-t'));
    } else if (it.kind === 'now') {
      g.push(`<circle class="tl-dot" cx="${NOW0 + 12}" cy="${cy}" r="4.5"/>`);
      g.push(t(NOW0 + 22, cy + 4.5, it.label, 'tl-t t-b'));
    }
    b.push(`<g class="lane-${it.lane}">${g.join('')}</g>`);
  });

  const ky = BOT + 22;
  b.push(`<g class="lane-work">` +
    `<rect class="tl-bar" x="${X0}" y="${ky - 9}" width="26" height="14" rx="3"/><rect class="tl-edge" x="${X0}" y="${ky - 9}" width="3.5" height="14" rx="1.5"/>` + t(X0 + 34, ky + 2.5, '一段时间', 'tl-t tl-k') +
    `<circle class="tl-dot" cx="${X0 + 116}" cy="${ky - 2}" r="4.5"/>` + t(X0 + 127, ky + 2.5, '项目或贡献', 'tl-t tl-k') +
    `<circle class="tl-ring" cx="${X0 + 222}" cy="${ky - 2}" r="4.5"/>` + t(X0 + 233, ky + 2.5, '文章', 'tl-t tl-k') +
    `<rect class="tl-dia" x="${X0 + 284.5}" y="${ky - 5.5}" width="7" height="7" transform="rotate(45 ${X0 + 288} ${ky - 2})"/>` + t(X0 + 299, ky + 2.5, '奖项', 'tl-t tl-k') +
    `</g>`);

  return svg(W, BOT + 34, '2022 到 2026 年的轨迹，按主题分成六条线',
    '横向是时间，纵向是六条线：工作、奖项、记忆与检索、智能体、LLM 乘图、RSI。下面的列表有同样的内容。', b, 'fig-tl');
}
