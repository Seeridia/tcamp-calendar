<template>
  <div class="flex flex-col h-full bg-white dark:bg-neutral-900 relative">
    <!-- Top Bar -->
    <div
      class="px-6 py-4 flex justify-between items-center bg-white/95 dark:bg-neutral-900/95 backdrop-blur z-30 sticky top-0 border-b border-gray-100 dark:border-neutral-800"
    >
      <div class="flex items-center gap-6">
        <h2 class="text-3xl font-bold text-gray-900 dark:text-gray-100 min-w-[100px]">
          {{ titleYear }}
        </h2>

        <!-- Year Navigation Buttons -->
        <div class="flex gap-1">
          <button
            class="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-gray-500"
            @click="changeYear(-1)"
          >
            <ChevronLeft :size="20" />
          </button>
          <button
            class="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg transition-colors text-gray-500"
            @click="changeYear(1)"
          >
            <ChevronRight :size="20" />
          </button>
        </div>
      </div>

      <button
        class="px-4 py-1.5 flex items-center justify-center text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors text-sm font-medium border border-blue-200 dark:border-blue-800/50"
        @click="backToToday"
      >
        今天
      </button>
    </div>

    <!-- Continuous Month List -->
    <div
      ref="scrollContainer"
      class="flex-1 overflow-y-auto px-6 pb-20 scroll-smooth"
      @scroll="handleScroll"
    >
      <div class="max-w-7xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12 py-8">
          <div
            v-for="month in months"
            :id="`month-${month.id}`"
            :key="month.id"
            class="month-card group"
          >
            <!-- Month Header -->
            <div
              class="flex items-baseline gap-2 mb-4 cursor-pointer group"
              @click="handleMonthClick(month.date)"
            >
              <div class="text-xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-500 transition-colors">
                {{ month.name }}
              </div>
              <div v-if="month.monthIndex === 0" class="text-sm font-medium text-blue-500">
                {{ month.year }}
              </div>
            </div>

            <!-- Mini Month Grid -->
            <div class="grid grid-cols-7 gap-y-1 gap-x-1">
              <!-- Weekdays Header (Small) -->
              <div v-for="d in 7" :key="d" class="h-6 flex items-center justify-center text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                {{ ['一', '二', '三', '四', '五', '六', '日'][d - 1] }}
              </div>

              <!-- Days -->
              <div
                v-for="day in month.days"
                :key="day.dateStr"
                class="aspect-square flex flex-col items-center justify-center relative cursor-pointer"
                @click="handleDayClick(day.date)"
              >
                <div
                  v-if="day.dayNum"
                  class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] transition-all duration-200"
                  :class="{
                    'bg-blue-500 text-white shadow-lg shadow-blue-500/30 font-bold z-10': day.isToday,
                    'text-gray-900 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800': !day.isToday,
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
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import dayjs from 'dayjs'

const eventStore = useEventStore()
const viewStateStore = useViewStateStore()
const router = useRouter()
const scrollContainer = ref<HTMLElement | null>(null)

// 顶部显示的动态年份
const titleYear = ref(dayjs(viewStateStore.view.currentDate).year())

/** 处理滚动，更新标题年份 (Scroll-Spy) */
function handleScroll() {
  if (!scrollContainer.value) return

  // 简单实现：找到当前视口中间的元素所属的月份
  const containerRect = scrollContainer.value.getBoundingClientRect()
  const midPoint = containerRect.top + containerRect.height / 3

  // 查找在视口中间附近的元素
  const elements = document.elementsFromPoint(containerRect.left + 100, midPoint)
  const monthCard = elements.find(el => el.classList.contains('month-card') || !!el.closest('.month-card'))

  if (monthCard) {
    const target = (monthCard.classList.contains('month-card') ? monthCard : monthCard.closest('.month-card')) as HTMLElement
    if (target && target.id && target.id.startsWith('month-')) {
      const parts = target.id.split('-') // month-2024-0
      const yearStr = parts[1]
      if (yearStr) {
        const year = parseInt(yearStr)
        if (!isNaN(year) && titleYear.value !== year) {
          titleYear.value = year
        }
      }
    }
  }
}

// 生成月份列表
const months = computed(() => {
  const centerDate = dayjs(viewStateStore.view.currentDate)
  // 为了无限滚动的丝滑感，生成较大范围，但通过索引优化
  const rangeYears = 3
  const start = centerDate.subtract(rangeYears, 'year').startOf('year')
  const totalMonths = (rangeYears * 2 + 1) * 12

  const result = []

  for (let i = 0; i < totalMonths; i++) {
    const monthStart = start.add(i, 'month')
    const year = monthStart.year()
    const m = monthStart.month()

    let startDay: number = monthStart.day()
    if (startDay === 0) startDay = 7
    const padStart = startDay - 1

    const days = []
    for (let p = 0; p < padStart; p++) {
      days.push({ dateStr: `pad-${year}-${m}-${p}`, dayNum: null, date: null })
    }

    const daysInMonth = monthStart.daysInMonth()
    for (let d = 1; d <= daysInMonth; d++) {
      const date = monthStart.date(d)
      const hasEvents = eventStore.getEventsByDate(date.toDate()).length > 0

      days.push({
        dateStr: date.format('YYYY-MM-DD'),
        dayNum: d,
        date: date.toDate(),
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

function changeYear(delta: number) {
  const newDate = dayjs(viewStateStore.view.currentDate).add(delta, 'year').toDate()
  viewStateStore.setCurrentDate(newDate)
  scrollToDate(newDate)
}

function backToToday() {
  const today = new Date()
  viewStateStore.setCurrentDate(today)
  scrollToDate(today)
}

function handleMonthClick(date: Date) {
  viewStateStore.setCurrentDate(date)
  viewStateStore.setViewState('month')
  router.push('/month')
}

function handleDayClick(date: Date | null) {
  if (!date) return
  viewStateStore.setCurrentDate(date)
  viewStateStore.setViewState('day')
  router.push('/day')
}

/** 滚动到指定日期所在的月份 */
async function scrollToDate(date: Date) {
  await nextTick()
  const d = dayjs(date)
  const id = `month-${d.year()}-${d.month()}`
  const el = document.getElementById(id)
  if (el && scrollContainer.value) {
    // 使用 scrollIntoView 有时会因为 grid 布局导致位置偏移，手动计算
    scrollContainer.value.scrollTo({
      top: el.offsetTop - 100,
      behavior: 'smooth'
    })
  }
  titleYear.value = d.year()
}

onMounted(() => {
  scrollToDate(viewStateStore.view.currentDate)
})
</script>

<style scoped>
.month-card {
  @apply transition-transform duration-300;
}

/* 隐藏滚动条但保留功能 */
.overflow-y-auto {
  scrollbar-width: none; /* Firefox */
}
.overflow-y-auto::-webkit-scrollbar {
  display: none; /* Chrome/Safari */
}
</style>
