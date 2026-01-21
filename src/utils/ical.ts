import ICAL from 'ical.js'
import dayjs from 'dayjs'
import type { CalendarEvent } from '@/models'
import { v4 as uuidv4 } from 'uuid'

/**
 * 将 iCal 字符串解析为 CalendarEvent 数组
 * @param icalData iCal 格式的字符串
 * @returns CalendarEvent 数组
 */
export function parseICS(icalData: string): CalendarEvent[] {
  try {
    const jcalData = ICAL.parse(icalData)
    const comp = new ICAL.Component(jcalData)
    const vevents = comp.getAllSubcomponents('vevent')

    return vevents.map((vevent) => {
      const event = new ICAL.Event(vevent)

      const startDate = event.startDate.toJSDate()
      let endDate = event.endDate?.toJSDate()
      const isAllDay = event.startDate.isDate

      if (!endDate) {
        const duration = event.duration
        if (duration) {
          const endTime = event.startDate.clone()
          endTime.addDuration(duration)
          endDate = endTime.toJSDate()
        } else {
          endDate = startDate
        }
      }

      if (isAllDay && dayjs(endDate).isSame(startDate, 'day')) {
        endDate = dayjs(startDate).endOf('day').toDate()
      }

      return {
        id: event.uid || uuidv4(),
        externalId: event.uid || undefined,
        calendarId: 'default', // 占位符，调用方应重新指定（Placeholder, should be reassigned by caller）
        title: event.summary || '无标题',
        start: startDate,
        end: endDate,
        allDay: isAllDay,
        description: event.description || '',
        location: event.location || '',
        color: '#3b82f6', // 默认颜色
      }
    })
  } catch (error) {
    console.error('Error parsing ICS data:', error)
    return []
  }
}

/**
 * 将 CalendarEvent 数组转换为 iCal 字符串
 * @param events CalendarEvent 数组
 * @returns iCal 格式的字符串
 */
export function generateICS(events: CalendarEvent[]): string {
  const comp = new ICAL.Component(['vcalendar', [], []])
  comp.updatePropertyWithValue('prodid', '-//TCamp Calendar//CN')
  comp.updatePropertyWithValue('version', '2.0')

  events.forEach((e) => {
    const vevent = new ICAL.Component('vevent')
    const event = new ICAL.Event(vevent)

    event.uid = e.id
    event.summary = e.title
    event.description = e.description || ''
    event.location = e.location || ''

    if (e.allDay) {
      const startDateStr = dayjs(e.start).format('YYYY-MM-DD')
      const endDateStr = dayjs(e.end).startOf('day').add(1, 'day').format('YYYY-MM-DD')
      event.startDate = ICAL.Time.fromDateString(startDateStr)
      event.endDate = ICAL.Time.fromDateString(endDateStr)
    } else {
      event.startDate = ICAL.Time.fromJSDate(e.start, false)
      event.endDate = ICAL.Time.fromJSDate(e.end, false)
    }

    comp.addSubcomponent(vevent)
  })

  return comp.toString()
}
