# personal-site

Appointat 的个人网站。一个静态页面，没有运行时依赖，也不发任何外部请求。

## 打开

直接用浏览器打开 `index.html`：

```bash
open index.html
```

## 改内容

1. 改 `src/content.mjs`（文字和数据）、`src/figures.mjs`（SVG 图）、`src/scenes.mjs`（颗粒图的外壳和标签）、`src/grain/*.js`（颗粒图的画法）或 `src/styles.css`（样式）。
2. 运行 `node build.mjs`。它重新生成 `index.html`。

`index.html` 是生成物，不要手改。

## 更新 GitHub 贡献热图

热图的数据在 `src/contrib.json`。构建时不联网，所以数据不会自己更新。要更新时：

```sh
node scripts/fetch-contrib.mjs   # 取公开的贡献日历，重写 src/contrib.json
node build.mjs
```

## 截图和检查

`scripts/shoot.mjs` 用 Playwright 的 headless shell 在 1440、820、390 px 三个宽度截图，并检查四件事：页面有没有横向溢出，图里的文字有没有出界，图里的文字有没有互相重叠，颗粒图的画布有没有画出来。

```bash
cd scripts && npm i --no-save playwright
node shoot.mjs "$PWD/../index.html" "$PWD/../shots"        # 浅色
node shoot.mjs "$PWD/../index.html" "$PWD/../shots" dark   # 深色
```

如果 Playwright 的版本和本机缓存的浏览器对不上，用 `HEADLESS_SHELL=<chrome-headless-shell 的路径>` 指定已有的 headless shell。

## 更新分享预览图

`og.png` 是分享链接时显示的图。改了首屏的标题或时间线的数据后，重新生成它（需要 Playwright，见上一节）：

```bash
node scripts/og.mjs
```

## 内容来源

只用公开的材料：GitHub profile README、公开文章、公开仓库、公开的 GitHub 贡献日历。「官方博客」一节的小字是作者自己加的。决定和理由见 `DECISIONS.md`。
