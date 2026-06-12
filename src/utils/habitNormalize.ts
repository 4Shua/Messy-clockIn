import type { Habit, HabitInput, RawHabit } from '../types'
import { WEEK_STARTS_ON } from '../types'

function datePart(iso: string): string {
  return iso.slice(0, 10)
}

export function normalizeHabit(raw: RawHabit): Habit {
  const frequency = raw.frequency ?? 'daily'
  const targetCount = raw.targetCount ?? raw.maxPerDay ?? 1
  const createdAt = raw.createdAt

  const habit: Habit = {
    id: raw.id,
    name: raw.name,
    color: raw.color,
    startTime: raw.startTime,
    endTime: raw.endTime,
    frequency,
    targetCount: Math.max(1, targetCount),
    daySchedule: frequency === 'daily' ? (raw.daySchedule ?? 'weekdays') : undefined,
    activeWeekdays: raw.activeWeekdays?.length
      ? [...raw.activeWeekdays].sort((a, b) => a - b)
      : [1, 2, 3, 4, 5, 6, 0],
    createdAt,
  }

  if (frequency === 'weekly') {
    habit.weekStartsOn = raw.weekStartsOn ?? WEEK_STARTS_ON
  }

  if (frequency === 'custom') {
    habit.intervalDays = Math.max(1, raw.intervalDays ?? 7)
    habit.periodAnchor = raw.periodAnchor ?? datePart(createdAt)
  }

  return habit
}

export function normalizeHabitInput(input: HabitInput): HabitInput {
  const normalized = normalizeHabit({
    ...input,
    id: 'temp',
    createdAt: new Date().toISOString(),
  })

  const result: HabitInput = {
    name: normalized.name,
    color: normalized.color,
    startTime: normalized.startTime,
    endTime: normalized.endTime,
    frequency: normalized.frequency,
    targetCount: normalized.targetCount,
    activeWeekdays: normalized.activeWeekdays,
  }

  if (normalized.frequency === 'daily') {
    result.daySchedule = normalized.daySchedule ?? 'weekdays'
  }

  if (normalized.frequency === 'weekly') {
    result.weekStartsOn = normalized.weekStartsOn
  }

  if (normalized.frequency === 'custom') {
    result.intervalDays = normalized.intervalDays
    result.periodAnchor = input.periodAnchor ?? normalized.periodAnchor
  }

  return result
}

export function normalizeHabits(rawList: RawHabit[]): Habit[] {
  return rawList.map(normalizeHabit)
}
