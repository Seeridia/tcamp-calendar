import dayjs from 'dayjs'
import isToday from 'dayjs/plugin/isToday'
import type { MonthData, DayData } from '@/models'
import { useEventStore } from '@/stores/useEventStore'

dayjs.extend(isToday)

export function useMonthGrid() {
  const eventStore = useEventStore()

  /**
   * Generates a grid of months centered around a specific date.
   * @param centerDate The date to center the range on.
   * @param rangeYears Number of years before and after to include (default 3).
   * @returns Array of MonthData objects.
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

      // Padding days (empty slots before the 1st of the month)
      for (let p = 0; p < padStart; p++) {
        days.push({
          dateStr: `pad-${year}-${m}-${p}`,
          dayNum: null,
          date: null,
        })
      }

      // Actual days in month
      const daysInMonth = monthStart.daysInMonth()
      for (let d = 1; d <= daysInMonth; d++) {
        const date = monthStart.date(d)
        // Optimization: Check for events only if necessary.
        // Note: accessing eventStore inside loop might be heavy if not optimized in store,
        // but store indexing helps.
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
        name: monthStart.format('M月'), // Or use a formatter if needed
        days,
      })
    }

    return result
  }

  return {
    generateMonthGrid,
  }
}
