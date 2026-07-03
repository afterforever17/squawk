export function SectionRule({ label }: { label: string }) {
  return (
    <div className="mb-3 mt-7 flex items-center gap-3">
      <span className="font-display text-xs uppercase tracking-[1.6px] text-muted-foreground">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}
