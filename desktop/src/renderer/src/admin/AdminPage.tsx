import { useState } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '@/auth/useAuth'
import { TitleRule } from '@/components/brand/TitleRule'
import type { CommunityEvent } from '@/events/types'
import { CurationList } from './CurationList'
import { GameCuration } from './GameCuration'
import { EventsAdmin } from './EventsAdmin'
import { EventForm } from './EventForm'

type Tab = 'curation' | 'events'

export function AdminPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('curation')
  const [gameAppId, setGameAppId] = useState<number | null>(null)
  const [editing, setEditing] = useState<CommunityEvent | 'new' | null>(null)

  if (user?.role !== 'Admin') return <Navigate to="/" replace />

  return (
    <div className="mx-auto max-w-215 px-8 pt-6 pb-12">
      {tab === 'curation' && gameAppId !== null ? (
        <GameCuration appId={gameAppId} onBack={() => setGameAppId(null)} />
      ) : tab === 'events' && editing !== null ? (
        <EventForm event={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      ) : (
        <>
          <h1 className="font-display text-3xl tracking-wide">Admin</h1>
          <TitleRule />
          <p className="mt-2 text-xs text-muted-foreground">
            Curate the shared catalogue and run community events. Changes here apply to every
            player.
          </p>

          <div className="mt-5 inline-flex items-center gap-1 rounded-xl bg-secondary p-1">
            {(['curation', 'events'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-4.5 py-2 text-sm font-medium transition-colors ${
                  tab === t
                    ? 'bg-card font-semibold text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t === 'curation' ? 'Curation' : 'Events'}
              </button>
            ))}
          </div>

          {tab === 'curation' ? (
            <CurationList onOpen={setGameAppId} />
          ) : (
            <EventsAdmin onNew={() => setEditing('new')} onEdit={setEditing} />
          )}
        </>
      )}
    </div>
  )
}
