# DEV-03 品牌與共用元件

對照設計：[Figma](https://www.figma.com/design/a7SPEXc7bsTLiuoKH5uJt3)，頁面「連網體驗 / 五個正式科系故事」。2026-12-08 讀取；不採用已取消的離線工作人員流程。

## 使用方式

`AppShell` 統一安全範圍、頁首、可捲動主內容及頁尾。`stableScrollbar` 可預留主內容捲軸佔位，供播放器維持各狀態的影片位置；`ExperienceShell` 轉傳此選項。`home` 使用淺藍背景與首頁頁首；`can-exit` 顯示結束按鈕並發出 `exit`，由後續流程層處理。頁尾透過 `actions` slot 放置按鈕，手機按鈕在上、圖書館 logo 在下；平板 logo 在左、按鈕在右。所有 logo 都不帶導覽功能。

| 元件 | 介面與用途 |
| --- | --- |
| `BrandLogo` | `hero` 切換首頁標準字尺寸；透明 PNG 依 Figma 原比例裁切透明邊界 |
| `LibraryLogo` | 手機裁掉圖檔右側透明留白，將可見圖案置中；平板保留原比例 |
| `BrandIcon` | `name`: pencil / headphones / recycle / pin；`size` 預設 24，使用原始 SVG，由外層縮放 |
| `BaseButton` | `variant`: primary / secondary / text；`disabled`、`type`、`to`、`block`；提供 slot 與原生事件。停用的導覽按鈕改為原生 disabled button |
| `DecorativeBooks` | 首頁空白封面、標籤框與前視書側；兩本書微交疊；寬度不足時縮放整組圖形 |
| `StoryBook` | 必填 `index`、`student`、`department`、`title`、`color`（yellow / sky / orange / green），從共用故事設定傳入；`responsive` 適應選書格寬並等比例縮放書側；不自行導覽 |
| `StoryIntroduction` | `story` 傳入同一筆故事設定；顯示正式介紹、動態圖片與實際／估計片長，不自行導覽或解鎖 |
| `ExperienceShell` | 體驗頁共用外框；連接當次狀態、頁首結束確認及退出重設，提供內容／actions slot；`desktopActions` 讓頁尾操作只在寬版顯示，`sky` 套用介紹頁藍底；詳見 [DEV-05](experience-flow.md) |
| `PaperPrompt` | `kind`: bias / reframe；可用 `prompt` 替換示意句，不是輸入欄位 |
| `FinalActionCard` | `kind`: bias / reframe；提示投入實體回收箱／貼分享牆，不是可點擊卡片 |
| `StepBadge` | slot 傳入步驟文字 |
| `ExitConfirmDialog` | `v-model:open`；發出 `cancel` 或 `confirm`，不自行重設進度或控制影片 |

確認視窗使用原生 `dialog.showModal()`，背景不可操作。初始焦點在視窗標題，按 Tab 先到「繼續體驗」，Tab／Shift+Tab 在兩個按鈕間循環。Escape 等同取消，點背景不關閉。關閉後還原原按鈕焦點。DEV-05 接上退出重設，DEV-08／09 已接實際影片的暫停與依原狀恢復；期間若曾切背景、失焦或凍結，取消後仍等待手動繼續，詳見 [DEV-09](dev-09-progress.md)。

WatchView 的載入／緩衝與錯誤訊息卡沿用同一個 16:9 影片區；寬度不足或大字時訊息移到影片下方，避免裁切，並保留同一個 video 節點。錯誤頁手機頁尾提供重試，平板另有結束按鈕。從頭播放提示放在原控制列，避免增加影片下方的佔位；詳見 [DEV-10](dev-10-progress.md)。

共用樣式在 `src/styles/tokens.css`。寬度小於 1024 CSS px 採手機版，大於等於 1024 採平板版；這是版面條件，不靠裝置名稱或 UA 判斷。DEV-11 已完成 rem 大字、卡片上下排列、安全區及播放框佔位；瀏覽器跨尺寸已確認節點與進度保留，三星手機旋轉、大字與底部按鈕已通過使用者測試。平板分割畫面及 Apple 裝置安全區待驗收。流程守衛沿用 DEV-05；詳見 [DEV-11 驗證與截圖](dev-11-progress.md)。

## 樣式規則

- 字型採本地託管 Noto Sans TC Variable，使用 400／500／700／900 字重。字型檔由 unicode-range 分段，瀏覽器載入頁面需要的分段。
- 主色：奶油 #FFF6D8、淺藍 #A9D6EE、黃 #FFE14D、綠 #4DAA57、橘 #F26635、墨黑 #161616。
- 偏見紙條 #C5D1DA，文字「藍色／紫色」；轉念紙條 #FBFBA3，文字「粉色／黃色」或「粉色或黃色」。
- 按鈕的預設、停用、滑入、按下、焦點均無陰影；焦點使用 outline。手機主要按鈕 52px、平板 60px，文字換行時可增高。
- 紙條保留 Figma 硬陰影；回收／分享卡片手機無陰影，平板有 4px 5px 0 硬陰影。這些提示卡不具按鈕語意。
- 書本不含「學生的視角」「翻開系所故事」。裝飾書沒有文字或額外 icon。原始 SVG 的內頁、書脊與封面尺寸不重畫。
- 首頁依目前可見視窗高度排版，手機將書本縮放到文字下方的剩餘空間；短螢幕另縮小標準字與標題、收緊間距，保留 52px 開始按鈕與頁尾 logo。裝飾畫布本身裁切未縮放的佔位範圍，避免產生額外捲動；不裁切主內容文字。
- 電腦首頁書本靠內容區右側對齊，維持 40px 頁面邊距；點陣裝飾跟隨右側位置，寬螢幕不再把整組書本留在畫面中央。

## 素材來源

所有設計素材下載為專案內靜態檔，不在執行時使用會過期的 Figma MCP 圖片網址；不以整頁截圖取代介面。

| 本地素材（`src/assets/figma/`） | 設計節點／用途 |
| --- | --- |
| bias-recycling-station.png | M01 138:1108、U01 5:243 的標準字，2172×724 RGBA |
| nthu-library.png | 同上頁尾原圖，365×30 RGBA |
| book-home-mobile.svg | M01 裝飾書側，142.611×217.311 |
| book-front.svg | 5:235 共用書本前視書側，210×320 |
| book-mobile-pages.svg | 138:1349 手機書側紙張，152.5×9.5 |
| headphones.svg、halftone.svg | U01 耳機提醒與點陣裝飾 |
| pencil.svg | 5:225、138:1358 紙條提示 |
| recycle.svg、pin.svg | 96:423、96:438、138:1522、138:1534 實體操作卡片 |

Noto Sans TC Variable 由 `@fontsource-variable/noto-sans-tc` 5.3.2 提供，SIL Open Font License 1.1；授權文字隨站點發布於 `public/licenses/noto-sans-tc-OFL.txt`。品牌及圖書館圖檔沿用 PM 指定設計，素材使用權確認仍由 PM-03 管理。

## 內部預覽

建置時 `VITE_ENABLE_COMPONENT_PREVIEW=true` 才會加入 `/#/components` 與元件預覽的延遲載入程式。預設及正式版設為 false，首頁不提供預覽入口。這是開發工具，不是正式體驗流程。書本預覽已改讀 [DEV-04 五故事共用設定](story-config.md)，顯示五本正式文案；包含尚未交付媒體的故事，供排版檢查，並不代表已上架。

PowerShell：

```powershell
$env:VITE_ENABLE_COMPONENT_PREVIEW = 'true'
$env:APP_BASE_PATH = '/bias-recycling-station/dev03/'
npm run build
```

回復正式建置前，移除上述環境變數或明確將預覽開關設為 false，並設定正式 base。不要將這個子路徑當成最終 QR 網址。
