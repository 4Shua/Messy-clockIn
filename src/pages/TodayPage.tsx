import { HabitCard } from '../components/HabitCard'
import { PixelTitle } from '../components/pixel/PixelDecor'
import { useTheme } from '../context/ThemeContext'
import { useAppDataContext } from '../context/AppDataContext'

export function TodayPage() {
  const { habits, checkIns, loading, checkIn } = useAppDataContext()
  const { theme } = useTheme()
  const isPixel = theme.variant === 'pixel'
  if (loading) {
    return <div className="page-loading">加载中...</div>
  }

  return (
    <section className="page">
      <header className="page-header">
        <h1>
          {isPixel ? (
            <PixelTitle icon="heart">今日打卡</PixelTitle>
          ) : (
            '今日打卡'
          )}
        </h1>
        <p>在设定时间段内完成你的小习惯</p>
      </header>
      {habits.length === 0 ? (
        <div className="empty-state">
          <p>还没有习惯</p>
          <p>去「习惯」页创建一个吧</p>
        </div>
      ) : (
        <div className="card-list">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              checkIns={checkIns}
              onCheckIn={checkIn}
            />
          ))}
        </div>
      )}
    </section>
  )
}
