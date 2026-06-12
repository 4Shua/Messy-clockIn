interface StardewGoldStarProps {
  size?: number
  className?: string
}

/** 金星品质像素星星 */
export function StardewGoldStar({ size = 28, className = '' }: StardewGoldStarProps) {
  return (
    <svg
      className={`stardew-gold-star ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-label="已完成"
      role="img"
    >
      <title>金星</title>
      <rect x="7" y="1" width="2" height="2" fill="#F8C038" />
      <rect x="5" y="3" width="6" height="2" fill="#FFD700" />
      <rect x="3" y="5" width="10" height="2" fill="#F8C038" />
      <rect x="1" y="7" width="14" height="2" fill="#FFD700" />
      <rect x="3" y="9" width="3" height="4" fill="#F8C038" />
      <rect x="10" y="9" width="3" height="4" fill="#F8C038" />
      <rect x="6" y="9" width="4" height="5" fill="#E8A020" />
      <rect x="7" y="2" width="2" height="1" fill="#FFF8C0" />
      <rect x="5" y="4" width="1" height="1" fill="#FFF8C0" />
    </svg>
  )
}
