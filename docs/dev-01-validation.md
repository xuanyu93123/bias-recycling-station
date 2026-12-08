# DEV-01 驗證與交付紀錄

日期：2026-12-08；負責人：@xuanyu93123。

## 本次實作

- Vue 3＋Vite＋JavaScript，Vue Router hash 路由。
- 首頁、故事準備頁及找不到頁面的基礎骨架；1024 CSS px 調整排版。
- `npm ci`、`npm run dev`、`npm run build`、`npm run preview`。
- 支援根目錄與 `/bias-recycling-station/` 子路徑建置。
- README、Node 版本要求、`.env.example`、版本鎖定檔與本文件。

正式 Figma 元件、五故事設定與選書、播放及流程保護由後續任務交付；目前沒有影片或可完成的完整體驗。

## 環境

- Node.js 24.23.0 LTS，專案要求 Node 24。
- Vue 3.5.47、Vue Router 4.6.5、Vite 8.4.2、Vue plugin 6.1.1。
- 此電腦原先的 Node 20.12.0 不符合要求，另於工作資料夾的 `outputs/development-tools/` 準備 Node 24，未變更全域 Node。

## 驗證結果

| 項目 | 結果 |
| --- | --- |
| 依 lockfile 重新安裝 `npm ci` | 通過，38 個套件，audit 0 vulnerabilities |
| `npm run dev` | 通過，Vite 在 5173 port 啟動；測試結束後已停止本機伺服器 |
| 根目錄 `npm run build` | 通過 |
| 子路徑 `npm run build -- --base /bias-recycling-station/` | 通過；index 的 JS、CSS、favicon 都包含正確子路徑 |
| 本機 preview 啟動 | 通過；本機 4173 port 可啟動；內嵌瀏覽器連線本機時逾時，因此不宣告本機瀏覽器互動通過 |
| HTTPS 頁面、路由及重新整理 | GitHub Pages 已 built；首頁 → 故事準備頁及直接重新整理 `/#/stories` 通過 |
| 390px／1194px 瀏覽器尺寸 | 通過；主要按鈕可見、按鈕無陰影、沒有 console error；不等同實機 |
| 320px 瀏覽器尺寸 | 修正後通過；viewport 320px、clientWidth 305px、scrollWidth 305px，沒有橫向溢出 |
| hash 路由的跳至主要內容連結 | Tab＋Enter 將焦點移至 main-content，hash 維持 `#/` |
| 未知路徑與回首頁 | 通過；`/#/missing` 顯示找不到頁面，回首頁可操作 |
| 真正手機 Safari／Chrome 開啟 | 待本人以實機開啟 HTTPS 預覽驗收 |

## 預覽與審查

預覽：<https://xuanyu93123.github.io/bias-recycling-station/#/>。

原始碼以 `feat/dev-01-project-bootstrap` 分支交付 PR；預覽由同次建置結果發布至 `gh-pages`，不因 PR 尚未合併而宣告正式版本上線。DEV-01 的實機驗收未完成前保留 issue 開啟。

PR：<https://github.com/xuanyu93123/bias-recycling-station/pull/27>；任務：<https://github.com/xuanyu93123/bias-recycling-station/issues/2>。

PM 可在手機開啟 HTTPS 預覽，按「開始體驗」，確認故事準備頁能顯示，重新整理後仍可顯示。實際裝置型號及 Safari／Chrome 版本請回填到 DEV-01。這一輪只驗證專案啟動與預覽，不驗收尚未實作的選書／影片流程。

Repo 改公開及使用 GitHub Pages 已由 PM 明確確認。PM-01 的 R2、素材權限、費用與正式網域等其他項目仍待完成，不能視為整張 PM-01 已驗收。
