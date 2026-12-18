// 取公开的 GitHub 贡献日历，写进 src/contrib.json。构建时不联网，只读这个文件。
// 用法：node scripts/fetch-contrib.mjs
// 数据来自不登录也能看到的页面，所以只包含 profile 上公开显示的贡献。
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const USER = 'Appointat';
const FIRST_YEAR = 2022;
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const get = async (query = '') => {
  const res = await fetch(`https://github.com/users/${USER}/contributions${query}`, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
};
const total = (html) => {
  const m = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?/);
  if (!m) throw new Error('找不到总数，页面结构可能变了');
  return +m[1].replace(/,/g, '');
};

const html = await get();
const tips = {};
for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) tips[m[1]] = m[2];
const days = [];
for (const m of html.matchAll(/data-date="([^"]+)" id="([^"]+)" data-level="\d"/g)) {
  const tip = tips[m[2]] ?? '';
  days.push([m[1], /^No /.test(tip) ? 0 : parseInt(tip.replace(/,/g, ''), 10)]);
}
days.sort((a, b) => (a[0] < b[0] ? -1 : 1));
const sum = days.reduce((s, d) => s + d[1], 0);
if (!days.length || days.some((d) => Number.isNaN(d[1])) || sum !== total(html)) throw new Error(`解析结果对不上：${days.length} 天，合计 ${sum}，页面写的是 ${total(html)}`);

const thisYear = +days.at(-1)[0].slice(0, 4);
const years = {};
for (let y = FIRST_YEAR; y <= thisYear; y++) years[y] = total(await get(`?from=${y}-01-01&to=${y}-12-31`));

const out = { user: USER, from: days[0][0], to: days.at(-1)[0], total: sum, years, counts: days.map((d) => d[1]) };
writeFileSync(join(root, 'src/contrib.json'), JSON.stringify(out) + '\n');
console.log(`src/contrib.json  ${out.from} → ${out.to}  ${days.length} 天  合计 ${sum}`, years);
