import { ArrowRight, Check, Funnel } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandBand } from '@/components/brand/BrandBand'
import { CompletionRing } from '@/components/CompletionRing'

function pctOf(unlocked: number, total: number): number {
  return total > 0 ? Math.round((unlocked / total) * 100) : 0
}

function HeroRing({ value, sublabel, muted }: { value: number; sublabel: string; muted: boolean }) {
  return (
    <div className="relative size-36 flex-none">
      <CompletionRing pct={value} showLabel={false} className="size-full" />
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-4xl leading-none text-foreground">{value}%</div>
          <div
            className={`mt-1.5 text-xs font-semibold uppercase tracking-[1px] ${muted ? 'text-muted-foreground' : 'text-brand-green'}`}
          >
            {sublabel}
          </div>
        </div>
      </div>
    </div>
  )
}

export function HomeHero({
  personalized,
  playstyleName,
  games,
  rawUnlocked,
  rawTotal,
  filteredUnlocked,
  filteredTotal,
  onOpenLibrary,
  onPersonalize
}: {
  personalized: boolean
  playstyleName: string | null
  games: number
  rawUnlocked: number
  rawTotal: number
  filteredUnlocked: number
  filteredTotal: number
  onOpenLibrary: () => void
  onPersonalize: () => void
}) {
  const rawPct = pctOf(rawUnlocked, rawTotal)
  const filteredPct = pctOf(filteredUnlocked, filteredTotal)
  const hidden = rawTotal - filteredTotal
  const gamesLabel = `${games} ${games === 1 ? 'game' : 'games'}`

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <BrandBand />
      <div className="flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:gap-8 sm:p-7 sm:text-left">
        {personalized ? (
          <HeroRing value={filteredPct} sublabel="yours" muted={false} />
        ) : (
          <HeroRing value={rawPct} sublabel="raw" muted />
        )}

        <div className="min-w-0 flex-1">
          {personalized ? (
            <>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.6px] text-brand-green">
                <Check className="size-3.5" />
                Your library, honestly
              </div>
              <h2 className="mt-2 font-display text-2xl leading-tight sm:text-3xl">
                {hidden > 0 ? (
                  <>
                    You're <span className="text-brand-green">{filteredPct}% done</span>, not{' '}
                    {rawPct}%.
                  </>
                ) : (
                  <>
                    You're <span className="text-brand-green">{filteredPct}% done</span>, counted
                    your way.
                  </>
                )}
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mx-0">
                {hidden > 0
                  ? `A raw count includes all ${rawTotal} achievements in your library, even the ${hidden} you can't or won't earn. Squawk counts only the ${filteredTotal} that fit your playstyle.`
                  : `Squawk counts the achievements that fit your playstyle, so this is your real number, not a raw total.`}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.75 py-1 text-xs font-semibold text-foreground">
                  <Funnel className="size-3.5 text-brand-green" />
                  {playstyleName ?? 'Custom'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {gamesLabel} · {filteredUnlocked} of {filteredTotal} achievements count
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onOpenLibrary}
                  className="gap-1.5 text-muted-foreground hover:text-foreground sm:ml-auto"
                >
                  Open library
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.6px] text-brand-yellow">
                <Funnel className="size-3.5" />
                Your library
              </div>
              <h2 className="mt-2 font-display text-2xl leading-tight sm:text-3xl">
                You're {rawPct}% done, by the raw count.
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mx-0">
                A raw count treats every achievement the same, even ones no one can earn anymore and
                ones you'll never chase. Tell Squawk what counts for you and see your real number.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <Button
                  size="brand"
                  onClick={onPersonalize}
                  className="gap-2 bg-brand-yellow text-primary-foreground hover:bg-brand-yellow/90"
                >
                  <Funnel className="size-4" />
                  Personalize my completion
                </Button>
                <span className="text-xs text-muted-foreground">
                  {gamesLabel} · {rawUnlocked} of {rawTotal} unlocked
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
