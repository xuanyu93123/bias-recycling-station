import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import StoriesView from '../views/StoriesView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    ...(import.meta.env.VITE_ENABLE_COMPONENT_PREVIEW === 'true' ? [{
      path: '/components', name: 'components', component: () => import('../views/ComponentPreviewView.vue'),
      meta: { title: '元件預覽｜偏見回收站' },
    }] : []),
    { path: '/', name: 'home', component: HomeView, meta: { title: '偏見回收站' } },
    { path: '/stories', name: 'stories', component: StoriesView, meta: { title: '選擇故事｜偏見回收站' } },
    ...(import.meta.env.VITE_ENABLE_MEDIA_CHECK === 'true' ? [{
      path: '/media-check',
      name: 'media-check',
      component: () => import('../views/MediaCheckView.vue'),
      meta: { title: '影片相容性測試｜偏見回收站' },
    }] : []),
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: '找不到頁面｜偏見回收站' } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  document.title = to.meta.title
})

export default router
