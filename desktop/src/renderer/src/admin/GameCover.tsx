import { useState } from 'react'

export function GameCover({
  appId,
  name,
  className
}: {
  appId: number
  name: string
  className: string
}) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={`relative grid flex-none place-items-center overflow-hidden ${className}`}
      style={{ background: 'linear-gradient(150deg,#edbb55,#6f5111)' }}
    >
      <span className="font-display text-sm text-[rgba(20,18,16,0.5)]">
        {name.charAt(0).toUpperCase()}
      </span>
      {!failed && (
        <img
          src={`https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`}
          alt=""
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  )
}
