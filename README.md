# Plain Gemini — Gemini 網頁省電與流暢化腳本

> 消除 `gemini.google.com` 閒置 GPU/CPU 動畫耗電、隱藏高耗能光暈與毛玻璃裝飾、加速側邊欄開關、優化長對話 DOM 效能，讓筆電不再發燙掉電，同時完整保留所有功能。

---

## 為什麼 Gemini 網頁這麼耗電？

透過 Chrome DevTools Performance Trace 實測分析，Gemini 網頁耗電與卡頓主要來自以下原因：

1. **閒置時仍以 70+ FPS 持續空轉重繪**
   即使頁面完全靜止且沒有生成回覆，背景仍存在多個無限循環的 CSS 動畫（`nl-bg-blob`、`nl-fg-blob`、`gradient-strip` 與隱藏的 `mat-progress-spinner`）。其中對 `border-radius` 與大面積 `filter: blur(146px)` 進行補間動畫會迫使 Blink 主執行緒每幀進行 `UpdateLayoutTree`、`Layerize` 與 `Paint`。
2. **大面積毛玻璃（`backdrop-filter`）與環境光暈圖層**
   對話區與首頁存在全螢幕尺寸的 `.lm-glow`（`mask-image` + 漸層變數動畫）、`.blur-bg`（`backdrop-filter: blur(10px)`）與選單毛玻璃濾鏡，持續消耗 GPU 合成資源。
3. **側邊欄 Web Animations API（WAAPI）連續重排**
   側邊欄開關使用 Angular `@angular/animations`（底層呼叫 `Element.prototype.animate`）執行 `300ms` 寬度動畫，每次切換都會觸發連續 15+ 幀的全頁面排版回流與文字重新折行。
4. **多餘裝飾圖層與高頻遙測請求**
   每個按鈕內含 `.mat-ripple` 漣漪圖層（單頁常駐上百個節點），長對話未完整虛擬化，且互動時會頻繁向 `play.google.com/log` 發送遙測請求。

---

## 主要優化項目

- **徹底停用無用動畫與過渡**：
  - 全域停用 CSS `animation` 與 `transition`（僅對 `.cdk-overlay-container` 彈出選單與對話框保留 `0.001ms` 生命週期，確保選單可正常開啟與關閉）。
  - 攔截 `Element.prototype.animate` 將動畫時間歸零，並歸零側邊欄 CSS 運動變數，讓側邊欄開關在單幀內完成。
  - 覆寫串流回應淡入變數 `--animation-duration: 0ms`，文字即時呈現不閃爍。
- **隱藏高耗電裝飾（不影響功能）**：
  - 移除 `.nl-blob`、`.gradient-strip`、`.lm-glow`、`chat-loading-animation`、`.top-gradient`/`.bottom-gradient`、`.mat-ripple` 漣漪、進度條與底部 `hallucination-disclaimer`。
  - 以靜態輕量符號 `⋯` 取代轉圈 SVG 載入動畫（零無限 keyframes）。
  - 移除 `backdrop-filter`、`mix-blend-mode`、`blur-bg` 模糊與多層 `box-shadow`，改為簡潔的純色表面與細邊框，並**保留深色模式下 KaTeX 數學公式的反色濾鏡（`.katex-svg`）**。
- **介面微調與長對話 DOM 虛擬化**：
  - 抬高一般對話中的「問問 Gemini」輸入框（`padding-bottom: 48px`），並為輸入區底部補上純色遮罩，防止捲動文字透出；同步增加對話列表底部留白避免遮擋最後一則訊息。
  - 對視野外的歷史對話回合（排除全螢幕 Canvas 模式 `.mcp-pseudo-fullscreen-active-turn`）與側邊欄項目啟用 `content-visibility: auto` 與 `contain-intrinsic-size: auto`，大幅減少長對話捲動與排版負擔。
- **遙測抑制與分頁省電保護**：
  - 攔截發往 `play.google.com/log` 的 `navigator.sendBeacon` 與 `fetch` 請求，減少背景網路與序列化開銷。
  - 視窗拖曳縮放（`resize`）防抖與切換至背景分頁（`visibilitychange`）時強制暫停殘餘動畫。

---

## 安裝教學

### 步驟 1：安裝使用者腳本管理擴充功能

請先在瀏覽器安裝任一款支援 UserScript 的擴充功能：

- **Chrome / Edge / Brave / Arc**：[Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)
- **Firefox**：[Tampermonkey](https://addons.mozilla.org/firefox/addon/tampermonkey/) 或 [Violentmonkey](https://addons.mozilla.org/firefox/addon/violentmonkey/)

> **Chromium 核心瀏覽器注意（重要）**：
> 新版 Chrome / Edge 若未開啟權限，使用者腳本可能無法注入網頁。請前往 `chrome://extensions/`（或 `edge://extensions/`）：
> 1. 開啟右上角的 **「開發人員模式（Developer mode）」**，或
> 2. 點進 Tampermonkey 的「詳細資料」，確認已開啟 **「允許使用者腳本（Allow User Scripts）」**。

---

### 步驟 2：安裝 `gemini-power-saver.user.js`

#### 方法 A：透過 GitHub Raw 連結一鍵安裝（推薦）

將本專案上傳至 GitHub 後，直接點擊 Raw 檔案連結即可自動喚起 Tampermonkey 安裝畫面：

1. 在 GitHub 打開倉庫中的 `gemini-power-saver.user.js`。
2. 點擊檔案右上角的 **Raw** 按鈕（網址格式為 `https://raw.githubusercontent.com/YFHD-osu/plain-gemini/main/gemini-power-saver.user.js`）。
3. Tampermonkey 會自動開啟安裝確認頁面，點擊 **「安裝（Install）」** 即可。

*(發佈到 GitHub 後，你也可以把下面這行換成自己的真實網址作為一鍵安裝按鈕：)*

```markdown
[點此一鍵安裝腳本](https://raw.githubusercontent.com/YFHD-osu/plain-gemini/main/gemini-power-saver.user.js)
```

#### 方法 B：手動複製貼上安裝

1. 點開本倉庫的 [gemini-power-saver.user.js](./gemini-power-saver.user.js) 並複製完整程式碼。
2. 點擊瀏覽器右上角的 Tampermonkey 圖示 → **「新增腳本...（Create a new script...）」**。
3. 清空編輯器預設內容後貼上程式碼，按 `Ctrl + S`（macOS 為 `Cmd + S`）儲存。
4. 重新整理 `https://gemini.google.com/` 頁面即生效。

> **提醒**：若先前曾安裝過其他 Gemini 動畫優化腳本（例如 `gemini-extreme-smooth-v2-7`），建議停用或移除舊腳本以免重複處理。

---

## 驗證與自我診斷

套用腳本並開啟 Gemini 網頁後，可按 `F12` 開啟 DevTools Console，輸入以下指令即時檢查優化狀態：

```js
window.__plainGeminiStats()
```

將會回傳目前頁面的即時資訊，例如：

```json
{
  "version": "3.1.0",
  "uptimeSec": 12,
  "totalNodes": 2414,
  "conversationTurns": 4,
  "offscreenVirtualizedTurns": 2,
  "runningAnimations": 0,
  "blockedTelemetryRequests": 5,
  "usedJSHeapMB": 114
}
```

- `runningAnimations` 為 `0` 表示頁面上沒有任何背景動畫持續空轉。
- `offscreenVirtualizedTurns` 表示目前被 `content-visibility: auto` 卸載渲染樹的視野外對話回合數。
- `blockedTelemetryRequests` 表示已攔截的 `play.google.com/log` 遙測請求次數。

---

## 檔案結構

- [gemini-power-saver.user.js](./gemini-power-saver.user.js) — 主要 Tampermonkey 腳本（適用 `https://gemini.google.com/*`，`document-start` 注入）
- [README.md](./README.md) — 說明文件與安裝指南

## 相容性與安全說明

- **僅在本地執行**：純粹透過 CSS 與前端 DOM/API 攔截優化渲染效能，不會存取您的對話內容、Cookie 或帳號資訊，也不會向任何第三方伺服器傳送資料。
- **相容 Trusted Types**：腳本使用 `textContent` 注入樣式，不使用 `innerHTML`，完全符合 Gemini 的安全策略（CSP / Trusted Types）。
- **功能完整保留**：模型切換選單、工具抽屜、側邊欄開關、程式碼複製按鈕與數學公式渲染皆經過實機測試可正常運作。
