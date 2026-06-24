export function BrandBand({ className }: { className?: string }) {
  return (
    <div className={`flex h-1 ${className ?? ''}`}>
      <span className="flex-1 bg-brand-red" />
      <span className="flex-1 bg-brand-yellow" />
      <span className="flex-1 bg-brand-green" />
    </div>
  )
}