import type { CalendarEvent, CalendarViewState} from "@/models";
import { defineStore } from "pinia";
import { computed, ref } from "vue";

export const useCalendarEventsStore = defineStore('calendar', () => {
  const events = ref<CalendarEvent[]>([]);
  const view = ref<CalendarViewState>({
    currentDate: new Date(),
    viewMode: 'month'
  });

  // 计算当前日期的事件
  const eventsForToday = computed(() => {
    const today = new Date();
    return events.value.filter(event =>
      event.start <= today && event.end >= today
    );
  });

  // 添加事件
  function addEvent(newEvent: CalendarEvent) {
    events.value.push(newEvent);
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
    events.value = events.value.filter(e => e.id !== id);
  }

  // 根据日期获取事件
  function getEventsFromDate(date: Date): CalendarEvent[] {
    return events.value.filter((event) => event.start <= date && event.end >= date);
  }

  // 设置视图状态
  function setViewState(mode: CalendarViewState['viewMode']) {
    view.value.viewMode = mode;
  }

  // 设置当前日期
  function setCurrentDate(date: Date) {
    view.value.currentDate = date;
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
    setCurrentDate
  };
})
