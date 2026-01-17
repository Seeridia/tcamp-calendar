import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('@/layout/MainLayout.vue'),
      children: [
        {
          path: 'month',
          component: () => import('@/views/MonthView.vue'),
        },
        {
          path: 'week',
          component: () => import('@/views/WeekView.vue'),
        },
        {
          path: 'day',
          component: () => import('@/views/DayView.vue'),
        },
        {
          path: '',
          redirect: '/week',
        },
      ],
    },
    {
      path: '/',
      component: () => import('@/layout/SimpleLayout.vue'),
      children: [
        {
          path: 'search',
          component: () => import('@/views/SearchView.vue'),
        },
        {
          path: 'settings',
          component: () => import('@/views/SettingsView.vue'),
        },
        {
          path: 'settings/manageAccounts',
          component: () => import('@/views/settings/ManageAccountsView.vue'),
        },
        {
          path: 'about',
          component: () => import('@/views/AboutView.vue'),
        },
        {
          path: 'event/new',
          component: () => import('@/views/EventFormView.vue'),
        },
        {
          path: 'event/:id/edit',
          component: () => import('@/views/EventFormView.vue'),
        },
      ],
    },
  ],
})

export default router
