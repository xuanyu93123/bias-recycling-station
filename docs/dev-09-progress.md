# DEV-09｜結束確認、背景與鎖屏處理

日期：2026-12-09；對應 [issue #13](https://github.com/xuanyu93123/bias-recycling-station/issues/13)。程式、自動測試及真實影片的確認視窗流程已交付；切 App／鎖屏仍需目標手機實測。

## 行為

- 播放中開「結束體驗」先暫停並保留最後一段前景觀看進度；取消則從原位置嘗試恢復播放。
- 原先暫停、待點擊開始、載入、緩衝或錯誤時取消，不自動開始播放；實際載入完成可改為就緒，仍等使用者點擊。
- 視窗開啟期間若切背景、失焦或凍結，就撤銷自動恢復意圖。無論在背景取消，或回前景後才取消，都維持暫停，等使用者按「繼續播放」。
- 自動恢復若遭瀏覽器拒絕，保持暫停與繼續按鈕；舊 play Promise、重複取消或晚到事件不能復活播放或誤解鎖。
- 背景／螢幕關閉以 visibilitychange 暫停；另外對視窗失焦及支援瀏覽器的 freeze 採保守暫停。回前景、恢復焦點或 resume 都不自動播放、不重載影片、不增加觀看範圍。
- 確認退出沿用 #9／#12 的失效與清理：停止影片、取消來源、移除監聽器與當次狀態；新一輪不沿用解鎖。已播畢的影片開關確認視窗或切前後景都不重播。
- 沿用既有原生 dialog：背景不能操作、點遮罩不關閉、Tab／Shift+Tab 留在視窗，Esc 等同取消，關閉後還原焦點。

## 實作

`bindPlaybackExit()` 以同步 watch 觀察「退出前狀態快照存在或確認視窗開啟」。在 store 封鎖 session 前，控制器先提交最後有效前景取樣並暫停；取消時等確認旗標與快照都清除後，才恢復。

`videoPlayback` 保存自動恢復資格，僅從實際播放中進入確認時授予；背景、失焦、凍結及退出會撤銷。恢復仍經同一個 play()、session 世代與完整觀看驗證，不另外提供解鎖途徑。

## 驗證

- Node 24.23.0：`npm test` **61 項通過**。加入最後前景取樣、播放／暫停等五種狀態取消、確認中載入完成或出錯、背景／失焦／凍結、背景前後取消、自動恢復被拒絕、晚到播放請求、播畢不重播與清理後新一輪等案例。
- 正式根路徑、GitHub Pages 子路徑與隔離 QA 建置通過；正式 bundle 沒有測試片網址或 QA catalog。
- 從真實 Pages origin 播放 R2 資工測試片：17.244461 秒開窗即 paused:true；取消後為 paused:false、17.562086 秒，沿用相同來源與 video 元素，下一步仍停用。
- 手動暫停於 33.365123 秒，再開窗並以 Esc 取消：位置仍為 33.365123、paused:true，沒有自動恢復。
- 手機 390×844／平板 1194×834 確認視窗正常；Tab／Shift+Tab 循環、焦點還原、點遮罩不關閉。平板兩按鈕間距 32px，左右留白各 69px。
- 影片正常播畢至 43.669333 秒後，開關視窗仍保留 ended:true、原片尾位置與可前進狀態；確認退出回首頁後 video 數量為0，Console 無 warning／error。
- 測試工具的內嵌瀏覽器開其他分頁時，原頁 visibilityState 仍為 visible，未據此宣告真實背景通過。背景、失焦與 freeze 的時序先以可控事件測試驗證；實際手機切 App／鎖屏與聲音仍需 PM 補測。

## 手機驗收

[DEV-09 測試連結](https://xuanyu93123.github.io/bias-recycling-station/dev09/#/) 僅開放資工測試片，沒有啟用正式五故事素材。請用三星手機及後續目標 Apple 裝置確認：

1. 播放中按「結束體驗」→「繼續體驗」：立即暫停後從原位置繼續。
2. 先按「暫停」，再開窗取消：仍保持暫停。
3. 播放中切 App 或鎖屏數秒，再回來：沒有背景聲音或自動播畢，保留位置並等待手動繼續。
4. 播放中先開確認，再切 App／鎖屏，回來後取消：仍需手動按繼續播放。
5. 確認退出回首頁，再開始一輪：沒有舊聲音、進度或解鎖殘留。

請記錄裝置型號、OS／瀏覽器版本、網路及結果；未回報的項目不填為通過。#5／#12 的 iOS 頁內播放驗收與 #14 的逾時、同頁重試仍依各 issue 追蹤。

瀏覽器事件依據：[MDN Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)、[MDN play()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play)、[Chrome Page Lifecycle](https://developer.chrome.com/docs/web-platform/page-lifecycle-api)。失焦與頁面隱藏是不同訊號，本次對兩者都採保守暫停。
