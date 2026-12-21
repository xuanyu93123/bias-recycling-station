# DEV-04｜五故事共用設定與交付

日期：2026-12-09；對應 [issue #8](https://github.com/xuanyu93123/bias-recycling-station/issues/8)。

## 來源與資料對照

唯一執行時來源為 [`src/config/stories.js`](../src/config/stories.js)。文字逐項對照 [spec v0.7 §5.2](spec.md#52-五個正式故事與共用設定)；書封換行與配色於 2026-12-09 對照 [Figma](https://www.figma.com/design/a7SPEXc7bsTLiuoKH5uJt3) U02 `5:280`、M02 `138:1126`，兩種版面一致。

| 順序 | ID | 正式系所名稱 | 角色／年級 | 故事標題 | 書封 theme |
| --- | --- | --- | --- | --- | --- |
| 01 | service-science | 服務科學研究所 | 子安｜碩一 | 每次介紹系所，都要從頭解釋的人 | yellow |
| 02 | economics | 經濟學系 | 佳宜｜大四 | 總是被朋友追問股票的人 | sky |
| 03 | hss | 人文社會學院學士班 | 以恩｜大三 | 還在找方向，但很在意自己學什麼的人 | orange |
| 04 | cs | 資訊工程學系 | 阿哲｜大四 | 行程很多，卻常被想像成宅宅的人 | green |
| 05 | foreign-languages | 外國語文學系 | 小庭｜大四 | 還在探索未來，卻常被認定要當英文老師的人 | yellow |

五份短介皆使用 spec §5.2.1 全文，以 `\n` 分隔兩句；不是從 Google Docs 即時讀取。`coverDepartment`／`coverTitle` 只加入 Figma 換行，完整名稱與標題沒有刪字。`studentLabel` 由角色與年級組合，避免另存一份不一致的文案。

## 共用介面

```js
import { stories, getStoryById, getEnabledStories } from '../config/stories.js'

// 完整目錄：開發預覽與內容檢查，包含尚未上架故事。
// 現有 ComponentPreviewView 的五本書已由這裡產生。
const catalog = stories

// DEV-05／06：正式選書與隨機選書只從此清單挑選，可能為空。
const available = getEnabledStories()

// DEV-05／06／08：記憶體只存 selectedStoryId；介紹與播放器都查同一筆資料。
const selected = getStoryById(selectedStoryId)
```

- `stories` 依 01～05 排列；陣列與每筆設定皆唯讀，當次選擇、觀看進度與解鎖狀態放在 DEV-05 的 store。
- `getStoryById(id)` 以穩定 ID 精確比對，未知 ID 回傳 `undefined`，不回退到第一個故事。上架檢查與路由保護由流程層處理。
- `getEnabledStories()` 回傳新陣列，只包含 `enabled: true` 的故事，順序與目錄一致。正式清單為空時須顯示尚未就緒，不從完整目錄隨機補選。
- `StoryBook` 的文案及配色 props 改為必填，呼叫端傳入共用設定，避免元件內藏有預設故事。現有唯一呼叫端為元件預覽。
- 正式選書／介紹頁由 DEV-06 實作，播放器由 DEV-08 實作；這些頁面接入時沿用上述來源，無需新增手機／平板名單。

## DEV-04 當時的媒體狀態與後續交付

新版角色依 #45 交付檔名更新。現行媒體請見[正式媒體紀錄](dev-12-media.md)。

DEV-04 交付時，五故事的 `posterUrl`、`videoUrl`、`assetVersion`、`durationSeconds`、`bytes` **全部為 `null`**，`enabled` **全部為 `false`**，因此正式可選故事為空。`null` 表示未交付／未確認；不使用空網址、0 秒、共用 Avatar 圖片或其他系所影片充數。

每個故事均保留 `scriptDurationSeconds: 58`，僅供尚未交片時的介紹估時。它不是實際片長，也不是完成解鎖依據。DEV-02 資工測試影片的網址、43.669333 秒與 40,116,938 bytes 留在內部測試紀錄，未冒充正式媒體。

DEV-12 收到 PM-04 正式交付後，在對應 `defineStory({ ... })` 內補入該故事的欄位：

| 欄位 | 交付要求 |
| --- | --- |
| posterUrl | 該角色的正式圖片，可公開使用且路徑可從部署 base 正確載入 |
| videoUrl | 該故事的 HTTPS R2 MP4 網址；更版時使用新網址 |
| assetVersion | 對應媒體內容版本 |
| durationSeconds | 正式影片實測片長，數值大於 0 |
| bytes | 正式檔案容量，正整數 |
| enabled | 圖片、影片、版本、片長、容量、公開使用範圍及播放驗收確認後，才設為 true |

`defineStory` 提供未交付預設值，可由單一故事的欄位覆寫，支援逐故事交付。PM-03 的品牌／Avatar 使用範圍確認仍由 #6 追蹤。DEV-04 的資料結構與已確認文字可先交付，未宣告正式媒體已上架。

## 驗證紀錄

- Node 24.23.0 執行 `npm test`：10 項通過，含原有 6 項媒體探測及新增 4 項故事資料檢查。
- 故事檢查直接讀 spec §5.2／§5.2.1，比對五個 ID、順序、系所全名、角色年級、完整標題與短介；另驗證書封沒有刪字、媒體未交付狀態、未知 ID 不代換，以及設定不可被當次流程改寫。
- 預設 `npm run build` 通過。
- `VITE_ENABLE_COMPONENT_PREVIEW=true`、base `/bias-recycling-station/dev04/` 的預覽建置通過；預設發布檔不包含元件／媒體測試入口。
- 瀏覽器於 390×844 與 1194×834 確認五本書的順序、角色、完整系名與標題、配色；可捲動讀到第五本，圖片皆載入，頁面沒有水平溢位，console 無錯誤或警告。長名稱會隨元件可用寬度繼續換行。
- 元件預覽沿用既有可換列版面；正式選書頁的五本同列／手機兩欄配置由 DEV-06／DEV-11 驗收。本次未部署公開預覽，也未以瀏覽器尺寸檢查代替實機驗收。

這是故事資料及元件預覽交付；完整選書流程與實機播放驗收依各自後續 issue 進行。
