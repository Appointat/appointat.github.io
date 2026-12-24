// 生成分享链接时的预览图 og.png（1200 × 630）。标题和轨迹盘取自同一份数据和样式。
// 用法：node scripts/og.mjs（需要 Playwright，见 README 的「截图和检查」）
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as C from '../src/content.mjs';
import * as F from '../src/figures.mjs';
import { scenes as G, grainJs } from '../src/scenes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src/styles.css'), 'utf8');
const h1 = C.hero.h1.map(([s, th]) => (th ? `<span class="t-${th}">${F.esc(s)}</span>` : F.esc(s))).join('');
const disc = F.orbit(C.timeline);
const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>${css}
  body { width: 1200px; height: 630px; padding: 56px 64px; overflow: hidden; position: relative; }
  .eyebrow { font-size: 20px; }
  h1 { font-size: 76px; margin: 0; position: absolute; left: 64px; bottom: 60px; width: 480px; }
  .disc { position: absolute; right: 24px; top: 120px; width: 690px; }
  .disc svg { width: 100%; height: auto; display: block; }
</style><p class="eyebrow">${F.esc(C.hero.eyebrow)}</p><h1>${h1}</h1><div class="disc">${G.orbit(disc)}${disc.svg}</div><script>${grainJs}</script></html>`;

const browser = await chromium.launch({ headless: true, executablePath: process.env.HEADLESS_SHELL || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', reducedMotion: 'reduce' });
await page.setContent(html);
await page.waitForTimeout(600); // 等画布画完
await page.screenshot({ path: join(root, 'og.png') });
await browser.close();
console.log('og.png  1200 × 630');
