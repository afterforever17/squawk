import { RefreshCw } from 'lucide-react'
import { useSteamConnection } from '@/steam/useSteamConnection'
import { useLibrary } from '@/library/useLibrary'
import { useImportGames } from '@/import/useImportGames'

function relativeSince(iso: string): string {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hoursValue = Math.round(minutes / 60)
  if (hoursValue < 24) return `${hoursValue}h ago`
  return `${Math.round(hoursValue / 24)}d ago`
}

export function SyncStatus() {
  const { data: connection } = useSteamConnection()
  const { data: games } = useLibrary()
  const syncMutation = useImportGames()

  const connected = connection?.connected ?? false
  const lastImportedAt = connection?.lastImportedAt
  const trackedAppIds = (games ?? []).map((game) => game.appId)

  const syncing = syncMutation.isPending
  const canSync = connected && trackedAppIds.length > 0 && !syncing

  let label: string
  if (!connected) label = 'Not connected'
  else if (syncing) label = 'Syncing…'
  else if (lastImportedAt) label = `Synced ${relativeSince(lastImportedAt)}`
  else label = 'No imports yet'

  function handleSync(): void {
    if (!canSync) return
    syncMutation.mutate(trackedAppIds)
  }

  return (
    <div className="flex items-center gap-2 py-1 pl-3 pr-1 text-sm text-muted-foreground">
      {' '}
      <span className={`size-2 rounded-full ${connected ? 'bg-primary' : 'bg-muted-foreground'}`} />
      <span className="flex-1">{label}</span>
      <button
        onClick={handleSync}
        disabled={!canSync}
        aria-label="Sync now"
        className="grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        <RefreshCw className={`size-4 ${syncing ? 'animate-import-spin' : ''}`} />
      </button>
    </div>
  )
}
