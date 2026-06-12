import { WEEKDAY_LABELS_MON_FIRST } from '../types'
import { getDaysInMonth, getMondayFirstColumn } from '../utils/time'

interface MonthCalendarProps {
  year: number
  month: number
  dayStatus: Record<string, 'completed' | 'partial' | 'missed' | 'inactive'>
}

export function MonthCalendar({ year, month, dayStatus }: MonthCalendarProps) {
  const daysInMonth = getDaysInMonth(year, month)
  const firstWeekday = getMondayFirstColumn(new Date(year, month, 1))
  const cells: Array<{ key: string; day: number | null }> = []

  for (let i = 0; i < firstWeekday; i++) {
    cells.push({ key: `empty-${i}`, day: null })
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    cells.push({ key: dateKey, day })
  }

  return (
    <div className="month-calendar">
      <div className="calendar-weekdays">
        {WEEKDAY_LABELS_MON_FIRST.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="calendar-grid">
        {cells.map((cell) => {
          if (cell.day === null) {
            return <div key={cell.key} className="calendar-cell empty" />
          }

          const status = dayStatus[cell.key] ?? 'inactive'

          return (
            <div key={cell.key} className={`calendar-cell ${status}`}>
              <span>{cell.day}</span>
            </div>
          )
        })}
      </div>
      <div className="calendar-legend">
        <span><i className="dot completed" />完成</span>
        <span><i className="dot partial" />部分</span>
        <span><i className="dot missed" />未打</span>
        <span><i className="dot inactive" />不生效</span>
      </div>
    </div>
  )
}
