import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'shelf', component: () => import('./views/ShelfView.vue'), meta: { title: '书架' } },
  { path: '/recent', name: 'recent', component: () => import('./views/RecentView.vue'), meta: { title: '最近阅读' } },
  { path: '/notes', name: 'notes', component: () => import('./views/NotesView.vue'), meta: { title: '笔记' } },
  { path: '/stats', name: 'stats', component: () => import('./views/StatsView.vue'), meta: { title: '统计' } },
  { path: '/settings', name: 'settings', component: () => import('./views/SettingsView.vue'), meta: { title: '设置' } },
  { path: '/view/:kind', name: 'viewer', component: () => import('./views/ViewerHost.vue'), meta: { title: '播放器', viewer: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.afterEach((to) => {
  if (!to.meta.viewer) document.title = `静读天下 · ${to.meta.title || '书架'}`
})

export default router
