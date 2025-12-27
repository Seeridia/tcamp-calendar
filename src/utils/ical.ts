import ICAL from 'ical.js'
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
      const endDate = event.endDate.toJSDate()

      return {
        id: event.uid || uuidv4(),
        calendarId: 'default', // Placeholder, should be reassigned by caller
        title: event.summary || '无标题',
        start: startDate,
        end: endDate,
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

    // Time handling
    event.startDate = ICAL.Time.fromJSDate(e.start, true) // true for useUTC? Or let it be float?
    // Usually calendar UI uses local time or float time.
    // If we pass generic date objects, we should be careful.
    // For simplicity, let's treat them as floating time or convert properly.
    // Let's use local time but no timezone for now to keep it simple "floating" or just UTC.
    // Actually, `fromJSDate` uses UTC by default if not specified.

    event.endDate = ICAL.Time.fromJSDate(e.end, true)

    comp.addSubcomponent(vevent)
  })

  return comp.toString()
}
