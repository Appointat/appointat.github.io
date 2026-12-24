// 颗粒图的外壳：画布由 src/grain/*.js 在浏览器里画，文字在这里写成真正的 HTML。
// 标签的位置是百分比：[左, 上, 文字, 类名, 对齐]。对齐：c 居中，l 左边对齐，r 右边对齐。
import { readFileSync } from 'node:fs';
import { esc } from './figures.mjs';

// 颗粒图的脚本：几个文件拼成一段，包在一个函数里，直接写进页面。没有外部请求。
export const grainJs = `(() => {\n${['core', 'memory', 'agents', 'zoom', 'rsi'].map((n) => readFileSync(new URL(`./grain/${n}.js`, import.meta.url), 'utf8')).join('\n').replace(/^\s*\/[/*] .*$/gm, '').replace(/\n\s*/g, '\n')}\n})();`;

const lb = ([x, y, s, cls = '', al = 'c']) => `<span class="lb lb-${al}${cls ? ` ${cls}` : ''}" style="left:${+x.toFixed(2)}%;top:${+y.toFixed(2)}%">${s.split('\n').map(esc).join('<br>')}</span>`;
export const grain = (name, { aria = '', o, ar, arm = ar, labels = [], cls = '' }) =>
  `<div class="grain${cls ? ` ${cls}` : ''}" data-g="${name}"${o ? ` data-o='${JSON.stringify(o)}'` : ''} style="--ar:${ar};--arm:${arm}"${aria ? ` role="img" aria-label="${esc(aria)}"` : ' aria-hidden="true"'}><canvas></canvas>${labels.map(lb).join('')}</div>`;

const DAY = (m, d) => [0, 31, 59, 90, 120, 151, 181, 212][m - 1] + d;
const rng = (a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; };

/* ---------- 智能体：24 个子任务的依赖关系（示意） ---------- */
const layers = [6, 7, 5, 4, 2];
const edges = (() => {
  const r = rng(77), out = []; let start = 0;
  for (let l = 1; l < layers.length; l++) {
    const prev = start; start += layers[l - 1];
    for (let i = 0; i < layers[l]; i++) {
      const c = ((i + 0.5) / layers[l]) * layers[l - 1] - 0.5, a = Math.round(c), ps = new Set([a]);
      ps.add(a + (r() < 0.5 ? -1 : 1)); if (l > 2 && r() < 0.6) ps.add(a + 2);
      ps.forEach((p) => { if (p >= 0 && p < layers[l - 1]) out.push([prev + p, start + i]); });
    }
  }
  return out;
})();
const N = layers.reduce((a, b) => a + b);

/* ---------- 题库：700 颗里的 29 处修订，分在 11 个用例里（位置是示意） ---------- */
const COLS = 35, ROWS = 20;
const cases = [[12, 9], [15, 7], [9, 12], [18, 11], [7, 6], [21, 6], [13, 15], [24, 13], [4, 13], [28, 9], [19, 17]].map(([c, r], i) => Array.from({ length: i < 7 ? 3 : 2 }, (_, j) => r * COLS + c + j));

const bt = { l: 0.17, t: 0.13, d0: DAY(2, 15), d1: DAY(7, 1) };
const bx = (d) => (bt.l + ((d - bt.d0) / (bt.d1 - bt.d0)) * (1 - bt.l)) * 100, by = (d) => (bt.t + ((d - bt.d0) / (bt.d1 - bt.d0)) * (1 - bt.t)) * 100;
const stops = [0, 0.18, 0.35, 0.54, 0.84];

export const scenes = {
  zoom: (o) => grain('zoom', { o, ar: 1.24, arm: 1.06, aria: '一片围着圆心的颗粒，是一次回答。镜头往后退，它变成一项任务里的一颗。再往后退，这项任务变成一个系统里的一颗。然后，系统留下来的规则回到下一次回答。',
    labels: [[100, 4.5, '刚才的那次回答', 's at-0', 'r'], [100, 4.5, '刚才的那项任务', 's at-1', 'r']] }),
  planes: () => grain('planes', { ar: 1.06, arm: 0.92, aria: '三层叠放的平面。最下面是账本，事件按先后排成行。中间是视图，同一批事件排成团、时间线和图谱。最上面是策略，只留一个口，少数事件通过它进入当前的决策。每个视图里的点都有一条线指回账本。策略还决定何时写：新事件从策略回写到账本的末尾。',
    labels: [[43, 4.5, '当前决策', 'b', 'l'], [69, 20, '策略 Policy', 'b', 'l'], [69, 26.5, '何时读、读多少\n何时写、何时忘', 's', 'l'], [69, 48, '视图 Views', 'b', 'l'], [69, 54.5, '索引、时间线\n图谱，可以有损', 's', 'l'], [69, 81, '账本 Ledger', 'b', 'l'], [69, 86, '只追加', 's', 'l'],
      [7, 36, '回写', 'b acc', 'l'], [7, 40, '追加到末尾', 's', 'l']] }),
  missing: (i) => grain('planes', { ar: 1.25, o: { mini: true, miss: i }, cls: 'g-miss' }),
  bitemp: () => grain('bitemp', { ar: 1.2, arm: 1.02, o: bt, aria: '横轴是事实在世界里为真的时间，纵轴是系统记下它的时间。3 月 1 日系统记下住在杭州。5 月 10 日追加一条更正：4 月起住在上海。之后问 3 月，答案仍是杭州；问 4 月以后，答案是上海。',
    labels: [[bt.l * 100, 1.8, '→ 世界里何时为真（valid time）', 's', 'l'], ...[[3, '3 月'], [4, '4 月'], [5, '5 月'], [6, '6 月']].map(([m, s]) => [bx(DAY(m, 1)), 8.6, s, 'm', 'l']),
      [0, 8.6, '↓ 何时记下', 's', 'l'], [0, by(DAY(3, 1)) + 1, '3 月 1 日\n写入', 'm', 'l'], [0, by(DAY(5, 10)) + 1, '5 月 10 日\n更正', 'm', 'l'],
      [bx(DAY(5, 14)), by(DAY(3, 27)), '杭州', 'big'], [bx(DAY(3, 17)), by(DAY(6, 14)), '杭州', 'big'], [bx(DAY(5, 6)), by(DAY(6, 14)), '上海', 'big acc'], [bx(DAY(6, 9)), by(DAY(6, 24)), '现在', 'b on']] }),
  slice: () => grain('slice', { ar: 1.2, arm: 1.02, o: { rows: 34, hot: [21, 24] }, aria: '一片横线，每条横线是一条事实，长短是它为真的时间。横向的带子是语义相近的事实，里面大部分已经过期。竖线是查询的时间，它只碰到当时为真的几条。',
    labels: [[0, 59.2, '和「现在住哪」意思相近的', 'b acc on', 'l']] }),
  piles: () => grain('piles', { ar: 1.5, arm: 1.12, aria: '两片沙地，横向是三个时刻：训练时、写入时、检索并注入时。参数化记忆的沙堆只在训练时。非参数化记忆的沙堆在写入时和检索时。',
    labels: [[16.7, 2, '训练时', 's'], [50, 2, '写入时', 's'], [83.3, 2, '检索并注入时', 's'], [100, 46, '参数化', 'b', 'r'], [0, 97, '非参数化', 'b', 'l']] }),
  fade: () => grain('fade', { ar: 1.74, arm: 1.6, o: { k: [1, 5, 10, 20], crop: [0.117, 0.268], text: '系统把旧的上下文渲染成图像，越旧就缩得越小。细节逐步变模糊，而不是一次被丢掉。记忆体面地衰减。视图可以有损，但每一条都必须能指回账本。只存下历史，不算能力。' }, aria: '同一页文字的四个版本，从左到右压缩 1、5、10、20 倍。页面越来越小。下面放大同一处：字从清楚变成一团。',
    labels: [['刚才', '1×'], ['较早', '5×'], ['更早', '10×'], ['很久以前', '20×']].map(([a, b], i) => [i * 25, 55.6, `${a} ${b}`, 'm', 'l']) }),
  weave: () => grain('weave', { ar: 1.5, arm: 1.12, o: { l: 0.17 }, aria: '三条横线，时间向右。Thinker 的隆起又大又慢，它写指令，再评估结果。Actor 的尖峰又小又快，每个尖峰是一次工具调用。Thinker 和工具之间没有线。',
    labels: [[0, 28, 'Thinker', 'b', 'l'], [0, 37.5, '规划、评估', 's', 'l'], [0, 58, 'Actor', 'b', 'l'], [0, 71, '更便宜的\n模型', 's', 'l'], [0, 93, '工具', 'b', 'l']] }),
  mesh: () => grain('mesh', { ar: 1.5, arm: 1.12, o: { layers, edges }, aria: `左边是 24 个 agent 的群聊，每两个之间都有一条线，共 ${(N * (N - 1)) / 2} 条。右边是一个 Leader 和 24 个子任务，按依赖分成五层，共 ${edges.length} 条依赖。`,
    labels: [[23, 96, `扁平群聊：${(N * (N - 1)) / 2} 条对话线`, 'b'], [76.7, 96, `子任务 DAG：${edges.length} 条依赖`, 'b'], [80, 7.5, 'Leader', 'b', 'l']] }),
  tree: () => grain('tree', { ar: 1.5, arm: 1.2, o: { iters: 1500 }, aria: '一棵从上往下长的搜索树。得分高的分支被反复搜索，长得又粗又密；得分低的分支很快停下。' }),
  spiral: () => grain('spiral', { ar: 1.5, arm: 1.12, aria: '一条向内收的螺旋，一圈是一轮研究：假设、实验、判定、归因。失败的实验是空心点。它后面的半圈是蓝色，一直连到下一轮的假设。',
    labels: [[50, 2.5, '可证伪的假设', 'b'], [94, 50, '实验', 'b', 'r'], [50, 97.5, 'judge + verifier 判定', 'b red'], [6, 50, '归因', 'b', 'l']] }),
  carpet: () => grain('carpet', { ar: 1.2, arm: 1.13, cls: 'g-carpet', aria: '一块像织物的方阵，由 188,364 个点组成，每个点是一种合法输入。深色的 148,902 个点至少有一处未解的身份冲突。' }),
  strata: () => grain('strata', { ar: 3.9, arm: 1.5, cls: 'g-strata', o: { stops }, aria: '从左到右，散乱的颗粒逐步排成整齐的点阵。五个阶段：人的记忆、评审意见、取舍与案例、机器门禁、退休。到机器门禁时颗粒完全有序，之后消散。',
    labels: [[0, 0, '人只在这里出手一次', 's up', 'l'], [stops[3] * 100, 0, '从这里起，对所有 agent 生效', 'acc b up gate', 'l'],
      ...[['人的记忆', 0.09], ['评审意见', 0.27], ['取舍与案例', 0.445], ['机器门禁', 0.69], ['退休', 0.92]].map(([s, x], i) => [x * 100, 100, s, `b down${i === 3 ? ' acc' : ''}`])] }),
  bank: () => grain('bank', { ar: 1.62, arm: 1.2, o: { cols: COLS, rows: ROWS, cases }, aria: '左边是训练 agent，中间是一道权限墙，右边是题库的 700 颗点。训练 agent 直接改题会被墙挡回，它只能把依据从窄缝送过去。题库里 29 处亮起，经我确认后修订，新答案再从窄缝回来。',
    labels: [[0, 70, '训练 agent', 'b', 'l'], [25.5, 4.5, '权限墙', 'b acc'], [70, 5.5, '我', 'b', 'l'], [36, 12, '题库', 'b', 'l']] }),
  ripple: () => grain('ripple', { ar: 1.5, arm: 1.9, aria: '一片整齐的 agent。人在中间碰一次，波纹传到每一个。', labels: [[0, 5.5, '圆点：人裁决一次', 's on', 'l']] }),
  target: () => grain('target', { ar: 1.5, arm: 1.9, aria: '两个靶子。左边，箭没有变准，靶子搬到了箭的位置。右边，靶子不动，箭逐步靠拢。', labels: [[25, 4, '能改评测', 's'], [75, 4, '不能改评测', 's']] }),
  tube: () => grain('tube', { ar: 1.5, arm: 1.9, aria: '一个固定大小的框，里面有六格。左边进来一格，右边就退出一格。', labels: [[7, 9, '加一个', 'b acc', 'l'], [93, 92, '退一个', 'b', 'r']] }),
  diffuse: () => grain('diffuse', { ar: 1.5, arm: 1.9, aria: '一小团密集的颗粒向四周散开。颗粒的总数不变，颜色越来越淡。' }),
  choice: (k) => grain('choice', { ar: 1.55, o: { k }, cls: 'g-choice' }),
  statusBefore: () => grain('read', { ar: 1.75, arm: 1.3, aria: '很多段对话，人一次只能读一段。' }),
  statusAfter: () => grain('read', { ar: 1.75, arm: 1.3, o: { pairs: true }, aria: '成对的对话，每一对只差一句话。一条竖线扫过去，整列一起核对。' }),
  flow: (kind) => grain('flow', { ar: kind === 'agt' ? 5.4 : 5.8, arm: 2.5, o: { kind }, cls: 'g-flow', labels: kind === 'agt' ? [[50, 93, '假设变成下一轮的实验', 's on']] : [] }),
  orbit: ({ hills, rings }) => grain('orbit', { ar: 1, o: { hills, rings }, cls: 'g-orbit' }),
};
