import type { ReactNode } from 'react'
import { PixelIcon, type PixelIconName } from './PixelIcon'

interface PixelFieldProps {
  icon: PixelIconName
  children: ReactNode
}

/** 输入框右侧像素小图标（复古电玩主题） */
export function PixelFieldAdorn({ icon, children }: PixelFieldProps) {
  return (
    <div className="pixel-field-adorn">
      {children}
      <PixelIcon name={icon} size={18} className="pixel-field-adorn-icon" />
    </div>
  )
}

interface PixelTitleProps {
  icon: PixelIconName
  children: ReactNode
}

/** 标题旁像素小图标 */
export function PixelTitle({ icon, children }: PixelTitleProps) {
  return (
    <span className="pixel-title-row">
      <PixelIcon name={icon} size={20} className="pixel-title-icon" />
      <span>{children}</span>
    </span>
  )
}

interface PixelHabitNameProps {
  name: string
  icon: PixelIconName
}

export function PixelHabitName({ name, icon }: PixelHabitNameProps) {
  return (
    <span className="pixel-habit-name">
      <span>{name}</span>
      <PixelIcon name={icon} size={18} className="pixel-habit-name-icon" />
    </span>
  )
}
