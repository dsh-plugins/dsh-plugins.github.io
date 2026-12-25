import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import PluginsMarketView from './views/PluginsMarketView.vue'
import LauncherView from './views/LauncherView.vue'
import NewsView from './views/NewsView.vue'

// Hash history keeps static GitHub Pages routing safe on page refresh.
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/plugins', name: 'plugins', component: PluginsMarketView },
    { path: '/launcher', name: 'launcher', component: LauncherView },
    { path: '/news', name: 'news', component: NewsView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, left: 0, behavior: 'instant' }
  },
})
