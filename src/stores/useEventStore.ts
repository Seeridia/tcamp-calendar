import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import { v4 as uuidv4 } from 'uuid'
import type { CalendarEvent } from '@/models'
import { parseICS, generateICS } from '@/utils/ical'
import { useAccountStore, DEFAULT_CALENDAR_ID } from './useAccountStore'
import { useViewStateStore } from './useViewStateStore'

/** 事件 Store */
export const useEventStore = defineStore(
  'event',
  () => {
    const accountStore = useAccountStore()
    const viewStateStore = useViewStateStore()

    /** 事件列表 */
    const events = ref<CalendarEvent[]>([])

    /** 事件索引，按日期(YYYY-MM-DD)分组 */
    const eventsIndex = computed(() => {
      const index: Record<string, CalendarEvent[]> = {}
      events.value.forEach((event) => {
        const start = dayjs(event.start).startOf('day')
        const end = dayjs(event.end).startOf('day')
        let current = start

        while (current.isBefore(end) || current.isSame(end, 'day')) {
          const dateStr = current.format('YYYY-MM-DD')
          if (!index[dateStr]) {
            index[dateStr] = []
          }
          index[dateStr].push(event)
          current = current.add(1, 'day')
        }
      })
      return index
    })

    /** Filter events based on visibility settings (optimized) */
    const visibleEventsIndex = computed(() => {
      const visibleIds = new Set(accountStore.visibleCalendarIds)
      const index: Record<string, CalendarEvent[]> = {}

      // Iterate over the keys of the full index efficiently
      const rawIndex = eventsIndex.value
      for (const date in rawIndex) {
        const dayEvents = rawIndex[date] || []
        const visibleDayEvents = dayEvents.filter(
          (e) => !e.calendarId || visibleIds.has(e.calendarId),
        )

        if (visibleDayEvents.length > 0) {
          index[date] = visibleDayEvents.sort((a, b) => a.start.getTime() - b.start.getTime())
        }
      }
      return index
    })

    /** 这里的 eventsForToday 依然保留，但可以考虑后续是否直接使用 getEventsByDate */
    const eventsForToday = computed(() => {
      const refDate = viewStateStore.view.currentDate ?? new Date()
      return getEventsByDate(refDate)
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

    /** 根据日期获取事件（使用索引） */
    function getEventsByDate(date: Date): CalendarEvent[] {
      const dateStr = dayjs(date).format('YYYY-MM-DD')
      return visibleEventsIndex.value[dateStr] || []
    }

    /** 获取日期范围内的事件 */
    function getEventsBetween(start: Date, end: Date): CalendarEvent[] {
      const results: CalendarEvent[] = []
      const seenIds = new Set<string>()
      let current = dayjs(start).startOf('day')
      const last = dayjs(end).startOf('day')

      while (current.isBefore(last) || current.isSame(last, 'day')) {
        const dateStr = current.format('YYYY-MM-DD')
        const dayEvents = eventsIndex.value[dateStr] || []
        dayEvents.forEach((e) => {
          if (!seenIds.has(e.id)) {
            if (e.calendarId && !accountStore.visibleCalendarIds.includes(e.calendarId)) return
            results.push(e)
            seenIds.add(e.id)
          }
        })
        current = current.add(1, 'day')
      }
      return results.sort((a, b) => a.start.getTime() - b.start.getTime())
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
      getEventsByDate,
      getEventsBetween,
      importEvents,
      exportEvents,
      clearEventsByCalendarId,
    }
  },
  {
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
  },
)
