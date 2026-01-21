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

    /** 基于可见性设置过滤事件（已优化，Filter events based on visibility settings） */
    const visibleEventsIndex = computed(() => {
      const visibleIds = new Set(accountStore.visibleCalendarIds)
      const index: Record<string, CalendarEvent[]> = {}

      // 高效地遍历完整索引的键（Iterate over the keys of the full index efficiently）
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
        newEvent.calendarId = accountStore.getDefaultLocalCalendarId()
      }
      const targetCalendar = accountStore.getCalendarById(newEvent.calendarId)
      if (targetCalendar?.type === 'subscription') {
        newEvent.calendarId = accountStore.getDefaultLocalCalendarId()
      }
      events.value.push(newEvent)
    }

    /** 更新事件 */
    function updateEvent(id: string, updated: Partial<CalendarEvent>) {
      const idx = events.value.findIndex((e) => e.id === id)
      if (idx !== -1) {
        const existingEvent = events.value[idx]
        if (!existingEvent) return
        const targetCalendar = accountStore.getCalendarById(existingEvent.calendarId)
        if (targetCalendar?.type === 'subscription') return
        events.value[idx] = { ...existingEvent, ...updated } as CalendarEvent
      }
    }

    /** 删除事件 */
    function deleteEvent(id: string) {
      const target = events.value.find((e) => e.id === id)
      const targetCalendar = target ? accountStore.getCalendarById(target.calendarId) : undefined
      if (targetCalendar?.type === 'subscription') return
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
      const calId = targetCalendarId || accountStore.getDefaultLocalCalendarId()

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

    function replaceEventsByCalendarId(calendarId: string, newEvents: CalendarEvent[]) {
      events.value = events.value.filter((e) => e.calendarId !== calendarId)
      events.value.push(...newEvents)
    }

    async function syncSubscription(calendarId: string) {
      const calendar = accountStore.getCalendarById(calendarId)
      if (!calendar || calendar.type !== 'subscription' || !calendar.url) return 0

      accountStore.updateCalendar(calendarId, { status: 'syncing', error: undefined })

      try {
        const headers: Record<string, string> = {}
        if (calendar.etag) headers['If-None-Match'] = calendar.etag
        if (calendar.lastModified) headers['If-Modified-Since'] = calendar.lastModified

        const requestUrl = import.meta.env.DEV
          ? `/__ics_proxy?url=${encodeURIComponent(calendar.url)}`
          : calendar.url
        const response = await fetch(requestUrl, { headers })

        if (response.status === 304) {
          accountStore.updateCalendar(calendarId, {
            status: 'idle',
            lastSyncAt: new Date().toISOString(),
          })
          return 0
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const text = await response.text()
        const parsed = parseICS(text)
        const normalized = parsed.map((event) => {
          const externalId = event.externalId || event.id
          const safeExternalId = externalId || uuidv4()
          return {
            ...event,
            id: `${calendarId}::${safeExternalId}`,
            externalId: externalId || safeExternalId,
            calendarId,
            color: calendar.color,
          }
        })

        replaceEventsByCalendarId(calendarId, normalized)

        accountStore.updateCalendar(calendarId, {
          status: 'idle',
          lastSyncAt: new Date().toISOString(),
          etag: response.headers.get('etag') || calendar.etag,
          lastModified: response.headers.get('last-modified') || calendar.lastModified,
        })

        return normalized.length
      } catch (error) {
        const message = error instanceof Error ? error.message : '未知错误'
        accountStore.updateCalendar(calendarId, { status: 'error', error: message })
        return 0
      }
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
      replaceEventsByCalendarId,
      syncSubscription,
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
