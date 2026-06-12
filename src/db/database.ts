import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { CheckIn, Habit, RawHabit } from '../types'
import { normalizeHabit, normalizeHabits } from '../utils/habitNormalize'

interface HabitDB extends DBSchema {
  habits: {
    key: string
    value: Habit
    indexes: { 'by-createdAt': string }
  }
  checkIns: {
    key: string
    value: CheckIn
    indexes: { 'by-habitId': string; 'by-timestamp': string }
  }
}

let dbPromise: Promise<IDBPDatabase<HabitDB>> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<HabitDB>('habit-checkin-db', 1, {
      upgrade(db) {
        const habits = db.createObjectStore('habits', { keyPath: 'id' })
        habits.createIndex('by-createdAt', 'createdAt')

        const checkIns = db.createObjectStore('checkIns', { keyPath: 'id' })
        checkIns.createIndex('by-habitId', 'habitId')
        checkIns.createIndex('by-timestamp', 'timestamp')
      },
    })
  }
  return dbPromise
}

export async function getAllHabits(): Promise<Habit[]> {
  const db = await getDB()
  const habits = await db.getAll('habits')
  return normalizeHabits(habits as RawHabit[]).sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  )
}

export async function getHabit(id: string): Promise<Habit | undefined> {
  const db = await getDB()
  const habit = await db.get('habits', id)
  return habit ? normalizeHabit(habit as RawHabit) : undefined
}

export async function saveHabit(habit: Habit): Promise<void> {
  const db = await getDB()
  await db.put('habits', habit)
}

export async function deleteHabit(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('habits', id)
  const tx = db.transaction('checkIns', 'readwrite')
  const index = tx.store.index('by-habitId')
  let cursor = await index.openCursor(IDBKeyRange.only(id))
  while (cursor) {
    await cursor.delete()
    cursor = await cursor.continue()
  }
  await tx.done
}

export async function getCheckInsByHabit(habitId: string): Promise<CheckIn[]> {
  const db = await getDB()
  return db.getAllFromIndex('checkIns', 'by-habitId', habitId)
}

export async function getAllCheckIns(): Promise<CheckIn[]> {
  const db = await getDB()
  return db.getAll('checkIns')
}

export async function saveCheckIn(checkIn: CheckIn): Promise<void> {
  const db = await getDB()
  await db.put('checkIns', checkIn)
}

export async function exportData(): Promise<string> {
  const [habits, checkIns] = await Promise.all([getAllHabits(), getAllCheckIns()])
  return JSON.stringify({ habits, checkIns, exportedAt: new Date().toISOString() }, null, 2)
}

export async function importData(json: string): Promise<void> {
  const data = JSON.parse(json) as { habits: Habit[]; checkIns: CheckIn[] }
  const db = await getDB()
  const tx = db.transaction(['habits', 'checkIns'], 'readwrite')
  await tx.objectStore('habits').clear()
  await tx.objectStore('checkIns').clear()
  for (const habit of normalizeHabits(data.habits as RawHabit[])) {
    await tx.objectStore('habits').put(habit)
  }
  for (const checkIn of data.checkIns) {
    await tx.objectStore('checkIns').put(checkIn)
  }
  await tx.done
}
