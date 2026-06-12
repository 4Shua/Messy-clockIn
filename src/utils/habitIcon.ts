import type { PixelIconName } from '../components/pixel/PixelIcon'

const rules: Array<{ keys: string[]; icon: PixelIconName }> = [
  { keys: ['琴', '钢琴', '音乐', '歌'], icon: 'music' },
  { keys: ['水', '喝', '饮', '茶', '咖啡'], icon: 'drop' },
  { keys: ['跑', '走', '运动', '健身', '练'], icon: 'run' },
  { keys: ['读', '书', '阅'], icon: 'book' },
  { keys: ['睡', '早起', '床', '觉'], icon: 'moon' },
  { keys: ['打卡', '完成', '任务'], icon: 'check' },
]

export function guessHabitIcon(name: string): PixelIconName {
  const text = name.trim().toLowerCase()
  if (!text) return 'star'

  for (const rule of rules) {
    if (rule.keys.some((key) => text.includes(key.toLowerCase()))) {
      return rule.icon
    }
  }

  return 'star'
}
