<template>
  <!-- 顶部月份标题 -->
  <div class="px-6 pt-4 pb-2 flex justify-between items-end">
    <div class="text-4xl font-medium text-gray-900 dark:text-gray-100">
      {{ currentMonthStr }} <span class="text-sm font-normal text-gray-500 ml-1">月</span>
    </div>
    <div class="flex gap-4 mb-1">
      <!-- 回到今天按钮 -->
      <button
        class="w-8 h-8 flex items-center justify-center text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors text-sm font-medium"
        title="回到今天"
        @click="backToToday"
      >
        今
      </button>
    </div>
  </div>

  <!-- 星期表头 -->
  <div class="grid grid-cols-7 px-4 mb-2">
    <div
      v-for="day in weekDays"
      :key="day"
      class="py-2 text-center text-xs text-gray-400 dark:text-gray-500"
    >
      {{ day }}
    </div>
  </div>

  <!-- 日历网格 -->
  <div
    ref="swipeTarget"
    class="grid grid-cols-7 px-4 gap-y-1 transition-all duration-300 ease-in-out"
    :class="{ 'opacity-100': true }"
  >
    <div
      v-for="day in calendarDays"
      :key="day.dateStr"
      class="aspect-[4/5] relative flex flex-col items-center justify-start py-1 cursor-pointer group"
      @click="handleDayClick(day.date)"
    >
      <!-- 选中/今日背景 -->
      <div
        class="absolute top-0 w-11 h-14 rounded-xl transition-all duration-200"
        :class="{
          'bg-blue-500 dark:bg-blue-500 shadow-lg shadow-blue-200/60 ring-2 ring-blue-300/60 dark:ring-blue-700/40':
            day.isSelected,
          'border border-gray-200 dark:border-gray-700': !day.isSelected && day.isToday,
        }"
      ></div>

      <!-- 日期数字 -->
      <span
        class="z-10 text-lg font-medium transition-colors mt-1"
        :class="{
          'text-white': day.isSelected,
          'text-gray-900 dark:text-gray-100': !day.isSelected && day.isCurrentMonth,
          'text-gray-300 dark:text-gray-600': !day.isSelected && !day.isCurrentMonth,
          'text-blue-500': !day.isSelected && day.isToday,
        }"
      >
        {{ day.dayNum }}
      </span>

      <!-- 农历/节气 -->
      <span
        class="z-10 text-[10px] transform scale-90 -mt-0.5 whitespace-nowrap"
        :class="{
          'text-white/90': day.isSelected,
          'text-blue-500': day.lunarTerm && !day.isSelected /* 节气高亮 */,
          'text-gray-400': !day.lunarTerm && !day.isSelected,
        }"
      >
        {{ day.lunarTerm || day.lunarDay }}
      </span>

      <!-- 事件指示点 -->
      <div v-if="day.hasEvents" class="z-10 mt-1">
        <div
          class="w-1 h-1 rounded-full"
          :class="{
            'bg-white': day.isSelected,
            'bg-gray-300 dark:bg-gray-600': !day.isSelected,
          }"
        ></div>
      </div>
    </div>
  </div>

  <!-- 底部日程列表容器 (仿BottomSheet) - 样式与 DayView 保持一致 -->
  <div class="relative z-20 flex-1 bg-white dark:bg-neutral-800 mt-4 rounded-2xl flex flex-col">
    <!-- 装饰性把手 -->
    <div
      class="absolute top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-gray-200 dark:bg-gray-700 rounded-full"
    ></div>

    <div ref="listContainer" class="flex-1 overflow-y-auto p-4 pt-6">
      <div v-if="selectedDateEvents.length > 0">
        <EventCard
          v-for="event in selectedDateEvents"
          :key="event.id"
          :item="event"
          class="cursor-pointer active:scale-[0.98] transition-transform"
          @click="handleEventClick(event)"
        />
      </div>

      <!-- 空状态 -->
      <div v-else class="py-12 text-center text-gray-400 flex flex-col items-center">
        <p>今天没有日程安排</p>
      </div>
    </div>
  </div>

  <EventDetailDialog v-model="showDetail" :event="selectedEvent" @edit="handleEditEvent" />
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { useEventStore } from '@/stores/useEventStore'
import { useViewStateStore } from '@/stores/useViewStateStore'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import type { CalendarEvent } from '@/models'
import EventCard from '@/components/event/EventCard.vue'
import EventDetailDialog from '@/components/event/EventDetailDialog.vue'
import dayjs from 'dayjs'
import { getWeekDays, generateMonthGrid, getLunarInfo } from '@/utils/date'
import { useSwipe } from '@vueuse/core'
import { useRouter } from 'vue-router'

const eventStore = useEventStore()
const viewStateStore = useViewStateStore()
const settingsStore = useUserSettingsStore()
const router = useRouter()

const showDetail = ref(false)
const selectedEvent = ref<CalendarEvent | null>(null)
const listContainer = ref<HTMLElement | null>(null)

const swipeTarget = ref<HTMLElement | null>(null)
useSwipe(swipeTarget, {
  threshold: 50,
  onSwipeEnd(e, direction) {
    if (direction === 'left') changeMonth(1)
    if (direction === 'right') changeMonth(-1)
  },
})

// 监听视图状态中的当前日期
const currentDate = computed(() => viewStateStore.view.currentDate)

const weekDays = computed(() => {
  const startDaySetting = Number(settingsStore.settingConfig?.display?.startDayOfWeek ?? 1)
  return getWeekDays(startDaySetting, settingsStore.settingConfig?.interface?.language)
})

const currentMonthStr = computed(() => {
  return dayjs(currentDate.value).format('M')
})

const selectedDateEvents = computed(() => {
  return eventStore.getEventsByDate(currentDate.value)
})

watch(
  currentDate,
  async () => {
    await nextTick()
    listContainer.value?.scrollTo({ top: 0, behavior: 'smooth' })
  },
  { immediate: true },
)

// 生成日历网格数据
const calendarDays = computed(() => {
  const startDaySetting = Number(settingsStore.settingConfig?.display?.startDayOfWeek ?? 1)
  const grid = generateMonthGrid(currentDate.value, startDaySetting)

  return grid.map((day) => {
    const { lunarDay, lunarTerm } = getLunarInfo(day.date)
    const isSelected = dayjs(day.date).isSame(currentDate.value, 'day')

    const hasEvents = eventStore.getEventsByDate(day.date).length > 0

    return {
      ...day,
      isSelected,
      lunarDay,
      lunarTerm,
      hasEvents,
    }
  })
})

function handleDayClick(date: Date) {
  viewStateStore.setCurrentDate(date)
}

function changeMonth(delta: number) {
  const newDate = dayjs(currentDate.value).add(delta, 'month').toDate()
  viewStateStore.setCurrentDate(newDate)
}

function backToToday() {
  viewStateStore.setCurrentDate(new Date())
}

function handleEventClick(event: CalendarEvent) {
  selectedEvent.value = event
  showDetail.value = true
}

function handleEditEvent() {
  if (selectedEvent.value) {
    // 导航到编辑页面
    router.push(`/event/${selectedEvent.value.id}/edit`)
  }
}
</script>
