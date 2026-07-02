import { useState, type ComponentType } from 'react'
import {
  Check,
  Image,
  LogOut,
  MessageCircle,
  Pencil,
  SlidersHorizontal,
  Type,
  UserPlus
} from 'lucide-react'
import { SiSteam } from 'react-icons/si'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { BadgeMedallion } from '@/components/BadgeMedallion'
import { useAuth } from '@/auth/useAuth'
import { useUpdateProfile } from './useUpdateProfile'
import type { AvatarSource, Profile, ProfileBadge } from './types'
import { avatarImage } from '@/lib/avatarImage'

const RARITY_CLASS: Record<string, string> = {
  Common: 'text-muted-foreground',
  Uncommon: 'text-chart-5',
  Rare: 'text-brand-yellow',
  Legendary: 'text-[#F4CE74] [text-shadow:0_0_10px_rgba(236,178,62,0.5)]'
}

function formatJoined(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
}

function PanelAvatar({ profile, isMe }: { profile: Profile; isMe: boolean }) {
  const [failed, setFailed] = useState(false)
  const src = profile.avatarUrl ? avatarImage(profile.avatarUrl) : null
  const showImage = !!src && !failed

  return (
    <div
      className={`relative grid size-22 flex-none place-items-center rounded-full bg-secondary font-display text-3xl ${
        isMe ? 'ring-2 ring-primary ring-offset-4 ring-offset-card' : 'ring-4 ring-card'
      }`}
    >
      {showImage ? (
        <img
          src={src!}
          alt=""
          onError={() => setFailed(true)}
          className="size-full rounded-full object-cover"
        />
      ) : (
        profile.displayName.charAt(0).toUpperCase()
      )}
      <span
        className={`absolute bottom-1 right-1 size-4.5 rounded-full border-2 border-card ${
          isMe ? 'bg-primary' : 'bg-muted-foreground'
        }`}
      />
    </div>
  )
}

function Stat({
  value,
  label,
  divider = false
}: {
  value: number
  label: string
  divider?: boolean
}) {
  return (
    <div className={`flex-1 px-2 py-4 text-center ${divider ? 'border-l border-border' : ''}`}>
      <div className="font-display text-2xl tabular-nums tracking-[0.5px]">
        {value.toLocaleString()}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  )
}

function BadgeStrip({ badges }: { badges: ProfileBadge[] }) {
  return (
    <>
      <div className="mb-3.5 mt-6 flex items-center justify-between">
        <span className="font-display text-sm uppercase tracking-[1px]">
          Badges
          {badges.length > 0 && <span className="text-muted-foreground"> · {badges.length}</span>}
        </span>
      </div>
      {badges.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No badges earned yet. They unlock on their own as you play.
        </p>
      ) : (
        <TooltipProvider delayDuration={150}>
          <div className="flex gap-4 overflow-x-auto px-1 pb-3.5 pt-2.5">
            {badges.map((badge) => (
              <Tooltip key={badge.id}>
                <TooltipTrigger asChild>
                  <div className="flex-none">
                    <BadgeMedallion
                      glyph={badge.glyph}
                      rarity={badge.rarity}
                      earned
                      pct={100}
                      className="size-18"
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-55">
                  <div className="font-display text-xs">{badge.name}</div>
                  <div
                    className={`mt-1 text-xs font-semibold uppercase tracking-[0.7px] ${
                      RARITY_CLASS[badge.rarity] ?? RARITY_CLASS.Common
                    }`}
                  >
                    {badge.rarity}
                  </div>
                  <p className="mt-1.5 text-xs leading-snug text-muted-foreground">
                    {badge.description}
                  </p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      )}
    </>
  )
}

function ProfileView({
  profile,
  isMe,
  onEdit
}: {
  profile: Profile
  isMe: boolean
  onEdit: () => void
}) {
  const { logout } = useAuth()
  const playstyle = profile.questionnaireCompleted ? (profile.filterPresetName ?? 'Custom') : null

  return (
    <>
      <div className="-mt-11.5 mb-3">
        <PanelAvatar profile={profile} isMe={isMe} />
      </div>

      <h2 className="font-display text-2xl leading-tight tracking-[0.4px]">
        {profile.displayName}
      </h2>

      <div className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground">
        {profile.steamPersona && (
          <>
            <SiSteam className="size-3.5 flex-none" />
            <span>{profile.steamPersona}</span>
            <span className="opacity-65">·</span>
          </>
        )}
        <span>Joined {formatJoined(profile.createdAt)}</span>
      </div>

      {playstyle && (
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-secondary px-3 text-xs font-medium">
            <SlidersHorizontal className="size-3.5 flex-none text-brand-yellow" />
            {playstyle}
          </span>
        </div>
      )}

      {profile.bio && (
        <p className="mt-3 text-sm leading-relaxed text-foreground/85">{profile.bio}</p>
      )}

      <div className="mt-4.5 flex gap-2.5">
        {isMe ? (
          <Button variant="secondary" size="brand" className="flex-1" onClick={onEdit}>
            <Pencil className="size-4" />
            Edit Profile
          </Button>
        ) : (
          <>
            <Button variant="brand" size="brand" className="flex-1">
              <UserPlus className="size-4" />
              Add friend
            </Button>
            <Button variant="secondary" size="brand" className="flex-1" disabled>
              <MessageCircle className="size-4" />
              Message
            </Button>
          </>
        )}
      </div>

      <div className="my-5.5 h-px bg-border" />

      <div className="flex overflow-hidden rounded-xl border border-border bg-secondary">
        <Stat value={profile.games} label="Games" />
        <Stat value={profile.achievementsUnlocked} label="Achievements" divider />
        <Stat value={profile.badgesEarned} label="Badges" divider />
      </div>

      <BadgeStrip badges={profile.badges} />

      {isMe && (
        <>
          <div className="my-5.5 h-px bg-border" />
          <Button
            variant="ghost"
            size="brand"
            className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => logout().catch(console.error)}
          >
            <LogOut className="size-4" />
            Log out
          </Button>
        </>
      )}
    </>
  )
}

function AvatarOption({
  label,
  icon: Icon,
  selected,
  disabled = false,
  onSelect
}: {
  label: string
  icon: ComponentType<{ className?: string }>
  selected: boolean
  disabled?: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={`flex flex-1 flex-col items-center gap-2 rounded-xl border p-3 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        selected ? 'border-primary bg-accent' : 'border-border bg-secondary hover:bg-accent'
      }`}
    >
      <Icon className={`size-5 ${selected ? 'text-primary' : 'text-muted-foreground'}`} />
      {label}
    </button>
  )
}

function inferAvatarSource(avatarUrl: string | null): AvatarSource {
  if (!avatarUrl) return 'monogram'
  if (/(?:^|\.)steamstatic\.com|akamaihd\.net|\/steamcommunity\//i.test(avatarUrl)) return 'steam'
  return 'url'
}

function ProfileEdit({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const { saveProfile, isSaving, saveError } = useUpdateProfile()
  const [name, setName] = useState(profile.displayName)
  const [bio, setBio] = useState(profile.bio ?? '')
  const [source, setSource] = useState<AvatarSource>(inferAvatarSource(profile.avatarUrl))
  const [url, setUrl] = useState(profile.avatarUrl ?? '')

  const steamLinked = profile.steamPersona !== null
  const fieldClass =
    'h-10.5 w-full rounded-xl border border-input bg-secondary px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring'

  async function handleSave() {
    try {
      await saveProfile({
        displayName: name,
        bio: bio.trim() ? bio.trim() : null,
        avatarSource: source,
        avatarUrl: source === 'url' ? url.trim() : null
      })
      onClose()
    } catch {
      return
    }
  }

  return (
    <div>
      <div>
        <span className="mb-2 block text-xs font-medium tracking-wide text-muted-foreground">
          Profile picture
        </span>
        <div className="flex flex-col items-center gap-3.5">
          <div className="grid size-22 place-items-center rounded-full bg-secondary font-display text-3xl ring-2 ring-primary ring-offset-4 ring-offset-card">
            {source === 'monogram' && name.trim().charAt(0).toUpperCase()}
            {source === 'steam' && <SiSteam className="size-9 text-muted-foreground" />}
            {source === 'url' && <Image className="size-9 text-muted-foreground" />}
          </div>
          <div className="flex w-full gap-2.5">
            <AvatarOption
              label="Monogram"
              icon={Type}
              selected={source === 'monogram'}
              onSelect={() => setSource('monogram')}
            />
            <AvatarOption
              label="Steam"
              icon={SiSteam}
              selected={source === 'steam'}
              disabled={!steamLinked}
              onSelect={() => setSource('steam')}
            />
            <AvatarOption
              label="From URL"
              icon={Image}
              selected={source === 'url'}
              onSelect={() => setSource('url')}
            />
          </div>
          {source === 'url' && (
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://…/avatar.png"
              className={fieldClass}
            />
          )}
        </div>
      </div>

      <div className="mt-4.5">
        <span className="mb-2 block text-xs font-medium tracking-wide text-muted-foreground">
          Display name
        </span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={32}
          className={fieldClass}
        />
      </div>

      <div className="mt-4.5">
        <span className="mb-2 block text-xs font-medium tracking-wide text-muted-foreground">
          Motto
        </span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={120}
          placeholder="A short line about how you play…"
          className="min-h-21 w-full resize-none rounded-xl border border-input bg-secondary px-3.5 py-3 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
        />
      </div>

      {saveError && <p className="mt-3 text-sm text-destructive">{saveError.message}</p>}

      <div className="mt-5 flex gap-2.5">
        <Button
          variant="brand"
          size="brand"
          className="flex-1"
          onClick={handleSave}
          disabled={isSaving}
        >
          <Check className="size-4" />
          {isSaving ? 'Saving…' : 'Save changes'}
        </Button>
        <Button
          variant="secondary"
          size="brand"
          className="flex-1"
          onClick={onClose}
          disabled={isSaving}
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}

export function ProfilePanel({ profile, isMe }: { profile: Profile; isMe: boolean }) {
  const [editing, setEditing] = useState(false)

  return (
    <div>
      {!editing && <div className="h-24 bg-background" />}
      <div className={`px-6 pb-6 ${editing ? 'pt-14' : ''}`}>
        {editing && isMe ? (
          <ProfileEdit profile={profile} onClose={() => setEditing(false)} />
        ) : (
          <ProfileView profile={profile} isMe={isMe} onEdit={() => setEditing(true)} />
        )}
      </div>
    </div>
  )
}
