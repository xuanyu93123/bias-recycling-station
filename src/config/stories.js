/**
 * 手機、平板共用的故事目錄。文案依 docs/spec.md §5.2；書封換行及配色依 Figma U02／M02。
 * 正式媒體依 #16 交付版本配對。enabled 控制選書及隨機選書。
 * durationSeconds 用於介紹頁。觀看完成由播放器驗證。
 *
 * @typedef {Readonly<{
 *   id: string, order: number, departmentName: string, title: string, description: string,
 *   studentName: string, studentYear: string, studentLabel: string,
 *   coverDepartment: string, coverTitle: string, theme: 'yellow' | 'sky' | 'orange' | 'green',
 *   posterUrl: string | null, videoUrl: string | null, assetVersion: string | null,
 *   scriptDurationSeconds: number, durationSeconds: number | null, bytes: number | null,
 *   enabled: boolean
 * }>} Story
 */

/** @param {Pick<Story, 'id' | 'order' | 'departmentName' | 'title' | 'description' | 'studentName' | 'studentYear' | 'coverDepartment' | 'coverTitle' | 'theme'> & Pick<Story, 'durationSeconds' | 'bytes' | 'enabled'> & { videoFile: string }} content
 * @returns {Story}
 */
function defineStory({ videoFile, ...content }) {
  return Object.freeze({
    posterUrl: new URL(`../assets/stories/${content.id}.jpg`, import.meta.url).href,
    videoUrl: 'https://pub-f665986a5b01479a85a9d9a598da084d.r2.dev/' + encodeURIComponent(videoFile),
    assetVersion: '2026-12-10-v1',
    scriptDurationSeconds: 58,
    ...content,
    studentLabel: `${content.studentName}｜${content.studentYear}`,
  })
}

/** 完整編輯目錄，依 order 排列；正式選書及隨機選書請使用 getEnabledStories()。 */
export const stories = Object.freeze([
  defineStory({
    id: 'service-science',
    videoFile: '偏見回收站-服科_20261208164502.mp4',
    durationSeconds: 35.0,
    bytes: 32381741,
    enabled: false,
    order: 1,
    departmentName: '服務科學研究所',
    studentName: '子安',
    studentYear: '碩一',
    title: '每次介紹系所，都要從頭解釋的人',
    description: '每次介紹服科所，子安總會被問是不是要做服務業。\n從使用者體驗、資料分析到小組討論，聽子安分享跨領域學習的日常。',
    coverDepartment: '服務科學\n研究所',
    coverTitle: '每次介紹系所，\n都要從頭解釋的人',
    theme: 'yellow',
  }),
  defineStory({
    id: 'economics',
    videoFile: '偏見回收站-經濟_20261208183654.mp4',
    durationSeconds: 37.860026,
    bytes: 35971635,
    enabled: false,
    order: 2,
    departmentName: '經濟學系',
    studentName: '佳宜',
    studentYear: '大四',
    title: '總是被朋友追問股票的人',
    description: '佳宜總被朋友追問，現在買哪支股票會賺？\n從理論、數學到模型，聽佳宜說說經濟系真正的學習日常，和報明牌有什麼不同。',
    coverDepartment: '經濟學系',
    coverTitle: '總是被朋友\n追問股票的人',
    theme: 'sky',
  }),
  defineStory({
    id: 'hss',
    videoFile: '偏見回收站-人社_20261208193157.mp4',
    durationSeconds: 40.384,
    bytes: 38393267,
    enabled: false,
    order: 3,
    departmentName: '人文社會學院學士班',
    studentName: '以恩',
    studentYear: '大三',
    title: '還在找方向，但很在意自己學什麼的人',
    description: '以恩還在探索未來，也很在意自己正在學什麼。\n從讀資料、寫筆記到討論社會議題，聽以恩分享自己的興趣、努力，以及還沒有答案的迷惘。',
    coverDepartment: '人文社會學院\n學士班',
    coverTitle: '還在找方向，\n但很在意自己\n學什麼的人',
    theme: 'orange',
  }),
  defineStory({
    id: 'cs',
    videoFile: '偏見回收站-資工_20261208201405.mp4',
    durationSeconds: 43.669333,
    bytes: 40116938,
    enabled: true,
    order: 4,
    departmentName: '資訊工程學系',
    studentName: '小瑜',
    studentYear: '大四',
    title: '行程很多，卻常被想像成宅宅的人',
    description: '小瑜除了寫程式，也跑社團、參加活動。\n期末專題會和組員一起熬夜，生活卻不只有電腦；聽小瑜分享系所標籤之外的日常。',
    coverDepartment: '資訊工程\n學系',
    coverTitle: '行程很多，\n卻常被想像成\n宅宅的人',
    theme: 'green',
  }),
  defineStory({
    id: 'foreign-languages',
    videoFile: '偏見回收站-外文_20261210193018.mp4',
    durationSeconds: 40.916667,
    bytes: 38119555,
    enabled: false,
    order: 5,
    departmentName: '外國語文學系',
    studentName: '宥庭',
    studentYear: '大四',
    title: '還在探索未來，卻常被認定要當英文老師的人',
    description: '宥庭喜歡語言，也還在探索未來。\n從文學、語言學到翻譯，聽宥庭說說正在學什麼，以及為什麼不該被直接決定未來的出路。',
    coverDepartment: '外國語文\n學系',
    coverTitle: '還在探索未來，\n卻常被認定要當\n英文老師的人',
    theme: 'yellow',
  }),
])

/** @param {string} id @returns {Story | undefined} 未知 ID 不回退到其他故事。 */
export function getStoryById(id) {
  return stories.find(story => story.id === id)
}

/** @returns {Story[]} 只回傳驗收上架故事；可能為空，呼叫端須呈現尚未就緒狀態。 */
export function getEnabledStories() {
  return stories.filter(story => story.enabled)
}
