const KEY_PREFIX = 'squawk.personalization.introSeen.'

export function hasSeenIntro(userId: number): boolean {
  return localStorage.getItem(`${KEY_PREFIX}${userId}`) === 'true'
}

export function markIntroSeen(userId: number): void {
  localStorage.setItem(`${KEY_PREFIX}${userId}`, 'true')
}
