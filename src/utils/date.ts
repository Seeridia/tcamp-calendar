import dayjs from 'dayjs'
import isToday from 'dayjs/plugin/isToday'
import weekday from 'dayjs/plugin/weekday'
import { Lunar } from 'lunar-javascript'

dayjs.extend(isToday)
dayjs.extend(weekday)

type SupportedLanguage = 'zh-CN' | 'en'

function normalizeLanguage(lang?: string): SupportedLanguage {
  return lang === 'en' ? 'en' : 'zh-CN'
}

/**
 * 获取星期表头
 * @param startDayOfWeek 每周起始日 (0: 周日, 1: 周一)
 * @param language 语言代码
 */
export function getWeekDays(startDayOfWeek: number = 1, language?: string) {
  const lang = normalizeLanguage(language)
  const days =
    lang === 'en'
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['日', '一', '二', '三', '四', '五', '六']
  if (startDayOfWeek === 0) return days
  return [...days.slice(1), days[0]]
}

/**
 * 获取完整星期名称
 * @param language 语言代码
 */
export function getWeekDayNames(language?: string) {
  const lang = normalizeLanguage(language)
  return lang === 'en'
    ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    : ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
}

/**
 * 获取农历和节气信息
 * @param date 日期对象
 */
export function getLunarInfo(date: Date) {
  const lunar = Lunar.fromDate(date)
  let lunarDayStr = lunar.getDayInChinese()
  if (lunarDayStr === '初一') {
    lunarDayStr = lunar.getMonthInChinese() + '月'
  }
  return {
    lunarDay: lunarDayStr,
    lunarTerm: lunar.getJieQi(),
    isTerm: !!lunar.getJieQi(),
    monthInGanZhi: lunar.getMonthInGanZhi(),
    dayInGanZhi: lunar.getDayInGanZhi(),
    monthInChinese: lunar.getMonthInChinese(),
    dayInChinese: lunar.getDayInChinese(),
  }
}

/**
 * 生成月份网格数据
 * @param currentDate 当前日期
 * @param startDayOfWeek 每周起始日 (0: 周日, 1: 周一)
 */
export function generateMonthGrid(currentDate: Date, startDayOfWeek: number = 1) {
  const current = dayjs(currentDate)
  const startOfMonth = current.startOf('month')
  const startOfMonthDay = startOfMonth.day()
  const daysInMonth = current.daysInMonth()

  let diff = startOfMonthDay - startDayOfWeek
  if (diff < 0) diff += 7

  const totalCells = diff + daysInMonth
  const rowCount = Math.ceil(totalCells / 7)
  const cellCount = rowCount * 7

  const startDate = startOfMonth.subtract(diff, 'day')
  const grid = []

  for (let i = 0; i < cellCount; i++) {
    const d = startDate.add(i, 'day')
    grid.push({
      date: d.toDate(),
      dateStr: d.format('YYYY-MM-DD'),
      dayNum: d.date(),
      month: d.month(),
      isCurrentMonth: d.month() === current.month(),
      isToday: d.isToday(),
    })
  }
  return grid
}
