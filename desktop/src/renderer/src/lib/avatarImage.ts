export function avatarImage(url: string): string {
  const marker = '/steamcommunity/'
  const i = url.indexOf(marker)
  if (i >= 0) return `https://cdn.cloudflare.steamstatic.com${url.slice(i)}`
  return url.replace(/^http:\/\//, 'https://')
}
