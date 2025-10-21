export interface SettingConfig {
  interface?: {
    theme?: 'light' | 'dark' | 'system' // 界面主题，浅色、深色或系统默认
    language?: string // 界面语言，使用语言代码如 'en', 'zh-CN'
  }
  display?: {
    startDayOfWeek?: string // 一周的起始天，'0'表示星期天，'1'表示星期一
    timeFormatHour?: '12' | '24' // 时间格式，12小时制或24小时制
    extendedMonthView?: boolean // 是否显示跨月日期
  }
  reminder?: {
    enabled?: boolean // 是否启用提醒
    minutesBefore?: string // 提前多少分钟提醒，默认'15'
    allDayEventReminderTime?: string // 全天事件提醒时间，格式为 "HH:MM"
  }
}
