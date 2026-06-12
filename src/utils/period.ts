import type { CheckIn, Habit } from '../types'
import { formatWeekdayList, WEEKDAY_LABELS, WEEK_STARTS_ON } from '../types'
import { endOfDay, formatDateKey, isWithinTimeWindow, startOfDay } from './time'
import { isChinaWorkday } from './workday'

export interface PeriodBounds {
  start: Date
  end: Date
  key: string
  label: string
  rangeText: string
}

export interface PeriodProgress {
  count: number
  max: number
  inWindow: boolean
  isActiveToday: boolean
  periodLabel: string
  periodRange: string
  progressPrefix: string
  completed: boolean
}

function getWeekStartsOn(habit: Habit): number {
  return habit.weekStartsOn ?? WEEK_STARTS_ON
}

function getIntervalDays(habit: Habit): number {
  return Math.max(1, habit.intervalDays ?? 7)
}

function getPeriodAnchor(habit: Habit): Date {
  const anchor = habit.periodAnchor ?? habit.createdAt.slice(0, 10)
  const [y, m, d] = anchor.split('-').map(Number)
  return startOfDay(new Date(y, m - 1, d))
}

function formatShortDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`
}

function daysBetween(a: Date, b: Date): number {
  const ms = startOfDay(b).getTime() - startOfDay(a).getTime()
  return Math.floor(ms / (24 * 60 * 60 * 1000))
}

export function isHabitActiveOnDate(habit: Habit, date: Date): boolean {
  if (habit.frequency === 'daily') {
    if (habit.daySchedule === 'workdays') {
      return isChinaWorkday(date)
    }
    return habit.activeWeekdays.includes(date.getDay())
  }
  return true
}

export function getPeriodBounds(habit: Habit, date: Date): PeriodBounds {
  const d = startOfDay(date)

  if (habit.frequency === 'daily') {
    const key = formatDateKey(d)
    return {
      start: startOfDay(d),
      end: endOfDay(d),
      key,
      label: '今日',
      rangeText: key,
    }
  }

  if (habit.frequency === 'weekly') {
    const weekStartsOn = getWeekStartsOn(habit)
    const day = d.getDay()
    const diff = (day - weekStartsOn + 7) % 7
    const start = startOfDay(new Date(d))
    start.setDate(start.getDate() - diff)
    const end = endOfDay(new Date(start))
    end.setDate(end.getDate() + 6)
    const key = formatDateKey(start)
    const weekStartLabel = WEEKDAY_LABELS[weekStartsOn]
    return {
      start,
      end,
      key: `week:${key}`,
      label: '本周',
      rangeText: `${formatShortDate(start)}–${formatShortDate(end)} · ${weekStartLabel}起算`,
    }
  }

  if (habit.frequency === 'monthly') {
    const start = startOfDay(new Date(d.getFullYear(), d.getMonth(), 1))
    const end = endOfDay(new Date(d.getFullYear(), d.getMonth() + 1, 0))
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    return {
      start,
      end,
      key: `month:${key}`,
      label: '本月',
      rangeText: `${d.getFullYear()}年${d.getMonth() + 1}月`,
    }
  }

  const anchor = getPeriodAnchor(habit)
  const interval = getIntervalDays(habit)
  const elapsed = daysBetween(anchor, d)
  const index = Math.floor(elapsed / interval)
  const start = startOfDay(new Date(anchor))
  start.setDate(start.getDate() + index * interval)
  const end = endOfDay(new Date(start))
  end.setDate(end.getDate() + interval - 1)
  const key = `custom:${formatDateKey(start)}+${interval}d#${index}`

  return {
    start,
    end,
    key,
    label: '本周期',
    rangeText: `${formatShortDate(start)}–${formatShortDate(end)} · 每${interval}天`,
  }
}

export function getValidCheckInsForPeriod(
  habit: Habit,
  checkIns: CheckIn[],
  date: Date,
): CheckIn[] {
  const { start, end } = getPeriodBounds(habit, date)

  return checkIns.filter((checkIn) => {
    if (checkIn.habitId !== habit.id) return false
    const ts = new Date(checkIn.timestamp)
    if (ts < start || ts > end) return false
    return isWithinTimeWindow(ts, habit.startTime, habit.endTime)
  })
}

export function getPeriodProgress(
  habit: Habit,
  checkIns: CheckIn[],
  now = new Date(),
): PeriodProgress {
  const bounds = getPeriodBounds(habit, now)
  const valid = getValidCheckInsForPeriod(habit, checkIns, now)
  const inWindow = isWithinTimeWindow(now, habit.startTime, habit.endTime)
  const isActiveToday = isHabitActiveOnDate(habit, now)
  const count = valid.length
  const max = habit.targetCount
  const completed = count >= max

  const progressPrefix =
    habit.frequency === 'daily'
      ? '今日'
      : habit.frequency === 'weekly'
        ? '本周'
        : habit.frequency === 'monthly'
          ? '本月'
          : '本周期'

  return {
    count,
    max,
    inWindow,
    isActiveToday,
    periodLabel: bounds.label,
    periodRange: bounds.rangeText,
    progressPrefix,
    completed,
  }
}

export function getPeriodCompletedReason(habit: Habit): string {
  switch (habit.frequency) {
    case 'weekly':
      return '本周次数已满'
    case 'monthly':
      return '本月次数已满'
    case 'custom':
      return '本周期次数已满'
    default:
      return '今日次数已满'
  }
}

export function getPeriodDoneLabel(habit: Habit): string {
  switch (habit.frequency) {
    case 'weekly':
      return '本周已完成'
    case 'monthly':
      return '本月已完成'
    case 'custom':
      return '本周期已完成'
    default:
      return '今日已完成'
  }
}

export function formatHabitScheduleSummary(habit: Habit): string {
  const countLabel =
    habit.frequency === 'daily'
      ? `每日 ${habit.targetCount} 次`
      : habit.frequency === 'weekly'
        ? `每周 ${habit.targetCount} 次`
        : habit.frequency === 'monthly'
          ? `每月 ${habit.targetCount} 次`
          : `每 ${getIntervalDays(habit)} 天 ${habit.targetCount} 次`

  const resetLabel =
    habit.frequency === 'weekly'
      ? `${WEEKDAY_LABELS[getWeekStartsOn(habit)]}起算`
      : habit.frequency === 'monthly'
        ? '每月1日重置'
        : habit.frequency === 'custom'
          ? `周期起始 ${habit.periodAnchor ?? habit.createdAt.slice(0, 10)}`
          : null

  const weekdayLabel =
    habit.frequency === 'daily'
      ? habit.daySchedule === 'workdays'
        ? '生效：法定工作日（含调休）'
        : `生效：${formatWeekdayList(habit.activeWeekdays)}`
      : null

  return [countLabel, resetLabel, weekdayLabel].filter(Boolean).join(' · ')
}

export function iteratePeriodsInMonth(
  habit: Habit,
  year: number,
  month: number,
): PeriodBounds[] {
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const seen = new Set<string>()
  const periods: PeriodBounds[] = []

  for (let day = 1; day <= daysInMonth; day++) {
    const bounds = getPeriodBounds(habit, new Date(year, month, day))
    if (!seen.has(bounds.key)) {
      seen.add(bounds.key)
      periods.push(bounds)
    }
  }

  return periods
}

export function isPeriodCompleted(
  habit: Habit,
  checkIns: CheckIn[],
  periodDate: Date,
): boolean {
  const valid = getValidCheckInsForPeriod(habit, checkIns, periodDate)
  return valid.length >= habit.targetCount
}

export function getPreviousPeriodDate(habit: Habit, date: Date): Date {
  const bounds = getPeriodBounds(habit, date)
  const prev = startOfDay(bounds.start)
  prev.setDate(prev.getDate() - 1)
  return prev
}
