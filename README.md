# personal-site

Appointat 的个人网站。一个静态页面，没有运行时依赖，也不发任何外部请求。

## 打开

直接用浏览器打开 `index.html`：

```bash
open index.html
```

## 改内容

1. 改 `src/content.mjs`（文字和数据）、`src/figures.mjs`（SVG 图）或 `src/styles.css`（样式）。
2. 运行 `node build.mjs`。它重新生成 `index.html`。

`index.html` 是生成物，不要手改。

## 截图和检查

`scripts/shoot.mjs` 用 Playwright 的 headless shell 在 1440、820、390 px 三个宽度截图，并检查三件事：页面有没有横向溢出，SVG 里的文字有没有出界，SVG 里的文字有没有互相重叠。

```bash
cd scripts && npm i --no-save playwright
node shoot.mjs "$PWD/../index.html" "$PWD/../shots"        # 浅色
node shoot.mjs "$PWD/../index.html" "$PWD/../shots" dark   # 深色
```

如果 Playwright 的版本和本机缓存的浏览器对不上，用 `HEADLESS_SHELL=<chrome-headless-shell 的路径>` 指定已有的 headless shell。

## 内容来源

只用公开的材料：GitHub profile README、公开文章、公开仓库。决定和理由见 `DECISIONS.md`。
