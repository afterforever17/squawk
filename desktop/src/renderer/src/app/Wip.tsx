import { Construction } from 'lucide-react'

export function Wip({ quote, compact = false }: { quote: string; compact?: boolean }) {
  return (
    <div className="text-center">
      <Construction
        strokeWidth={1.75}
        className={`mx-auto animate-float text-brand-yellow ${compact ? 'size-12' : 'size-18'}`}
      />
      <div
        className={`mt-5 font-display tracking-[2px] text-muted-foreground ${compact ? 'text-[10px]' : 'text-[11px]'}`}
      >
        WORK IN PROGRESS
      </div>
      <p
        className={`mx-auto mt-3 text-balance italic ${
          compact
            ? 'max-w-55 text-[13px] text-muted-foreground'
            : 'max-w-90 text-[17px] text-[#D6CEBE]'
        }`}
      >
        {quote}
      </p>
    </div>
  )
}

export function WipPage({ quote }: { quote: string }) {
  return (
    <div className="grid min-h-full place-items-center px-8 py-7">
      <Wip quote={quote} />
    </div>
  )
}
