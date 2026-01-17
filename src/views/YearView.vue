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
    >
      <div class="max-w-7xl mx-auto">
        <div
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12 py-8"
        >
          <YearViewMonth
            v-for="month in months"
            :id="`month-${month.id}`"
            :key="month.id"
            :month="month"
            :data-year="month.year"
            class="month-card"
            @month-click="handleMonthClick"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, nextTick, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useEventStore } from '@/stores/useEventStore'
import { useViewStateStore } from '@/stores/useViewStateStore'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import dayjs from 'dayjs'
import YearViewMonth from './year/YearViewMonth.vue'

const eventStore = useEventStore()
const viewStateStore = useViewStateStore()
const router = useRouter()
const scrollContainer = ref<HTMLElement | null>(null)

// 顶部显示的动态年份
const titleYear = ref(dayjs(viewStateStore.view.currentDate).year())

// Intersection Observer for Scroll Spy
let observer: IntersectionObserver | null = null

function setupObserver() {
  if (observer) observer.disconnect()
  if (!scrollContainer.value) return

  observer = new IntersectionObserver(
    (entries) => {
      // Find the first intersecting entry that is visible
      const visible = entries.find((entry) => entry.isIntersecting)
      if (visible) {
        const target = visible.target as HTMLElement
        const year = parseInt(target.dataset.year || '')
        if (!isNaN(year) && titleYear.value !== year) {
          titleYear.value = year
        }
      }
    },
    {
      root: scrollContainer.value,
      rootMargin: '-5% 0px -80% 0px', // Trigger when element is near top
      threshold: 0,
    },
  )

  const elements = scrollContainer.value.querySelectorAll('.month-card')
  elements.forEach((el) => observer?.observe(el))
}

// Re-setup observer when months change (DOM updated)
watch(
  () => viewStateStore.view.currentDate,
  () => {
    nextTick(() => {
      setupObserver()
    })
  },
)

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
      behavior: 'smooth',
    })
  }
  titleYear.value = d.year()
}

onMounted(() => {
  scrollToDate(viewStateStore.view.currentDate)
  setupObserver()
})

onUnmounted(() => {
  if (observer) observer.disconnect()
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
