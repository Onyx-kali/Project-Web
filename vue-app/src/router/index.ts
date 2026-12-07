import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import WelcomeView from '../views/WelcomeView.vue'

// Hash history keeps every route working from any (sub)folder without server rewrites.
const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'welcome', component: WelcomeView },
    { path: '/shop', name: 'home', component: HomeView },
    { path: '/shop/products', name: 'shop', component: HomeView },
    { path: '/shop/categories', name: 'categories', component: HomeView },
    { path: '/shop/deals', name: 'deals', component: HomeView },
    // Unknown URLs lead back to the shop instead of an empty page.
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
})

export default router
