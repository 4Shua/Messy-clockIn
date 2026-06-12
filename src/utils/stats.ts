import type { CheckIn, Habit } from '../types'
import {
  getPeriodBounds,
  getPeriodDoneLabel,
  getPeriodProgress,
  getPeriodCompletedReason,
  getPreviousPeriodDate,
  getValidCheckInsForPeriod,
  isHabitActiveOnDate,
  isPeriodCompleted,
  iteratePeriodsInMonth,
} from './period'
import {
  endOfDay,
  formatDateKey,
  getDaysInMonth,
  isWithinTimeWindow,
  startOfDay,
} from './time'

export { isHabitActiveOnDate } from './period'

export function getValidCheckInsForDay(
  habit: Habit,
  checkIns: CheckIn[],
  date: Date,
): CheckIn[] {
  return getValidCheckInsForPeriod(habit, checkIns, date)
}

export function isDayCompleted(
  habit: Habit,
  checkIns: CheckIn[],
  date: Date,
): boolean {
  if (habit.frequency === 'daily') {
    if (!isHabitActiveOnDate(habit, date)) return false
    const valid = getValidCheckInsForPeriod(habit, checkIns, date)
    return valid.length >= habit.targetCount
  }
  return isPeriodCompleted(habit, checkIns, date)
}

export function getTodayProgress(
  habit: Habit,
  checkIns: CheckIn[],
  now = new Date(),
) {
  return getPeriodProgress(habit, checkIns, now)
}

export function canCheckInNow(
  habit: Habit,
  checkIns: CheckIn[],
  now = new Date(),
): { allowed: boolean; reason?: string } {
  const progress = getPeriodProgress(habit, checkIns, now)

  if (habit.frequency === 'daily' && !progress.isActiveToday) {
    return {
      allowed: false,
      reason: habit.daySchedule === 'workdays' ? '今日非工作日' : '今日不生效',
    }
  }

  if (!progress.inWindow) {
    return {
      allowed: false,
      reason: `打卡时段 ${habit.startTime}–${habit.endTime}`,
    }
  }

  if (progress.completed) {
    return { allowed: false, reason: getPeriodCompletedReason(habit) }
  }

  return { allowed: true }
}

export interface MonthlyStats {
  year: number
  month: number
  frequency: Habit['frequency']
  completedPeriods: number
  totalPeriods: number
  completedDays: number
  activeDays: number
  dayStatus: Record<string, 'completed' | 'partial' | 'missed' | 'inactive'>
  streak: number
  summaryPrimary: string
  summarySecondary: string
  summaryTertiary: string
}

function getDailyDayStatus(
  habit: Habit,
  checkIns: CheckIn[],
  year: number,
  month: number,
): Pick<MonthlyStats, 'dayStatus' | 'completedDays' | 'activeDays'> {
  const daysInMonth = getDaysInMonth(year, month)
  const dayStatus: MonthlyStats['dayStatus'] = {}
  let completedDays = 0
  let activeDays = 0

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day)
    const key = formatDateKey(date)

    if (!isHabitActiveOnDate(habit, date)) {
      dayStatus[key] = 'inactive'
      continue
    }

    activeDays++
    const valid = getValidCheckInsForPeriod(habit, checkIns, date)

    if (valid.length >= habit.targetCount) {
      dayStatus[key] = 'completed'
      completedDays++
    } else if (valid.length > 0) {
      dayStatus[key] = 'partial'
    } else {
      dayStatus[key] = 'missed'
    }
  }

  return { dayStatus, completedDays, activeDays }
}

function getPeriodicDayStatus(
  habit: Habit,
  checkIns: CheckIn[],
  year: number,
  month: number,
): Pick<MonthlyStats, 'dayStatus' | 'completedDays' | 'activeDays'> {
  const daysInMonth = getDaysInMonth(year, month)
  const dayStatus: MonthlyStats['dayStatus'] = {}
  let completedDays = 0

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day)
    const key = formatDateKey(date)
    const dayCheckIns = checkIns.filter((item) => {
      if (item.habitId !== habit.id) return false
      const ts = new Date(item.timestamp)
      return (
        ts >= startOfDay(date) &&
        ts <= endOfDay(date) &&
        isWithinTimeWindow(ts, habit.startTime, habit.endTime)
      )
    })

    if (dayCheckIns.length > 0) {
      dayStatus[key] = 'completed'
      completedDays++
    } else {
      dayStatus[key] = 'inactive'
    }
  }

  const periods = iteratePeriodsInMonth(habit, year, month)
  const now = new Date()
  for (const period of periods) {
    if (period.end >= now) continue
    if (isPeriodCompleted(habit, checkIns, period.start)) continue

    const lastDay = startOfDay(new Date(period.end))
    if (lastDay.getFullYear() !== year || lastDay.getMonth() !== month) continue
    const key = formatDateKey(lastDay)
    if (dayStatus[key] === 'inactive') {
      dayStatus[key] = 'missed'
    }
  }

  return { dayStatus, completedDays, activeDays: daysInMonth }
}

function countCompletedPeriodsInMonth(
  habit: Habit,
  checkIns: CheckIn[],
  year: number,
  month: number,
): { completed: number; total: number } {
  const periods = iteratePeriodsInMonth(habit, year, month)
  const completed = periods.filter((period) =>
    isPeriodCompleted(habit, checkIns, period.start),
  ).length
  return { completed, total: periods.length }
}

function getSummaryLabels(habit: Habit): {
  primary: string
  secondary: string
  tertiary: string
} {
  if (habit.frequency === 'daily' && habit.daySchedule === 'workdays') {
    return {
      primary: '本月完成工作日',
      secondary: '连续打卡天数',
      tertiary: '工作日完成率',
    }
  }

  switch (habit.frequency) {
    case 'weekly':
      return {
        primary: '本月完成周数',
        secondary: '连续完成周数',
        tertiary: '周完成率',
      }
    case 'monthly':
      return {
        primary: '本月完成次数',
        secondary: '连续完成月数',
        tertiary: '月完成率',
      }
    case 'custom':
      return {
        primary: '本月完成周期',
        secondary: '连续完成周期',
        tertiary: '周期完成率',
      }
    default:
      return {
        primary: '本月完成天数',
        secondary: '连续打卡天数',
        tertiary: '完成率',
      }
  }
}

export function getMonthlyStats(
  habit: Habit,
  checkIns: CheckIn[],
  year: number,
  month: number,
): MonthlyStats {
  const labels = getSummaryLabels(habit)
  const streak = getCurrentStreak(habit, checkIns, new Date())

  if (habit.frequency === 'daily') {
    const { dayStatus, completedDays, activeDays } = getDailyDayStatus(
      habit,
      checkIns,
      year,
      month,
    )
    return {
      year,
      month,
      frequency: habit.frequency,
      completedPeriods: completedDays,
      totalPeriods: activeDays,
      completedDays,
      activeDays,
      dayStatus,
      streak,
      summaryPrimary: labels.primary,
      summarySecondary: labels.secondary,
      summaryTertiary: labels.tertiary,
    }
  }

  const { dayStatus, completedDays, activeDays } = getPeriodicDayStatus(
    habit,
    checkIns,
    year,
    month,
  )
  const { completed, total } = countCompletedPeriodsInMonth(
    habit,
    checkIns,
    year,
    month,
  )

  return {
    year,
    month,
    frequency: habit.frequency,
    completedPeriods: completed,
    totalPeriods: total,
    completedDays,
    activeDays,
    dayStatus,
    streak,
    summaryPrimary: labels.primary,
    summarySecondary: labels.secondary,
    summaryTertiary: labels.tertiary,
  }
}

export function getCurrentStreak(
  habit: Habit,
  checkIns: CheckIn[],
  now = new Date(),
): number {
  if (habit.frequency === 'daily') {
    return getDailyStreak(habit, checkIns, now)
  }
  return getPeriodStreak(habit, checkIns, now)
}

function getDailyStreak(habit: Habit, checkIns: CheckIn[], now: Date): number {
  let streak = 0
  const cursor = startOfDay(now)

  if (!isDayCompleted(habit, checkIns, cursor)) {
    cursor.setDate(cursor.getDate() - 1)
  }

  while (true) {
    if (!isHabitActiveOnDate(habit, cursor)) {
      cursor.setDate(cursor.getDate() - 1)
      if (cursor.getFullYear() < 2000) break
      continue
    }

    if (isDayCompleted(habit, checkIns, cursor)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
      if (cursor.getFullYear() < 2000) break
      continue
    }

    break
  }

  return streak
}

function getPeriodStreak(habit: Habit, checkIns: CheckIn[], now: Date): number {
  let streak = 0
  let cursor = startOfDay(now)
  const currentBounds = getPeriodBounds(habit, cursor)

  if (now <= currentBounds.end && !isPeriodCompleted(habit, checkIns, cursor)) {
    cursor = getPreviousPeriodDate(habit, currentBounds.start)
  } else if (!isPeriodCompleted(habit, checkIns, cursor)) {
    cursor = getPreviousPeriodDate(habit, cursor)
  }

  while (cursor.getFullYear() >= 2000) {
    if (isPeriodCompleted(habit, checkIns, cursor)) {
      streak++
      cursor = getPreviousPeriodDate(habit, cursor)
      continue
    }
    break
  }

  return streak
}

export function getCheckInBlockReason(
  habit: Habit,
  checkIns: CheckIn[],
  now = new Date(),
): string {
  const result = canCheckInNow(habit, checkIns, now)
  return result.reason ?? ''
}

export { getPeriodDoneLabel }
