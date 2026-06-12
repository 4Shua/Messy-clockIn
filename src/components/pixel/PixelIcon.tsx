export type PixelIconName =
  | 'heart'
  | 'sword'
  | 'chest'
  | 'gear'
  | 'clock'
  | 'coin'
  | 'music'
  | 'star'
  | 'book'
  | 'run'
  | 'drop'
  | 'moon'
  | 'check'

interface PixelIconProps {
  name: PixelIconName
  size?: number
  className?: string
  title?: string
}

/** 16×16 像素风 SVG 图标 */
export function PixelIcon({ name, size = 16, className = '', title }: PixelIconProps) {
  return (
    <svg
      className={`pixel-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title ? <title>{title}</title> : null}
      {iconShapes[name]}
    </svg>
  )
}

const C = {
  r: '#FF2A6D',
  o: '#FF9900',
  y: '#FFD700',
  g: '#39FF14',
  c: '#00F0FF',
  b: '#4A6CF7',
  w: '#E8ECFF',
  k: '#1A1C2E',
  br: '#8B5A2B',
  gd: '#FFB800',
} as const

function rects(items: Array<[number, number, number, number, string]>) {
  return items.map(([x, y, w, h, fill], i) => (
    <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
  ))
}

const iconShapes: Record<PixelIconName, JSX.Element> = {
  heart: (
    <g>
      {rects([
        [4, 2, 2, 1, C.r],
        [10, 2, 2, 1, C.r],
        [3, 3, 4, 1, C.r],
        [9, 3, 4, 1, C.r],
        [2, 4, 12, 2, C.r],
        [3, 6, 10, 2, C.r],
        [4, 8, 8, 1, C.r],
        [5, 9, 6, 1, C.r],
        [6, 10, 4, 1, C.r],
        [7, 11, 2, 1, C.r],
      ])}
    </g>
  ),
  sword: (
    <g>
      {rects([
        [7, 1, 2, 7, C.c],
        [6, 2, 4, 1, C.w],
        [5, 8, 6, 1, C.o],
        [4, 9, 8, 1, C.br],
        [3, 10, 2, 2, C.br],
        [11, 10, 2, 2, C.br],
        [6, 11, 4, 3, C.o],
      ])}
    </g>
  ),
  chest: (
    <g>
      {rects([
        [2, 5, 12, 7, C.br],
        [2, 5, 12, 2, C.o],
        [7, 6, 2, 2, C.gd],
        [1, 7, 1, 4, C.k],
        [14, 7, 1, 4, C.k],
        [3, 12, 10, 2, C.k],
      ])}
    </g>
  ),
  gear: (
    <g>
      {rects([
        [6, 1, 4, 2, C.c],
        [6, 13, 4, 2, C.c],
        [1, 6, 2, 4, C.c],
        [13, 6, 2, 4, C.c],
        [3, 3, 2, 2, C.c],
        [11, 3, 2, 2, C.c],
        [3, 11, 2, 2, C.c],
        [11, 11, 2, 2, C.c],
        [5, 5, 6, 6, C.w],
        [6, 6, 4, 4, C.k],
      ])}
    </g>
  ),
  clock: (
    <g>
      {rects([
        [4, 2, 8, 1, C.c],
        [3, 3, 1, 8, C.c],
        [12, 3, 1, 8, C.c],
        [4, 11, 8, 1, C.c],
        [7, 4, 2, 4, C.g],
        [8, 7, 3, 1, C.g],
      ])}
    </g>
  ),
  coin: (
    <g>
      {rects([
        [4, 1, 8, 1, C.gd],
        [2, 2, 2, 10, C.gd],
        [12, 2, 2, 10, C.gd],
        [4, 12, 8, 1, C.gd],
        [5, 4, 6, 6, C.o],
        [6, 5, 4, 4, C.y],
        [7, 6, 2, 2, C.o],
      ])}
    </g>
  ),
  music: (
    <g>
      {rects([
        [3, 2, 2, 10, C.w],
        [11, 4, 2, 8, C.w],
        [4, 2, 9, 2, C.w],
        [4, 11, 3, 3, C.c],
        [10, 10, 3, 3, C.c],
      ])}
    </g>
  ),
  star: (
    <g>
      {rects([
        [7, 1, 2, 3, C.y],
        [5, 4, 6, 2, C.y],
        [2, 6, 4, 2, C.y],
        [10, 6, 4, 2, C.y],
        [4, 8, 2, 4, C.y],
        [10, 8, 2, 4, C.y],
        [6, 8, 4, 4, C.o],
      ])}
    </g>
  ),
  book: (
    <g>
      {rects([
        [3, 2, 10, 12, C.b],
        [3, 2, 2, 12, C.c],
        [6, 5, 5, 1, C.w],
        [6, 7, 4, 1, C.w],
        [6, 9, 5, 1, C.w],
      ])}
    </g>
  ),
  run: (
    <g>
      {rects([
        [8, 1, 3, 2, C.o],
        [5, 3, 4, 2, C.c],
        [9, 5, 3, 2, C.c],
        [4, 7, 3, 2, C.g],
        [7, 7, 3, 3, C.o],
        [3, 10, 3, 2, C.c],
        [9, 10, 4, 2, C.g],
      ])}
    </g>
  ),
  drop: (
    <g>
      {rects([
        [7, 1, 2, 2, C.c],
        [5, 3, 6, 2, C.c],
        [4, 5, 8, 2, C.c],
        [3, 7, 10, 3, C.b],
        [5, 10, 6, 3, C.b],
      ])}
    </g>
  ),
  moon: (
    <g>
      {rects([
        [5, 2, 7, 2, C.y],
        [4, 4, 8, 2, C.y],
        [3, 6, 9, 2, C.y],
        [3, 8, 8, 2, C.y],
        [4, 10, 6, 2, C.y],
        [6, 3, 4, 8, C.k],
      ])}
    </g>
  ),
  check: (
    <g>
      {rects([
        [2, 4, 3, 2, C.g],
        [4, 6, 3, 2, C.g],
        [6, 8, 3, 2, C.g],
        [8, 6, 3, 2, C.g],
        [10, 4, 3, 2, C.g],
      ])}
    </g>
  ),
}
