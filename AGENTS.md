# ae-iloe-salary 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案分類與語系政策
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 代碼 `AE`（United Arab Emirates），於 `index.html` 標記 `data-region="AE"`。
- **語系政策**：Beta 期產品 UI 採雙語 `[ar, en]`（瀏覽器首選非支援語系時一律回退 `en`）；`tools/directory-names.json` 已填齊 18 語系簡短名稱與地區標示。摘除 `Beta` 轉正式版前，依 `../webapp-kit/languages.md` 補齊全 18 語系 UI 與 Persona QA。
- **法規常數**：`calc.js` 導出標準 `LAW_META`（`region: 'AE'`、`taxYear`、`effectiveFrom`、`reviewDue`、`authority`、`officialUrl`），過 `reviewDue` 自動顯示低調黃條提醒並保持開放試算。
- **精算與時間基準**：所有金額採整數 fils（`1 AED = 100 fils`）零尾差守恆運算；起迄天期採 `Date.UTC()` 計算免疫 DST 誤差。
- **雙導流**：`#moreApps` 固定置於「？」彈窗底部；本工具屬純個人試算，`#share` 依 R053 置於「？」彈窗頂端。

## 共同開發規範
- 每次施工先依共用開工流程檢查規範更新，按順序查本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 與 Git 工作區。
- 編輯前先用 `../webapp-kit/tools/lock.mjs` 取鎖；預覽前跑 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs ae-iloe-salary --strict` 與 `node ../webapp-kit/tools/stability-smoke.mjs ae-iloe-salary`。
- 請勿在開發分支直接執行 `gh repo create` 或卡在 `gh-throttle.mjs` 冷卻；新 App 首發本機提交並歸檔交由「GH 發布員」單線發布。
