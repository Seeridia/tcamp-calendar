import dayjs from 'dayjs'
import isToday from 'dayjs/plugin/isToday'
import type { MonthData, DayData } from '@/models'
import { useEventStore } from '@/stores/useEventStore'

dayjs.extend(isToday)

export function useMonthGrid() {
  const eventStore = useEventStore()

  /**
   * 生成以指定日期为中心的月份网格（Generates a grid of months centered around a specific date）
   * @param centerDate 要以其为中心的日期（The date to center the range on）
   * @param rangeYears 前后包含的年数（默认为 3）（Number of years before and after to include (default 3)）
   * @returns MonthData 对象数组（Array of MonthData objects）
   */
  function generateMonthGrid(centerDate: Date, rangeYears: number = 3): MonthData[] {
    const center = dayjs(centerDate)
    const start = center.subtract(rangeYears, 'year').startOf('year')
    const totalMonths = (rangeYears * 2 + 1) * 12
    const result: MonthData[] = []

    for (let i = 0; i < totalMonths; i++) {
      const monthStart = start.add(i, 'month')
      const year = monthStart.year()
      const m = monthStart.month()

      let startDay: number = monthStart.day()
      if (startDay === 0) startDay = 7
      const padStart = startDay - 1

      const days: DayData[] = []

      // 填充日（在每月1号前的空位，Padding days）
      for (let p = 0; p < padStart; p++) {
        days.push({
          dateStr: `pad-${year}-${m}-${p}`,
          dayNum: null,
          date: null,
        })
      }

      // 当月实际日期（Actual days in month）
      const daysInMonth = monthStart.daysInMonth()
      for (let d = 1; d <= daysInMonth; d++) {
        const date = monthStart.date(d)
        // 优化：仅在必要时检查是否有事件（Optimization: Check for events only if necessary）
        // 注意：在循环中访问 eventStore 可能较重，除非 store 做了索引优化（Note: accessing eventStore inside loop might be heavy if not optimized in store）
        // 但 store 的索引有助于性能（but store indexing helps）
        const hasEvents = eventStore.getEventsByDate(date.toDate()).length > 0

        days.push({
          dateStr: date.format('YYYY-MM-DD'),
          dayNum: d,
          date: date.toDate(),
          isToday: date.isToday(),
          hasEvents,
        })
      }

      result.push({
        id: `${year}-${m}`,
        date: monthStart.toDate(),
        year: year,
        monthIndex: m,
        name: monthStart.format('M月'), // 或者根据需要使用格式化器（Or use a formatter if needed）
        days,
      })
    }

    return result
  }

  return {
    generateMonthGrid,
  }
}
