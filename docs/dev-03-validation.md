# DEV-03 驗證與交付紀錄

日期：2026-12-08。任務：[DEV-03 #7](https://github.com/xuanyu93123/bias-recycling-station/issues/7)。以已合併的 DEV-01 為基礎；DEV-02 的獨立 PR 不合併至此分支。

## 交付

- [首頁預覽](https://xuanyu93123.github.io/bias-recycling-station/dev03/#/)
- [共用元件預覽](https://xuanyu93123.github.io/bias-recycling-station/dev03/#/components)
- [元件 API、素材節點與字型授權](ui-components.md)

已依 Figma 建立首頁與品牌元件；故事選擇頁保留準備畫面，完整故事／流程／影片仍由 DEV-04 之後的任務實作。預覽中的書本文字是排版範例，不是正式五故事資料。

## 已完成驗證

使用 Node 24.23.0、npm 與 Vite 8.4.2。

| 檢查 | 結果 |
| --- | --- |
| 預設 `npm run build` | 通過；未開啟預覽開關時，輸出不含 ComponentPreview 程式或「DEV-03 元件預覽」文字 |
| `VITE_ENABLE_COMPONENT_PREVIEW=true`＋Pages 子路徑建置 | 通過；元件預覽以獨立 chunk 延遲載入 |
| `npm audit --omit=dev` | 0 vulnerabilities |
| Git whitespace 檢查 | 通過；Windows CRLF 以 cr-at-eol 處理 |
| Figma 原始圖像 | 所有頁面圖像載入成功；PNG 保留透明，SVG 原始尺寸／內容未重畫 |
| 390×844 首頁 | 與 M01 對照：淺藍底、標準字置中、黃綠書本交疊、空白標籤框、52px 主按鈕。圖書館可見圖案中心約 x=194.995，對齊頁面中心 x=195 |
| 1194×834 首頁 | 與 U01 對照：左文右書、570×160 標準字、右上逗留點、左下圖書館 logo、右下開始按鈕 |
| 1024×768 首頁 | 平板版書本整組縮放，右緣約 x=984，頁寬 1024；無水平溢位 |
| 390px 回收／分享卡 | 每張 167×254，同頁並排，兩張卡片 computed box-shadow 均為 none |
| 平板回收／分享卡 | 保留 4px 5px 0 墨黑硬陰影 |
| 紙條顏色／文案 | computed background 為 rgb(197,209,218) 與 rgb(251,251,163)，對應 #C5D1DA／#FBFBA3；使用藍色／紫色、粉色／黃色提示 |
| 平板紙條 | 兩種皆 390×304，文字兩行，不多出空白行 |
| 按鈕 | primary／secondary／text／disabled 的 shadow 與 filter 均為 none；disabled 無法啟用；鍵盤焦點 outline 可辨識 |
| 確認視窗 | 開啟焦點在繼續；Shift+Tab 移到確認、Tab 回繼續；Escape／繼續取消，確認發出 confirm；關閉後焦點回到原按鈕 |
| 320×640 元件預覽 | 頁寬／scrollWidth 皆 320；兩張實體操作卡改同頁上下排列；對話框寬 280、左右各 20，頁尾仍可見 |
| 首頁操作 | 開始體驗正確導向既有故事準備頁；logo 沒有返回／導覽連結 |

手機與平板版面已於本次開發的瀏覽器截圖逐項對照 Figma。這些是瀏覽器尺寸檢查，不視為 Android／iPad 實機的完整流程驗收。DEV-02 的 Samsung S25 影片驗證及待補 iOS 測試維持獨立紀錄。

## 發布隔離與回退

預覽僅更新 `gh-pages` 的 `dev03/` 目錄。發布前後 Git tree 差異僅限此子目錄，原站 `/#/media-check` 及其根目錄素材保持相同 Git blob，供 DEV-02 後續 iOS 驗證。正式原始碼經 PR 審查後再合併，不會因預覽發布自動合併。

正式展示建置須設定 `VITE_ENABLE_COMPONENT_PREVIEW=false`，並沿用 DEV-02 的 `VITE_ENABLE_MEDIA_CHECK=false` 發布要求；正式 QR 不指向元件工具或 `/dev03/`。預覽版本可由 `gh-pages` 提交紀錄回復，原始碼由本 PR 的提交紀錄追蹤。

## 後續驗收

- PM 確認首頁、元件與 Figma 外觀後審查本 PR；此處不自動 merge 或關閉 issue。
- DEV-04／DEV-06 串接五故事正式文案與選書互動；DEV-07 使用紙條及回收分享卡。
- DEV-09 串接視窗的暫停／恢復與重設效果；此元件只發出事件。
- DEV-11／DEV-14 再進行實際手機、iPad、旋轉及完整流程檢查。

## 2026-12-09 首頁調整

依 PM 回饋調整手機首頁，使書本依剩餘高度與寬度等比例縮放；短螢幕的 logo、標題與間距採較緊湊尺寸，開始按鈕維持 52px。首頁採動態視窗高度，保留安全範圍；只有裝飾畫布裁切未縮放的範圍，不裁切主內容文字。

電腦版書本改靠右對齊，維持 Figma 的 40px 頁面邊距，點陣裝飾跟隨書本位置；避免大視窗右側出現多餘留白。

| 首頁尺寸 | 驗證結果 |
| --- | --- |
| 320×568 | 主內容 clientWidth／外框寬度皆 280；clientHeight／scrollHeight 皆 378，沒有捲軸；文字、書本、按鈕、頁尾完整可見 |
| 360×640 | 主內容高／捲動高皆 450；沒有垂直或水平捲動 |
| 390×700 | 主內容高／捲動高皆 510；沒有垂直或水平捲動 |
| 390×844 | 主內容高／捲動高皆 654；保留 Figma 參考尺寸的原始標準字與書本大小 |
| 412×740 | 主內容高／捲動高皆 550；沒有捲動 |
| 1024×768、1194×834 | 書本外框右緣距頁面 40px；書本、頁尾均完整可見 |
| 1440×900、1920×1080 | 書本隨寬螢幕靠右，仍保留 40px 邊距，不固定停在畫面中央 |

上述尺寸的頁面 scrollWidth／scrollHeight 均等於視窗寬高，所有圖像載入成功。另以主內容 clientWidth 等於外框寬度及畫面截圖確認沒有經典捲軸佔位，避免只比對整數 scrollHeight 而漏掉小數像素造成的捲軸。
