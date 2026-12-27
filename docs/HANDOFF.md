# 專案交接（personal-color）

## 目標與使用情境
打造 **Personal Color（四季個人色彩本機自我測評）** 獨立靜態 Web App，鎖定 80/20 純淨核心：
- 100% 純本機隱私（前鏡頭與自拍照絕不上傳，亦絕不寫入 `localStorage`）。
- 支援開箱即玩內建中性素顏示意模型、前鏡頭即時預覽＋定格比對、匯入本機照片（含拖曳與縮放／亮度微調）。
- 四季（春暖亮／夏冷柔／秋暖深／冬冷豔）各 8 色精選領口色布框、雙季 PK 左右分割對比、金／銀／金銀並排飾品框。
- 5 題自然光膚色／瞳色／血管／白衣／曬後反應引導測評，計算四季匹配度與冷暖傾向。
- 本機 Canvas 即時生成 **1080×1350（4:5 貼文）** 與 **1080×1920（9:16 限動）** 命定色票與避雷色卡 PNG（預設不嵌人像，可自主勾選嵌入）。

## 使用者已確認的偏好、專案例外及原因
- 使用者當次明確全權授權一條龍實作、測試驗收、本機 Git 提交、建立公開儲存庫 `peterkuo/personal-color`、部署 GitHub Pages、同步 Local 清單與公開清單 `webApps`，並標記 `v001 · Beta`。
- **Beta 語系例外**：UI 先精雕 `en` 與 `zh-TW` 兩套完整語系，其餘語系自動回退英文；`tools/directory-names.json` 18 語系顯示名稱已全數填妥。
- **分享鍵歸類（R053）**：屬互動測評／成果色卡型，主頁頂列與色卡區皆提供分享按鈕。
- **離線封存例外**：`tools/history.mjs` 放行 R042 唯一外部原生 `target="_blank"` 連結 `https://peterkuo.github.io/webApps/`，維持其他所有外部資源禁止。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `palettes.js` / `app.js`：核心介面、設計 Token、色彩資料與 5 題測評邏輯、Canvas 領口色布與 PNG 色卡生成器。
- `locales.js`：完整 `en` 與 `zh-TW` 雙語字典。
- `version.js`：`const RELEASE = 'v003';`（頁首以純文字顯示 `v003 · Beta by TaiOne`）。
- `site.js` / `sw.js` / `download.js` / `versions.js`：`webapp-kit` 標準 SW 雙軌更新快取（瀏覽器自動查版、主畫面手動更新）、離線單檔下載與歷史版本檢視。
- `localStorage` 僅保存語言 (`personal-color.language`) 與非影像偏好／測評／收藏 (`personal-color.state.v1`，帶 `schemaVersion: 1` 與 `try/catch` 安全包裝)。

## 單檔離線版產生與驗收、授權和素材來源
- 以 `node tools/prepare-preview.mjs` 產生 `offline.html`，內含完整 `LICENSE`（MIT · TaiOne）。
- 所有圖示（`tools/icons.mjs` 產製 180/192/512 PNG）、示意人像、色布、飾品光影皆為原創程式繪製，零第三方套件與零 CDN 依賴。

## 本次更新的通用偏好與範本同步狀態
- 已遵循 2026-12 現行 `webapp-kit/AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md`（R034 粗體分段、R042 純文字 `by TaiOne` 與說明底部公開清單連結、R053 分享鍵歸類、Beta 標記、安全區 `--top-gap`、Zero CDN Drift）。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- 發布步驟將同步更新並回填此狀態（見本次回覆摘要與 `.coordination.local` 回條）。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/personal-color`（Public）
- 分支 / Pages 來源：`main` 根目錄 `/`
- 正式站：`https://peterkuo.github.io/personal-color/`

## 統計、搜尋驗證及索引狀態
- GoatCounter 端點：`https://taione.goatcounter.com/count`，固定路徑 `/personal-color/`（僅限正式站連線載入，已由 `verify.mjs` 單元測試驗證隔離本機與私人參數）。
- Google Search Console：尚未申請（待日後需要時個別設定）。

## 已測項目與結果、實機待測項目
- **v003 修繕摘要（2026-12-27 Wave 3 煙霧測試修復）**：
  - `style.css`：於 `@media (max-width: 880px)` 將 `.stage-column` 由 `position: sticky` 改回 `position: static`，並於 `(max-width: 880px) and (min-height: 600px)` 採不重疊雙區垂直分割（鏡面固定上方、`.panel-column` 獨立捲動），徹底消除 `button.season-btn`／`#btnPrevSwatch`／`#btnNextSwatch`／`button.swatch-tile` 捲到底部被 `section.stage-column` 遮擋，同時保留捲動選色時鏡面常駐視線內的體驗；重建 `offline.html`（`v003`）。
  - 已測（v003）：`stability-lint` **0 error / 6 warn**、`node --test tools/verify.mjs` **12/12 PASS**、`stability-smoke` **8/8 gates PASS**。
- **v002 修繕摘要（依 `docs/REVIEW.md`）**：
  1. 打通「並排對比（原 Split PK → Split Compare / 並排對比）」色票連動與四季 8 槽位同色系對齊，點色票與 `‹`/`›`/方向鍵皆同步更新左右畫布與色號讀數／複製內容；並補上領口微弱反光質感。
  2. 修正手機版（`<= 880px`）單手試色看不到臉的問題：舞台改為頂部精簡黏著鏡面（`height: min(35dvh, 268px)`）與 44px 拇指熱區（R100），捲動色票與測評時人像常駐視線內。
  3. 修正匯出 PNG 色卡勾選嵌入人像時把 `#chkGuide` 虛線框／並排線印進去的穿幫 Bug，並新增「優先印出我收藏的色布（含 ♥ 標記）」選項打通收藏→色卡閉環。
  4. 落實試色頁 80/20 減法（移除重複 `#ctaToQuiz`、`#btnAutoCycle`、重複垂直位置滑桿與手機過寬隱私膠囊）、將 `#btnUndoFav` 就近移回 `.favorites-block` 緊鄰 `#btnClearFavs`（R099）、`#toast` 升級 `popover="manual"` Top Layer（R098），並在 5 題測評第 2／4 題內嵌金銀與白布即時舞台快捷鍵、同分時提供一鍵並排對比前兩季。
- 已測（v002）：`node --check` 通過；`node tools/prepare-preview.mjs` 產製 `v002` 與 `offline.html`；`node --test tools/verify.mjs` **12/12 PASS**；`stability-lint` **0 error / 0 warn**；`stability-smoke` **5/5 gates PASS**。
- 實機待測：iPhone Safari / Android Chrome 前鏡頭即時權限與幀率、實機瀏海與動態島頂端留白、原生 `navigator.share({ files })` 直接分享至 IG/Threads、主畫面獨立視窗安裝與離線重開。

## 已知限制與下一步
- 前鏡頭需要 HTTPS 或 `localhost`（區網 HTTP 預覽需改用本機照片匯入）。
- 建議使用者試玩後微調的方向：
  1. 依真人自拍實測調整領口色布高度／透明度與臉部橢圓導引框大小。
  2. 評估是否擴充「12 季細分」（如亮春/暖春、冷冬/深冬）與色布明度／彩度微調滑桿。
  3. 轉正（移除 Beta）前補齊完整 18 語系 UI 翻譯與實機相機驗收。
