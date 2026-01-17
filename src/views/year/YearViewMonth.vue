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
    <div class="grid grid-cols-7 gap-y-1 gap-x-1">
      <!-- Weekdays Header (Small) -->
      <div
        v-for="d in 7"
        :key="d"
        class="h-6 flex items-center justify-center text-[10px] text-gray-400 font-bold uppercase tracking-tighter"
      >
        {{ ['一', '二', '三', '四', '五', '六', '日'][d - 1] }}
      </div>

      <!-- Days -->
      <div
        v-for="day in month.days"
        :key="day.dateStr"
        class="aspect-square flex flex-col items-center justify-center relative"
      >
        <div
          v-if="day.dayNum"
          class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] transition-all duration-200"
          :class="{
            'bg-blue-500 text-white shadow-lg shadow-blue-500/30 font-bold z-10': day.isToday,
            'text-gray-900 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800':
              !day.isToday,
            'font-bold': day.hasEvents,
          }"
        >
          {{ day.dayNum }}
        </div>
        <!-- Event indicator line (More subtle than dots for year view) -->
        <div
          v-if="day.hasEvents && !day.isToday"
          class="absolute bottom-0.5 w-1 h-1 rounded-full bg-blue-400"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

interface DayData {
  dateStr: string
  dayNum: number | null
  date: Date | null
  isToday?: boolean
  hasEvents?: boolean
}

interface MonthData {
  id: string
  date: Date
  year: number
  monthIndex: number
  name: string
  days: DayData[]
}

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
