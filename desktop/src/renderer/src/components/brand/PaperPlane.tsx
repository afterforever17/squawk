export function PaperPlane({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 388 425"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <line
        x1="232.2"
        y1="170.8"
        x2="-191.8"
        y2="435.8"
        stroke="#54A863"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <line
        x1="239.1"
        y1="181.8"
        x2="-184.9"
        y2="446.8"
        stroke="#ECB23E"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <line
        x1="246.0"
        y1="192.8"
        x2="-178.0"
        y2="457.8"
        stroke="#E05442"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path d="M290,150 L185.3,171.2 L232.5,185.9 Z" fill="#EDE6D6" />
      <path d="M290,150 L225.1,234.8 L232.5,185.9 Z" fill="#A69E8E" />
    </svg>
  )
}
