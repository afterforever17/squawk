export function TitleRule({ className }: { className?: string }) {
  return (
    <div className={`flex h-0.75 overflow-hidden rounded-xs ${className ?? ''}`}>
      <span className="flex-1 bg-brand-red" />
      <span className="flex-1 bg-brand-yellow" />
      <span className="flex-1 bg-brand-green" />
    </div>
  )
}
