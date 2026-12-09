# DEV-05｜流程狀態、路由保護與重設

日期：2026-12-09；對應 [issue #9](https://github.com/xuanyu93123/bias-recycling-station/issues/9)，依 spec v0.7 §3.3、§3.4、§5.3。

## 交付範圍

- `src/composables/experience.js`：建立可隔離測試的狀態機；`useExperience.js` 為正式 App 共用單一 instance。
- `src/router/experienceRoutes.js`：正式路徑；`experienceNavigation.js` 提供守衛、動作導航、頁面離開及 BFCache 還原處理。
- `ExperienceShell.vue`：共用頁首結束入口與確認視窗，現有 StoriesView 已接入。首頁開始改用狀態動作。
- `/stories/:id`、`/before`、`/watch`、`/after`、`/recycle-share`、`/done` 已註冊且受守衛保護；選書／介紹、書寫／完成、播放器已由 DEV-06／07／08 接入。正式媒體與 iOS 實機驗收仍依交付紀錄追蹤。

五故事仍讀取 DEV-04 的同一份目錄。正式媒體尚未驗收，`enabled` 全為 false，產品中不開放假影片或測試解鎖入口。測試內注入的上架目錄僅存在 `tests/`，未更改正式設定，也不會打包進網站。

## 狀態與允許操作

`state` 對畫面唯讀，包含 `currentStep`、`selectedStoryId`、`videoStatus`、`watchedUntil`、`lastPlaybackPosition`、`videoCompleted`、`videoError`、`retryCount`、`exitConfirmOpen`、`videoStatusBeforeExit`。`selectedStory` 以 ID 查共用目錄，不保存另一份故事內容。

| 目前步驟 | 動作 | 下一步／條件 |
| --- | --- | --- |
| home | startExperience | stories，清除舊狀態 |
| stories | selectStory(id) | story-intro，僅接受已上架 ID |
| story-intro | reselectStory | stories，清除故事與進度；唯一返回入口 |
| story-intro | confirmStory | before |
| before | startWatching | watch |
| watch | writeReframe | after，須收到本輪有效完整觀看結果；離開時清理播放器 |
| after | finishWriting | recycle-share |
| recycle-share | finishExperience | done，立即清除故事與觀看資料，不啟動倒數 |
| done | restartExperience／returnHome | stories／home，全新一輪 |
| stories～recycle-share | requestExit | 開確認，封鎖推進與觀看回報 |
| 確認開啟 | cancelExit／confirmExit | 保留目前步驟／清理資源並重設至 home |

不合法或重複動作回傳 false，不修改狀態。每個動作先同步變更步驟，因此同一按鈕連點只接受一次。`resetExperience()` 一律回首頁，不接受可跳到任意步驟的參數。

## 畫面與路由接入

```js
const { state, selectedStory } = useExperience()
const navigation = useExperienceNavigation()
// 例如：@click="navigation.confirmStory"、@click="navigation.selectStory(story.id)"
```

頁面使用 `navigation` 動作切換步驟，避免用 RouterLink 直接宣告下一步。僅讀取網址不會更新進度。`startExperience` 與 `selectStory` 保留必要 history；其餘前進使用 replace。守衛只允許當次步驟，介紹頁 ID 也須與所選故事一致。

- 介紹頁返回選書（包括 browser back 或輸入 `/stories`）會清掉當次選擇；其餘舊頁、未到達頁與不同故事 ID 都 replace 回目前步驟。
- `?completed=true` 等網址資料不影響狀態。重開／重新整理的新 instance 從 home 開始，深層網址導回首頁。
- 未知頁面與編譯開啟的內部工具只在 home 狀態可開，不可用作體驗中途離開入口。
- `pagehide` 清除資源與狀態；從 BFCache 還原時，`pageshow.persisted` 也重設並導航首頁。沒有 localStorage／sessionStorage、使用計數、閒置倒數或完成倒數。
- 使用 ExperienceShell 包住後續體驗頁，可沿用結束確認；done 不顯示中途退出入口。完成後的兩個按鈕由 DEV-07 綁定上述 restart／returnHome 動作。

## 播放器生命週期接入

DEV-08 在 watch 掛載時呼叫 `experience.createPlaybackSession()`，取得本次 session；呼叫端須立即註冊 `session.onCleanup(fn)`，分別停止影片／聲音、移除監聽器、取消請求與計時器，並在元件卸載時呼叫 `session.dispose()`。

狀態機在離開播放器、確認退出、重設、新一輪或建立替代 session 時，**先讓舊 session 失效，再執行清理**。清理內同步觸發的舊事件也不能解鎖。清理只執行一次；某一項失敗會記錄 console error，其他項仍繼續執行。已失效 session 若晚到才註冊資源，會立即清理。

播放器可回報 `setStatus('loading' / 'ready' / 'playing' / 'paused' / 'buffering' / 'error', error)` 與 `reportProgress({ watchedUntil, position })`。進度須為有限數值、連續觀看邊界不可倒退，位置不可超過已觀看邊界；暫停、確認開啟或舊 session 均不接受觀看回報。錯誤／暫停保留已確認進度。

`session.complete({ ended: true, durationSeconds })` 只在本輪 playing 且未開確認時接受，須有真實結束事件與已回報的完整連續觀看範圍。尾端容許 1% 且最多 0.25 秒的時間精度差；不接受 3 秒計時、只有 ended、無效片長或未完整範圍。完成只解鎖，不自動導航；使用者再按 writeReframe 才離開 watch。

DEV-08 已由 `videoPlayback.js` 接入此契約，`watchProgress.js` 交叉檢查實際 played 連續範圍、當下位置與正常速度的位移，不能直接將 currentTime 當成 watchedUntil。DEV-09 以 `bindPlaybackExit` 在確認前同步暫停、關閉後依原狀恢復；背景／失焦／凍結會撤銷自動恢復，回來等使用者手動繼續。DEV-10 已接前景載入／緩衝 20 秒無進展逾時與同源重試；session 的 beginRetry 更新次數，僅在確定無法恢復且提示從頭時清除觀看前綴。實機驗收依 [DEV-08](dev-08-progress.md)／[DEV-09](dev-09-progress.md)／[DEV-10](dev-10-progress.md) 追蹤。

## 驗證與可重現結果

- Node 24.23.0：`npm test` **32 項通過**，其中新增 12 項狀態測試、10 項使用真實 Vue Router memory history 的整合測試，沿用原 10 項故事／媒體測試。
- 覆蓋冷啟動的全部深連結、介紹 back／forward、改故事 ID、後段跳步、內部工具繞道、連點、確認開啟時導航、舊 session、同故事新一輪、完成清除、pagehide／BFCache、清理失敗及晚到資源。
- 預設根路徑 build、`/bias-recycling-station/dev05/` 正式 build、兩個內部工具開啟的子路徑 build 通過；正式 bundle 未包含工具入口或測試替身。
- 瀏覽器實際 hash 路由：直接開 `/#/watch?completed=true` 回首頁；點「開始體驗」進 stories；browser back 或輸入 `/#/after?completed=true` 仍留 stories；取消／Escape 保留頁面並還原焦點；確認退出回首頁；再次開始後重新整理回首頁。console 無錯誤或警告。
- 本次未部署公開預覽。完整後段流程由記憶體路由與狀態測試驗證，未聲稱已完成五故事 UI、真實影片播放或 iPad／iPhone 的側滑返回驗收。

本機重現：Node 24 執行 `npm test`；`npm run dev` 後由首頁開始，測試 stories 的退出與重新整理。正式媒體未上架期間，不從正式畫面模擬播畢或解鎖後半流程。
