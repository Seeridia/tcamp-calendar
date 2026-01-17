<template>
  <nav
    class="flex justify-around items-center py-2 border-t border-gray-200 dark:border-none bg-gray-100/50 dark:bg-black/60 backdrop-blur-md sticky bottom-0 z-50"
    style="
      padding-bottom: calc(0.5rem + var(--safe-bottom));
      padding-left: calc(1rem + var(--safe-left));
      padding-right: calc(1rem + var(--safe-right));
    "
  >
    <RouterLink
      v-for="item in tabs"
      :key="item.path"
      :to="item.path"
      class="flex flex-col items-center text-xs transition"
      :class="{
        'text-black dark:text-white font-semibold': route.path.startsWith(item.path),
        'text-gray-400 dark:text-gray-400': !route.path.startsWith(item.path),
      }"
      @click="handleTabClick(item.viewMode)"
    >
      <component :is="item.icon" :size="20" class="mb-1" />

      {{ item.label }}
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { CalendarDays, CalendarRange, Sun } from 'lucide-vue-next'
import { useViewStateStore } from '@/stores/useViewStateStore'
import type { CalendarViewMode } from '@/models/view'

const route = useRoute()
const viewStateStore = useViewStateStore()

const tabs = [
  { label: '月', path: '/month', icon: CalendarDays, viewMode: 'month' as CalendarViewMode },
  { label: '周', path: '/week', icon: CalendarRange, viewMode: 'week' as CalendarViewMode },
  { label: '今日', path: '/day', icon: Sun, viewMode: 'day' as CalendarViewMode },
]

/** 处理标签点击事件 */
function handleTabClick(viewMode: CalendarViewMode) {
  viewStateStore.setViewState(viewMode)
}
</script>
