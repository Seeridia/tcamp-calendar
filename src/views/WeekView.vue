<template>
  <div
    class="flex flex-col h-full relative"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
  >
    <!-- Top Bar -->
    <div
      class="px-4 py-3 flex justify-between items-center border-b border-gray-100 dark:border-neutral-800"
    >
      <h2 class="text-xl font-semibold text-gray-900 dark:text-gray-100">
        {{ currentMonthStr }}
      </h2>
      <button
        class="w-8 h-8 flex items-center justify-center text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors text-sm font-medium"
        @click="backToToday"
      >
        今
      </button>
    </div>

    <!-- Week Header -->
    <div class="grid grid-cols-8 border-b border-gray-100 dark:border-neutral-800 z-10">
      <!-- Time Column Header (Empty) -->
      <div class="col-span-1 border-r border-gray-50 dark:border-neutral-800"></div>

      <!-- Days -->
      <div
        v-for="day in weekDays"
        :key="day.dateStr"
        class="col-span-1 py-2 flex flex-col items-center justify-center gap-1 cursor-pointer"
        :class="{ 'bg-blue-50/30 dark:bg-blue-900/10': day.isToday }"
        @click="handleDayClick(day.date)"
      >
        <span class="text-xs text-gray-500 font-medium">{{ day.dayName }}</span>
        <div
          class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors"
          :class="{
            'bg-blue-500 text-white shadow-md shadow-blue-200 dark:shadow-none': day.isSelected,
            'text-gray-900 dark:text-gray-100': !day.isSelected && !day.isToday,
            'text-blue-500': !day.isSelected && day.isToday,
          }"
        >
          {{ day.dayNum }}
        </div>
      </div>
    </div>

    <!-- Scrollable Time Grid -->
    <div ref="scrollContainer" class="flex-1 overflow-y-auto relative no-scrollbar">
      <div class="grid grid-cols-8 min-h-[1440px]">
        <!-- 24 hours * 60px/hr -->
        <!-- Time Labels -->
        <div
          class="col-span-1 border-r border-gray-100 dark:border-neutral-800 sticky left-0 z-10 text-xs text-center text-gray-400 font-medium"
        >
          <div v-for="hour in hours" :key="hour" class="h-[60px] -mt-2.5">
            {{ formatHour(hour) }}
          </div>
        </div>

        <!-- Day Columns -->
        <div
          v-for="day in weekDays"
          :key="day.dateStr"
          class="col-span-1 border-r border-gray-100 dark:border-neutral-800 relative group"
        >
          <!-- Hour Guidelines -->
          <div
            v-for="h in 24"
            :key="h"
            class="h-[60px] border-b border-gray-50/50 dark:border-neutral-800/50 w-full absolute top-0 left-0"
            :style="{ top: `${(h - 1) * 60}px` }"
          ></div>

          <!-- Events -->
          <!-- TODO: Render Events Here -->
          <div
            v-for="event in getEventsForDay(day.date)"
            :key="event.id"
            class="absolute w-[95%] left-[2.5%] rounded-md px-1 py-0.5 text-xs border-l-2 overflow-hidden cursor-pointer hover:brightness-95 transition-all"
            :style="getEventStyle(event)"
            @click.stop="handleEventClick(event)"
          >
            <div class="font-semibold truncate">{{ event.title }}</div>
            <div
              v-if="getEventDuration(event) > 45"
              class="truncate opacity-80 scale-90 origin-top-left"
            >
              {{ event.location }}
            </div>
          </div>

          <!-- Current Time Indicator (only if today) -->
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useCalendarEventsStore } from '@/stores/useCalendarStore'
import { useUserSettingsStore } from '@/stores/userSettingsStore'
import dayjs from 'dayjs'
import isToday from 'dayjs/plugin/isToday'
import weekday from 'dayjs/plugin/weekday'
import type { CalendarEvent } from '@/models'

dayjs.extend(isToday)
dayjs.extend(weekday)
dayjs.locale('zh-cn')

const store = useCalendarEventsStore()
const settingsStore = useUserSettingsStore()
const currentDate = computed(() => store.view.currentDate)

const currentMonthStr = computed(() => dayjs(currentDate.value).format('YYYY年 M月'))
const hours = Array.from({ length: 24 }, (_, i) => i)

// Helper to format hour based on setting
function formatHour(h: number) {
  const mode = settingsStore.settingConfig?.display?.timeFormatHour || '24'
  if (mode === '24') return `${h}:00`
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12} ${suffix}`
}

const weekDays = computed(() => {
  const startDaySetting = Number(settingsStore.settingConfig?.display?.startDayOfWeek ?? 1) // Default Monday

  // Calculate start of week based on setting
  // dayjs().day() returns 0 (Sun) to 6 (Sat)
  // We want to find the previous (or today) date that matches startDaySetting

  const currentDay = dayjs(currentDate.value).day() // 0-6
  let diff = currentDay - startDaySetting
  if (diff < 0) diff += 7

  const start = dayjs(currentDate.value).subtract(diff, 'day')

  const dayNamesRaw = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] // 0-6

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

function backToToday() {
  store.setCurrentDate(new Date())
}

function handleDayClick(date: Date) {
  store.setCurrentDate(date)
}

function getEventsForDay(date: Date) {
  const start = dayjs(date).startOf('day').toDate()
  const end = dayjs(date).endOf('day').toDate()
  return store.getEventsBetween(start, end)
}

function getEventStyle(event: CalendarEvent) {
  const start = dayjs(event.start)
  const end = dayjs(event.end)

  // Calculate top offset (minutes from midnight)
  const startMinutes = start.hour() * 60 + start.minute()
  const top = startMinutes // 1px per minute for simplicity?
  // Grid height: 60px per hour -> 1px per minute. Perfect.

  // Calculate height
  let durationMinutes = end.diff(start, 'minute')
  if (durationMinutes < 15) durationMinutes = 15 // min height

  return {
    top: `${top}px`,
    height: `${durationMinutes}px`,
    backgroundColor: `${event.color || '#3b82f6'}15`, // 15% opacity
    borderColor: event.color || '#3b82f6',
    color: event.color || '#3b82f6',
  }
}

function getEventDuration(event: CalendarEvent) {
  return dayjs(event.end).diff(dayjs(event.start), 'minute')
}

function handleEventClick(event: CalendarEvent) {
  console.log('Event clicked:', event)
}

// Current time indicator logic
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

  // Auto scroll to 8:00 or current time
  if (scrollContainer.value) {
    const targetScroll = Math.max(0, currentTimeTop.value - 200) // Scroll to a bit above now, or 0
    // Or default to 8:00 (480px)
    const eightAM = 480
    scrollContainer.value.scrollTop = targetScroll > eightAM ? targetScroll : eightAM
  }
})

onUnmounted(() => {
  clearInterval(timer)
})

// Swipe navigation
const touchStart = ref({ x: 0, y: 0 })
const touchEnd = ref({ x: 0, y: 0 })
const minSwipeDistance = 50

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

  // Ensure it's a horizontal swipe and long enough
  if (Math.abs(distanceX) > minSwipeDistance && Math.abs(distanceY) < Math.abs(distanceX)) {
    if (distanceX > 0) {
      // Swipe Right -> Previous Week
      changeWeek(-1)
    } else {
      // Swipe Left -> Next Week
      changeWeek(1)
    }
  }
}

function changeWeek(delta: number) {
  const newDate = dayjs(currentDate.value).add(delta, 'week').toDate()
  store.setCurrentDate(newDate)
}
</script>
