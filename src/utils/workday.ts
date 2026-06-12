import calendarData from '../data/chinaWorkdays.json'
import { formatDateKey, startOfDay } from './time'

type YearCalendar = {
  holidays: string[]
  workdays: string[]
}

const calendars = calendarData.years as Record<string, YearCalendar>

const holidaySetByYear = new Map<string, Set<string>>()
const workdaySetByYear = new Map<string, Set<string>>()

for (const [year, config] of Object.entries(calendars)) {
  holidaySetByYear.set(year, new Set(config.holidays))
  workdaySetByYear.set(year, new Set(config.workdays))
}

export const CHINA_WORKDAY_CALENDAR_YEARS = Object.keys(calendars)
  .map(Number)
  .sort((a, b) => a - b)

export function hasChinaWorkdayCalendar(date: Date): boolean {
  return holidaySetByYear.has(String(date.getFullYear()))
}

function isWeekend(date: Date): boolean {
  const day = date.getDay()
  return day === 0 || day === 6
}

/** 中国大陆法定工作日：默认周一到周五，叠加国务院公布的放假与调休 */
export function isChinaWorkday(date: Date): boolean {
  const normalized = startOfDay(date)
  const key = formatDateKey(normalized)
  const year = String(normalized.getFullYear())

  const holidays = holidaySetByYear.get(year)
  const extraWorkdays = workdaySetByYear.get(year)

  if (holidays?.has(key)) return false
  if (extraWorkdays?.has(key)) return true

  if (!holidays) {
    return !isWeekend(normalized)
  }

  return !isWeekend(normalized)
}

export function countChinaWorkdaysInMonth(year: number, month: number): number {
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  let count = 0
  for (let day = 1; day <= daysInMonth; day++) {
    if (isChinaWorkday(new Date(year, month, day))) count++
  }
  return count
}

export function getChinaWorkdayCalendarNote(date = new Date()): string | null {
  const year = date.getFullYear()
  if (hasChinaWorkdayCalendar(date)) return null
  const range = CHINA_WORKDAY_CALENDAR_YEARS
  if (range.length === 0) return '暂无节假日数据，按周一至周五计算'
  return `${year} 年暂无国务院节假日数据，暂按周一至周五计算（不含调休）`
}

export function getChinaWorkdayCalendarSource(): string {
  return calendarData.source
}
