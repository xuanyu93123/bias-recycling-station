# 偏見回收站

清大圖書館「逗留點」的系所故事體驗 Web App。參與者使用共用平板或現場掃碼的手機，先寫偏見紙條、看完所選系所的預錄故事，再寫轉念紙條，將舊紙條回收、新紙條貼到實體分享牆。

## 專案狀態

Vue 3＋Vite＋JavaScript 與 Vue Router hash 路由。DEV-03 已依 Figma 套用正式首頁、去背 logo、品牌樣式及共用元件；DEV-04 已建立五故事共用設定。DEV-05 已加入共用流程狀態、路由守衛與重設。DEV-06 已完成五本書選擇、隨機選書與故事介紹；正式媒體按故事逐一開放，版本與驗證進度見 [DEV-12](docs/dev-12-media.md)。DEV-07 已完成兩次實體書寫、同頁回收分享與完成頁；DEV-08 已接入播放器、連續觀看驗證與播畢解鎖，iOS 實機驗收待補；DEV-09 已加入確認取消恢復與背景中斷保護，三星手機切 App／鎖屏已通過使用者驗收，Apple 裝置待補；DEV-10 已加入前景 20 秒無進展逾時與同頁重試，手機模擬失敗後重試已通過使用者驗收，真實網路中斷待補。DEV-11 已完成六種寬度與大字版面修正，210 個版面案例通過，真實影片跨尺寸保留節點與進度；三星手機橫直旋轉、大字及底部按鈕已通過使用者測試。平板分割畫面與 Apple 裝置安全區待驗收。

手機和平板共用一套程式，以可用寬度調整排版。兩者皆需連網，影片由 Cloudflare R2 提供。正式網站採 Cloudflare Pages，GitHub Pages 提供既有預覽。

## 開發環境與指令

使用 **Node.js 24 LTS** 與 npm；`.node-version` 記錄主要版本，`.npmrc` 會拒絕不相容的 Node 版本。這台電腦原本的 Node 20.12.0 須升級或改用本地準備的 Node 24。不要用舊版 Node 強制略過版本檢查。

```sh
npm ci
npm run dev
```

開發網址：<http://localhost:5173/#/>。開發伺服器綁定 `0.0.0.0`，手機與電腦連上同一 Wi-Fi 後，可用 `http://電腦區網IP:5173/#/` 檢查版面；是否能連線仍取決於現場網路隔離及電腦防火牆。這是區網 HTTP 測試，不能當成正式 HTTPS 手機驗收。

```sh
npm run build
npm run preview
npm test
```

建置輸出至 `dist/`；發布檔本機預覽：<http://localhost:4173/#/>。`vite preview` 用於檢查建置結果，不能當正式網站主機。

目前可由首頁「開始體驗」進入 `/#/stories` 五故事選書頁。DEV-05 已註冊完整體驗路徑並以記憶體狀態保護，直接開啟或重新整理深層網址會回首頁；體驗中不能用網址跳到舊步驟或略過影片。hash 路徑不傳給主機，不需要 rewrite。未開始時的未知路徑保留找不到頁面。

## 部署與子路徑

正式網址為 <https://bias-recycling-station.pages.dev/#/>。在 Cloudflare Pages 專案的 Production 環境將 R2 bucket `bias-recycling-station-media` 綁定為 `STORY_MEDIA`。執行 `npm run build:pages`，透過 Direct Upload 上傳 `dist/pages/` 的內容（含 `_worker.js` 與 `_routes.json`）。網站以同網域的 `/media/` 路徑串流五部正式影片。

新部署後，從正式入口核對五部影片可完整播放，並確認影片的 HEAD 回傳 MP4 類型與長度、分段 GET 回傳 HTTP 206。若需回復，在 Pages 專案的 Deployments 選擇上一筆成功的 Production 部署。

### GitHub Pages 預覽

`.env.example` 提供 `APP_BASE_PATH` 範例；預設 `/`，適用 Cloudflare Pages 等根目錄網站。若使用 GitHub Pages 專案網址，建置前設定 `/bias-recycling-station/`。

PowerShell：

```powershell
$env:APP_BASE_PATH = '/bias-recycling-station/'
npm run build
npm run preview
```

macOS／Linux：

```sh
APP_BASE_PATH=/bias-recycling-station/ npm run build
```

子路徑建置的本機預覽是 `http://localhost:4173/bias-recycling-station/#/`。切回根路徑時，移除環境變數或設為 `/` 後重新建置。

預覽網址：<https://xuanyu93123.github.io/bias-recycling-station/#/>。建置檔透過 `gh-pages` 分支發布，原始碼另由功能分支與 PR 審查。

CI 範例位於 [docs/examples/build.yml](docs/examples/build.yml)，具備 GitHub `workflow` 權限後可啟用。正式手機實機開啟仍須另行驗收，不以瀏覽器的手機尺寸模擬取代。

不要把任何金鑰寫入 `VITE_` 環境變數，它們會被送到瀏覽器。影片不進 Git，素材網址由後續媒體設定任務整合。

## 專案結構

```text
src/
  main.js                 Vue 啟動入口
  App.vue                 路由入口與跳至內容
  router/index.js         hash 路由
  components/             AppShell 與品牌共用元件
  config/stories.js       五故事文字、書封與正式媒體設定
  composables/           共用體驗狀態與動作導航
  assets/figma/           Figma 原始圖像與 SVG
  views/                  頁面
  styles/                 品牌 tokens 與基礎響應式樣式
public/                   不經轉換的靜態素材
docs/                     規格、排程與工作紀錄
vite.config.js            Vite 及部署 base 設定
```

## 文件

- [開發規格 v0.7](docs/spec.md)
- [開發任務與相對排程 v1.0](docs/development-plan.md)
- [GitHub 任務索引](docs/issues.md)
- [DEV-01 驗證與交付紀錄](docs/dev-01-validation.md)
- [DEV-02 影片測試與 R2 設定](docs/dev-02-media-check.md)
- [DEV-03 共用元件與素材說明](docs/ui-components.md)
- [DEV-03 驗證與交付紀錄](docs/dev-03-validation.md)
- [DEV-04 五故事共用設定與交付](docs/story-config.md)
- [DEV-05 流程狀態、路由保護與重設](docs/experience-flow.md)
- [DEV-06 選書與故事介紹交付](docs/dev-06-progress.md)
- [DEV-07 實體書寫、回收分享與完成頁](docs/dev-07-progress.md)
- [DEV-08 播放器與完整觀看解鎖](docs/dev-08-progress.md)
- [DEV-09 結束確認、背景與鎖屏](docs/dev-09-progress.md)
- [DEV-10 載入、逾時與同頁重試](docs/dev-10-progress.md)
- [DEV-11 手機／平板響應式與尺寸驗證](docs/dev-11-progress.md)
- [Figma prototype](https://www.figma.com/design/a7SPEXc7bsTLiuoKH5uJt3)

## 本次範圍

- 五故事：服務科學研究所、經濟學系、人文社會學院學士班、資訊工程學系、外國語文學系。
- 首頁 → 選書 → 故事介紹 → 寫偏見紙條 → 完整觀看 → 寫轉念紙條 → 同頁回收與分享 → 完成。
- 只有故事介紹可返回選書；影片提供暫停／繼續，無跳過、倍速、播畢重播或全螢幕。
- 偏見紙條：藍色／紫色，示意色 #C5D1DA；轉念紙條：粉色或黃色，示意色 #FBFBA3。
- 載入、斷線及重試處理；完成頁不自動重設。

不開發後端、帳號、數位紙條、計數或離線影片下載。此 repository 不存影片原檔或管理金鑰。

## 工作方式

全部 issues 由 [@xuanyu93123](https://github.com/xuanyu93123) 負責，同一人兼任 PM 與開發。DEV-01 於 2026-12-08 開始；後續日期須合併 PM 工作、素材等待及實機安排後重估。

以 issue 的驗收條件與相依任務追蹤。18 項 P0 開發任務預估 17 人日（每人日 6 小時），另留 3 日緩衝；7 項 PM 任務協調素材、權限與驗收，其時間另計；P1 動態待所有 P0 通過後再評估。
