# Financial Freedom Dashboard

单文件个人资产管理页面，适配手机浏览器。当前版本可以直接部署到 GitHub Pages，并预留 Google Sheets + Google Apps Script 在线读写接口。

## 当前结构

- `docs/index.html`：GitHub Pages 发布入口。
- `index.html`：本地打开入口，内容与 `docs/index.html` 同步。
- `apps-script/Code.gs`：Google Apps Script Web App 接口模板。

## 本地使用

直接打开：

```text
index.html
```

数据保存在当前浏览器的 `localStorage.financialFreedomApp`。

## GitHub Pages 部署

1. 新建 GitHub 仓库，例如 `financial-freedom-dashboard`。
2. 上传整个项目，至少包含：
   - `docs/index.html`
   - `docs/.nojekyll`
   - `apps-script/Code.gs`
   - `README.md`
3. 在 GitHub 仓库进入 `Settings -> Pages`。
4. Source 选择 `Deploy from a branch`。
5. Branch 选择 `main`，Folder 选择 `/docs`。
6. 保存后等待 Pages 生成网址。

## Google Sheets 表格

新建一个 Google Sheet，用作在线账本。Apps Script 第一次保存时会自动创建这些 sheet：

- `Snapshots`
- `Deposits`
- `DailyInvestments`
- `FixedAssets`
- `FixedAssetHistory`
- `SocialSecurityHistory`

## Google Apps Script 部署

1. 打开 Google Sheet。
2. 进入 `扩展程序 -> Apps Script`。
3. 把 `apps-script/Code.gs` 的内容复制进去。
4. 把第一行 `SPREADSHEET_ID` 改成你的 Google Sheet ID。
5. 点击 `部署 -> 新建部署`。
6. 类型选择 `Web 应用`。
7. Execute as 选择 `Me`。
8. Who has access 选择你自己需要的访问范围。
9. 部署后复制 Web App URL。
10. 打开网页 `设置 -> Apps Script Web App URL`，粘贴 URL 并保存。

## 同步方式

- `同步到 Google Sheets`：把当前浏览器里的完整状态写入 Google Sheet。
- `从 Google Sheets 读取`：读取 Google Sheet 最新快照并覆盖当前浏览器本地数据。

同步前建议先在设置页点 `导出JSON备份`。

## 图表

页面通过 Chart.js CDN 渲染总览进度图。离线打开时图表可能不显示，但页面核心记录功能不受影响。

## 口径提醒

- IBKR A/B/C 是 `$500K / $1M` 投资目标口径。
- Schwab 不并入 IBKR 目标。
- 国内 B/C 基金不并入 IBKR 目标。
- 固定资产只用于 A8 总资产。
- 社保不并入投资资产，默认不计入 A8。
- 模型资产已删除，不允许出现在固定资产模块。
