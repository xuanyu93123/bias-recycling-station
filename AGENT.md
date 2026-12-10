# 偏見回收站｜AI 開發規則

> 本檔是給 AI 助手與開發者看的精簡摘要，不取代完整規格。動手前只讀取與任務相關的文件章節，**不要預設要載入全部 `docs/`**。
> 詳細行為以 [`docs/spec.md`](docs/spec.md) 為準；若本檔與規格衝突，依規格並在 PR 註明。

## 專案是什麼

「偏見回收站」是清大圖書館「逗留點」的系所故事體驗 Web App。參與者寫偏見紙條、觀看所選系所學生的預錄故事、寫轉念紙條，最後完成實體回收與分享。

- 技術：Vue 3、Vite、JavaScript（`<script setup>`）、Vue Router Hash 路由。
- 狀態：共用 composable／Vue reactive state；**沒有 Pinia、Firebase、後端 API、帳號或資料庫**。
- 裝置：手機與平板共用一套程式、故事設定及流程，只依可用寬度調整版面。
- 影片：由 Cloudflare R2 載入；正式影片不放進 Git。體驗須連網，不保證離線可用。

## 開始前讀文件

依任務讀取相關章節即可：

| 任務 | 文件 |
| --- | --- |
| 流程、功能、畫面 | `docs/spec.md` §0–3、§9 |
| 播放器、載入、重試、中斷 | `docs/spec.md` §3.5、§4、§9 |
| 狀態、路由、故事設定 | `docs/spec.md` §5 與對應 `src/` 程式 |
| 視覺、文案、Figma 差異 | `docs/spec.md` §6 |
| R2、環境變數、部署 | `docs/spec.md` §7、`README.md` |
| 任務範圍及目前進度 | `docs/issues.md`、對應的 `docs/dev-*.md` |

規格優先順序依 `docs/spec.md` §0：**最新確認事項 → 本版規格 → Figma 其餘既有互動與視覺**。原型中的示意計時、測試素材及已移除入口，不是正式功能規則。

## Git 規則（一定要遵守）

1. **不要直接 commit／push 到 `main`。** 從最新 `main` 開新分支：
   ```bash
   git checkout main && git pull
   git checkout -b feat/<issue編號>-<簡短說明>  # 或 fix/、chore/、docs/
   ```
2. 分支更新時，在自己的分支執行 `git pull origin main`。不要 rebase、force push，也不要合併本機過期的 `main`。
3. 一個分支／PR 只處理一項任務；PR 送 `main`，描述包含 `Closes #<issue編號>`、變更、測試結果、實機驗收狀態及未完成事項。
4. `main` 是原始碼；`gh-pages` 是建置後的發布分支。不要在 `gh-pages` 開發，也不要未經任務要求自行發布。
5. **不得提交** `.env`、`.env.*`（`.env.example` 除外）、`node_modules/`、`dist/`、影片（`*.mp4`、`*.mov`、`*.m4v`、`*.webm`）、金鑰或私人素材。

## 開發指令

使用 **Node.js 24**（`.node-version`、`package.json`）及 npm；不要略過版本檢查。

```bash
npm ci
npm run dev       # http://localhost:5173/#/
npm test          # node --test
npm run build
npm run preview   # http://localhost:4173/#/
```

- Vite dev／preview 綁定 `0.0.0.0`；區網 HTTP 測試不等於正式 HTTPS 實機驗收。
- `APP_BASE_PATH` 控制 Vite base：根目錄 `/`；GitHub Pages 專案站 `/bias-recycling-station/`。建置與預覽須使用相同設定。
- 不要任意更動 Node/npm、依賴版本、Vite port、部署路徑或發布流程。

## 程式結構與界線

```text
src/
  main.js, App.vue                 啟動入口
  router/                          Hash 路由、流程路由與守衛
  views/                           流程頁面
  components/                      共用 UI／品牌元件
  composables/                     體驗狀態、流程導覽
  config/stories.js                五個故事的唯一設定來源
  lib/                              影片播放、進度及媒體處理
  assets/figma/                    Figma 圖像與 SVG
  styles/                          設計 tokens、全域樣式
public/                            靜態素材
tests/                             Node 原生測試
docs/                              規格、任務及交付紀錄
```

- `src/composables/experience.js` 建立流程狀態；`useExperience.js` 提供共用 instance。**不要另建第二份狀態、Pinia store 或瀏覽器持久化資料。**
- 頁面透過共用 composable／navigation actions 操作；路由守衛集中於 `src/router/`。不要直接繞過守衛跳步。
- 播放器邏輯集中於 `src/lib/`；頁面只呈現狀態及觸發操作。不可為手機、平板或不同播放器狀態複製一套邏輯。
- `src/config/stories.js` 是故事文案、封面、影片 URL 及上架狀態的唯一來源。用穩定 `id` 對應故事與媒體；選書只使用 `enabled` 故事。未驗收素材不可上架。
- 不新增帳號、後端、資料庫、分析追蹤、Service Worker、離線儲存或額外狀態套件，除非 issue／規格明確要求。

## 流程與狀態規則

唯一主流程：`home → stories → story-intro → before → watch → after → recycle-share → done`

- **只有 `story-intro` 可以返回選書。** 進入 `before` 後不可返回、重新選書或略過影片。
- URL 不是流程狀態。以記憶體中的當次步驟及允許 action 為準；路由守衛須阻止深層網址、瀏覽器返回或直接輸入網址造成跳步。
- 重新整理、關閉後重開、新分頁及離開頁面後都從首頁開始；不可把流程／觀看進度寫入 `localStorage`、`sessionStorage`、IndexedDB 等持久儲存。
- 中途退出或開始新一輪時，清除當次狀態並停止舊媒體、請求、計時器及 callback。重複點擊只可推進一次；舊播放器事件不得影響新一輪。

## 影片規則（不可放寬）

- 只載入當前選定故事的 R2 影片；不可預載全部影片或建立隱藏播放器。
- 使用頁內 HTML `<video>`、`playsinline` 及自訂暫停／繼續。不得提供快轉、倍速、可拖曳時間軸、全螢幕、子母畫面、投放或播畢重播。
- **只有實際完整播放結束，且連續觀看進度通過驗證，才能解鎖下一步。** 不可用固定秒數、停留時間、單一 `currentTime`、單獨 `ended` 事件或網址參數解鎖。
- 載入、緩衝、暫停、背景、鎖屏、錯誤及結束確認期間都不增加完成進度。重試只適用於尚未完成的影片。
- 沿用 `createPlaybackSession()`／`createVideoPlayback()` 及既有觀看進度驗證，不另造簡化判斷。卸載、離頁、退出或重開一輪時須清理事件、媒體、計時器與 callback。
- 旋轉、分割畫面或調整視窗只改版面；**不可重建播放器、重載影片或重設觀看進度**。

## 介面與發布規則

- 介面使用繁體中文；延續「偏見回收站」品牌、奶油底色、既有色彩 tokens、粗黑框線與 Noto Sans TC。優先沿用 `src/styles/tokens.css` 及共用元件。
- 依 CSS 可用寬度切版：`<1024px` 窄版、`>=1024px` 寬版；不可用 User-Agent、裝置型號或入口網址判斷手機／平板。
- 手機參考 `390 × 844`、平板參考 `1194 × 834`，但不得固定尺寸。兼顧小螢幕、橫直旋轉、短視窗、大字、瀏覽器工具列及 `safe-area-inset-*`；不以縮小字體硬塞內容。
- 影片依原始比例完整顯示，不裁切人物或關鍵畫面；各播放狀態的影片區塊位置與比例保持一致。
- 不擅自更改已確認的五個故事、角色、順序、文案、紙色及互動限制。
- `VITE_*` 會公開到瀏覽器，**不可放 R2 API key、密碼、私鑰或其他秘密**；前端只能使用公開媒體 URL。R2 使用 HTTPS，並確認 MP4 Content-Type、Range request 及正式網站來源 CORS；CORS 不是存取授權。
- 正式影片不進 Git；替換影片使用新版本 URL，避免覆蓋仍可能被使用的舊素材。

## 測試與不確定事項

每次修改至少執行 `npm test`、`npm run build`。

- 改流程／狀態：測試非法轉移、重複點擊、重設及新舊 session 隔離。
- 改播放器：測試完整觀看、跳播阻擋、暫停／背景、錯誤重試、資源清理及舊事件不可解鎖。
- 改響應式 UI：檢查手機、平板、關鍵寬度、旋轉、短視窗、大字與安全區。
- 模擬器／截圖不能取代實機驗收；未測試的裝置不可宣稱通過。
- 不確定時先查規格、issue 與交付紀錄，不要猜。仍未定義時，採最小且不影響流程、狀態及完整觀看的做法，並在 PR 標示假設、風險與待確認事項。
