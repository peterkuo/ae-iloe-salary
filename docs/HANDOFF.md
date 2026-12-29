# ae-iloe-salary 接手紀錄

## 專案定位與地區標記
- **產品名稱**：UAE Salary Split & ILOE（阿聯酋薪資結構與 ILOE 失業險）
- **Slug / Repo**：`ae-iloe-salary` / `peterkuo/ae-iloe-salary`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`AE`**（`index.html` 標註 `data-region="AE"`，公開清單標記 `data-region="AE"`）。
- **語系政策**：Beta 期產品內文 UI 提供雙語 `ar`（含完整 RTL 鏡像與 `\u2066...\u2069` 數字隔離）+ `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱與地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 核心功能與雙導流規範
- **薪資結構拆解（`calc.js`）**：支援 `% Split` 與 `Exact AED` 雙模式，以整數 `fils`（`1 AED = 100 fils`）確保 `Basic + Housing + Transport === Gross` 零尾差守恆。
- **強制 ILOE 失業險（聯邦第 13/2022 號法令）**：依月基本薪判斷 **Category A**（`≤ 16,000 AED` → `AED 5/月`，賠付上限 `AED 10,000/月`）或 **Category B**（`> 16,000 AED` → `AED 10/月`，賠付上限 `AED 20,000/月`），提供 5% UAE VAT 可選開關與距門檻餘額提示。
- **End-of-Service (EOS) 遣散費（聯邦第 33/2021 號法第 51 條）**：僅計入基本薪（含未滿 1 年 `0 AED`、前 5 年 `21 天/年`、5 年後 `30 天/年`、30 日月基數與 24 個月基本薪上限），支援年資／月數或 `Date.UTC` 精確起迄日與無薪假天數扣除，並內建 `40% / 50% / 60% / 70%` Basic 比例對 EOS 與 ILOE 分級影響對照表。
- **0% 個人所得稅比較 & A4 列印表單**：對比自訂基準所得稅率之年省稅額；`@media print` 直接輸出 A4 摘要表單。
- **法規元資料 `LAW_META` & 跨年度黃條（R130）**：`calc.js` 導出 `LAW_META`（`region: 'AE'`, `taxYear: '2025-2026'`, `reviewDue: '2026-12-31'`），逾 `reviewDue` 顯示低調黃條但仍維持開放試算；結果區與「？」均齊備免責三要素。
- **雙導流按鈕（R110 + R053）**：`#moreApps` 僅置於「？」彈窗底部；`#share` 依個人薪資試算收於「？」彈窗頂端；`#language` 收折於「？」頂端維持手機 `<header>` `44px` 單行。

## 獨立唯讀「評審團 2.1」出廠評分
- **第 1 輪**：`87 / 100`（發現 1 項桌機 `#mobileHeroStrip` 層疊覆寫 P1、2 項排版／RTL 微瑕 P2）
- **第 2 輪複驗**：**`93 / 100`（零 P0／零 P1，通過出廠 90+ 精品線）**
  - 合規底線：R105 / R110 / R099 / R053 / R127 / R130 / R170 / R203 全數 **Pass**。
  - 修繕後已併入最後 2 項 P2 優化（桌機 `.right-col` 無內捲截斷、輸入框編輯清空不提前補回 `0`）並重跑全套硬防線。

## 公開清單 18 語系一句話自然簡介草稿（R040）
- `en`: Break down UAE salary packages (Basic vs allowances), estimate MOHRE EOS gratuity, check mandatory ILOE (AED 5/10), and compare 0% PIT offline.
- `zh-TW`: 拆解阿聯酋薪資底薪與津貼比例對 EOS 遣散費之影響，計算強制 ILOE 失業險與 0% 個人所得稅差異。
- `zh-CN`: 拆解阿联酋薪资底薪与津贴比例对 EOS 遣散费的影响，计算强制 ILOE 失业险与 0% 个人所得税差异。
- `ja`: UAE の基本給と手当の比率が退職金（EOS）に与える影響、義務的 ILOE 失業保険（AED 5/10）、所得税 0% との差額をオフライン試算。
- `ko`: UAE 급여(기본급·수당 비율)에 따른 퇴직금(EOS), 의무 ILOE 실업보험(AED 5/10), 0% 소득세 효과를 오프라인으로 계산합니다.
- `es`: Desglosa tu salario en EAU (básico vs. subsidios), calcula la gratificación EOS, el seguro obligatorio ILOE y el ahorro del 0 % IRPF sin conexión.
- `pt`: Detalhe seu salário nos EAU (básico vs. auxílios), estime a gratificação EOS, o seguro obrigatório ILOE e a economia com 0% de IR offline.
- `fr`: Décomposez le salaire aux Émirats (base vs indemnités), estimez l’indemnité EOS, l’assurance ILOE obligatoire et l’économie d’impôt à 0 %.
- `de`: Berechnen Sie VAE-Gehaltsaufteilung (Grundgehalt vs. Zulagen), EOS-Abfindung, Pflichtversicherung ILOE (5/10 AED) und 0 % Einkommensteuer offline.
- `it`: Scomponi lo stipendio negli EAU (base vs indennità), stima la liquidazione EOS, l’assicurazione ILOE obbligatoria e il risparmio con 0% IRPEF offline.
- `ru`: Разбивка зарплаты в ОАЭ (оклад и надбавки), расчёт выходного пособия EOS, обязательной страховки ILOE и экономии при 0% НДФЛ офлайн.
- `tr`: BAE maaş dağılımını (temel maaş ve ödenekler), kıdem tazminatı EOS’u, zorunlu ILOE sigortasını ve %0 gelir vergisi avantajını çevrimdışı hesaplayın.
- `ar`: احسب توزيع راتبك بالإمارات وأثر نسبة الأساسي على مكافأة نهاية الخدمة وقسط تأمين ILOE الإلزامي وميزة 0% ضريبة دون اتصال.
- `hi`: UAE वेतन विभाजन (बेसिक बनाम भत्ते), EOS ग्रेच्युटी, अनिवार्य ILOE बीमा (AED 5/10) और 0% आयकर बचत की ऑफ़लाइन गणना करें।
- `bn`: UAE বেতনের মূল ও ভাতা বিভাজন, EOS গ্র্যাচুইটি, বাধ্যতামূলক ILOE বিমা (AED 5/10) এবং 0% আয়কর সুবিধা অফলাইনে হিসাব করুন।
- `id`: Hitung rincian gaji UEA (pokok vs tunjangan), pesangon EOS, asuransi wajib ILOE (AED 5/10), dan perbandingan pajak 0% secara luring.
- `vi`: Tính cơ cấu lương UAE (lương cơ bản và phụ cấp), trợ cấp thôi việc EOS, bảo hiểm thất nghiệp ILOE (5/10 AED) và lợi thế 0% thuế TNCN ngoại tuyến.
- `th`: คำนวณสัดส่วนเงินเดือนใน UAE (ฐานเงินเดือนและเบี้ยเลี้ยง), เงินชดเชย EOS, ประกันว่างงาน ILOE (5/10 AED) และความต่างภาษี 0% แบบออฟไลน์

## 本機預覽、測試與共用庫品質閘門指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ae-iloe-salary --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ae-iloe-salary
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已完成 `main` 分支乾淨本機提交（`v001 · Beta`）。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/ae-iloe-salary`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="AE"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/ae-iloe-salary/`
- **Local 測試清單**：已透過 `catalog.mjs --add ae-iloe-salary "UAE Salary Split & ILOE"` 登記。

## 已知限制與下一步
- 摘除 `Beta` 轉正式版前需補齊全 18 語系 UI（`locales.js`）與 5 角色黑盒假人驗貨（Persona QA）。
- 待 GH 發布員排隊建倉、推送、啟用 Pages 並投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-28T02:16:18.967Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ae-iloe-salary（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ae-iloe-salary/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ae-iloe-salary --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 手機點按範圍

保留次要按鈕外觀，調整 44px 點按範圍與間距。回歸時實際展開收合區，檢查中心與四向邊緣是否命中同一按鈕，並測試離線檔。
