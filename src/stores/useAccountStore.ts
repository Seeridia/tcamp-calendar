import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import type { CalendarAccount } from '@/models'
import { useEventStore } from './useEventStore'

/** 默认日历 ID */
export const DEFAULT_CALENDAR_ID = 'default-calendar'

/** 日历账号 Store */
export const useAccountStore = defineStore(
  'account',
  () => {
    /** 日历列表 */
    const calendars = ref<CalendarAccount[]>([
      {
        id: DEFAULT_CALENDAR_ID,
        name: '我的日历',
        color: '#3b82f6',
        isVisible: true,
        type: 'local',
        status: 'idle',
      },
    ])

    /** 获取可见的日历 ID 列表 */
    const visibleCalendarIds = computed(() =>
      calendars.value.filter((c) => c.isVisible).map((c) => c.id),
    )

    /** 添加日历 */
    function addCalendar(payload: {
      name: string
      color: string
      type: CalendarAccount['type']
      url?: string
      refreshMinutes?: number
    }) {
      calendars.value.push({
        id: uuidv4(),
        name: payload.name,
        color: payload.color,
        isVisible: true,
        type: payload.type,
        url: payload.url,
        refreshMinutes: payload.refreshMinutes,
        status: 'idle',
      })
    }

    /** 更新日历 */
    function updateCalendar(id: string, updates: Partial<CalendarAccount>) {
      const idx = calendars.value.findIndex((c) => c.id === id)
      if (idx !== -1) {
        calendars.value[idx] = { ...calendars.value[idx], ...updates } as CalendarAccount
      }
    }

    /** 删除日历 */
    function deleteCalendar(id: string) {
      calendars.value = calendars.value.filter((c) => c.id !== id)
      useEventStore().clearEventsByCalendarId(id)
    }

    /** 切换日历显示状态 */
    function toggleCalendarVisibility(id: string) {
      const cal = calendars.value.find((c) => c.id === id)
      if (cal) {
        cal.isVisible = !cal.isVisible
      }
    }

    function getCalendarById(id: string) {
      return calendars.value.find((c) => c.id === id)
    }

    function getDefaultLocalCalendarId() {
      return calendars.value.find((c) => c.type === 'local')?.id || DEFAULT_CALENDAR_ID
    }

    return {
      calendars,
      visibleCalendarIds,
      addCalendar,
      updateCalendar,
      deleteCalendar,
      toggleCalendarVisibility,
      getCalendarById,
      getDefaultLocalCalendarId,
    }
  },
  {
    persist: true,
  },
)
