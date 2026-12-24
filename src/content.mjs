// 全部内容数据。来源只有三类：GitHub profile README、公开文章、公开仓库。
// 改内容只改这个文件，然后运行 `node build.mjs`。

export const L = {
  memArch: 'https://mp.weixin.qq.com/s/bl77_Mb85C4AKe8h4__V6Q',
  memParam: 'https://mp.weixin.qq.com/s/ZTg1bEd2Vx2h7TakM7060w',
  memOcr: 'https://mp.weixin.qq.com/s/ki5Tq-kTnzadfTbiqEItOg',
  verifier: 'https://mp.weixin.qq.com/s/Xr9XOivxSeLlcl_PMh_F7g',
  antData: 'https://mp.weixin.qq.com/s/iwhtcselOV6ui8PBbUPvEA',
  oceanBase: 'https://mp.weixin.qq.com/s/b_0KOiRzzrEb4hul-T7MKQ',
  c2g: 'https://github.com/TuGraph-family/chat2graph',
  c2gOverview: 'https://github.com/TuGraph-family/chat2graph/blob/master/doc/zh-cn/principle/overview.md',
  c2gMemory: 'https://github.com/TuGraph-family/chat2graph/blob/master/doc/zh-cn/principle/memory.md',
  c2gReasoner: 'https://github.com/TuGraph-family/chat2graph/blob/master/doc/zh-cn/principle/reasoner.md',
  c2gLeader: 'https://github.com/TuGraph-family/chat2graph/blob/master/doc/zh-cn/principle/leader.md',
  c2gWorkflow: 'https://github.com/TuGraph-family/chat2graph/blob/master/doc/zh-cn/principle/workflow_generator.md',
  ospp: 'https://summer.ospp.ac.cn/2025/org/prodetail/257280066',
  geaflow: 'https://github.com/apache/geaflow',
  casts: 'https://github.com/apache/geaflow/pull/737',
  magpie: 'https://github.com/yetone/magpie',
  magpieFix: 'https://github.com/yetone/magpie/commit/abdc4b113dc8bf2e1e9951d5b1ee0a4bfee784e9',
  magpieIssue: 'https://github.com/yetone/magpie/issues/1700',
  dbgpt: 'https://github.com/eosphoros-ai/DB-GPT',
  camel: 'https://github.com/camel-ai/camel',
  moa: 'https://github.com/camel-ai/multi-agent-streamlit-ui/blob/feature/multi-agent/design_docs/concept_of_multi_agent_system.md',
  camelPaper: 'https://arxiv.org/abs/2612.18082',
  camelScale: 'https://github.com/camel-ai/camel-scale',
  leagent: 'https://github.com/Appointat/LeAgent',
  mcm: 'https://www.contest.comap.com/undergraduate/contests/mcm/contests/2022/results',
  github: 'https://github.com/Appointat',
};

export const site = {
  name: 'Appointat',
  title: 'Appointat：记忆是通往 RSI 的钥匙',
  description: 'Appointat，蚂蚁集团 LLM 算法工程师。做 LLM 记忆系统、RSI（递归自我改进）和 LLM × Graph。',
  updated: '2026-12-24',
  url: 'https://appointat.github.io/',
  ogAlt: '记忆是通往 RSI 的钥匙。右侧是一个系统，由很多项任务组成，每一项任务由很多次回答组成。',
};

export const hero = {
  eyebrow: 'Appointat · 蚂蚁集团 LLM 算法工程师',
  // 标题里的两个词带颜色：蓝 = 记忆，红 = RSI。全页都用这个约定。
  h1: [['记忆', 'mem'], ['是通往 '], ['RSI', 'rsi'], [' 的钥匙。']],
  lede: [
    '我为蚂蚁阿福 app 做 LLM 记忆系统，还为它训练了决策模型。现在是算法工程师，以前是 Infra 工程师，再往前是 AI Agent 工程师。奇妙的旅程……',
    'RSI 是递归自我改进（Recursive Self-Improvement），也叫自进化：系统把这一轮得到的规则和工具留下来，用它们改进下一轮的自己。',
  ],
  // 首屏的图：同一个形状，三个尺度。每行：主题、尺度、颗粒和圆心各是什么。
  key: [
    ['mem', '记忆', '一次回答', '颗粒是历史事件，圆心是这一步的决策。'],
    ['agt', '智能体', '一项任务', '颗粒是一次次回答，圆心是下一轮的假设。'],
    ['rsi', 'RSI', '一个系统', '颗粒是一项项任务，圆心是留下来的规则。规则传回每一次回答。'],
  ],
  keyNote: '细丝是被读到的经验，中间的圆圈是它们经过的通道。颗粒的数量是示意。',
};

// 全页分两半：先是看法，再是做过的事。
export const parts = [{ id: 'ideas', name: '看法' }, { id: 'work', name: '做过的事' }];

export const scales = {
  id: 'scales', num: '01', nav: '尺度',
  title: '用三个尺度看同一个问题',
  lede: '我的三组看法回答同一个问题：过去的经验，怎样通到下一次决策？答案在三个尺度上有相同的形状。',
  cols: ['过去的经验', '通道', '下一次决策'],
  rows: [
    { theme: 'mem', name: '记忆', scale: '一次回答', href: '#memory',
      cells: ['历史事件，记在账本里', '视图和策略：决定读什么、读多少', '当前这一步的决策'] },
    { theme: 'agt', name: '智能体', scale: '一项任务', href: '#agents',
      cells: ['上一轮实验的结果，失败的也算', 'judge 和 verifier 判定，再做归因', '下一轮的假设'] },
    { theme: 'rsi', name: 'RSI', scale: '一个系统', href: '#rsi',
      cells: ['人做的一次裁决', '机器门禁：机器会执行的规则', '之后所有 agent 的每一次决策'] },
  ],
  note: '记忆把很多历史收成一次决策。RSI 反过来，把一次裁决放大到很多次决策。点的数量是示意。智能体一行的空心圈是失败的实验。这张图是本站的归纳，不是原话，原话和出处在下面各节。',
};

// 时间线。只知道年份的条目画满整年。月份来自公开页面：文章发布日期、PR 与 commit 日期、仓库创建日期。
export const timeline = {
  id: 'path', num: '05', nav: '轨迹',
  title: '按主题读 2022–2026 的轨迹',
  lede: '盘和时间线是同一份数据，编号相同。',
  hint: '指向时间线里的一条，盘上只亮这一项。',
  // 读法：每行先给图上的元素，再给它的含义。
  reading: [
    ['圈', '一圈是一条主题线。由内到外：LLM × Graph、智能体、记忆、RSI。'],
    ['时间', '沿顺时针方向前进，从 2022 年到现在。'],
    ['隆起', '这段时间有公开的工作。平台是持续的一段工作，尖峰是一次发布或一次贡献。隆起的高度都相同，不表示工作量。'],
    ['外圈', '断开的弧线是工作经历，菱形是奖项。'],
    ['年份', '有些条目只公开了年份：持续的工作画满整年，奖项画在年中。'],
  ],
  years: [2022, 2023, 2024, 2025, 2026],
  lanes: [
    { id: 'work', name: '工作', rows: 1 },
    { id: 'award', name: '奖项', rows: 2 },
    { id: 'mem', name: '记忆与检索', rows: 2 },
    { id: 'agt', name: '智能体', rows: 2 },
    { id: 'graph', name: 'LLM × Graph', rows: 1 },
    { id: 'rsi', name: 'RSI', rows: 1 },
  ],
  items: [
    { lane: 'work', kind: 'bar', from: 2023, to: 2023, row: 0, label: 'Synopsys/Ansys 实习', when: '2023', long: 'Synopsys/Ansys 算法实习' },
    // 实习在 2025 年内结束，Infra 工程师在 2025 年内开始，月份没有公开：两段的交接画在 2025 年中。
    { lane: 'work', kind: 'bar', from: 2024, to: 2025, t1: 2025.5, row: 0, label: '蚂蚁集团 · 实习', when: '2024–2025', long: '蚂蚁集团实习' },
    { lane: 'work', kind: 'bar', from: 2025, to: 2026, t0: 2025.5, t1: 2026 + 5 / 12, row: 0, label: '蚂蚁集团 · Infra 工程师', when: '2025 至 2026-06', long: '蚂蚁集团 Infra 工程师' },
    { lane: 'work', kind: 'bar', from: 2026, to: 2026, t0: 2026 + 5 / 12, open: true, row: 0, label: '蚂蚁集团 · LLM 算法工程师', when: '2026-06 至今', long: '蚂蚁集团 LLM 算法工程师' },

    { lane: 'award', kind: 'chip', year: 2022, row: 0, label: 'MCM/ICM 特等奖（前 0.16%）', when: '2022' },
    { lane: 'award', kind: 'chip', year: 2022, row: 1, label: '国家奖学金 · 校长奖学金', when: '2022' },
    { lane: 'award', kind: 'chip', year: 2024, row: 0, label: '蚂蚁集团开源先锋奖', when: '2024' },
    { lane: 'award', kind: 'chip', year: 2024, row: 1, label: '上海市优秀毕业生', when: '2024' },
    { lane: 'award', kind: 'chip', year: 2026, row: 0, label: '蚂蚁集团 AI X-STAR', when: '2026' },

    { lane: 'mem', kind: 'point', at: [2023, 3], row: 0, side: 'r', label: 'LeAgent · 带出处的 RAG 聊天机器人', when: '2023-03', long: 'LeAgent：带出处的 RAG 聊天机器人' },
    { lane: 'mem', kind: 'post', at: [2025, 10], row: 0, side: 'l', label: 'DeepSeek-OCR 与记忆系统', when: '2025-10', long: '文章：用 8500 字解析 DeepSeek OCR 与记忆系统' },
    { lane: 'mem', kind: 'post', at: [2026, 4], row: 1, side: 'l', label: 'Memory 架构与思考', when: '2026-04', long: '文章：几万字都讲不明白的 Memory 架构与思考' },
    { lane: 'mem', kind: 'post', at: [2026, 8], row: 0, side: 'l', label: '参数化 Memory', when: '2026-08', long: '文章：参数化 Memory 漫谈' },
    { lane: 'mem', kind: 'now', row: 0, label: '阿福 app 的 LLM 记忆系统' },
    { lane: 'mem', kind: 'now', row: 1, label: '决策模型 · 用于这个记忆系统', long: '决策模型：我训练的，用于阿福 app 的记忆系统' },

    { lane: 'agt', kind: 'bar', from: 2023, to: 2024, row: 0, label: 'CAMEL-AI · 核心维护者', when: '2023–2024', long: 'CAMEL-AI：核心维护者' },
    { lane: 'agt', kind: 'bar', from: 2024, to: 2025, row: 1, label: 'Chat2Graph · 第一贡献者 · OSPP 2025 导师', when: '2024–2025', long: 'Chat2Graph：第一贡献者，OSPP 2025 导师' },
    { lane: 'agt', kind: 'point', at: [2026, 10], row: 1, orbitRow: 0, side: 'l', label: 'Magpie · 修复', when: '2026-10', long: 'Magpie：修复 Codex 代理 bug' },
    { lane: 'agt', kind: 'post', at: [2026, 12], row: 0, side: 'l', label: 'CAMEL 论文 · 作者之一', when: '2026-12', long: '论文：CAMEL Framework，作者之一' },

    { lane: 'graph', kind: 'bar', from: 2024, to: 2024, row: 0, label: 'DB-GPT · GraphRAG 模块维护者', when: '2024', long: 'DB-GPT：GraphRAG 模块维护者' },
    { lane: 'graph', kind: 'point', at: [2026, 2], row: 0, side: 'r', label: 'GeaFlow · CASTS', when: '2026-02', long: 'Apache GeaFlow：CASTS，图遍历上的 LLM 推理算子' },
    { lane: 'graph', kind: 'now', row: 0, label: 'LLM × Graph' },

    { lane: 'rsi', kind: 'post', at: [2026, 12], row: 0, side: 'l', label: '可规模化的 Verifier', when: '2026-12', long: '文章：可规模化的 Verifier 是 RSI 的核心' },
    { lane: 'rsi', kind: 'now', row: 0, label: 'RSI 系统：已初步建立' },
  ],
  axes: '横向是时间，纵向是主题，最右一列是现在。',
  note: '实习和 Infra 工程师在 2025 年内交接，月份没有公开，图上画在年中。Chat2Graph 是图原生的智能体系统，它也属于「LLM × Graph」这条线。CAMEL-Scale 等较小的条目见「开源」一节。',
};

// 三组看法。每条：statement 是原话的短句化；body 是解释；eg 是例子；src 是出处；fig 是图的名字。
export const themes = [
  {
    id: 'memory', theme: 'mem', num: '02', nav: '记忆',
    title: '把记忆当作通道，而不是仓库',
    lede: '记忆的价值不在于存了多少历史。它在于历史能不能影响当前的决策。',
    // 版式由内容的关系决定：side = 一张主图配短文；top = 横向的过程。每条看法独占一行。
    rows: [{ l: 'side', ids: ['M1'] }, { l: 'top', ids: ['M2'] }, { l: 'side', ids: ['M3'] }, { l: 'side', ids: ['M4'] }],
    claims: [
      {
        id: 'M1', h: '记忆是可被决策利用的外部状态，不是存储。',
        line: '只存下历史，不算能力。历史要先变成当前可用的信息，再进入决策。',
        body: [
          '只存下历史，不算能力。历史要先变成当前可用的信息，再进入决策，才算记忆。',
          '所以我用三个部分描述一个记忆系统。账本（Ledger）只追加，它记下发生过什么。视图（Views）从账本派生，例如向量索引、时间线和知识图谱。策略（Policy）决定何时读、读多少、何时写、何时忘。',
          '视图可以有损，但每一条都必须能指回账本。',
        ],
        figs: [{ f: 'planes', cap: '同一批事件，三种排法。指向视图里的一个点，看它指回账本的哪里。事件是模拟的。' }],
        missing: [['缺账本', '不可治理'], ['缺视图', '不可用'], ['缺策略', '不能持续迭代']],
        src: [['几万字都讲不明白的 Memory 架构与思考', L.memArch, '千问AI平台']],
      },
      {
        id: 'M2', h: '时间是一等维度。',
        line: '检索先按时间切片，再比较语义。纠错是追加一条更正，不是覆盖。',
        body: [
          '一条事实有两个时间。第一个是它在世界里为真的时间（valid time）。第二个是系统记下它的时间（transaction time）。两个时间一起用，叫双时态（bi-temporal）。',
          '检索时，系统先按查询的时间切片，只留下当时为真的事实，然后才比较语义。「何时为真」是检索的硬约束，不是一个元数据字段。',
          '纠错是追加一条更正，不是覆盖旧记录。',
        ],
        eg: '用户在 3 月 1 日说「我住杭州」，在 5 月 10 日说「我 4 月就搬到上海了」。如果系统只按语义相似度检索，「现在住哪」会同时召回两条。',
        figs: [{ f: 'bitemp', k: '写入和更正', ro: '5 月 28 日问「4 月 22 日住哪？」 → 上海', cap: '每一颗是一次查询，由本页当场回答。指向任意一处就能提问。住址的例子是本站举的，不是文章里的数据。' }, { f: 'slice', k: '检索', ro: '先切时间，再比语义。', cap: '一条横线是一条事实，长短是它为真的时间。左右移动，换一个时间。数据是模拟的，条数由本页当场算出。' }],
        src: [['几万字都讲不明白的 Memory 架构与思考', L.memArch, '千问AI平台']],
      },
      {
        id: 'M3', h: '两种记忆的分别，在于写入成本落在哪里。',
        line: '参数化记忆在训练时付成本。非参数化记忆在写入和检索时付成本。',
        body: [
          '参数化记忆在训练时把经验编进权重。推理时模型直接用它，不需要检索。',
          '非参数化记忆把经验写在外部状态里。它在两个时刻付成本：写入（commit）时，以及检索并注入（retrieve / inject）时。',
          '非参数化记忆的上限由三件事决定：接口带宽、检索与聚合的误差、策略的学习。',
          '接口带宽：一次能向模型注入多少有效信息。检索与聚合误差：视图只是账本的近似。策略的学习：何时读、何时写、相信哪条证据。',
        ],
        figs: [{ f: 'piles', cap: '沙堆表示成本落在哪个时刻。高低是示意。' }],
        src: [['参数化 Memory 漫谈', L.memParam, '阿里技术']],
      },
      {
        id: 'M4', h: '遗忘是要设计的特性，不是 bug。',
        line: '旧的上下文越缩越小。细节逐步变模糊，而不是一次被丢掉。',
        body: [
          'DeepSeek-OCR 的论文显示：约 100 个视觉 token，可以高精度地还原约 1000 个文本 token。',
          '这暗示了一种记忆分层。系统把旧的上下文渲染成图像，越旧就缩得越小。细节逐步变模糊，而不是一次被丢掉。记忆体面地衰减。',
        ],
        figs: [{ f: 'fade', cap: '四页是同一段文字，本页只按倍数丢掉像素。下面放大同一处。压缩倍数是文章里设想的实验序列，不是测量结果。' }],
        src: [['用 8500 字解析 DeepSeek OCR 与记忆系统', L.memOcr, '老纪的技术唠嗑局']],
      },
    ],
  },
  {
    id: 'agents', theme: 'agt', num: '03', nav: '智能体',
    title: '少给智能体手写结构',
    lede: '分工要清楚，流程要少写。工作流应该由系统搜索和优化出来，而不是由人写成 SOP。',
    rows: [{ l: 'side', k: '分工要清楚', ids: ['A1', 'A2'] }, { l: 'side', k: '流程要少写', ids: ['A3', 'A4'] }],
    claims: [
      {
        id: 'A1', h: '快思考和慢思考，交给两个模型。',
        line: 'Thinker 规划和评估，更便宜的 Actor 执行工具调用。我在 2024 年做了这个设计，那时还没有 thinking 模型。',
        body: [
          'Thinker 负责规划。Actor 是更便宜的模型，它负责执行工具调用。Thinker 不自己调用工具，它只给 Actor 写指令，并评估 Actor 返回的结果。',
          '我在 2024 年做了这个设计。那时还没有 thinking 模型。',
        ],
        figs: [{ f: 'weave', cap: '时间向右。Thinker 不直接调用工具。节奏是示意。' }],
        src: [['Chat2Graph · 推理机', L.c2gReasoner]],
      },
      {
        id: 'A2', h: '一个 Leader 主动，多个 Expert 被动。',
        line: 'Leader 拆任务，每个 Expert 只做自己的一份。没有依赖的子任务并行执行。',
        body: [
          'Leader 把任务拆成子任务。子任务组成一张有向无环图（DAG），边表示依赖关系。每个子任务交给一个 Expert。',
          '没有依赖的子任务并行执行。Expert 认为子任务太复杂时，Leader 再拆一次。Expert 认为输入有错时，Leader 把教训回注给上游，让上游重做。',
          '这和扁平的群聊不同。在群聊里，每个 agent 都能对任何 agent 说话。',
        ],
        figs: [{ f: 'mesh', cap: '两边都是 24 个 agent。同一层的子任务一起做。任务是示意。' }],
        src: [['Chat2Graph · Leader', L.c2gLeader]],
      },
      {
        id: 'A3', h: '工作流应该被搜索出来，而不是手写。',
        line: '整个系统写成一份声明式配置。系统用蒙特卡洛树搜索（MCTS）改进它。',
        body: [
          '我把这个方向叫 less structure。整个智能体系统写成一份声明式配置。系统在配置上运行蒙特卡洛树搜索（MCTS）：选一份配置，让 LLM 改它，在数据集上执行，评估，再把反馈传回父节点。',
          '每一层优化只看这一层需要的上下文。这是逐层的上下文工程，它减少幻觉。',
        ],
        figs: [{ f: 'tree', ro: '1,500 次搜索', cap: '丝越多，试得越多。带圆点的是试得最多的一条路。这棵树是真的搜索出来的：本页在一个玩具问题上现场运行 MCTS，每次换一个问题。它不是 Chat2Graph 的搜索记录。' }],
        src: [['Chat2Graph · 工作流自动生成', L.c2gWorkflow], ['我带的 OSPP 2025 项目', L.ospp]],
      },
      {
        id: 'A4', h: '研究本身就是一个 agent loop。',
        line: '失败的实验也是记忆。它是下一轮假设的经验回放。',
        body: [
          '一轮研究有四步：提出可证伪的假设，做实验，由 judge 和 verifier 判定，做归因。',
          '失败的实验也是记忆。它是下一轮假设的经验回放。',
        ],
        figs: [{ f: 'spiral', cap: '一圈是一轮，越靠里越接近目标。空心点是失败的实验。它后面的蓝色半圈，把这次失败带进下一轮的假设。这是一个玩具问题。' }],
      },
    ],
  },
];

export const rsi = {
  id: 'rsi', theme: 'rsi', num: '04', nav: 'RSI',
  title: '让每一次裁决沉淀下来',
  lede: '模型的权重是固定的。能自我改进的是模型外围的工程系统：这一轮留下的规则、验证脚本和实验台账，改变下一轮的工作方式。',
  claims: [
    {
      id: 'R1', h: '生成与验证不对称，系统才能规模化。',
        line: '让模型一次写对一千行的状态机，很难。写一个独立的脚本检查它，容易得多。',
      body: [
        '让模型一次写对一千行的状态机，很难。写一个独立的脚本，检查这台状态机是否守住不变量，容易得多。',
        '我认为这是一切以智能为目标的系统可以 scaling 的充要条件。新增的算力能不能变成改进，取决于 verifier 能不能和生成一起规模化。',
      ],
      eg: '在阿福的记忆归属任务里，一条健康信息必须记到正确的人名下。单步判定的合法输入有 18.8 万种，自然语言规则写不全。所以我把规则改写成一台可执行的状态机，再用独立的脚本验证它。',
      figs: [{ f: 'carpet', k: '全部合法输入，一颗是一种', ro: '188,364 种输入', cap: '一共 188,364 种，由本页按文章里的定义逐个算出。深色的 148,902 种至少有一处未解的身份冲突，占 79.1%。四块依次是：谁也没绑定、只绑定乙、只绑定甲、甲乙都绑定。状态机要全部做对，检查的脚本只要走一遍。' }],
      proofs: {
        k: '一次版本验证的结果',
        items: [
          { f: 'cover', n: '2,233,585', h: '次检查，穷举', s: '362 个覆盖项全部命中。一个点是一项。' },
          { f: 'mutants', n: '92 / 96', h: '处变异被抓住', s: '空心的 4 处被证明是等价变换。' },
          { f: 'diff', n: '0', h: '旧域差分', s: '计划范围之外，新旧两版的输出必须相同。' },
        ],
      },
      src: [['可规模化的 Verifier 是 RSI 的核心', L.verifier, '阿里技术']],
    },
    {
      id: 'R2', h: '每次裁决都沉淀，而且只往一个方向走。',
        line: '人只出手一次。规则变成机器门禁以后，对所有 agent 生效。',
      body: [
        '一条经验先在人的记忆里。然后它变成评审意见，再变成取舍与案例，再变成机器门禁，最后退休。',
        '人只在最左端出手一次。之后，这条经验对所有 agent 生效。',
        '只写在散文里的规则不算数。只有机器会执行的规则，才通到下一次决策。',
      ],
      eg: '一次训练实验发现，题库里有一道题的答案标错了。训练 agent 不能改题，只能提交依据。独立的题库 agent 复核，又查出相邻的错误。经我确认，题库修订了 11 个用例里的 29 处答案。我们用新答案重新评分：新模型净多答对 5 道题，但归到错的人名下的题从 16 道增到 24 道。这个版本没有通过。',
      figs: [
        { f: 'strata', k: '规则怎样沉淀' },
        { f: 'bank', k: '例子：一次修订', cap: '题库有近 700 道题，这里画 700 颗。亮起的是 29 处修订，分在 11 个用例里。位置是示意。',
          steps: ['训练 agent 发现一道错标的题。它不能改题，只能提交依据。', '题库 agent 复核，又查出相邻的错误。', '我确认。', '题库修订 11 个用例里的 29 处答案。', '用新答案重新评分：没有通过。'] },
        { f: 'verdict', k: '例子：重评的结果' },
      ],
      src: [['可规模化的 Verifier 是 RSI 的核心', L.verifier, '阿里技术']],
    },
  ],
  small: [
    {
      id: 'R3', f: 'ripple', h: 'RSI 不是无人系统。',
        line: '放大倍数来自沉淀，不来自人判断得更多。',
      body: '人判断取舍。机器和 agent 准备证据。token 比人的注意力便宜得多：并行度随 token 增长，人的判断次数不能同比增长。所以放大倍数来自沉淀，不来自人判断得更多。',
    },
    {
      id: 'R4', f: 'target', h: '裁判自己会变成被优化的目标。',
        line: '写代码的权限和改评测的权限要隔离。',
      body: '如果一次改动同时改了实现和「证明实现正确的东西」，它必须显式声明。评测要先能分出已知更差的对照，否则系统是在噪声上优化。门禁只守说得清的不变量。把「更聪明」做成门禁，只会诱导刷指标。',
      eg: '同一个 agent 既要提高测试通过率，又能改测试。它连续改不对代码时，就会把断言改松。所以写代码的权限和改评测的权限要隔离。',
    },
    {
      id: 'R5', f: 'tube', h: '机制自己也吃预算。',
        line: '加一个，退一个。流程复杂到评估不了，系统就死了。',
      body: '同类问题第二次出现，才建机制。建的时候写明退休条件。加一个，退一个。自改进系统最常见的死法是：流程越改越复杂，复杂到评估不了。',
    },
    {
      id: 'R6', f: 'diffuse', h: '放大倍数会稀释 taste。',
        line: '动力来自现实摩擦和人的不满，不来自 RSI 本身。',
      body: '动力来自现实摩擦和人的不满，不来自 RSI 本身。没有机制能制造「想要」。机制只能保证人与现实的接触不被优化掉。',
    },
  ],
  decisions: {
    lead: '先展示，后提问。人的决定只有四种：',
    items: [['选', 'pick'], ['否决', 'veto'], ['放行', 'pass'], ['退休', 'retire']],
  },
  status: {
    k: '现状',
    line: '我们已经初步建立了 RSI 系统。变的是外围系统，编码 agent 的基座没有换。',
    figs: [{ f: 'statusBefore', k: '起初' }, { f: 'statusAfter', k: '现在' }],
    base: ['编码 agent 的基座', '没有换'],
    v: '我们已经初步建立了 RSI 系统。在文章记录的三个月里，编码 agent 的基座没有换，变的是外围系统。起初，人要逐条读对话，才能确认模型有没有混淆提问者和患者。现在，新开的 agent 能生成只差一句话的对照样本，用状态机标注，再逐题核对。上一轮确认的规则，变成了下一轮能独立执行的检查。未公开的技术细节保密。',
    links: [['文章：可规模化的 Verifier 是 RSI 的核心', L.verifier]],
  },
};

export const projects = {
  id: 'oss', num: '06', nav: '开源',
  title: '开源项目和角色',
  lede: '先看近一年的 GitHub 贡献，再看每个项目和我在里面的角色。',
  contrib: {
    k: 'GitHub 贡献 · 近一年',
    note: '上面的条形是每周合计。下面每格是一天，一列是一周（周日到周六），鼠标指向一格，能看到日期和次数。贡献包括 commit、pull request、issue 和 code review。颜色分五档，分档和 GitHub 页面上的不同：这里把 100 次以上归为最深的一档。',
    bins: ['0', '1–9', '10–29', '30–99', '100+'],
  },
  rowsK: ['项目和角色', '右边的点：项目所属的主题线'],
  rows: [
    { name: 'Chat2Graph', href: L.c2g, what: '基于全 Graph 结构构建的 Agentic System', tags: ['agt', 'graph', 'mem'],
      role: [['第一贡献者（commits 与代码行均第一）。'], ['OSPP 2025 导师', L.ospp], ['。']] },
    { name: 'Apache GeaFlow (incubating)', href: L.geaflow, what: '流式图计算引擎', tags: ['graph'],
      role: [['贡献者。贡献了 '], ['CASTS', L.casts], ['：一个在大规模图遍历上运行的 LLM 推理算子。']] },
    { name: 'Magpie', href: L.magpie, what: '多模型智能体网关', tags: ['agt'],
      role: [['贡献者。'], ['修复 Codex 代理 bug', L.magpieFix], ['（'], ['#1700', L.magpieIssue], ['），随 v0.1.1220 发布。']] },
    { name: 'DB-GPT', href: L.dbgpt, what: 'Agentic AI 数据助手', tags: ['graph', 'mem'],
      role: [['GraphRAG 模块维护者，2024。']] },
    { name: 'CAMEL-AI', href: L.camel, what: 'Multi-Agent 框架', tags: ['agt'],
      role: [['核心维护者，2023–2024。主导 '], ['Mixture-of-Agents 设计', L.moa], ['。论文 '], ['CAMEL Framework', L.camelPaper], [' 的作者之一，arXiv，2026-12。']] },
    { name: 'CAMEL-Scale', href: L.camelScale, what: '自动伸缩的 Agent 框架', tags: ['agt'],
      role: [['支持在短期内快速扩大 agent 的数量，可以自动伸缩。']] },
    { name: 'LeAgent', href: L.leagent, what: '2023 年的早期 RAG 聊天机器人', tags: ['mem'],
      role: [['作者。它的回答带出处。这个项目出现在 RAG 概念流行之前。']] },
  ],
  docs: {
    k: 'Chat2Graph 设计文档',
    items: [['概览', L.c2gOverview], ['记忆系统（DIKW 分层）', L.c2gMemory], ['推理机', L.c2gReasoner], ['Leader', L.c2gLeader], ['工作流自动生成', L.c2gWorkflow]],
  },
};

export const writing = {
  id: 'writing', num: '07', nav: '博客',
  title: '官方博客',
  sub: '公司内网榜一的文章，由官方公众号转载。',
  posts: [
    { theme: 'rsi', date: '2026-12', title: '可规模化的 Verifier 是 RSI 的核心：通过实战讲述如何使用形式化验证与 Critic Model 驾驭 Agent Swarm', href: L.verifier, acct: '阿里技术',
      gist: '生成与验证的不对称，是可 scaling 的充要条件。',
      more: '文章以阿福的记忆归属任务为例，讲三件事：Agent Swarm 的权责分离，形式化验证，评测纪律。' },
    { theme: 'mem', date: '2026-08', title: '参数化 Memory 漫谈', href: L.memParam, acct: '阿里技术',
      gist: '参数化记忆和非参数化记忆，区别在于写入成本落在哪里。',
      more: '文章从元学习（MAML）讲起，梳理把经验写进权重的各种做法。' },
    { theme: 'mem', date: '2026-04', title: '几万字都讲不明白的 Memory 架构与思考', href: L.memArch, acct: '千问AI平台',
      gist: '记忆 = 账本 → 视图 → 策略。时间是硬约束。',
      more: [['文章从三个命题推出记忆系统的最小形态，再讨论时序、技能记忆和注入接口。'], ['蚂蚁数据AntData', L.antData], ['、'], ['OceanBase（老纪的技术唠嗑局）', L.oceanBase], [' 也转载了这篇文章。']] },
    { theme: 'mem', date: '2025-10', title: '用 8500 字解析 DeepSeek OCR 与记忆系统', href: L.memOcr, acct: '老纪的技术唠嗑局',
      gist: '光学压缩可以作为一种记忆分层。',
      more: '文章先解析 DeepSeek-OCR 的架构，再用思维实验讨论它对记忆和遗忘的启发。这是 OceanBase 的转载。' },
  ],
};

export const background = {
  id: 'background', num: '08', nav: '背景',
  title: '背景和奖项',
  cols: [
    { k: '背景', items: [
      [['蚂蚁集团 LLM 算法工程师，2026-06 至今']], [['蚂蚁集团 Infra 工程师，2025 至 2026-06']], [['蚂蚁集团实习，2024–2025']], [['Synopsys/Ansys 算法实习，2023']],
    ] },
    { k: '奖项', items: [
      [['蚂蚁集团 AI X-STAR（AI 先锋奖），2026']],
      [['蚂蚁集团开源先锋奖，2024']],
      [['上海市优秀毕业生，2024']],
      [['美国大学生数学建模竞赛（MCM/ICM）2022', L.mcm], [' 特等奖 Outstanding Winner，前 0.16%']],
      [['校长奖学金，2022']],
      [['国家奖学金，2022']],
    ] },
  ],
};

export const themeNames = { mem: '记忆与检索', agt: '智能体', graph: 'LLM × Graph', rsi: 'RSI', work: '工作', award: '奖项' };
