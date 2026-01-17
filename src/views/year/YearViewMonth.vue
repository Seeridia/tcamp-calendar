<template>
  <div class="month-card group">
    <!-- Month Header -->
    <div
      class="flex items-baseline gap-2 mb-4 cursor-pointer group"
      @click="$emit('month-click', month.date)"
    >
      <div
        class="text-xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-500 transition-colors"
      >
        {{ month.name }}
      </div>
      <div v-if="month.monthIndex === 0" class="text-sm font-medium text-blue-500">
        {{ month.year }}
      </div>
    </div>

    <!-- Mini Month Grid -->
    <div class="grid grid-cols-7 gap-y-1.5 gap-x-1.5">
      <!-- Weekdays Header (Small) -->
      <div
        v-for="d in 7"
        :key="d"
        class="h-5 flex items-center justify-center text-[10px] sm:text-[11px] text-gray-400 font-bold uppercase tracking-wider"
      >
        {{ ['一', '二', '三', '四', '五', '六', '日'][d - 1] }}
      </div>

      <!-- Days -->
      <div
        v-for="day in month.days"
        :key="day.dateStr"
        class="aspect-square flex flex-col items-center justify-center relative group/day"
      >
        <div
          v-if="day.dayNum"
          class="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[11px] sm:text-xs transition-all duration-300 font-medium relative z-10"
          :class="{
            'bg-blue-600 text-white shadow-md shadow-blue-500/40 font-bold scale-110': day.isToday,
            'text-gray-700 dark:text-gray-300': !day.isToday,
            'group-hover/day:bg-gray-100 dark:group-hover/day:bg-neutral-800':
              !day.isToday && day.dayNum,
          }"
        >
          {{ day.dayNum }}

          <!-- Today Pulse Effect -->
          <span
            v-if="day.isToday"
            class="absolute inset-0 rounded-full bg-blue-500/30 animate-ping opacity-75"
          ></span>
        </div>

        <!-- Event indicator (Subtle Dot) -->
        <div
          v-if="day.hasEvents"
          class="absolute bottom-0.5 sm:bottom-1 w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full transition-transform duration-300"
          :class="day.isToday ? 'bg-white' : 'bg-blue-500'"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MonthData } from '@/models'

defineProps<{
  month: MonthData
}>()

defineEmits<{
  (e: 'month-click', date: Date): void
}>()
</script>

<style scoped>
.month-card {
  @apply transition-transform duration-300;
}
</style>
