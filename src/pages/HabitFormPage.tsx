import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PixelFieldAdorn, PixelTitle } from '../components/pixel/PixelDecor'
import { useTheme } from '../context/ThemeContext'
import { getHabit } from '../db/database'
import { useAppDataContext } from '../context/AppDataContext'
import { guessHabitIcon } from '../utils/habitIcon'
import {
  HABIT_COLORS,
  HABIT_DAY_SCHEDULE_LABELS,
  HABIT_FREQUENCY_LABELS,
  WEEKDAY_LABELS,
  WEEKDAY_ORDER_MON_FIRST,
  WEEK_STARTS_ON,
  type HabitDaySchedule,
  type HabitFrequency,
  type HabitInput,
} from '../types'
import {
  CHINA_WORKDAY_CALENDAR_YEARS,
  getChinaWorkdayCalendarNote,
} from '../utils/workday'

const FREQUENCIES: HabitFrequency[] = ['daily', 'weekly', 'monthly', 'custom']

const defaultForm: HabitInput = {
  name: '',
  color: HABIT_COLORS[0],
  startTime: '06:00',
  endTime: '23:59',
  frequency: 'daily',
  targetCount: 1,
  daySchedule: 'weekdays',
  activeWeekdays: [1, 2, 3, 4, 5],
  weekStartsOn: WEEK_STARTS_ON,
  intervalDays: 7,
}

const TARGET_COUNT_LABEL: Record<HabitFrequency, string> = {
  daily: '每日打卡次数',
  weekly: '每周打卡次数',
  monthly: '每月打卡次数',
  custom: '每周期打卡次数',
}

export function HabitFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { addHabit, updateHabit } = useAppDataContext()
  const { theme } = useTheme()
  const isPixel = theme.variant === 'pixel'
  const [form, setForm] = useState<HabitInput>(defaultForm)
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return

    void getHabit(id).then((habit) => {
      if (habit) {
        setForm({
          name: habit.name,
          color: habit.color,
          startTime: habit.startTime,
          endTime: habit.endTime,
          frequency: habit.frequency,
          targetCount: habit.targetCount,
          daySchedule: habit.daySchedule ?? 'weekdays',
          activeWeekdays: habit.activeWeekdays,
          weekStartsOn: habit.weekStartsOn ?? WEEK_STARTS_ON,
          intervalDays: habit.intervalDays ?? 7,
          periodAnchor: habit.periodAnchor,
        })
      }
      setLoading(false)
    })
  }, [id])

  const toggleWeekday = (day: number) => {
    setForm((prev) => {
      const exists = prev.activeWeekdays.includes(day)
      const activeWeekdays = exists
        ? prev.activeWeekdays.filter((d) => d !== day)
        : [...prev.activeWeekdays, day].sort((a, b) => a - b)
      return { ...prev, activeWeekdays }
    })
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('请填写习惯名称')
      return
    }

    if (
      form.frequency === 'daily' &&
      form.daySchedule !== 'workdays' &&
      form.activeWeekdays.length === 0
    ) {
      setError('请至少选择一天生效')
      return
    }

    if (form.targetCount < 1) {
      setError('打卡次数至少为 1')
      return
    }

    if (form.frequency === 'custom' && (form.intervalDays ?? 0) < 1) {
      setError('自定义周期天数至少为 1')
      return
    }

    setSubmitting(true)
    try {
      if (isEdit && id) {
        await updateHabit(id, form)
      } else {
        await addHabit(form)
      }
      navigate('/habits')
    } catch (err) {
      console.error(err)
      setError('保存失败，请重试。若用手机浏览器访问，请确认未开启无痕/隐私模式。')
    } finally {
      setSubmitting(false)
    }
  }

  const habitIcon = useMemo(() => guessHabitIcon(form.name), [form.name])

  const workdayCalendarNote = useMemo(() => getChinaWorkdayCalendarNote(), [])

  const calendarYearsText = CHINA_WORKDAY_CALENDAR_YEARS.join('、')

  const formHint = useMemo(() => {
    if (form.frequency === 'daily' && form.daySchedule === 'workdays') {
      return `按国务院公布的放假与调休计算工作日（已内置 ${calendarYearsText} 年数据）。`
    }
    switch (form.frequency) {
      case 'weekly':
        return '周期内任意一天打卡，达到次数即完成；适合手游周常。'
      case 'monthly':
        return '自然月内任意一天打卡，达到次数即完成；适合月常。'
      case 'custom':
        return '从周期起始日起，每 N 天为一个周期；适合双周活动等特殊刷新。'
      default:
        return '在生效日期与时间段内完成每日打卡。'
    }
  }, [form.frequency, form.daySchedule, calendarYearsText])

  if (loading) {
    return <div className="page-loading">加载中...</div>
  }

  return (
    <section className="page">
      <header className="page-header row">
        <div>
          <h1>
            {isPixel ? (
              <PixelTitle icon={isEdit ? 'sword' : 'star'}>
                {isEdit ? '编辑习惯' : '新建习惯'}
              </PixelTitle>
            ) : isEdit ? (
              '编辑习惯'
            ) : (
              '新建习惯'
            )}
          </h1>
          <p>{formHint}</p>
        </div>
        <Link to="/habits" className={`ghost-btn${isPixel ? ' pixel-back-btn' : ''}`}>
          返回
        </Link>
      </header>

      <form className="habit-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>习惯名称</span>
          {isPixel ? (
            <PixelFieldAdorn icon={habitIcon}>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="例如：手游周常、喝水、阅读"
                maxLength={30}
              />
            </PixelFieldAdorn>
          ) : (
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="例如：手游周常、喝水、阅读"
              maxLength={30}
            />
          )}
        </label>

        <div className="field">
          <span>打卡周期</span>
          <div className="frequency-picker">
            {FREQUENCIES.map((frequency) => (
              <button
                key={frequency}
                type="button"
                className={`frequency-btn${form.frequency === frequency ? ' selected' : ''}`}
                onClick={() => setForm({ ...form, frequency })}
              >
                {HABIT_FREQUENCY_LABELS[frequency]}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span>颜色</span>
          <div className="color-picker">
            {HABIT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className={`color-dot${form.color === color ? ' selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => setForm({ ...form, color })}
                aria-label={`选择颜色 ${color}`}
              />
            ))}
          </div>
        </label>

        <div className="field-row">
          <label className="field">
            <span>开始时间</span>
            {isPixel ? (
              <PixelFieldAdorn icon="clock">
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                />
              </PixelFieldAdorn>
            ) : (
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            )}
          </label>
          <label className="field">
            <span>结束时间</span>
            {isPixel ? (
              <PixelFieldAdorn icon="coin">
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                />
              </PixelFieldAdorn>
            ) : (
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            )}
          </label>
        </div>

        <label className="field">
          <span>{TARGET_COUNT_LABEL[form.frequency]}</span>
          {isPixel ? (
            <PixelFieldAdorn icon="coin">
              <input
                type="number"
                min={1}
                max={99}
                value={form.targetCount}
                onChange={(e) =>
                  setForm({ ...form, targetCount: Number(e.target.value) || 1 })
                }
              />
            </PixelFieldAdorn>
          ) : (
            <input
              type="number"
              min={1}
              max={99}
              value={form.targetCount}
              onChange={(e) =>
                setForm({ ...form, targetCount: Number(e.target.value) || 1 })
              }
            />
          )}
        </label>

        {form.frequency === 'daily' && (
          <>
            <div className="field">
              <span>生效日期</span>
              <div className="frequency-picker schedule-picker">
                {(Object.keys(HABIT_DAY_SCHEDULE_LABELS) as HabitDaySchedule[]).map(
                  (mode) => (
                    <button
                      key={mode}
                      type="button"
                      className={`frequency-btn${
                        (form.daySchedule ?? 'weekdays') === mode ? ' selected' : ''
                      }`}
                      onClick={() => setForm({ ...form, daySchedule: mode })}
                    >
                      {HABIT_DAY_SCHEDULE_LABELS[mode]}
                    </button>
                  ),
                )}
              </div>
              {form.daySchedule === 'workdays' && (
                <p className="field-hint">
                  含调休补班；{calendarYearsText} 年已配置国务院节假日。
                  {workdayCalendarNote ? ` ${workdayCalendarNote}` : ''}
                </p>
              )}
            </div>

            {form.daySchedule !== 'workdays' && (
              <div className="field">
                <span>生效星期</span>
                <div className="weekday-picker">
                  {WEEKDAY_ORDER_MON_FIRST.map((index) => (
                    <button
                      key={index}
                      type="button"
                      className={`weekday-btn${
                        form.activeWeekdays.includes(index) ? ' selected' : ''
                      }`}
                      onClick={() => toggleWeekday(index)}
                    >
                      {WEEKDAY_LABELS[index]}
                    </button>
                  ))}
                </div>
                <div className="weekday-quick-picks">
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() =>
                      setForm({ ...form, activeWeekdays: [1, 2, 3, 4, 5] })
                    }
                  >
                    工作日
                  </button>
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() =>
                      setForm({ ...form, activeWeekdays: [0, 6] })
                    }
                  >
                    周末
                  </button>
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() =>
                      setForm({ ...form, activeWeekdays: [0, 1, 2, 3, 4, 5, 6] })
                    }
                  >
                    每天
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {form.frequency === 'weekly' && (
          <div className="field">
            <span>每周从哪天开始</span>
            <div className="weekday-picker">
              {WEEKDAY_ORDER_MON_FIRST.map((index) => (
                <button
                  key={index}
                  type="button"
                  className={`weekday-btn${
                    (form.weekStartsOn ?? WEEK_STARTS_ON) === index ? ' selected' : ''
                  }`}
                  onClick={() => setForm({ ...form, weekStartsOn: index })}
                >
                  {WEEKDAY_LABELS[index]}
                </button>
              ))}
            </div>
          </div>
        )}

        {form.frequency === 'custom' && (
          <>
            <label className="field">
              <span>每多少天为一个周期</span>
              <input
                type="number"
                min={1}
                max={365}
                value={form.intervalDays ?? 7}
                onChange={(e) =>
                  setForm({
                    ...form,
                    intervalDays: Number(e.target.value) || 1,
                  })
                }
              />
            </label>
            {isEdit && (
              <label className="field">
                <span>周期起始日</span>
                <input
                  type="date"
                  value={form.periodAnchor ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, periodAnchor: e.target.value })
                  }
                />
              </label>
            )}
          </>
        )}

        {error && <p className="form-error">{error}</p>}

        <button
          type="submit"
          className={`primary-btn block${isPixel ? ' pixel-save-btn' : ''}`}
          disabled={submitting}
        >
          {submitting ? '保存中...' : isEdit ? '保存修改' : '创建习惯'}
        </button>
      </form>
    </section>
  )
}
