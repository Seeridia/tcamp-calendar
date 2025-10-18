import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/year',
      component: () => import('@/views/YearView.vue'),
    },
    {
      path: '/month',
      component: () => import('@/views/MonthView.vue'),
    },
    {
      path: '/week',
      component: () => import('@/views/WeekView.vue'),
    },
    {
      path: '/day',
      component: () => import('@/views/DayView.vue'),
    },
    {
      path: '/',
      redirect: '/week',
    },
  ],
})

export default router
