import { useState } from 'react'
import { Check, Lock, Gem, CalendarCheck, EyeOff, Gamepad2 } from 'lucide-react'
import type { Achievement } from './types'

const iconGradients = [
  'linear-gradient(150deg,#6cc07b,#2f6b3c)',
  'linear-gradient(150deg,#f0c264,#9a6f1d)',
  'linear-gradient(150deg,#5f9fd1,#274d6b)',
  'linear-gradient(150deg,#9b7fc0,#473063)'
]

function steamImage(url: string): string {
  const marker = '/steamcommunity/'
  const i = url.indexOf(marker)
  return i < 0 ? url : `https://cdn.cloudflare.steamstatic.com${url.slice(i)}`
}

function iconGradient(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return iconGradients[hash % iconGradients.length]
}

type Rarity = { label: string; className: string }

function rarityOf(percent: number | null): Rarity | null {
  if (percent == null) return null
  if (percent < 5) return { label: 'Ultra Rare', className: 'text-brand-yellow' }
  if (percent < 15) return { label: 'Rare', className: 'text-[#c9a66b]' }
  if (percent < 40) return { label: 'Uncommon', className: 'text-muted-foreground' }
  return { label: 'Common', className: 'text-muted-foreground' }
}

function formatPct(percent: number): string {
  return (percent < 10 ? percent.toFixed(1) : Math.round(percent).toString()) + '%'
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function AchievementIcon({ achievement }: { achievement: Achievement }) {
  const [failed, setFailed] = useState(false)
  const rawSrc = achievement.isUnlocked ? achievement.iconUrl : achievement.iconGrayUrl
  const src = rawSrc ? steamImage(rawSrc) : null
  const showImage = !!src && !failed

  return (
    <div className={`relative size-14 flex-none ${achievement.isUnlocked ? '' : 'opacity-70'}`}>
      {showImage ? (
        <img
          src={src!}
          alt=""
          onError={() => setFailed(true)}
          className={`size-full rounded-xl object-cover ${achievement.isUnlocked ? '' : 'grayscale brightness-50'}`}
        />
      ) : (
        <div
          className="grid size-full place-items-center rounded-xl"
          style={{ background: iconGradient(achievement.apiName) }}
        >
          <span className="font-display text-xl text-[rgba(20,18,16,0.74)]">
            {achievement.displayName.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      <span
        className={`absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full border-2 border-card ${
          achievement.isUnlocked
            ? 'bg-brand-green text-primary-foreground'
            : 'bg-secondary text-muted-foreground'
        }`}
      >
        {achievement.isUnlocked ? (
          <Check className="size-3" strokeWidth={2.6} />
        ) : (
          <Lock className="size-2.5" strokeWidth={2.4} />
        )}
      </span>
    </div>
  )
}

export function AchievementRow({
  achievement,
  showGame,
  dimmed
}: {
  achievement: Achievement
  showGame: boolean
  dimmed: boolean
}) {
  const rarity = rarityOf(achievement.globalUnlockPercent)

  return (
    <div
      className={`border-t border-border p-4 transition-opacity first:border-t-0 hover:bg-[rgba(255,255,255,0.02)] ${dimmed ? 'opacity-40 hover:opacity-60' : ''}`}
    >
      <div className="flex items-start gap-3.75">
        <AchievementIcon achievement={achievement} />

        <div className="min-w-0 flex-1 pt-px">
          {showGame && achievement.gameName && (
            <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.3px] text-muted-foreground">
              <Gamepad2 className="size-3 opacity-80" />
              {achievement.gameName}
            </div>
          )}

          <div className="flex items-baseline justify-between gap-3.5">
            <span
              className={`text-base font-semibold leading-snug ${achievement.isUnlocked ? 'text-foreground' : 'text-muted-foreground'}`}
            >
              {achievement.displayName}
            </span>
            {dimmed ? (
              <span className="inline-flex h-5.25 flex-none items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-secondary px-2.25 text-xs font-semibold text-muted-foreground">
                <EyeOff className="size-3" />
                Not counted
              </span>
            ) : (
              rarity && (
                <span
                  className={`inline-flex flex-none items-center gap-1.25 whitespace-nowrap text-xs font-semibold tabular-nums ${rarity.className}`}
                >
                  <Gem className="size-2.75 fill-current" />
                  {formatPct(achievement.globalUnlockPercent!)} · {rarity.label}
                </span>
              )
            )}
          </div>

          {achievement.isHidden && !achievement.description ? (
            <div className="mt-0.75 inline-flex items-center gap-1.75 text-sm italic text-muted-foreground">
              <EyeOff className="size-3.5" />
              Hidden achievement
            </div>
          ) : achievement.description ? (
            <div className="mt-0.75 text-sm leading-relaxed text-muted-foreground">
              {achievement.description}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {achievement.tags.map((tag) => (
            <span
              key={tag}
              className={
                tag === 'unobtainable'
                  ? 'inline-flex h-5.25 items-center rounded-full border border-destructive/35 bg-destructive/10 px-2.25 text-xs font-medium text-destructive'
                  : 'inline-flex h-5.25 items-center rounded-full border border-border bg-secondary px-2.25 text-xs font-medium text-muted-foreground'
              }
            >
              {tag}
            </span>
          ))}
        </div>
        {achievement.isUnlocked && achievement.unlockedAt && (
          <span className="inline-flex flex-none items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
            <CalendarCheck className="size-3 text-brand-green" />
            Unlocked {formatDate(achievement.unlockedAt)}
          </span>
        )}
      </div>
    </div>
  )
}
