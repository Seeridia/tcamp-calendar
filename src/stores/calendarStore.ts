import type { CalendarEvent, CalendarViewState} from "@/models";
import { defineStore } from "pinia";
import { computed, ref } from "vue";

const mockEvents: CalendarEvent[] = [
  {
    id: '1',
    title: '团队会议',
    start: new Date('2025-10-18T10:00:00'),
    end: new Date('2025-10-18T11:00:00'),
    description: '每周团队同步会议，讨论项目进展和任务分配。',
    color: '#FF5733',
  },
  {
    id: '2',
    title: '产品发布会',
    start: new Date('2024-06-15T14:00:00'),
    end: new Date('2024-06-15T16:00:00'),
    description: '新产品发布及演示活动，邀请客户和媒体参加。',
    color: '#33C3FF',
  },
  {
    id: '3',
    title: '年度体检',
    start: new Date('2024-06-20T09:00:00'),
    end: new Date('2024-06-20T12:00:00'),
    description: '公司组织的年度健康体检，地点在市中心医院。',
    color: '#28A745',
  },
]

export const useCalendarEventsStore = defineStore('calendar', () => {
  const events = ref<CalendarEvent[]>(mockEvents)
  const view = ref<CalendarViewState>({
    currentDate: new Date(),
    viewMode: 'month',
  })

  // 计算当前日期的事件
  const eventsForToday = computed(() => {
    const refDate = view.value.currentDate ?? new Date()
    const startOfDay = new Date(
      refDate.getFullYear(),
      refDate.getMonth(),
      refDate.getDate(),
      0,
      0,
      0,
      0,
    )
    const endOfDay = new Date(
      refDate.getFullYear(),
      refDate.getMonth(),
      refDate.getDate(),
      23,
      59,
      59,
      999,
    )

    return events.value.filter((event) => {
      return event.start <= endOfDay && event.end >= startOfDay
    })
  })

  // 添加事件
  function addEvent(newEvent: CalendarEvent) {
    events.value.push(newEvent)
  }

  // 更新时间
  function updateEvent(id: string, updated: Partial<CalendarEvent>) {
    const idx = events.value.findIndex((e) => e.id === id)
    if (idx !== -1) {
      events.value[idx] = { ...events.value[idx], ...updated } as CalendarEvent
    }
  }

  // 删除事件
  function deleteEvent(id: string) {
    events.value = events.value.filter((e) => e.id !== id)
  }

  // 根据日期获取事件
  function getEventsFromDate(date: Date): CalendarEvent[] {
    return events.value.filter((event) => event.start <= date && event.end >= date)
  }

  // 设置视图状态
  function setViewState(mode: CalendarViewState['viewMode']) {
    view.value.viewMode = mode
  }

  // 设置当前日期
  function setCurrentDate(date: Date) {
    view.value.currentDate = date
  }

  // 设置当前视图下的日期
  function setShowDate(date: Date, mode: CalendarViewState['viewMode']): string {
    view.value.viewMode = mode

    let showDate: string
    if (mode === 'day') {
      showDate = `${date.getFullYear()} / ${date.getMonth() + 1} / ${date.getDate()}`
    } else if (mode === 'month' || mode === 'week') {
      showDate = `${date.getFullYear()} / ${date.getMonth() + 1}`
    } else {
      showDate = `${date.getFullYear()}`
    }
    console.log('showDate', showDate)
    return showDate
  }

  return {
    events,
    view,
    eventsForToday,
    addEvent,
    updateEvent,
    deleteEvent,
    getEventsFromDate,
    setViewState,
    setCurrentDate,
    setShowDate,
  }
})
