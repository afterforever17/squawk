import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Lock, Search, Star, X } from 'lucide-react'
import { BadgeMedallion } from '@/components/BadgeMedallion'
import { PlayerProfileDialog } from '@/profile/PlayerProfileDialog'
import { useSearch } from './useSearch'
import type { SearchGame } from './types'

function useDebounced(value: string, delay: number): string {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

function Highlight({ text, term }: { text: string; term: string }) {
  const i = text.toLowerCase().indexOf(term.toLowerCase())
  if (term.length === 0 || i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-brand-yellow">{text.slice(i, i + term.length)}</mark>
      {text.slice(i + term.length)}
    </>
  )
}

function GameThumb({ appId, name }: { appId: number; name: string }) {
  const [failed, setFailed] = useState(false)
  const src = `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`
  if (failed) {
    return (
      <div className="grid aspect-2/3 h-10 flex-none place-items-center rounded-md bg-secondary font-display text-sm">
        {name.charAt(0).toUpperCase()}
      </div>
    )
  }
  return (
    <img src={src} alt="" onError={() => setFailed(true)} className="aspect-2/3 h-10 flex-none rounded-md object-cover" />
  )
}

function Row({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-secondary"
    >
      {children}
    </button>
  )
}

function Meta({ name, sub, term }: { name: string; sub: string; term: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-medium">
        <Highlight text={name} term={term} />
      </span>
      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{sub}</span>
    </span>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-border first:border-t-0">
      <div className="px-4 pb-1 pt-2.75">
        <span className="font-display text-xs uppercase tracking-[1px] text-muted-foreground">{title}</span>
      </div>
      <div className="px-1.5 pb-1.5">{children}</div>
    </div>
  )
}

function gameSub(g: SearchGame): string {
  if (g.achievementsTotal === 0) return 'No achievements'
  return `${Math.round((g.achievementsUnlocked / g.achievementsTotal) * 100)}% complete`
}

export function SearchBar() {
  const navigate = useNavigate()
  const wrapRef = useRef<HTMLDivElement>(null)

  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [playerId, setPlayerId] = useState<number | null>(null)
  const [playerOpen, setPlayerOpen] = useState(false)

  const term = useDebounced(q.trim(), 200)
  const { data, isFetching } = useSearch(term)

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  function go(path: string) {
    setOpen(false)
    navigate(path)
  }

  function openPlayer(userId: number) {
    setOpen(false)
    setPlayerId(userId)
    setPlayerOpen(true)
  }

  function openBadge(id: number) {
    setOpen(false)
    navigate('/badges', { state: { badgeId: id } })
  }

  const games = data?.games ?? []
  const achievements = data?.achievements ?? []
  const players = data?.players ?? []
  const badges = data?.badges ?? []
  const total = games.length + achievements.length + players.length + badges.length

  return (
    <div ref={wrapRef} className="relative mx-auto max-w-180 flex-1">
      <div className="flex h-10.5 items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 text-muted-foreground focus-within:border-ring">
        <Search className="size-4 flex-none" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          placeholder="Search games, achievements, players, badges"
          className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        {q.length > 0 && (
          <button
            onClick={() => setQ('')}
            aria-label="Clear search"
            className="grid size-6 flex-none place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_46px_rgba(0,0,0,0.55)]">
          {term.length < 2 ? (
            <div className="grid place-items-center gap-2.5 px-6 py-9 text-center">
              <Search className="size-8 text-muted-foreground opacity-70" />
              <div className="text-sm">Search across everything</div>
              <p className="max-w-70 text-xs leading-relaxed text-muted-foreground">
                Find your games, achievements, players, and badges. Start typing to see matches grouped by kind.
              </p>
            </div>
          ) : !data && isFetching ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">Searching…</div>
          ) : total === 0 ? (
            <div className="grid place-items-center gap-2.5 px-6 py-9 text-center">
              <Search className="size-8 text-muted-foreground opacity-70" />
              <div className="text-sm">No matches for "{term}"</div>
              <p className="max-w-70 text-xs leading-relaxed text-muted-foreground">
                Try a game title, an achievement, a player name, or a badge.
              </p>
            </div>
          ) : (
            <>
              {games.length > 0 && (
                <Group title="Games">
                  {games.map((g) => (
                    <Row key={g.appId} onClick={() => go(`/library/${g.appId}`)}>
                      <GameThumb appId={g.appId} name={g.name} />
                      <Meta name={g.name} sub={gameSub(g)} term={term} />
                    </Row>
                  ))}
                </Group>
              )}

              {achievements.length > 0 && (
                <Group title="Achievements">
                  {achievements.map((a, i) => (
                    <Row key={`${a.appId}-${a.displayName}-${i}`} onClick={() => go(`/library/${a.appId}`)}>
                      <span
                        className={`grid size-9 flex-none place-items-center rounded-lg bg-accent ${
                          a.isUnlocked ? 'text-brand-green' : 'text-muted-foreground'
                        }`}
                      >
                        {a.isUnlocked ? <Star className="size-4.5" /> : <Lock className="size-4.5" />}
                      </span>
                      <Meta name={a.displayName} sub={a.gameName} term={term} />
                    </Row>
                  ))}
                </Group>
              )}

              {players.length > 0 && (
                <Group title="Players">
                  {players.map((p) => (
                    <Row key={p.userId} onClick={() => openPlayer(p.userId)}>
                      <span className="grid size-9.5 flex-none place-items-center rounded-full bg-accent font-display text-sm">
                        {p.displayName.charAt(0).toUpperCase()}
                      </span>
                      <Meta
                        name={p.displayName}
                        sub={p.playstyle ? `${p.playstyle} playstyle` : 'No playstyle yet'}
                        term={term}
                      />
                    </Row>
                  ))}
                </Group>
              )}

              {badges.length > 0 && (
                <Group title="Badges">
                  {badges.map((b) => (
                    <Row key={b.id} onClick={() => openBadge(b.id)}>
                      <BadgeMedallion
                        glyph={b.glyph}
                        rarity={b.rarity}
                        earned={b.earned}
                        pct={b.earned ? 100 : 0}
                        className="size-9 flex-none"
                      />
                      <Meta name={b.name} sub={b.rarity} term={term} />
                    </Row>
                  ))}
                </Group>
              )}
            </>
          )}
        </div>
      )}

      <PlayerProfileDialog userId={playerId} open={playerOpen} onOpenChange={setPlayerOpen} />
    </div>
  )
}