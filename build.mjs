// 零依赖的构建脚本：src/content.mjs + src/figures.mjs + src/scenes.mjs + src/grain/*.js + src/styles.css → index.html
// 用法：node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as C from './src/content.mjs';
import * as F from './src/figures.mjs';
import { scenes as G, grainJs } from './src/scenes.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(root, 'src/styles.css'), 'utf8');
// 公开的 GitHub 贡献日历。用 node scripts/fetch-contrib.mjs 更新。
const contrib = JSON.parse(readFileSync(join(root, 'src/contrib.json'), 'utf8'));
const num = (n) => n.toLocaleString('en-US');
const { esc } = F;

const a = (text, href) => `<a href="${esc(href)}"${href.startsWith('#') ? '' : ' target="_blank" rel="noopener"'}>${esc(text)}</a>`;
// 富文本：字符串，或 [[文字], [文字, 链接], …]
const rich = (v) => (typeof v === 'string' ? esc(v) : v.map(([s, href]) => (href ? a(s, href) : esc(s))).join(''));

const secHead = (s) => `
  <header class="sec-head">
    <p class="num"><span>${s.num}</span><span>${esc(s.nav)}</span></p>
    <h2>${esc(s.title)}</h2>
    ${s.sub ? `<p class="sec-sub">${esc(s.sub)}</p>` : ''}
    ${s.lede ? `<p class="sec-lede">${esc(s.lede)}</p>` : ''}
  </header>`;

/* ---------- 各节 ---------- */

const heroHtml = () => {
  const h = C.hero;
  return `
<section class="hero" id="top">
  <div class="hero-grid">
    <div class="hero-text">
      <p class="eyebrow">${esc(h.eyebrow)}</p>
      <h1>${h.h1.map(([s, th]) => (th ? `<span class="t-${th}">${esc(s)}</span>` : esc(s))).join('')}</h1>
      <div class="lede">${h.lede.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    </div>
    <figure class="hero-fig">
      ${G.zoom()}
      <figcaption>
        <ul class="scale-key">${h.key.map(([th, name, scale, s]) => `<li class="t-${th}"><b>${esc(name)}</b><i>${esc(scale)}</i><span>${esc(s)}</span></li>`).join('')}</ul>
        <p>${esc(h.keyNote)}</p>
      </figcaption>
    </figure>
  </div>
</section>`;
};

// 两半的分界：名字，和这一半里的各节
const partHtml = (p, secs) => `
<div class="part" id="${p.id}"><p>${esc(p.name)}</p><ul>${secs.map((s) => `<li><a href="#${s.id}"><i>${s.num}</i>${esc(s.nav)}</a></li>`).join('')}</ul></div>`;

const scalesHtml = () => {
  const s = C.scales;
  return `
<section id="${s.id}">${secHead(s)}
  <div class="scales">
    ${s.rows.map((r) => `
    <div class="scales-row t-${r.theme}">
      <a class="sc-name" href="${r.href}"><b>${esc(r.name)}</b><i>${esc(r.scale)}</i></a>
      <div class="sc-flow">
        ${G.flow(r.theme)}
        <div class="sc-cells">${r.cells.map((c, i) => `<p class="sc-cell sc-${i}"><em>${esc(s.cols[i])}</em>${esc(c)}</p>`).join('')}</div>
      </div>
    </div>`).join('')}
  </div>
  <p class="note">${esc(s.note)}</p>
</section>`;
};

const timelineHtml = () => {
  const tl = C.timeline;
  const groups = [['现在', tl.items.filter((i) => i.kind === 'now' || i.open)]];
  [...tl.years].reverse().forEach((yr) => {
    const its = tl.items.filter((i) => i.kind !== 'now' && !i.open && (i.to ?? i.year ?? i.at?.[0] ?? i.from) === yr)
      .sort((x, y) => (y.at?.[1] ?? 0) - (x.at?.[1] ?? 0));
    if (its.length) groups.push([String(yr), its]);
  });
  const items = F.orbitItems(tl), disc = F.orbit(tl), no = (i) => items.find((q) => q.label === i.label && q.lane === i.lane)?.n;
  const list = groups.map(([g, its]) => `
    <li class="tlm-group"><h3>${g}</h3><ul>
      ${its.map((i) => `<li class="t-${i.lane}"${no(i) ? ` data-n="${no(i)}"` : ''}><span class="tlm-lane">${esc(C.themeNames[i.lane])}</span><span class="tlm-text">${no(i) ? `<b class="n">${String(no(i)).padStart(2, '0')}</b>` : ''}${esc(i.long ?? i.label)}${i.when && i.when !== g ? `<i>${esc(i.when)}</i>` : ''}</span></li>`).join('\n      ')}
    </ul></li>`).join('');
  return `
<section id="${tl.id}">${secHead(tl)}
  <figure class="orbit-fig">
    <div class="disc">${G.orbit(disc)}${disc.svg}</div>
    <figcaption>
      <p class="k">读法</p>
      <dl>${tl.reading.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <p class="hint">${esc(tl.hint)}</p>
    </figcaption>
  </figure>
  <div class="tl-desktop" aria-hidden="true">${F.timelineSvg(tl)}</div>
  <ol class="tl-mobile">${list}
  </ol>
  <p class="note"><span class="tl-axes">${esc(tl.axes)}</span>${esc(tl.note)}</p>
</section>`;
};

// 出处：[标题, 链接, 公众号的名字（可省）]
const srcLine = (src) => (src ? `<p class="src">出处：${src.map(([s, h, acct]) => a(s, h) + (acct ? `，公众号「${esc(acct)}」` : '')).join('；')}</p>` : '');

// 一张图：上面一条线，图号，图名
const figHtml = (id, g, n = 0) => `<figure class="claim-fig f-${g.f}"><p class="fig-k" aria-hidden="true"><b>图 ${id}${n ? `-${n}` : ''}</b><span>${esc(g.k ?? '')}</span></p>${(G[g.f] ?? F[g.f])()}${g.ro ? `<p class="ro">${esc(g.ro)}</p>` : ''}${g.steps ? `<ol class="steps">${g.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}${g.cap ? `<figcaption>${esc(g.cap)}</figcaption>` : ''}</figure>`;

// 完整的解释收在图的下面，默认折叠。原文一句不删。
const moreHtml = (body, eg) => `<details class="more"><summary>完整的解释</summary><div>
      ${[].concat(body).map((p) => `<p>${esc(p)}</p>`).join('\n      ')}
      ${eg ? `<p class="eg"><b>例子</b>${esc(eg)}</p>` : ''}
    </div></details>`;

const claimHtml = (c, l) => `
  <article class="claim l-${l}" id="${c.id}">
    <div class="claim-head">
      <p class="claim-id">${c.id}</p>
      <h3>${esc(c.h)}</h3>
    </div>
    <div class="claim-text">
      <p class="claim-line">${esc(c.line)}</p>
      ${c.missing ? `<ul class="missing">${c.missing.map(([k, v], i) => `<li>${G.missing(i)}<b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('')}</ul>` : ''}
      ${moreHtml(c.body, c.eg)}
      ${srcLine(c.src)}
    </div>
    <div class="claim-figs n-${c.figs.length + (c.proofs ? 1 : 0)}">
      ${c.figs.map((g, i) => figHtml(c.id, g, c.figs.length + (c.proofs ? 1 : 0) > 1 ? i + 1 : 0)).join('\n      ')}
      ${c.proofs ? `<figure class="claim-fig proofs"><p class="fig-k" aria-hidden="true"><b>图 ${c.id}-2</b><span>${esc(c.proofs.k)}</span></p><ul>${c.proofs.items.map((q) => `<li><p class="pf-n">${esc(q.n)}</p><div>${F.proofs[q.f]()}<p><b>${esc(q.h)}</b>${esc(q.s)}</p></div></li>`).join('')}</ul></figure>` : ''}
    </div>
  </article>`;

const rowsHtml = (rows, claims) => rows.map((r) => `
  <div class="row row-${r.l}">${r.k ? `<p class="row-k">${esc(r.k)}</p>` : ''}${r.ids.map((id) => claimHtml(claims.find((c) => c.id === id), r.l)).join('')}
  </div>`).join('');

const themeHtml = (th) => `
<section id="${th.id}" class="theme t-${th.theme}">${secHead(th)}
  ${rowsHtml(th.rows, th.claims)}
</section>`;

const rsiHtml = () => {
  const r = C.rsi;
  return `
<section id="${r.id}" class="theme t-${r.theme}">${secHead(r)}
  ${rowsHtml([{ l: 'top', ids: ['R1'] }, { l: 'top', ids: ['R2'] }], r.claims)}
  <div class="small-claims">
    ${r.small.map((c) => `
    <article id="${c.id}">
      <p class="claim-id">${c.id}</p>
      <h3>${esc(c.h)}</h3>
      <div class="claim-fig">${G[c.f]()}</div>
      <p class="claim-line">${esc(c.line)}</p>
      ${moreHtml(c.body, c.eg)}
    </article>`).join('')}
  </div>
  <div class="decisions">
    <p>${esc(r.decisions.lead)}</p>
    <ul>${r.decisions.items.map(([d, g]) => `<li>${G.choice(g)}<span>${esc(d)}</span></li>`).join('')}</ul>
  </div>
  <div class="status">
    <div class="status-head"><p class="claim-id">${esc(r.status.k)}</p><p class="status-line">${esc(r.status.line)}</p></div>
    <div class="status-figs">${r.status.figs.map((g) => `<figure class="claim-fig"><p class="fig-k"><b>${esc(g.k)}</b></p>${G[g.f]()}</figure>`).join('')}</div>
    <p class="status-base"><b>${esc(r.status.base[0])}</b><span>${esc(r.status.base[1])}</span></p>
    ${moreHtml(r.status.v)}
    <p class="src">出处：${r.status.links.map(([s, h]) => a(s, h)).join('；')}</p>
  </div>
</section>`;
};

const tagDots = (tags) => `<span class="tags">${tags.map((t) => `<span class="tag t-${t}">${esc(C.themeNames[t])}</span>`).join('')}</span>`;

const contribHtml = (c) => {
  const st = F.contribStats(contrib);
  const yrs = Object.entries(contrib.years);
  const top = Math.max(...yrs.map(([, n]) => n));
  const thisYear = contrib.to.slice(0, 4);
  return `
  <figure class="contrib" id="contrib">
    <p class="fig-k"><b>${esc(c.k)}</b><span>数据取于 ${contrib.to}</span></p>
    <div class="contrib-stats">
      <p class="st"><b>${num(contrib.total)}</b><span>次贡献，近一年合计</span></p>
      <p class="st"><b>${st.active}</b><span>天有贡献，共 ${st.days} 天</span></p>
      <p class="st"><b>${num(st.max)}</b><span>次，最多的一天（${st.maxDate.slice(5)}）</span></p>
      <ul class="yrs" aria-label="每年的贡献次数">
        ${yrs.map(([y, n]) => `<li><span>${y}</span><i style="width:${Math.max(0.6, (n / top) * 100).toFixed(1)}%"></i><b>${num(n)}</b></li>`).join('')}
      </ul>
    </div>
    ${F.contribMap(contrib)}
    <figcaption>
      <p class="hm-legend" aria-label="颜色分档">${c.bins.map((s, lv) => `<span>${F.contribKey(lv)}${esc(s)}</span>`).join('')}</p>
      <p>${esc(c.note)} ${yrs.length ? `年度条形图里，${thisYear} 年的数字算到 ${contrib.to}。` : ''}来源：${a('github.com/Appointat', C.L.github)}。</p>
    </figcaption>
  </figure>`;
};

const projectsHtml = () => {
  const p = C.projects;
  return `
<section id="${p.id}">${secHead(p)}
  ${contribHtml(p.contrib)}
  <p class="fig-k list-k"><b>${esc(p.rowsK[0])}</b><span>${esc(p.rowsK[1])}</span></p>
  <ul class="proj">
    ${p.rows.map((r) => `
    <li>
      <div class="proj-name">${a(r.name, r.href)}<span>${esc(r.what)}</span></div>
      <p class="proj-role">${rich(r.role)}</p>
      ${tagDots(r.tags)}
    </li>`).join('')}
  </ul>
  <p class="docs"><b>${esc(p.docs.k)}</b>${p.docs.items.map(([s, h]) => a(s, h)).join('<span aria-hidden="true"> · </span>')}</p>
</section>`;
};

const writingHtml = () => {
  const w = C.writing;
  return `
<section id="${w.id}">${secHead(w)}
  <ol class="posts">
    ${w.posts.map((p) => `
    <li class="t-${p.theme}">
      <p class="post-meta"><time>${p.date}</time><span class="tag t-${p.theme}">${esc(C.themeNames[p.theme])}</span><span class="acct">公众号「${esc(p.acct)}」</span></p>
      <div>
        <p class="post-gist">${esc(p.gist)}</p>
        <p class="post-title">${a(p.title, p.href)}</p>
        <p class="post-more">${rich(p.more)}</p>
      </div>
    </li>`).join('')}
  </ol>
</section>`;
};

const backgroundHtml = () => {
  const b = C.background;
  return `
<section id="${b.id}">${secHead(b)}
  <div class="bg-cols">
    ${b.cols.map((c) => `<div><h3>${esc(c.k)}</h3><ul>${c.items.map((i) => `<li>${rich(i)}</li>`).join('')}</ul></div>`).join('\n    ')}
  </div>
</section>`;
};

/* ---------- 页面 ---------- */

const halves = [[C.scales, ...C.themes, C.rsi], [C.timeline, C.projects, C.writing, C.background]];
const favicon = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#111318"/><circle cx="12" cy="16" r="5" fill="#3d7bff"/><circle cx="21" cy="16" r="5" fill="#ff5a3a"/></svg>')}`;

// 指向时间线里的一条，盘上只亮对应的隆起；指向隆起，时间线里只亮对应的一条。
const hoverCss = `@media (hover: hover) {\n${F.orbitItems(C.timeline).map((i) => `#path:has(.tl-i[data-n="${i.n}"]:hover) .o-hill:not(.o-h${i.n}) { opacity: .16; } #path:has(.o-h${i.n}:hover) .tl-i:not([data-n="${i.n}"]) { opacity: .22; }`).join('\n')}\n}`;

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.site.title)}</title>
<meta name="description" content="${esc(C.site.description)}">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="${C.site.url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_CN">
<meta property="og:url" content="${C.site.url}">
<meta property="og:title" content="${esc(C.site.title)}">
<meta property="og:description" content="${esc(C.site.description)}">
<meta property="og:image" content="${C.site.url}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(C.site.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${favicon}">
<style>
${css}
${hoverCss}
</style>
<noscript><style>.grain, .ro, .hero-fig figcaption > p { display: none; } .o-fill { fill: var(--accent); fill-opacity: .16; }</style></noscript>
</head>
<body>
<a class="skip" href="#main">跳到正文</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="#top">${esc(C.site.name)}</a>
    <nav aria-label="本页目录">${C.parts.map((p, i) => `<span class="nav-part"><a class="nav-k" href="#${p.id}">${esc(p.name)}</a>${halves[i].map((s) => `<a href="#${s.id}">${esc(s.nav)}</a>`).join('')}</span>`).join('')}</nav>
    <label class="motion"><input type="checkbox" id="still"><span>暂停动画</span></label>
    <a class="gh" href="${C.L.github}" target="_blank" rel="noopener">GitHub</a>
  </div>
</header>
<main id="main" class="wrap">
${heroHtml()}
${partHtml(C.parts[0], halves[0])}
${scalesHtml()}
${C.themes.map(themeHtml).join('\n')}
${rsiHtml()}
${partHtml(C.parts[1], halves[1])}
${timelineHtml()}
${projectsHtml()}
${writingHtml()}
${backgroundHtml()}
</main>
<footer class="foot">
  <div class="wrap">
    <p>${a('github.com/Appointat', C.L.github)}</p>
    <p>本页的内容全部来自公开的 GitHub profile、公开文章和公开仓库。更新于 ${C.site.updated}。</p>
  </div>
</footer>
<script>
${grainJs}
</script>
</body>
</html>
`;

writeFileSync(join(root, 'index.html'), html);
console.log(`index.html  ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
