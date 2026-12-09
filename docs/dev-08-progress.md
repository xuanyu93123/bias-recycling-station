# DEV-08｜播放器與完整觀看解鎖

日期：2026-12-09；對應 [issue #12](https://github.com/xuanyu93123/bias-recycling-station/issues/12)。程式與桌面瀏覽器驗證已交付，iPad／iPhone Safari 的頁內有聲播放仍待實機驗收。

## 交付內容

- `/watch` 接上 `WatchView`，由當輪 `selectedStory` 取得影片與封面；只有一個 HTML video，不載入其他故事，旋轉與寬度切換不重新建立播放器。
- 點「開始播放」由使用者操作觸發有聲播放；自訂暫停／繼續。拒絕播放時保留操作入口，載入或媒體錯誤可見且不能前進。
- 無原生 controls、可拖曳時間軸、快轉、倍速、跳過、全螢幕、重播入口；設定 playsinline、關閉 loop，對支援瀏覽器要求關閉 PiP／remote playback。
- 播畢保留同一影片元素與最後一幀，不重新 load、不自動跳頁；下一步才呼叫既有 `writeReframe`。手機文字「寫下新的想法」，平板「寫下現在的想法」。
- 沿用本地品牌元件與核取 SVG，對照 Figma U05 `5:392`、U06 `5:415`、M05 `138:1174`、M06 `138:1195`。實際影片採 contain 完整顯示，不使用共用 Avatar 代替正式角色。
- 播放、暫停與完成保留影片位置；較矮手機沿用可用高度調整，平板影片上限 920px，依剩餘高度等比例縮小。

## 觀看驗證與清理

`watchProgress.js` 只接受從影片起點連續相接的實際 `video.played` 範圍，並與當下播放位置及正常速率的時間位移交叉檢查。牆鐘停留、buffered／seekable 範圍或單一 currentTime 都不是完成證據。範圍銜接只容許 0.05 秒媒體精度誤差；取樣位移容許 0.25 秒事件延遲，不能用來跨越未觀看區段。

`videoPlayback.js` 只有前景、未開確認、正常速度且實際播放時回報進度；跳至未觀看處、倍速或異常大跳時會恢復最後確認位置。只有實際 ended 狀態／事件與本輪有效連續範圍都符合，才透過 store session 完成解鎖；判斷片長使用實際 metadata，沒有固定 3 秒或腳本 58 秒解鎖。

控制器向 session 註冊清理；退出、進轉念頁或重設時，先失效舊回呼，再移除監聽器、pause、移除 src 並 load 取消請求。晚到的 play Promise、ended 或其他舊事件不能復活播放或解鎖新一輪。

## 驗證

- Node 24.23.0：`npm test` 52 項通過。新增實際範圍銜接、缺漏區間、停留時間、無效 metadata、快速跳時、前跳、倍速、緩衝、暫停、背景、結束確認、pause→ended 順序、舊事件／Promise、原生重啟嘗試及播放被拒絕等測試。
- 正式與隔離 QA 建置通過；正式 bundle 沒有測試片網址、測試目錄或模擬完成入口。
- 從實際 GitHub Pages origin 載入已確認的 DEV-02 資工測試片，實測 metadata 43.669333 秒、單一 video、muted:false、controls:false、loop:false、playsInline:true，沒有媒體錯誤。
- 真實播放至 16.90146 秒後暫停，下一步仍停用；切換 320×568、390×667、768×1024、1024×768、1194×834 後位置仍為同一值，沒有重新載入。影片區與整頁均無溢出。
- 影片繼續播放時按瀏覽器返回，仍留在 watch 且進度延續。開中途結束確認即暫停；取消後可手動繼續。
- 完整播放至 43.669333 秒，實際 played 為 `[0, 43.669333]`、ended:true，顯示播畢與可前進按鈕；沒有自動導航、重播按鈕或 slider。
- 手機播放／完成影片框皆在 x20、寬350、高196.875，平板同樣維持影片框位置；下一步進 after 時 video 元素移除。完成後再開始新一輪，位置0、played空且下一步重新鎖定。
- 第二輪播放中確認退出回首頁，video 數量0。Console 無 warning／error。這些是桌面內嵌瀏覽器的事件與介面驗證，不宣告實機聲音或 iOS 通過。

### PM 測試回報與程式合併

2026-12-09，PM 回報三星手機與電腦網頁兩個版本的影片測試正常。未提供此次手機型號、系統或瀏覽器版本，未推測填入；此回報不代表 iPhone／iPad Safari 已驗收。

本次播放器程式可先合併至開發主線；#12 保留未完成的 iOS 實機驗收，不因 PR 合併自動結案。正式發布前仍須依 #5／#12 補驗目標 Apple 裝置，並完成後續背景恢復、異常重試與正式素材整合。

## 測試連結與交付界線

[DEV-08 功能測試](https://xuanyu93123.github.io/bias-recycling-station/dev08/#/) 僅開放「資訊工程學系」，使用經確認可公開測試的 DEV-02 影片。可從首頁選書、寫偏見、開始播放、完整看完，再走完轉念、回收分享與完成。頁首標明「僅資工測試片」。

QA catalog／Vite 設定皆在 repo 外，沒有把測試片設成正式故事素材。五個正式故事仍依 #16／#17 交付與驗收決定上架；未交片故事不指向其他系影片。

- iPad Safari／iPhone Safari：仍需驗證有聲起播、暫停／繼續、完整播畢、頁內播放、不裁人物，以及無非預期全螢幕／PiP；對應 #5 與本 issue 的實機驗收。
- #13：本次先做確認與背景中斷的保守暫停，取消後由使用者手動繼續；依開窗前狀態自動恢復、背景取消的競態及鎖屏實機矩陣由後續任務完成。
- #14：20 秒無進展逾時、同頁重試及恢復位置仍屬後續範圍；目前錯誤會顯示說明並可透過頁首結束體驗重新開始。

瀏覽器實作依據：[MDN played](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/played)、[ended](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/ended_event)、[video](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video)。PiP 是對瀏覽器的停用請求，仍以目標裝置實測為準：[MDN disablePictureInPicture](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/disablePictureInPicture)。
