import { NavLink, Outlet } from 'react-router-dom'
import { PixelIcon, type PixelIconName } from './pixel/PixelIcon'
import {
  Cyber2077Icon,
  type Cyber2077IconName,
} from './cyber2077/Cyber2077Icon'
import {
  StardewIcon,
  type StardewIconName,
} from './stardew/StardewIcon'
import { useTheme } from '../context/ThemeContext'
const standardNavItems = [
  { to: '/', label: '今日', icon: '✓' },
  { to: '/habits', label: '习惯', icon: '☰' },
  { to: '/stats', label: '统计', icon: '▦' },
  { to: '/settings', label: '设置', icon: '⚙' },
]

const cuteNavItems = [
  { to: '/', label: '今日', icon: '🌸' },
  { to: '/habits', label: '习惯', icon: '🎀' },
  { to: '/stats', label: '统计', icon: '✨' },
  { to: '/settings', label: '设置', icon: '💕' },
]

const cyberNavItems = [
  { to: '/', label: '今日', icon: '◉' },
  { to: '/habits', label: '习惯', icon: '⬡' },
  { to: '/stats', label: '统计', icon: '▤' },
  { to: '/settings', label: '设置', icon: '⚡' },
]

const pixelNavItems: Array<{ to: string; label: string; icon: PixelIconName }> = [
  { to: '/', label: '今日', icon: 'heart' },
  { to: '/habits', label: '习惯', icon: 'sword' },
  { to: '/stats', label: '统计', icon: 'chest' },
  { to: '/settings', label: '设置', icon: 'gear' },
]

const cyber2077NavItems: Array<{
  to: string
  label: string
  icon: Cyber2077IconName
}> = [
  { to: '/', label: '今日', icon: 'heart' },
  { to: '/habits', label: '习惯', icon: 'chip' },
  { to: '/stats', label: '统计', icon: 'matrix' },
  { to: '/settings', label: '设置', icon: 'node' },
]

const stardewNavItems: Array<{
  to: string
  label: string
  icon: StardewIconName
}> = [
  { to: '/', label: '今日', icon: 'parsnip' },
  { to: '/habits', label: '习惯', icon: 'pickaxe' },
  { to: '/stats', label: '统计', icon: 'heart' },
  { to: '/settings', label: '设置', icon: 'scroll' },
]

function getNavItems(theme: ReturnType<typeof useTheme>['theme']) {
  switch (theme.variant) {
    case 'pixel':
      return pixelNavItems
    case 'cute':
      return cuteNavItems
    case 'cyber':
      return cyberNavItems
    case '2077':
      return cyber2077NavItems
    case 'stardew':
      return stardewNavItems
    default:
      return standardNavItems
  }
}
export function Layout() {
  const { theme } = useTheme()
  const navItems = getNavItems(theme)
  const isPixel = theme.variant === 'pixel'
  const is2077 = theme.variant === '2077'
  const isStardew = theme.variant === 'stardew'

  return (
    <div className="app-shell">
      <main className="app-main">
        <Outlet />
      </main>
      <nav className="bottom-nav">
        {isPixel
          ? pixelNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `bottom-nav-item${isActive ? ' active' : ''}`
                }
              >
                <span className="bottom-nav-icon">
                  <PixelIcon name={item.icon} size={22} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))
          : is2077
            ? cyber2077NavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `bottom-nav-item${isActive ? ' active' : ''}`
                  }
                >
                  <span className="bottom-nav-icon">
                    <Cyber2077Icon name={item.icon} size={22} />
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              ))
            : isStardew
              ? stardewNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `bottom-nav-item${isActive ? ' active' : ''}`
                    }
                  >
                    <span className="bottom-nav-icon">
                      <StardewIcon name={item.icon} size={22} />
                    </span>
                    <span>{item.label}</span>
                  </NavLink>
                ))
              : navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `bottom-nav-item${isActive ? ' active' : ''}`
                  }
                >
                  <span className="bottom-nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
      </nav>
    </div>
  )
}