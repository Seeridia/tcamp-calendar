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
    class="grid grid-cols-7 px-4 gap-y-1 transition-all duration-300 ease-in-out"
    :class="{ 'opacity-100': true }"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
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
          'bg-blue-500 dark:bg-blue-500': day.isSelected,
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

    <div class="flex-1 overflow-y-auto p-4 pt-6">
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
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCalendarEventsStore } from '@/stores/useCalendarStore'
import type { CalendarEvent } from '@/models'
import EventCard from '@/components/ui/EventCard.vue'
import dayjs from 'dayjs'
import isToday from 'dayjs/plugin/isToday'
import { Lunar } from 'lunar-javascript'

import { useUserSettingsStore } from '@/stores/userSettingsStore'

dayjs.extend(isToday)
const store = useCalendarEventsStore()
const settingsStore = useUserSettingsStore()

// 监听 store 中的日期变化
const currentDate = computed(() => store.view.currentDate)

const weekDays = computed(() => {
  const startDaySetting = Number(settingsStore.settingConfig?.display?.startDayOfWeek ?? 1)
  const days = ['日', '一', '二', '三', '四', '五', '六']
  // Rotate array based on startDaySetting
  // If startDaySetting is 1 (Mon), we want [一, ..., 日]
  // If 0 (Sun), [日, ..., 六]
  if (startDaySetting === 0) return days
  return [...days.slice(1), days[0]]
})

const currentMonthStr = computed(() => {
  return dayjs(currentDate.value).format('M')
})

const selectedDateEvents = computed(() => {
  const startOfDay = dayjs(currentDate.value).startOf('day').toDate()
  const endOfDay = dayjs(currentDate.value).endOf('day').toDate()
  return store.getEventsBetween(startOfDay, endOfDay)
})

// 生成日历网格数据
const calendarDays = computed(() => {
  const current = dayjs(currentDate.value)
  const startDaySetting = Number(settingsStore.settingConfig?.display?.startDayOfWeek ?? 1)

  // Find the first day of the grid
  const startOfMonth = current.startOf('month')
  const startOfMonthDay = startOfMonth.day() // 0-6

  let diff = startOfMonthDay - startDaySetting
  if (diff < 0) diff += 7

  const startDate = startOfMonth.subtract(diff, 'day')

  const gridDays = []
  // 6行 * 7列 = 42天
  for (let i = 0; i < 42; i++) {
    const d = startDate.add(i, 'day')
    const lunar = Lunar.fromDate(d.toDate())

    // 优先显示节气，其次显示农历日
    const lunarTerm = lunar.getJieQi()
    let lunarDayStr = lunar.getDayInChinese()
    if (lunarDayStr === '初一') {
      lunarDayStr = lunar.getMonthInChinese() + '月'
    }

    // 检查是否有事件 (优化：这里只检查有没有，不需要获取全部)
    const startOfDay = d.startOf('day').toDate()
    const endOfDay = d.endOf('day').toDate()
    // 这里简单的复用现有方法，虽然有性能成本，但对于1个月的数据量是可以的
    // 后续可以优化为 mapping 预查
    const hasEvents = store.getEventsBetween(startOfDay, endOfDay).length > 0

    // 检查是否是被选中的日期
    const isSelected = d.isSame(current, 'day')

    gridDays.push({
      date: d.toDate(),
      dateStr: d.format('YYYY-MM-DD'),
      dayNum: d.date(),
      isCurrentMonth: d.month() === current.month(),
      isToday: d.isToday(),
      isSelected,
      lunarDay: lunarDayStr,
      lunarTerm: lunarTerm,
      hasEvents,
    })
  }
  return gridDays
})

function handleDayClick(date: Date) {
  store.setCurrentDate(date)
  // Month View 下保持 viewMode 不变，只改变 currentDate
}

const touchStart = ref({ x: 0, y: 0 })
const touchEnd = ref({ x: 0, y: 0 })
const minSwipeDistance = 50 // 最小滑动距离

function handleTouchStart(e: TouchEvent) {
  if (e.changedTouches.length > 0) {
    const touch = e.changedTouches[0]!
    touchStart.value = {
      x: touch.screenX,
      y: touch.screenY,
    }
  }
}

function handleTouchMove(e: TouchEvent) {
  if (e.changedTouches.length > 0) {
    const touch = e.changedTouches[0]!
    touchEnd.value = {
      x: touch.screenX,
      y: touch.screenY,
    }
  }
}

function handleTouchEnd() {
  const distanceX = touchEnd.value.x - touchStart.value.x
  const distanceY = touchEnd.value.y - touchStart.value.y

  // 确保是水平滑动，且距离足够
  if (Math.abs(distanceX) > minSwipeDistance && Math.abs(distanceY) < Math.abs(distanceX)) {
    if (distanceX > 0) {
      // 向右滑动 -> 上个月
      changeMonth(-1)
    } else {
      // 向左滑动 -> 下个月
      changeMonth(1)
    }
  }
}

function changeMonth(delta: number) {
  const newDate = dayjs(currentDate.value).add(delta, 'month').toDate()
  store.setCurrentDate(newDate)
}

// 确保 locale
dayjs.locale('zh-cn')

function backToToday() {
  store.setCurrentDate(new Date())
}

// 需要导入 CalendarEvent 类型

function handleEventClick(event: CalendarEvent) {
  console.log('Event clicked:', event)
  // 这里后续可以弹窗显示详情，或者跳转到编辑页
  // 暂时先只打印日志
}
</script>
