export interface DayData {
  dateStr: string
  dayNum: number | null
  date: Date | null
  isToday?: boolean
  hasEvents?: boolean
}

export interface MonthData {
  id: string
  date: Date
  year: number
  monthIndex: number
  name: string
  days: DayData[]
}
