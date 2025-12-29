<template>
  <div class="flex flex-col h-full bg-white dark:bg-neutral-900 relative">
    <!-- Top Bar -->
    <div
      class="px-6 py-4 flex justify-between items-center bg-white/95 dark:bg-neutral-900/95 backdrop-blur z-20 sticky top-0 border-b border-gray-100 dark:border-neutral-800"
    >
      <div class="flex items-center gap-4">
        <h2 class="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {{ currentYear }}
        </h2>
      </div>

      <button
        class="w-8 h-8 flex items-center justify-center text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors text-sm font-medium"
        @click="backToToday"
      >
        今
      </button>
    </div>

    <!-- Continuous Month List -->
    <div ref="scrollContainer" class="flex-1 overflow-y-auto px-4 pb-8">
      <div class="space-y-8">
        <div
          v-for="month in months"
          :id="`month-${month.id}`"
          :key="month.id"
          class="bg-gray-50 dark:bg-neutral-800/50 rounded-2xl p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
          @click="handleMonthClick(month.date)"
        >
          <div
            class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 pl-1 sticky top-0"
          >
            {{ month.year }}年 {{ month.name }}
          </div>

          <!-- Mini Month Grid -->
          <div class="grid grid-cols-7 gap-y-1 gap-x-1">
            <!-- Weekdays Header (Small) -->
            <div v-for="d in 7" :key="d" class="text-[10px] text-center text-gray-400 font-medium">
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
                class="w-6 h-6 rounded-full flex items-center justify-center text-[10px]"
                :class="{
                  'bg-blue-500 text-white': day.isToday,
                  'text-gray-900 dark:text-gray-200': !day.isToday,
                  'font-bold': day.hasEvents,
                }"
              >
                {{ day.dayNum }}
              </div>
              <!-- Event Dot -->
              <div
                v-if="day.hasEvents && !day.isToday"
                class="w-1 h-1 rounded-full bg-blue-400 mt-0.5"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useEventStore } from '@/stores/useEventStore'
import { useViewStateStore } from '@/stores/useViewStateStore'
import dayjs from 'dayjs'
import isToday from 'dayjs/plugin/isToday'

dayjs.extend(isToday)
dayjs.locale('zh-cn')

const eventStore = useEventStore()
const viewStateStore = useViewStateStore()
const router = useRouter()
const scrollContainer = ref<HTMLElement | null>(null)

// 顶部显示的当前年份
const currentYear = computed(() => dayjs(viewStateStore.view.currentDate).year())

// 生成月份列表（当前日期前后各2年）
const months = computed(() => {
  const centerDate = dayjs(viewStateStore.view.currentDate)
  const rangeYears = 2
  const start = centerDate.subtract(rangeYears, 'year').startOf('year')
  const totalMonths = (rangeYears * 2 + 1) * 12

  const result = []

  for (let i = 0; i < totalMonths; i++) {
    const monthStart = start.add(i, 'month')
    const year = monthStart.year()
    const m = monthStart.month()

    // 生成迷你网格的天数
    let startDay: number = monthStart.day()
    if (startDay === 0) startDay = 7 // 调整为周一作为起始
    const padStart = startDay - 1

    const days = []
    // 填充空白
    for (let p = 0; p < padStart; p++) {
      days.push({ dateStr: `pad-${year}-${m}-${p}`, dayNum: null })
    }

    // 实际天数
    const daysInMonth = monthStart.daysInMonth()
    for (let d = 1; d <= daysInMonth; d++) {
      const date = monthStart.date(d)
      // 检查是否有事件
      const hasEvents =
        eventStore.getEventsBetween(date.startOf('day').toDate(), date.endOf('day').toDate()).length > 0

      days.push({
        dateStr: date.format('YYYY-MM-DD'),
        dayNum: d,
        isToday: date.isToday(),
        hasEvents,
      })
    }

    result.push({
      id: `${year}-${m}`,
      date: monthStart.toDate(),
      year: year,
      monthIndex: m,
      name: monthStart.format('M月'),
      days,
    })
  }
  return result
})

function backToToday() {
  viewStateStore.setCurrentDate(new Date())
  scrollToCurrentMonth()
}

function handleMonthClick(date: Date) {
  viewStateStore.setCurrentDate(date)
  viewStateStore.setViewState('month')
  router.push('/month')
}

/** 滚动到当前月份 */
async function scrollToCurrentMonth() {
  await nextTick()
  const current = dayjs(viewStateStore.view.currentDate)
  const id = `month-${current.year()}-${current.month()}`
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'auto', block: 'start' })
  }
}

onMounted(() => {
  scrollToCurrentMonth()
})
</script>
