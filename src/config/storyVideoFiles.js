// #16 的已授權正式影片，檔名含素材版本。
export const storyVideoFiles = Object.freeze({
  'service-science': '偏見回收站-服科_20261208164502.mp4',
  economics: '偏見回收站-經濟_20261208183654.mp4',
  hss: '偏見回收站-人社_20261208193157.mp4',
  cs: '偏見回收站-資工_20261208201405.mp4',
  'foreign-languages': '偏見回收站-外文_20261210193018.mp4',
})

export const pagesMediaPath = '/media/'

export function getPagesVideoUrl(storyId, origin) {
  return new URL(pagesMediaPath + encodeURIComponent(storyVideoFiles[storyId]), origin).href
}
