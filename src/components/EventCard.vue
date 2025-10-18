<!-- 事件卡片 -->
<template>
  <div class="flex items-start gap-3 py-3 px-2 hover:bg-gray-50 rounded-lg transition-colors">
    <!-- 状态指示器 -->
    <div class="flex-shrink-0 mt-1">
      <div class="w-2 h-2 rounded-full bg-green-500"></div>
    </div>

    <!-- 事件内容 -->
    <div class="flex-1 min-w-0">
      <h3 class="text-base font-medium text-gray-900 truncate">{{ item.title }}</h3>
      <p class="text-sm text-gray-500 mt-0.5">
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
