import { Link } from 'react-router-dom'
import { PixelHabitName, PixelTitle } from '../components/pixel/PixelDecor'
import { useTheme } from '../context/ThemeContext'
import { useAppDataContext } from '../context/AppDataContext'
import { guessHabitIcon } from '../utils/habitIcon'
import { formatHabitScheduleSummary } from '../utils/period'
import { HABIT_FREQUENCY_LABELS } from '../types'

export function HabitsPage() {
  const { habits, loading, removeHabit } = useAppDataContext()
  const { theme } = useTheme()
  const isPixel = theme.variant === 'pixel'

  if (loading) {
    return <div className="page-loading">加载中...</div>
  }

  return (
    <section className="page">
      <header className="page-header row">
        <div>
          <h1>
            {isPixel ? <PixelTitle icon="sword">我的习惯</PixelTitle> : '我的习惯'}
          </h1>
          <p>管理打卡周期、时间段与次数</p>
        </div>
        <Link to="/habits/new" className="fab-link">
          + 新建
        </Link>
      </header>

      {habits.length === 0 ? (
        <div className="empty-state">
          <p>还没有习惯</p>
          <Link to="/habits/new" className="text-link">
            创建第一个习惯
          </Link>
        </div>
      ) : (
        <div className="card-list">
          {habits.map((habit) => (
            <article
              key={habit.id}
              className="habit-list-item"
              style={{ borderLeftColor: habit.color }}
            >
              <div>
                <h3>
                  {isPixel ? (
                    <PixelHabitName name={habit.name} icon={guessHabitIcon(habit.name)} />
                  ) : (
                    habit.name
                  )}
                </h3>
                <p className="habit-meta">
                  {HABIT_FREQUENCY_LABELS[habit.frequency]} · {habit.startTime}–
                  {habit.endTime}
                </p>
                <p className="habit-meta">{formatHabitScheduleSummary(habit)}</p>
              </div>
              <div className="habit-actions">
                <Link to={`/habits/${habit.id}/edit`} className="ghost-btn">
                  编辑
                </Link>
                <button
                  type="button"
                  className="ghost-btn danger"
                  onClick={() => {
                    if (confirm(`确定删除「${habit.name}」？相关打卡记录也会清除。`)) {
                      void removeHabit(habit.id)
                    }
                  }}
                >
                  删除
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
