// #45 的已授權正式影片，採用 R2 的 v2 原檔名，換版時須另用新檔名。
export const storyVideoFiles = Object.freeze({
  'service-science': '服科所-子安.MP4',
  economics: '經濟系-佳宜.mp4',
  hss: '人社院-以恩.mp4',
  cs: '資工系-阿哲.mp4',
  'foreign-languages': '外文系-小庭.mp4',
})

export const pagesMediaPath = '/media/'

export function getPagesVideoUrl(storyId, origin) {
  return new URL(pagesMediaPath + encodeURIComponent(storyVideoFiles[storyId]), origin).href
}
