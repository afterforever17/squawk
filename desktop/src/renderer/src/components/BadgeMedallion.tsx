import {
  Award,
  Check,
  Crown,
  Flag,
  Flame,
  Gauge,
  Gem,
  Layers,
  Link,
  Medal,
  Sparkles,
  Star,
  Sword,
  Target,
  Trophy,
  type LucideIcon
} from 'lucide-react'
import { CompletionRing } from '@/components/CompletionRing'

const GLYPHS: Record<string, LucideIcon> = {
  award: Award,
  crown: Crown,
  flag: Flag,
  flame: Flame,
  gauge: Gauge,
  gem: Gem,
  layers: Layers,
  link: Link,
  medal: Medal,
  sparkles: Sparkles,
  star: Star,
  sword: Sword,
  target: Target,
  trophy: Trophy
}

const DISC_GRADIENTS: Record<string, string> = {
  Common: 'radial-gradient(circle at 36% 30%, #cbb481, #6f5e3a)',
  Uncommon: 'radial-gradient(circle at 36% 30%, #e3c674, #876728)',
  Rare: 'radial-gradient(circle at 36% 30%, #f3c963, #9a6f1d)',
  Legendary: 'radial-gradient(circle at 36% 30%, #f7d47d, #b07d1c)'
}

const LOCKED_GRADIENT = 'radial-gradient(circle at 36% 30%, #423d35, #2a2722)'

export function BadgeMedallion({
  glyph,
  rarity,
  earned,
  pct,
  className = 'size-24'
}: {
  glyph: string | null
  rarity: string
  earned: boolean
  pct: number
  className?: string
}) {
  const Glyph = (glyph && GLYPHS[glyph]) || Award

  const discShadow = !earned
    ? 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]'
    : rarity === 'Legendary'
      ? 'shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-2px_4px_rgba(0,0,0,0.28),0_0_20px_rgba(236,178,62,0.42)]'
      : 'shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-2px_4px_rgba(0,0,0,0.28)]'

  return (
    <div className={`relative flex-none ${className}`}>
      <CompletionRing pct={pct} showLabel={false} className="size-full" />
      <div
        className={`absolute inset-[13%] grid place-items-center rounded-full ${discShadow}`}
        style={{
          background: earned ? (DISC_GRADIENTS[rarity] ?? DISC_GRADIENTS.Common) : LOCKED_GRADIENT
        }}
      >
        <Glyph
          strokeWidth={2}
          className={`size-[44%] ${earned ? 'text-[rgba(20,18,16,0.82)]' : 'text-muted-foreground'}`}
        />
      </div>
      {earned && (
        <span className="absolute bottom-[9%] right-[9%] grid size-[30%] max-h-6.5 max-w-6.5 place-items-center rounded-full border-2 border-card bg-brand-green text-[#15331b]">
          <Check className="size-[58%]" strokeWidth={3} />
        </span>
      )}
    </div>
  )
}
