<template>
  <div
    ref="swipeTarget"
    class="flex-1 flex flex-col min-h-0 h-full transition-all duration-300 ease-in-out"
  >
    <!-- 可滚动的时间网格（Scrollable Time Grid） -->
    <div ref="scrollContainer" class="flex-1 overflow-y-auto relative no-scrollbar">
      <!-- 周视图头部（Week Header） -->
      <div
        class="grid grid-cols-8 border-b border-gray-100 dark:border-neutral-800 z-20 sticky top-0 bg-gray-100/90 dark:bg-black/80"
      >
        <!-- 时间列头（空，用于对齐，Time Column Header） -->
        <div class="col-span-1 border-r border-gray-50 dark:border-neutral-800"></div>

        <!-- 天（Days） -->
        <div
          v-for="day in weekDays"
          :key="day.dateStr"
          class="col-span-1 py-2 flex flex-col items-center justify-center gap-1 cursor-pointer"
          :class="{
            'bg-blue-50/30 dark:bg-blue-900/10': day.isToday,
            'bg-blue-100/60 dark:bg-blue-900/20': day.isSelected && !day.isToday,
          }"
          @click="handleDayClick(day.date)"
        >
          <span class="text-xs text-gray-500 font-medium">{{ day.dayName }}</span>
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors"
            :class="{
              'bg-blue-500 text-white': day.isSelected,
              'text-gray-900 dark:text-gray-100': !day.isSelected && !day.isToday,
              'text-blue-500': !day.isSelected && day.isToday,
            }"
          >
            {{ day.dayNum }}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-8 min-h-[1440px]">
        <!-- 24 hours * 60px/hr -->
        <!-- 时间标签（Time Labels） -->
        <div
          class="col-span-1 border-r border-gray-100 dark:border-neutral-800 sticky left-0 z-10 text-xs text-center text-gray-400 font-medium"
        >
          <div
            v-for="hour in hours"
            :key="hour"
            class="h-[60px] flex items-start justify-center pt-1"
          >
            {{ formatHour(hour) }}
          </div>
        </div>

        <!-- 天列（Day Columns） -->
        <div
          v-for="day in weekDays"
          :key="day.dateStr"
          class="col-span-1 border-r border-gray-100 dark:border-neutral-800 relative group"
          :class="{ 'bg-blue-50/40 dark:bg-blue-900/10': day.isSelected }"
        >
          <!-- 小时参考线（Hour Guidelines） -->
          <div
            v-for="h in 24"
            :key="h"
            class="h-[60px] border-b border-gray-50/50 dark:border-neutral-800/50 w-full absolute top-0 left-0"
            :style="{ top: `${(h - 1) * 60}px` }"
          ></div>

          <!-- 事件（Events） -->
          <div
            v-for="event in eventsByDate[day.dateStr] || []"
            :key="event.id"
            class="absolute w-[95%] left-[2.5%] rounded-md px-1 py-0.5 text-xs border-l-2 overflow-hidden cursor-pointer hover:brightness-95 transition-all"
            :style="getEventStyle(event)"
            @click.stop="handleEventClick(event)"
          >
            <div
              class="font-semibold whitespace-normal break-words"
              :style="getTitleClampStyle(event)"
            >
              {{ event.title }}
            </div>
            <div
              v-if="getEventDuration(event) > 45"
              class="opacity-80 scale-90 origin-top-left whitespace-normal break-words"
              :style="getLocationClampStyle(event)"
            >
              {{ event.location }}
            </div>
          </div>

          <!-- 当前时间指示（仅当为今天，Current Time Indicator） -->
          <div
            v-if="day.isToday"
            class="absolute w-full border-t-2 border-red-400 z-20 pointer-events-none"
            :style="{ top: currentTimeTop + 'px' }"
          >
            <div class="absolute -left-1.5 -top-1 w-2 h-2 rounded-full bg-red-400"></div>
          </div>
        </div>
      </div>
    </div>

    <EventDetailDialog v-model="showDetail" :event="selectedEvent" @edit="handleEditEvent" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { CSSProperties } from 'vue'
import { useEventStore } from '@/stores/useEventStore'
import { useViewStateStore } from '@/stores/useViewStateStore'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import dayjs from 'dayjs'
import isToday from 'dayjs/plugin/isToday'
import weekday from 'dayjs/plugin/weekday'
import type { CalendarEvent } from '@/models'
import EventDetailDialog from '@/components/event/EventDetailDialog.vue'
import { getWeekDayNames } from '@/utils/date'

import { useSwipe } from '@vueuse/core'
import { useRouter } from 'vue-router'

dayjs.extend(isToday)
dayjs.extend(weekday)

const eventStore = useEventStore()
const viewStateStore = useViewStateStore()
const settingsStore = useUserSettingsStore()
const router = useRouter()
const currentDate = computed(() => viewStateStore.view.currentDate)
const showDetail = ref(false)
const selectedEvent = ref<CalendarEvent | null>(null)

const swipeTarget = ref<HTMLElement | null>(null)
useSwipe(swipeTarget, {
  threshold: 50,
  onSwipeEnd(e, direction) {
    if (direction === 'left') changeWeek(1)
    if (direction === 'right') changeWeek(-1)
  },
})

const hours = Array.from({ length: 24 }, (_, i) => i)

/** 格式化小时显示 */
function formatHour(h: number) {
  const mode = settingsStore.settingConfig?.display?.timeFormatHour || '24'
  if (mode === '24') return `${h}:00`
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12} ${suffix}`
}

const weekDays = computed(() => {
  const startDaySetting = Number(settingsStore.settingConfig?.display?.startDayOfWeek ?? 1)

  // 根据周起始日设置计算本周的第一天
  const currentDay = dayjs(currentDate.value).day()
  let diff = currentDay - startDaySetting
  if (diff < 0) diff += 7

  const start = dayjs(currentDate.value).subtract(diff, 'day')
  const dayNamesRaw = getWeekDayNames(settingsStore.settingConfig?.interface?.language)

  return Array.from({ length: 7 }, (_, i) => {
    const d = start.add(i, 'day')
    const dayIndex = d.day()
    return {
      date: d.toDate(),
      dateStr: d.format('YYYY-MM-DD'),
      dayNum: d.date(),
      dayName: dayNamesRaw[dayIndex],
      isToday: d.isToday(),
      isSelected: d.isSame(currentDate.value, 'day'),
    }
  })
})

const eventsByDate = computed<Record<string, CalendarEvent[]>>(() => {
  const index: Record<string, CalendarEvent[]> = {}
  weekDays.value.forEach((day) => {
    index[day.dateStr] = eventStore.getEventsByDate(day.date)
  })
  return index
})

function handleDayClick(date: Date) {
  viewStateStore.setCurrentDate(date)
}

/** 获取事件样式 */
function getEventStyle(event: CalendarEvent) {
  const start = dayjs(event.start)
  const end = dayjs(event.end)

  // 计算顶部偏移（距离午夜的分钟数）
  const startMinutes = start.hour() * 60 + start.minute()
  const top = startMinutes

  // 计算高度（每分钟1像素）
  let durationMinutes = end.diff(start, 'minute')
  if (durationMinutes < 15) durationMinutes = 15 // 最小高度

  return {
    top: `${top}px`,
    height: `${durationMinutes}px`,
    backgroundColor: `${event.color || '#3b82f6'}15`,
    borderColor: event.color || '#3b82f6',
    color: event.color || '#3b82f6',
  }
}

function getEventDuration(event: CalendarEvent) {
  return dayjs(event.end).diff(dayjs(event.start), 'minute')
}

function getTitleClampStyle(event: CalendarEvent) {
  const duration = getEventDuration(event)
  let lines = 1
  if (duration > 30 && duration <= 60) lines = 2
  else if (duration > 60 && duration <= 90) lines = 3
  else if (duration > 90) lines = 4

  const style: CSSProperties = {
    display: '-webkit-box',
    WebkitLineClamp: lines,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  }
  return style
}

function getLocationClampStyle(event: CalendarEvent) {
  const duration = getEventDuration(event)
  const lines = Math.min(6, Math.max(1, Math.floor(duration / 30)))

  const style: CSSProperties = {
    display: '-webkit-box',
    WebkitLineClamp: lines,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  }
  return style
}

function handleEventClick(event: CalendarEvent) {
  selectedEvent.value = event
  showDetail.value = true
}

// 当前时刻指示器逻辑
const currentTimeTop = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

function updateTime() {
  const now = dayjs()
  const minutes = now.hour() * 60 + now.minute()
  currentTimeTop.value = minutes
}

const scrollContainer = ref<HTMLElement | null>(null)

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 60000)

  // 自动滚动到 8:00 或当前时刻
  if (scrollContainer.value) {
    const targetScroll = Math.max(0, currentTimeTop.value - 200)
    const eightAM = 480
    scrollContainer.value.scrollTop = targetScroll > eightAM ? targetScroll : eightAM
  }
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

function changeWeek(delta: number) {
  const newDate = dayjs(currentDate.value).add(delta, 'week').toDate()
  viewStateStore.setCurrentDate(newDate)
}

function handleEditEvent() {
  if (selectedEvent.value) {
    router.push(`/event/${selectedEvent.value.id}/edit`)
  }
}
</script>
