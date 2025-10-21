<!-- 事件卡片 -->
<template>
  <div
    class="flex items-start gap-3 py-3 px-2 hover:bg-neutral-50 dark:hover:bg-neutral-600 rounded-lg transition-colors"
  >
    <!-- 状态指示器 -->
    <div class="flex-shrink-0 mt-2">
      <div class="w-2 h-2 rounded-full" :style="{ backgroundColor: item.color }"></div>
    </div>

    <!-- 事件内容 -->
    <div class="flex-1 min-w-0">
      <h3 class="text-base font-medium text-gray-900 dark:text-gray-100 truncate">
        {{ item.title }}
      </h3>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
        {{ dayjs(item.start).format('HH:mm') }}-{{ dayjs(item.end).format('HH:mm') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CalendarEvent } from '@/models'
import dayjs from 'dayjs'

defineProps<{
  item: CalendarEvent
}>()
</script>
