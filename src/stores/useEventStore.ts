import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import { v4 as uuidv4 } from 'uuid'
import type { CalendarEvent } from '@/models'
import { parseICS, generateICS } from '@/utils/ical'
import { useAccountStore, DEFAULT_CALENDAR_ID } from './useAccountStore'
import { useViewStateStore } from './useViewStateStore'

/** 事件 Store */
export const useEventStore = defineStore('event', () => {
  const accountStore = useAccountStore()
  const viewStateStore = useViewStateStore()

  /** 事件列表 */
  const events = ref<CalendarEvent[]>([])

  /** 今天的事件（已按可见日历过滤并排序） */
  const eventsForToday = computed(() => {
    const refDate = viewStateStore.view.currentDate ?? dayjs()
    const startOfDay = dayjs(refDate).startOf('day').toDate()
    const endOfDay = dayjs(refDate).endOf('day').toDate()

    return events.value
      .filter((event) => {
        if (event.calendarId && !accountStore.visibleCalendarIds.includes(event.calendarId)) {
          return false
        }
        return event.start <= endOfDay && event.end >= startOfDay
      })
      .sort((a, b) => a.start.getTime() - b.start.getTime())
  })

  /** 添加事件 */
  function addEvent(newEvent: CalendarEvent) {
    if (!newEvent.id) {
      newEvent.id = uuidv4()
    }
    if (!newEvent.calendarId) {
      newEvent.calendarId = accountStore.calendars[0]?.id || DEFAULT_CALENDAR_ID
    }
    events.value.push(newEvent)
  }

  /** 更新事件 */
  function updateEvent(id: string, updated: Partial<CalendarEvent>) {
    const idx = events.value.findIndex((e) => e.id === id)
    if (idx !== -1) {
      events.value[idx] = { ...events.value[idx], ...updated } as CalendarEvent
    }
  }

  /** 删除事件 */
  function deleteEvent(id: string) {
    events.value = events.value.filter((e) => e.id !== id)
  }

  /** 获取特定日期的事件 */
  function getEventsFromDate(date: Date): CalendarEvent[] {
    return events.value.filter((event) => {
      if (event.calendarId && !accountStore.visibleCalendarIds.includes(event.calendarId)) return false
      return event.start <= date && event.end >= date
    })
  }

  /** 获取日期范围内的事件 */
  function getEventsBetween(start: Date, end: Date): CalendarEvent[] {
    return events.value
      .filter((event) => {
        if (event.calendarId && !accountStore.visibleCalendarIds.includes(event.calendarId)) return false
        return event.end >= start && event.start <= end
      })
      .sort((a, b) => a.start.getTime() - b.start.getTime())
  }

  /** 导入 iCal 事件 */
  function importEvents(icalData: string, targetCalendarId?: string) {
    const newEvents = parseICS(icalData)
    const calId = targetCalendarId || accountStore.calendars[0]?.id || DEFAULT_CALENDAR_ID

    if (newEvents.length > 0) {
      newEvents.forEach((e) => {
        e.calendarId = calId
        if (!events.value.some((existing) => existing.id === e.id)) {
          events.value.push(e)
        }
      })
    }
    return newEvents.length
  }

  /** 导出可见事件为 iCal 格式 */
  function exportEvents(): string {
    const visibleEvents = events.value.filter((e) =>
      accountStore.visibleCalendarIds.includes(e.calendarId),
    )
    return generateICS(visibleEvents)
  }

  /** 清除日历下的所有事件 */
  function clearEventsByCalendarId(calendarId: string) {
    events.value = events.value.filter((e) => e.calendarId !== calendarId)
  }

  return {
    events,
    eventsForToday,
    addEvent,
    updateEvent,
    deleteEvent,
    getEventsFromDate,
    getEventsBetween,
    importEvents,
    exportEvents,
    clearEventsByCalendarId,
  }
}, {
  persist: {
    serializer: {
      serialize: JSON.stringify,
      deserialize: (str: string) => {
        const data = JSON.parse(str)
        if (data.events) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data.events = data.events.map((e: any) => ({
            ...e,
            start: new Date(e.start),
            end: new Date(e.end),
            calendarId: e.calendarId || DEFAULT_CALENDAR_ID,
          }))
        }
        return data
      },
    },
  },
})
