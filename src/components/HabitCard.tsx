import { useState } from 'react'
import type { CheckIn, Habit } from '../types'
import { useTheme } from '../context/ThemeContext'
import { PixelHabitName } from './pixel/PixelDecor'
import { StardewGoldStar } from './stardew/StardewGoldStar'
import { guessHabitIcon } from '../utils/habitIcon'
import { formatHabitScheduleSummary } from '../utils/period'
import { canCheckInNow, getPeriodDoneLabel, getTodayProgress } from '../utils/stats'

interface HabitCardProps {
  habit: Habit
  checkIns: CheckIn[]
  onCheckIn: (habitId: string) => void
}

export function HabitCard({ habit, checkIns, onCheckIn }: HabitCardProps) {
  const { theme } = useTheme()
  const isPixel = theme.variant === 'pixel'
  const isStardew = theme.variant === 'stardew'
  const [harvestFx, setHarvestFx] = useState(false)
  const progress = getTodayProgress(habit, checkIns)
  const checkStatus = canCheckInNow(habit, checkIns)
  const completed = progress.completed
  const habitIcon = guessHabitIcon(habit.name)
  const scheduleSummary = formatHabitScheduleSummary(habit)

  const handleCheckIn = () => {
    if (checkStatus.allowed) {
      if (isStardew) {
        setHarvestFx(true)
        window.setTimeout(() => setHarvestFx(false), 800)
      }
      onCheckIn(habit.id)
    }
  }

  const badgeText = `${progress.progressPrefix} ${progress.count}/${progress.max}`

  return (
    <article className="habit-card" style={{ borderLeftColor: habit.color }}>
      {isStardew && harvestFx && (
        <div className="stardew-harvest-fx" aria-hidden="true">
          <span style={{ left: '18%' }}>+1</span>
          <span style={{ left: '42%', animationDelay: '0.08s' }}>+1</span>
          <span style={{ left: '66%', animationDelay: '0.16s' }}>+1</span>
        </div>
      )}
      <div className="habit-card-header">
        <div>
          <h3>
            {isPixel ? (
              <PixelHabitName name={habit.name} icon={habitIcon} />
            ) : (
              habit.name
            )}
          </h3>
          <p className="habit-meta">
            {habit.startTime}–{habit.endTime} · {scheduleSummary}
          </p>
          {habit.frequency !== 'daily' && (
            <p className="habit-meta habit-meta-sub">{progress.periodRange}</p>
          )}
        </div>
        {isStardew && completed ? (
          <StardewGoldStar className="habit-badge completed" />
        ) : (
          <div
            className={`habit-badge${completed ? ' completed' : ''}`}
            style={{ backgroundColor: completed ? habit.color : undefined }}
            title={badgeText}
          >
            {badgeText}
          </div>
        )}
      </div>

      {!progress.isActiveToday ? (
        <p className="habit-hint">
          {habit.frequency === 'daily' && habit.daySchedule === 'workdays'
            ? '今日非工作日'
            : '今日不生效'}
        </p>
      ) : (
        <>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min(100, (progress.count / progress.max) * 100)}%`,
                backgroundColor: isStardew ? undefined : habit.color,
              }}
            />
          </div>
          <button
            type="button"
            className={`primary-btn${completed && isStardew ? ' stardew-done' : ''}`}
            disabled={!checkStatus.allowed}
            onClick={handleCheckIn}
          >
            {completed
              ? getPeriodDoneLabel(habit)
              : checkStatus.allowed
                ? '打卡'
                : checkStatus.reason}
          </button>
        </>
      )}
    </article>
  )
}
