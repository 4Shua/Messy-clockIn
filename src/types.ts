export type HabitFrequency = 'daily' | 'weekly' | 'monthly' | 'custom'

/** daily 专用：按星期自选，或按中国大陆法定工作日（含节假日/调休） */
export type HabitDaySchedule = 'weekdays' | 'workdays'

export interface Habit {
  id: string
  name: string
  color: string
  startTime: string
  endTime: string
  frequency: HabitFrequency
  targetCount: number
  /** daily：weekdays=自选星期；workdays=法定工作日 */
  daySchedule?: HabitDaySchedule
  activeWeekdays: number[]
  weekStartsOn?: number
  intervalDays?: number
  periodAnchor?: string
  createdAt: string
}

export interface CheckIn {
  id: string
  habitId: string
  timestamp: string
}

export type HabitInput = Omit<Habit, 'id' | 'createdAt'>

/** JavaScript getDay()：0=周日 … 6=周六 */
export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'] as const

/** 国内习惯：周一为一周起始（展示顺序与月历列） */
export const WEEK_STARTS_ON = 1 as const

export const WEEKDAY_ORDER_MON_FIRST = [1, 2, 3, 4, 5, 6, 0] as const

export const WEEKDAY_LABELS_MON_FIRST = ['一', '二', '三', '四', '五', '六', '日'] as const

export function formatWeekdayList(days: number[]): string {
  const monFirstIndex = (day: number) => (day + 6) % 7
  return [...days]
    .sort((a, b) => monFirstIndex(a) - monFirstIndex(b))
    .map((day) => WEEKDAY_LABELS[day])
    .join(' ')
}

export const HABIT_FREQUENCY_LABELS: Record<HabitFrequency, string> = {
  daily: '每日',
  weekly: '每周',
  monthly: '每月',
  custom: '自定义',
}

export const HABIT_DAY_SCHEDULE_LABELS: Record<HabitDaySchedule, string> = {
  weekdays: '自选星期',
  workdays: '法定工作日',
}

export const HABIT_COLORS = [
  '#4f46e5',
  '#0891b2',
  '#059669',
  '#d97706',
  '#dc2626',
  '#7c3aed',
  '#db2777',
] as const

/** 旧版备份 / IndexedDB 中可能存在的字段 */
export type RawHabit = Partial<Habit> & {
  id: string
  name: string
  color: string
  startTime: string
  endTime: string
  activeWeekdays: number[]
  createdAt: string
  maxPerDay?: number
  daySchedule?: HabitDaySchedule
}
