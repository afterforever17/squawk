export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <polygon points="12,24 38,11 38,19" fill="#E05442" />
      <polygon points="12,24 38,19 38,29" fill="#ECB23E" />
      <polygon points="12,24 38,29 38,37" fill="#54A863" />
      <path d="M13,24 L5,20 L8,24 L5,28 Z" fill="#EDE6D6" />
    </svg>
  )
}
