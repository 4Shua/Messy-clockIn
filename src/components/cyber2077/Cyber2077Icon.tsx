export type Cyber2077IconName = 'heart' | 'chip' | 'matrix' | 'node'

interface Cyber2077IconProps {
  name: Cyber2077IconName
  size?: number
  className?: string
}

/** 空心线框科技感图标（2077 主题专用） */
export function Cyber2077Icon({
  name,
  size = 22,
  className = '',
}: Cyber2077IconProps) {
  return (
    <svg
      className={`cyber2077-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}

const icons: Record<Cyber2077IconName, JSX.Element> = {
  heart: (
    <>
      <path d="M12 20 L4 12 C2 10 2 7 4 5 C6 3 9 3 12 6 C15 3 18 3 20 5 C22 7 22 10 20 12 Z" />
      <path d="M12 9 L12 15 M9 12 L15 12" strokeWidth="1" opacity="0.5" />
    </>
  ),
  chip: (
    <>
      <rect x="7" y="7" width="10" height="10" />
      <path d="M7 10 L4 10 M7 14 L4 14 M17 10 L20 10 M17 14 L20 14 M10 7 L10 4 M14 7 L14 4 M10 17 L10 20 M14 17 L14 20" />
      <path d="M10 10 L14 14 M14 10 L10 14" strokeWidth="1" opacity="0.6" />
    </>
  ),
  matrix: (
    <>
      <rect x="4" y="4" width="16" height="16" />
      <path d="M4 10 L20 10 M4 16 L20 16 M10 4 L10 20 M16 4 L16 20" strokeWidth="1" />
      <rect x="11" y="11" width="2" height="2" fill="currentColor" stroke="none" />
    </>
  ),
  node: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2 L12 6 M12 18 L12 22 M2 12 L6 12 M18 12 L22 12 M4.5 4.5 L7.5 7.5 M16.5 16.5 L19.5 19.5 M19.5 4.5 L16.5 7.5 M7.5 16.5 L4.5 19.5" strokeWidth="1" />
    </>
  ),
}
