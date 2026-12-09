# DEV-02：影片相容性測試

負責人：@xuanyu93123；狀態：R2 網站讀取與 Android 功能驗收通過，iPad／iPhone 待驗收。

Android 已由本人使用三星 S25、Chrome 158.0.8127.107 回報有聲播放、暫停、繼續及完整播畢正常。iPad Safari 與 iPhone Safari 待取得設備後補測；不以 Android 結果代替 iOS 通過，也不阻擋後續獨立任務。

## 已取得的測試影片

| 欄位 | 讀取結果 |
| --- | --- |
| 故事 ID | `cs`；資工故事測試素材，尚待內容正式驗收 |
| 原始檔名 | 偏見回收站-資工_20261208201405.mp4 |
| 容量 | 40,116,938 bytes，約 38.26 MiB |
| 片長 | 約 43.67 秒；完成判斷應依真實影片，不強制 1 分鐘 |
| 影像 | 1280 × 720，H.264／AVC High，Level 3.2 |
| 音軌 | MP4 `mp4a` sample entry，48 kHz、雙聲道；Android 已人工確認有聲播放 |
| Fast start | `moov` 在 `mdat` 前方，符合先載入播放資訊的排列 |

以上格式資料來自本機 MP4 容器，實際播放結果見下方驗收表；未改動原始檔，也未將影片或電腦上的完整路徑提交 Git。

實際 [R2 測試影片網址](https://pub-f665986a5b01479a85a9d9a598da084d.r2.dev/%E5%81%8F%E8%A6%8B%E5%9B%9E%E6%94%B6%E7%AB%99-%E8%B3%87%E5%B7%A5_20261208201405.mp4) 已配置。從 App origin `https://xuanyu93123.github.io` 讀到 `Content-Type: video/mp4`、HTTP 206、`Content-Range: bytes 0-0/40116938`，CORS 與分段讀取確認正常。

## 建立 R2 測試來源

1. 登入 Cloudflare，進入 **R2 object storage**。尚未啟用 R2 時先依帳號畫面完成啟用。
2. 建立供這個專案使用的 bucket，例如 `bias-recycling-station-media`；名稱以帳號內可用者為準。
3. 上傳這支 MP4，可使用物件名稱 `videos/cs/cs-v1.mp4`；記錄實際物件名稱，設定 Content-Type 為 `video/mp4`。
4. 僅將可公開展示的影片放入供公開讀取的 bucket。開發測試可在 Settings 啟用 Public Development URL，取得 `https://pub-….r2.dev`，再加上實際物件路徑。R2 的 S3 API endpoint 不是匿名公開影片網址。
5. 在 Settings → CORS Policy 的 JSON 設定貼入 [r2-cors.example.json](r2-cors.example.json)。`AllowedOrigins` 是 `https://xuanyu93123.github.io`，不包含 `/bias-recycling-station/` 路徑。
6. 複製完整 HTTPS 物件網址，在測試頁貼上。前端不需要 R2 管理金鑰，也不需要把金鑰加入任何 `VITE_` 變數。

開發用 `r2.dev` 網址有流量限制，不用作正式展覽的穩定影片來源；正式發布前依 spec 配置 R2 自訂網域。若更換網站網域，CORS origin 須同步調整。手機直接開同一個 Pages 網址時，不需要為每台手機加入 CORS origin。

官方參考：[公開 bucket](https://developers.cloudflare.com/r2/buckets/public-buckets/)、[CORS](https://developers.cloudflare.com/r2/buckets/cors/)。

## 內部測試頁

路徑：`/#/media-check`。預設建置不包含這個頁面；首頁不增加入口。只有設 `VITE_ENABLE_MEDIA_CHECK=true` 才載入測試頁。

本機測試時可從 `.env.example` 建立未追蹤的 `.env.local`：

```dotenv
APP_BASE_PATH=/
VITE_ENABLE_MEDIA_CHECK=true
VITE_TEST_VIDEO_URL=
```

```sh
npm ci
npm test
npm run dev
```

網址可直接在測試頁貼上；`VITE_TEST_VIDEO_URL` 只是一個可選的公開網址預填值。變更 `.env.local` 後重啟開發伺服器。為 Pages 建置時另設 `APP_BASE_PATH=/bias-recycling-station/`。

測試頁提供載入、播放／繼續、暫停、影片 metadata 與 HTTP Range 檢查；沒有快轉、倍速、重播或全螢幕按鈕。這是相容性工具，並非 DEV-08 的完整觀看解鎖播放器，也不接到正式體驗下一步。

分段檢查只要求 `bytes=0-0`，讀到回應標頭後取消 body；若伺服器忽略 Range，不會刻意下載整支影片。HTTP 206 及可讀的 `Content-Range: bytes 0-0/…` 才列為已確認。若只看到 206、讀不到 Content-Range，檢查 CORS 的 ExposeHeaders。逾時或取消不列為成功。

瀏覽器測試紀錄只在當頁記憶體顯示，不上傳、不做使用者追蹤。收到 `ended` 事件不自動當作人工實機驗收通過。

## 人工實機驗收表

### 已完成的準備驗證

- 六項 Node 測試通過：HTTPS／帳密格式、單一 byte 請求、忽略 Range、回應標頭未暴露、HTTP 失敗及取消。
- 預設 build 與啟用測試頁的 Pages 子路徑 build 通過；預設 bundle 不包含測試頁與探測程式。
- 已發布內部測試頁：<https://xuanyu93123.github.io/bias-recycling-station/#/media-check>。
- 桌面瀏覽器確認：初始播放按鈕停用、HTTP 網址被拒絕、404 不列為分段讀取通過、播放失敗顯示提示；390px 沒有橫向溢出。這些失敗路徑測試沒有使用真實 R2 來源。
- 原始碼以 Draft PR #28 提供，沒有合併到正式主分支。R2 網站讀取及 Android 功能驗收已通過；iOS 平台仍待完成。

每台設備記錄型號、OS、瀏覽器版本、網路、測試網址與日期；逐項確認有聲起播、暫停、繼續、整段內容及結束，並觀察是否跳到全螢幕。

| 平台 | 設備／版本 | 有聲播放 | 暫停／繼續 | 播完整段 | R2 Range／CORS | 結果 |
| --- | --- | --- | --- | --- | --- | --- |
| Android Chrome | 三星 S25／Chrome 158.0.8127.107 | 通過，有聲音 | 通過 | 通過 | 同網址已由網站端確認；手機 HTTP 標頭未另回報 | 功能驗收通過（本人回報） |
| iPad Safari | 設備待取得 | 待測 | 待測 | 待測 | 待測 | 待驗收 |
| iPhone Safari | 設備待取得 | 待測 | 待測 | 待測 | 待測 | 待驗收 |

Android 驗收於 2026-12-08 由本人回報：「三星S25、Chrome 158.0.8127.107、測試播放 → 暫停 → 繼續 → 播完整段都有聲音」。記為播放期間有聲音、暫停／繼續正常及完整播畢通過；Android 系統版本與當時網路未提供，不推測填入，也尚未記錄是否曾自動切到全螢幕。

DEV-02 完成前仍須補齊 iPad Safari、iPhone Safari 及驗收欄位；目前維持開啟，PR #28 保持 Draft。DEV-03／04 等獨立任務可繼續進行。

## 2026-12-09 主分支整合

合併已包含 DEV-03 的 main，解決 `.env.example` 與 README 衝突：保留影片測試及元件預覽兩種開關（預設皆 false）與兩份文件入口。影片測試頁改使用新版 AppShell、BaseButton 及品牌色變數，避免舊版全域外框與按鈕樣式移除後失去版面；影片載入、播放及 Range 檢查邏輯維持原有行為。

六項 Node 測試通過。四種 Pages 子路徑建置均通過：正式版、只開影片測試、只開元件預覽、兩者同時開啟；各自檢查輸出 chunk 是否依開關包含或排除。合併後不以建置結果替代 iOS 實機驗收，原有待測狀態維持。
