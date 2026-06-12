import { useMemo, useState } from 'react'
import { MonthCalendar } from '../components/MonthCalendar'
import { PixelTitle } from '../components/pixel/PixelDecor'
import { useTheme } from '../context/ThemeContext'
import { useAppDataContext } from '../context/AppDataContext'
import { HABIT_FREQUENCY_LABELS } from '../types'
import { getMonthlyStats } from '../utils/stats'
import { getChinaWorkdayCalendarNote } from '../utils/workday'

export function StatsPage() {
  const { habits, checkIns, loading } = useAppDataContext()
  const { theme } = useTheme()
  const isPixel = theme.variant === 'pixel'
  const now = new Date()
  const [selectedHabitId, setSelectedHabitId] = useState<string>('')
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())

  const habitId = selectedHabitId || habits[0]?.id || ''
  const selectedHabit = habits.find((h) => h.id === habitId)

  const stats = useMemo(() => {
    if (!selectedHabit) return null
    return getMonthlyStats(selectedHabit, checkIns, year, month)
  }, [selectedHabit, checkIns, year, month])

  const shiftMonth = (delta: number) => {
    const date = new Date(year, month + delta, 1)
    setYear(date.getFullYear())
    setMonth(date.getMonth())
  }

  if (loading) {
    return <div className="page-loading">加载中...</div>
  }

  const completionRate =
    stats && stats.totalPeriods > 0
      ? Math.round((stats.completedPeriods / stats.totalPeriods) * 100)
      : 0

  return (
    <section className="page">
      <header className="page-header">
        <h1>
          {isPixel ? <PixelTitle icon="chest">月度统计</PixelTitle> : '月度统计'}
        </h1>
        <p>
          {selectedHabit
            ? `${HABIT_FREQUENCY_LABELS[selectedHabit.frequency]}习惯 · 查看完成记录`
            : '查看每个习惯的完成记录'}
        </p>
      </header>

      {habits.length === 0 ? (
        <div className="empty-state">
          <p>还没有习惯，无法统计</p>
        </div>
      ) : (
        <>
          <label className="field">
            <span>选择习惯</span>
            <select
              value={habitId}
              onChange={(e) => setSelectedHabitId(e.target.value)}
            >
              {habits.map((habit) => (
                <option key={habit.id} value={habit.id}>
                  {habit.name}
                </option>
              ))}
            </select>
          </label>

          <div className="month-switcher">
            <button type="button" className="ghost-btn" onClick={() => shiftMonth(-1)}>
              上月
            </button>
            <strong>
              {year} 年 {month + 1} 月
            </strong>
            <button type="button" className="ghost-btn" onClick={() => shiftMonth(1)}>
              下月
            </button>
          </div>

          {stats && selectedHabit && (
            <>
              <div className="stats-summary">
                <div className="stat-box">
                  <span className="stat-value">
                    {stats.completedPeriods}/{stats.totalPeriods}
                  </span>
                  <span className="stat-label">{stats.summaryPrimary}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-value">{stats.streak}</span>
                  <span className="stat-label">{stats.summarySecondary}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-value">{completionRate}%</span>
                  <span className="stat-label">{stats.summaryTertiary}</span>
                </div>
              </div>

              {stats.frequency === 'daily' &&
                selectedHabit.daySchedule === 'workdays' && (
                  <p className="stats-hint">
                    本月共 {stats.activeDays} 个法定工作日（含国务院公布的放假与调休）。
                    {getChinaWorkdayCalendarNote(new Date(year, month, 1)) ?? ''}
                  </p>
                )}

              {stats.frequency !== 'daily' && (
                <p className="stats-hint">
                  月历中高亮日期为打卡日；周期最后一天未达标会标记为未打。
                </p>
              )}

              <MonthCalendar
                year={stats.year}
                month={stats.month}
                dayStatus={stats.dayStatus}
              />
            </>
          )}
        </>
      )}
    </section>
  )
}
