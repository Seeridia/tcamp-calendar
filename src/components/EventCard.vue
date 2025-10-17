<!-- 事件卡片 -->
<template>
  <div>
    <div class="p-4 border-b border-gray-200">
      <h3 class="text-lg font-semibold">{{ item.title }}</h3>
      <p class="text-sm text-gray-500">{{ item.start.getHours() }}:{{ item.start.getMinutes() }} - {{ item.end.getHours() }}:{{ item.end.getMinutes() }}</p>
      <p class="mt-2 text-gray-700">{{ item.description }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CalendarEvent } from '@/models';

defineProps<{
  item: CalendarEvent;
}>()

</script>
