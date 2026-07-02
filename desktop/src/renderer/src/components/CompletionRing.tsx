export function CompletionRing({
  pct,
  className = 'size-19.5',
  labelClassName = 'text-lg',
  showLabel = true
}: {
  pct: number
  className?: string
  labelClassName?: string
  showLabel?: boolean
}) {
  const radius = 30
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - pct / 100)
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 72 72" className="size-full -rotate-90">
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="6"
        />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="var(--brand-green)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      {showLabel && (
        <span
          className={`absolute inset-0 grid place-items-center font-display ${labelClassName} text-foreground`}
        >
          {pct}%
        </span>
      )}
    </div>
  )
}
