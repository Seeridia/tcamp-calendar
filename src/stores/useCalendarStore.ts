import type { CalendarEvent, CalendarViewState } from '@/models'
import dayjs from 'dayjs'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { parseICS, generateICS } from '@/utils/ical'
import { v4 as uuidv4 } from 'uuid'

const mockEvents: CalendarEvent[] = [
  {
    id: '1',
    title: '团队会议',
    start: new Date('2025-12-15T10:00:00'),
    end: new Date('2025-12-15T11:00:00'),
    description: '每周团队同步会议，讨论项目进展和任务分配。',
    color: '#FF5733',
  },
  {
    id: '5',
    title: '团队会议',
    start: new Date('2025-12-15T09:00:00'),
    end: new Date('2025-12-15T10:00:00'),
    description: '每周团队同步会议，讨论项目进展和任务分配。',
    color: '#FF5733',
  },
  {
    id: '2',
    title: '产品发布会',
    start: new Date('2025-12-15T14:00:00'),
    end: new Date('2025-12-15T16:00:00'),
    description: '新产品发布及演示活动，邀请客户和媒体参加。',
    color: '#33C3FF',
  },
  {
    id: '3',
    title: '年度体检',
    start: new Date('2025-12-15T09:00:00'),
    end: new Date('2025-12-15T12:00:00'),
    description: '公司组织的年度健康体检，地点在市中心医院。',
    color: '#28A745',
  },
  {
    id: '6',
    title: '年度体检',
    start: new Date('2025-12-15T14:00:00'),
    end: new Date('2025-12-15T16:00:00'),
    description: '公司组织的年度健康体检，地点在市中心医院。',
    color: '#28A745',
  },
]

export const useCalendarEventsStore = defineStore(
  'calendar',
  () => {
    /** @type {import('vue').Ref<CalendarEvent[]>} 事件列表 */
    const events = ref<CalendarEvent[]>(mockEvents)
    /** @type {import('vue').Ref<CalendarViewState>} 视图状态 */
    const view = ref<CalendarViewState>({
      currentDate: new Date(),
      viewMode: 'month',
    })

    /** 计算当前日期的事件 */
    const eventsForToday = computed(() => {
      const refDate = view.value.currentDate ?? dayjs()
      const startOfDay = dayjs(refDate).startOf('day').toDate()
      const endOfDay = dayjs(refDate).endOf('day').toDate()

      return events.value
        .filter((event) => {
          return event.start <= endOfDay && event.end >= startOfDay
        }) // 过滤出今天的事件
        .sort((a, b) => a.start.getTime() - b.start.getTime()) // 按开始时间排序
    })

    /**
     * 添加事件
     * @param {CalendarEvent} newEvent - 新事件
     */
    function addEvent(newEvent: CalendarEvent) {
      if (!newEvent.id) {
        newEvent.id = uuidv4()
      }
      events.value.push(newEvent)
    }

    /**
     * 更新事件
     * @param {string} id - 事件ID
     * @param {Partial<CalendarEvent>} updated - 更新的字段
     */
    function updateEvent(id: string, updated: Partial<CalendarEvent>) {
      const idx = events.value.findIndex((e) => e.id === id)
      if (idx !== -1) {
        events.value[idx] = { ...events.value[idx], ...updated } as CalendarEvent
      }
    }

    /**
     * 删除事件
     * @param {string} id - 事件ID
     */
    function deleteEvent(id: string) {
      events.value = events.value.filter((e) => e.id !== id)
    }

    /**
     * 根据日期获取事件
     * @param {Date} date - 日期
     * @returns {CalendarEvent[]} 事件列表
     */
    function getEventsFromDate(date: Date): CalendarEvent[] {
      return events.value.filter((event) => event.start <= date && event.end >= date)
    }

    /**
     * 获取指定日期范围内的事件
     * @param {Date} start - 开始日期
     * @param {Date} end - 结束日期
     * @returns {CalendarEvent[]} 事件列表
     */
    function getEventsBetween(start: Date, end: Date): CalendarEvent[] {
      return events.value
        .filter((event) => {
          // 事件结束时间大于范围开始时间，且事件开始时间小于范围结束时间（即有交集）
          return event.end >= start && event.start <= end
        })
        .sort((a, b) => a.start.getTime() - b.start.getTime())
    }

    /**
     * 设置视图状态
     * @param {CalendarViewState['viewMode']} mode - 视图模式
     */
    function setViewState(mode: CalendarViewState['viewMode']) {
      view.value.viewMode = mode
    }

    /**
     * 设置当前日期
     * @param {Date} date - 日期
     */
    function setCurrentDate(date: Date) {
      view.value.currentDate = date
    }

    /**
     * 设置当前视图下的日期
     * @param {Date} date - 日期
     * @param {CalendarViewState['viewMode']} mode - 视图模式
     * @returns {string} 显示的日期字符串
     */
    function setShowDate(date: Date, mode: CalendarViewState['viewMode']): string {
      view.value.viewMode = mode

      let showDate: string
      if (mode === 'day') {
        showDate = `今日`
      } else if (mode === 'month' || mode === 'week') {
        showDate = `${date.getFullYear()} / ${date.getMonth() + 1}`
      } else {
        showDate = `${date.getFullYear()}`
      }
      console.log('showDate', showDate)
      return showDate
    }

    // --- iCal Support ---

    function importEvents(icalData: string) {
      const newEvents = parseICS(icalData)
      if (newEvents.length > 0) {
        // Merge or Append? For now append.
        // Could check for duplicates by ID
        newEvents.forEach((e) => {
          if (!events.value.some((existing) => existing.id === e.id)) {
            events.value.push(e)
          }
        })
      }
      return newEvents.length
    }

    function exportEvents(): string {
      return generateICS(events.value)
    }

    return {
      events,
      view,
      eventsForToday,
      addEvent,
      updateEvent,
      deleteEvent,
      getEventsFromDate,
      getEventsBetween,
      setViewState,
      setCurrentDate,
      setShowDate,
      importEvents,
      exportEvents,
    }
  },
  {
    persist: {
      pick: ['events', 'view'], // storage key defaults to store id 'calendar'
      // Need to handle Date serialization?
      // pinia-plugin-persistedstate uses JSON.stringify/parse by default.
      // Dates become strings. Need deserializer.
      serializer: {
        serialize: JSON.stringify,
        deserialize: (str: string) => {
          const data = JSON.parse(str)
          // Revive dates in events
          if (data.events) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            data.events = data.events.map((e: any) => ({
              ...e,
              start: new Date(e.start),
              end: new Date(e.end),
            }))
          }
          if (data.view && data.view.currentDate) {
            data.view.currentDate = new Date(data.view.currentDate)
          }
          return data
        },
      },
    },
  },
)
