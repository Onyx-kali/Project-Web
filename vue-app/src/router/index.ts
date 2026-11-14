import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import WelcomeView from '../views/WelcomeView.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'welcome',
      component: WelcomeView,
    },
    {
      path: '/shop',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/shop/products',
      name: 'shop',
      component: HomeView,
    },
    {
      path: '/shop/categories',
      name: 'categories',
      component: HomeView,
    },
    {
      path: '/shop/deals',
      name: 'deals',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

export default router
