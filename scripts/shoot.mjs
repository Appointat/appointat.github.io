// 用法：node shoot.mjs <index.html 的绝对路径> <输出目录> [dark]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [file, out, scheme = 'light'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.HEADLESS_SHELL || undefined }); // Playwright 的 headless 模式用 chromium-headless-shell
console.log('browser', browser.version());
for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844], ['tablet', 820, 1100]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: name === 'mobile' ? 2 : 1, colorScheme: scheme, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('file://' + file);
  // 画布滚动到才画：先走一遍全页
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  for (let y = 0, H = await page.evaluate(() => document.documentElement.scrollHeight); y < H; y += height * 0.8) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(90); }
  await page.evaluate(() => scrollTo(0, 0));
  const report = await page.evaluate(() => {
    const r = { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, wide: [], svg: [] };
    for (const el of document.querySelectorAll('body *')) {
      const b = el.getBoundingClientRect();
      if (b.width && (b.right > window.innerWidth + 0.5 || b.left < -0.5) && !el.closest('svg') && getComputedStyle(el).position !== 'absolute') r.wide.push(el.tagName + '.' + el.className + ' ' + Math.round(b.left) + '..' + Math.round(b.right));
    }
    for (const svg of document.querySelectorAll('svg.fig')) {
      if (!svg.getBoundingClientRect().width) continue;
      const vb = svg.viewBox.baseVal, name = svg.getAttribute('aria-label').slice(0, 14);
      const ts = [...svg.querySelectorAll('text')].map((t) => ({ s: t.textContent, b: t.getBBox() }));
      const scale = svg.getBoundingClientRect().width / vb.width;
      let minPx = 99;
      for (const { s, b } of ts) {
        minPx = Math.min(minPx, parseFloat(getComputedStyle(svg.querySelector('text')).fontSize) * scale);
        if (b.x < -0.5 || b.y < -0.5 || b.x + b.width > vb.width + 0.5 || b.y + b.height > vb.height + 0.5) r.svg.push(`${name}: 出界「${s}」 x=${b.x.toFixed(0)}..${(b.x + b.width).toFixed(0)} / ${vb.width}`);
      }
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const a = ts[i].b, c = ts[j].b;
        const ox = Math.min(a.x + a.width, c.x + c.width) - Math.max(a.x, c.x), oy = Math.min(a.y + a.height, c.y + c.height) - Math.max(a.y, c.y);
        if (ox > 1 && oy > 3) r.svg.push(`${name}: 重叠「${ts[i].s}」×「${ts[j].s}」 (${ox.toFixed(0)}×${oy.toFixed(0)})`);
      }
      // 文字和方框边线：文字不能越出它所在的方框
      const rects = [...svg.querySelectorAll('rect')].map((q) => q.getBBox());
      for (const { s, b } of ts) for (const q of rects) {
        const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        const inside = cx > q.x && cx < q.x + q.width && cy > q.y && cy < q.y + q.height;
        if (inside && q.width < vb.width * 0.9 && !svg.classList.contains('fig-tl') && (b.x < q.x + 2 || b.x + b.width > q.x + q.width - 2)) r.svg.push(`${name}: 文字越框「${s}」 ${b.x.toFixed(0)}..${(b.x + b.width).toFixed(0)} 框 ${q.x.toFixed(0)}..${(q.x + q.width).toFixed(0)}`);
      }
      r.svg.push(`${name}: 缩放 ${scale.toFixed(2)}，最小字号约 ${(11.5 * scale).toFixed(1)}px`);
    }
    // 颗粒图上的文字：不越出页面，不互相重叠
    for (const el of document.querySelectorAll('.grain')) {
      const bs = [...el.querySelectorAll('.lb')].filter((q) => +getComputedStyle(q).opacity > 0).map((q) => ({ s: q.textContent, b: q.getBoundingClientRect() })), name = '颗粒图 ' + el.dataset.g;
      const host = (el.closest('.claim-fig, figure') ?? el).getBoundingClientRect();
      for (const { s, b } of bs) if (b.left < host.left - 1 || b.right > host.right + 1) r.svg.push(`${name}: 出界「${s}」 ${b.left.toFixed(0)}..${b.right.toFixed(0)} / ${host.left.toFixed(0)}..${host.right.toFixed(0)}`);
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i].b, c = bs[j].b, ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (ox > 1 && oy > 3) r.svg.push(`${name}: 重叠「${bs[i].s}」×「${bs[j].s}」 (${ox.toFixed(0)}×${oy.toFixed(0)})`); }
      const cv = el.querySelector('canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4 * 97) n += d[i] ? 1 : 0;
      if (!n) r.svg.push(`${name}: 画布是空的`);
    }
    return r;
  });
  console.log(`\n== ${name} ${width}px  scrollWidth=${report.scrollW} innerWidth=${report.innerW} ${report.scrollW > report.innerW ? '!! 横向溢出' : 'OK'}`);
  if (report.wide.length) console.log('  超宽元素:', report.wide.slice(0, 8));
  report.svg.forEach((l) => console.log('  ' + l));
  if (errs.length) console.log('  console errors:', errs);
  await page.screenshot({ path: `${out}/${name}-${scheme}-full.png`, fullPage: true });
  if (name === 'desktop') {
    await page.locator('.orbit-fig').screenshot({ path: `${out}/${name}-${scheme}-orbit.png` });
    const figs = page.locator('.claim-fig');
    for (let i = 0; i < await figs.count(); i++) await figs.nth(i).screenshot({ path: `${out}/${name}-${scheme}-fig-${String(i + 1).padStart(2, '0')}.png` });
  }
  if (name !== 'tablet') {
    await page.addStyleTag({ content: '.top{position:static!important}' }); // 分节截图时不让吸顶栏盖住内容
    const ids = ['top', 'scales', 'memory', 'agents', 'rsi', 'path', 'oss', 'writing', 'background'];
    for (const id of ids) await page.locator('#' + id).screenshot({ path: `${out}/${name}-${scheme}-${id}.png` });
  }
  if (name === 'mobile') {
    const figs = page.locator('.claim-fig');
    for (let i = 0; i < await figs.count(); i++) await figs.nth(i).screenshot({ path: `${out}/${name}-${scheme}-fig-${String(i + 1).padStart(2, '0')}.png` });
    await page.locator('.orbit-fig').screenshot({ path: `${out}/${name}-${scheme}-orbit.png` });
    await page.locator('.small-claims').screenshot({ path: `${out}/${name}-${scheme}-rsi-small.png` });
  }
  await ctx.close();
}
await browser.close();
