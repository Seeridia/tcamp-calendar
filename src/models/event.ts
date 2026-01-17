export interface CalendarEvent {
  id: string // 唯一标识
  calendarId: string // 所属日历ID
  externalId?: string // 订阅源唯一标识（如 ICS UID）
  title: string // 事件标题
  description?: string // 描述
  start: Date // 开始时间
  end: Date // 结束时间
  allDay?: boolean // 是否为全天事件
  location?: string // 地点
  recurrenceRule?: string // RFC5545 RRULE（如每周重复）
  reminders?: Reminder[] // 提醒信息
  color?: string // 自定义颜色
}

export interface Reminder {
  minutesBefore: number // 提前多少分钟提醒
  method: 'popup' | 'email' | 'notification'
}
