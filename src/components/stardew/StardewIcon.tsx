export type StardewIconName = 'parsnip' | 'pickaxe' | 'heart' | 'scroll'

interface StardewIconProps {
  name: StardewIconName
  size?: number
  className?: string
}

/** 星露谷风 16×16 像素 SVG 图标（风格灵感，非官方） */
export function StardewIcon({
  name,
  size = 22,
  className = '',
}: StardewIconProps) {
  return (
    <svg
      className={`stardew-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}

const C = {
  wood: '#5C2E0B',
  dark: '#4A2306',
  cream: '#F3E6C9',
  gold: '#F8C038',
  green: '#4CA64C',
  leaf: '#317831',
  red: '#C0392B',
  pink: '#E74C3C',
  brown: '#8B5A2B',
  gray: '#7F8C8D',
  steel: '#95A5A6',
  white: '#FFF8E7',
  purple: '#9B59B6',
  blue: '#25417F',
} as const

function rects(items: Array<[number, number, number, number, string]>) {
  return items.map(([x, y, w, h, fill], i) => (
    <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
  ))
}

const icons: Record<StardewIconName, JSX.Element> = {
  parsnip: (
    <g>
      {rects([
        [7, 1, 2, 2, C.leaf],
        [6, 3, 4, 1, C.leaf],
        [5, 4, 6, 1, C.green],
        [6, 5, 4, 1, C.white],
        [5, 6, 6, 2, C.cream],
        [4, 8, 8, 3, C.white],
        [5, 11, 6, 2, C.cream],
        [6, 13, 4, 1, C.white],
      ])}
    </g>
  ),
  pickaxe: (
    <g>
      {rects([
        [3, 2, 3, 2, C.steel],
        [6, 3, 3, 2, C.gray],
        [9, 4, 3, 2, C.steel],
        [7, 5, 2, 2, C.steel],
        [8, 6, 2, 2, C.brown],
        [9, 7, 2, 2, C.brown],
        [10, 8, 2, 2, C.brown],
        [11, 9, 2, 2, C.brown],
        [12, 10, 2, 2, C.brown],
        [13, 11, 2, 2, C.brown],
        [7, 7, 2, 2, C.brown],
        [6, 8, 2, 2, C.brown],
        [5, 9, 2, 2, C.brown],
        [4, 10, 2, 2, C.brown],
        [3, 11, 2, 2, C.brown],
      ])}
    </g>
  ),
  heart: (
    <g>
      {rects([
        [4, 2, 2, 1, C.red],
        [10, 2, 2, 1, C.red],
        [3, 3, 4, 1, C.pink],
        [9, 3, 4, 1, C.pink],
        [2, 4, 12, 2, C.red],
        [3, 6, 10, 2, C.red],
        [4, 8, 8, 1, C.red],
        [5, 9, 6, 1, C.red],
        [6, 10, 4, 1, C.red],
        [7, 11, 2, 1, C.red],
      ])}
    </g>
  ),
  scroll: (
    <g>
      {rects([
        [3, 2, 10, 1, C.brown],
        [2, 3, 1, 10, C.brown],
        [13, 3, 1, 10, C.brown],
        [3, 13, 10, 1, C.brown],
        [4, 4, 8, 8, C.cream],
        [5, 5, 6, 1, C.dark],
        [5, 7, 5, 1, C.dark],
        [5, 9, 6, 1, C.dark],
        [5, 11, 4, 1, C.dark],
      ])}
    </g>
  ),
}
