// router 與整合測試共用同一份路徑，畫面實作依 DEV-06／07／08 接入。
export const experienceRoutes = [
  { path: '/', name: 'home', meta: { title: '偏見回收站' } },
  { path: '/stories', name: 'stories', meta: { title: '選擇故事｜偏見回收站' } },
  { path: '/stories/:id', name: 'story-intro', meta: { title: '故事介紹｜偏見回收站' } },
  { path: '/before', name: 'before', meta: { title: '寫下偏見｜偏見回收站' } },
  { path: '/watch', name: 'watch', meta: { title: '觀看故事｜偏見回收站' } },
  { path: '/after', name: 'after', meta: { title: '寫下轉念｜偏見回收站' } },
  { path: '/recycle-share', name: 'recycle-share', meta: { title: '回收與分享｜偏見回收站' } },
  { path: '/done', name: 'done', meta: { title: '謝謝參與｜偏見回收站' } },
]
