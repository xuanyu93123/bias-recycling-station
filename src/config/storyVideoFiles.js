// #45 的已授權正式影片，檔名含素材版本。
export const storyVideoFiles = Object.freeze({
  'service-science': 'service-science-v2-d605a91162c5.mp4',
  economics: 'economics-v2-7d08c65f68ba.mp4',
  hss: 'hss-v2-bf1be7ee5583.mp4',
  cs: 'cs-v2-8ab414eca9c6.mp4',
  'foreign-languages': 'foreign-languages-v2-4c1311cb5443.mp4',
})

export const pagesMediaPath = '/media/'

export function getPagesVideoUrl(storyId, origin) {
  return new URL(pagesMediaPath + encodeURIComponent(storyVideoFiles[storyId]), origin).href
}
