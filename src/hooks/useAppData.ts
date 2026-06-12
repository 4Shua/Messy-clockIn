import { useCallback, useEffect, useState } from 'react'
import {
  deleteHabit,
  exportData,
  getAllCheckIns,
  getAllHabits,
  importData,
  saveCheckIn,
  saveHabit,
} from '../db/database'
import type { CheckIn, Habit, HabitInput } from '../types'
import { normalizeHabitInput } from '../utils/habitNormalize'
import { createId } from '../utils/id'

export function useAppData() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [checkIns, setCheckIns] = useState<CheckIn[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const [nextHabits, nextCheckIns] = await Promise.all([
      getAllHabits(),
      getAllCheckIns(),
    ])
    setHabits(nextHabits)
    setCheckIns(nextCheckIns)
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const addHabit = useCallback(
    async (input: HabitInput) => {
      const normalized = normalizeHabitInput(input)
      const habit: Habit = {
        ...normalized,
        id: createId(),
        createdAt: new Date().toISOString(),
        periodAnchor:
          normalized.frequency === 'custom'
            ? normalized.periodAnchor ?? new Date().toISOString().slice(0, 10)
            : normalized.periodAnchor,
      }
      await saveHabit(habit)
      await refresh()
      return habit
    },
    [refresh],
  )

  const updateHabit = useCallback(
    async (id: string, input: HabitInput) => {
      const existing = habits.find((h) => h.id === id)
      if (!existing) return
      const normalized = normalizeHabitInput(input)
      const habit: Habit = {
        ...normalized,
        id,
        createdAt: existing.createdAt,
        periodAnchor:
          normalized.frequency === 'custom'
            ? normalized.periodAnchor ?? existing.periodAnchor ?? existing.createdAt.slice(0, 10)
            : undefined,
      }
      await saveHabit(habit)
      await refresh()
    },
    [habits, refresh],
  )

  const removeHabit = useCallback(
    async (id: string) => {
      await deleteHabit(id)
      await refresh()
    },
    [refresh],
  )

  const checkIn = useCallback(
    async (habitId: string) => {
      const record: CheckIn = {
        id: createId(),
        habitId,
        timestamp: new Date().toISOString(),
      }
      await saveCheckIn(record)
      await refresh()
    },
    [refresh],
  )

  const exportBackup = useCallback(async () => exportData(), [])

  const importBackup = useCallback(
    async (json: string) => {
      await importData(json)
      await refresh()
    },
    [refresh],
  )

  return {
    habits,
    checkIns,
    loading,
    refresh,
    addHabit,
    updateHabit,
    removeHabit,
    checkIn,
    exportBackup,
    importBackup,
  }
}
