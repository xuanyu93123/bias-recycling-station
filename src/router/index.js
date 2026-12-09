import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import StoriesView from '../views/StoriesView.vue'
import StoryIntroView from '../views/StoryIntroView.vue'
import PaperWritingView from '../views/PaperWritingView.vue'
import RecycleShareView from '../views/RecycleShareView.vue'
import DoneView from '../views/DoneView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import FlowPendingView from '../views/FlowPendingView.vue'
import { useExperience } from '../composables/useExperience.js'
import { experienceRoutes } from './experienceRoutes.js'
import { installExperienceGuard, installExperienceLifecycle } from './experienceNavigation.js'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    ...(import.meta.env.VITE_ENABLE_COMPONENT_PREVIEW === 'true' ? [{
      path: '/components', name: 'components', component: () => import('../views/ComponentPreviewView.vue'),
      meta: { title: '元件預覽｜偏見回收站', internalTool: true },
    }] : []),
    ...experienceRoutes.map(route => ({
      ...route,
      ...({
        home: { component: HomeView },
        stories: { component: StoriesView },
        'story-intro': { component: StoryIntroView },
        before: { component: PaperWritingView, props: { kind: 'bias' } },
        after: { component: PaperWritingView, props: { kind: 'reframe' } },
        'recycle-share': { component: RecycleShareView },
        done: { component: DoneView },
      }[route.name] ?? { component: FlowPendingView }),
    })),
    ...(import.meta.env.VITE_ENABLE_MEDIA_CHECK === 'true' ? [{
      path: '/media-check',
      name: 'media-check',
      component: () => import('../views/MediaCheckView.vue'),
      meta: { title: '影片相容性測試｜偏見回收站', internalTool: true },
    }] : []),
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: '找不到頁面｜偏見回收站' } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

const removeGuard = installExperienceGuard(router, useExperience())
const removeLifecycle = installExperienceLifecycle(window, router, useExperience())
if (import.meta.hot) import.meta.hot.dispose(() => { removeGuard(); removeLifecycle() })

router.afterEach((to, _from, failure) => {
  if (!failure) document.title = to.meta.title
})

export default router
