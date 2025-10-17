export type CalendarViewMode = 'year' | 'month' | 'week' | 'day'

export interface CalendarViewState {
  currentDate: Date // 当前日期
  viewMode: CalendarViewMode // 当前视图模式
}
