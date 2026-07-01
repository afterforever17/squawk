export interface QuizQuestion {
  tag: string
  question: string
  help: string
  ignoreLabel: string
  keepLabel: string
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    tag: 'unobtainable',
    question: 'Should impossible achievements count?',
    help: 'Dead servers, removed modes, delisted content. Things nobody can earn anymore.',
    ignoreLabel: "Don't count what's impossible",
    keepLabel: 'Count everything'
  },
  {
    tag: 'online',
    question: 'Do online multiplayer achievements count?',
    help: 'Ranked wins, online events, leaderboard placements.',
    ignoreLabel: 'Skip them, I play solo',
    keepLabel: 'Count them'
  },
  {
    tag: 'coop',
    question: 'Do co-op achievements count?',
    help: 'Need another player in your session to unlock.',
    ignoreLabel: 'Skip co-op',
    keepLabel: 'Count them'
  },
  {
    tag: 'dlc',
    question: 'Do paid-DLC achievements count?',
    help: 'Locked behind expansions and add-ons you might not own.',
    ignoreLabel: 'Base game only',
    keepLabel: 'Count them'
  },
  {
    tag: 'grindy',
    question: 'Do long-grind achievements count?',
    help: 'Hundreds of hours. Collect 1,000 of something, or drive 5,000 miles.',
    ignoreLabel: 'Skip the grind',
    keepLabel: 'Count them'
  },
  {
    tag: 'tryhard',
    question: 'Do extreme-skill achievements count?',
    help: 'No-damage runs, top-rank finishes, frame-perfect challenges.',
    ignoreLabel: 'Skip them',
    keepLabel: 'Count them'
  }
]

export const IGNORABLE_TAGS: string[] = [
  'unobtainable',
  'online',
  'coop',
  'dlc',
  'grindy',
  'tryhard'
]

export interface Playstyle {
  name: string
  tags: string[]
  description: string
}

export const PLAYSTYLES: Playstyle[] = [
  {
    name: 'Completionist',
    tags: ['unobtainable'],
    description: 'You want it all. Squawk hides only what is genuinely impossible to earn.'
  },
  {
    name: 'Solo',
    tags: ['unobtainable', 'online', 'coop'],
    description: 'You play alone, so anything that needs other people is out.'
  },
  {
    name: 'Realist',
    tags: ['unobtainable', 'online', 'coop', 'grindy', 'tryhard'],
    description: 'Just the achievements a normal playthrough actually reaches.'
  },
  {
    name: 'Base Game',
    tags: ['unobtainable', 'dlc'],
    description: 'No paid add-ons. Completion counts the base game only.'
  }
]

export function playstyleFor(ignored: Set<string>): Playstyle | null {
  return (
    PLAYSTYLES.find((p) => p.tags.length === ignored.size && p.tags.every((t) => ignored.has(t))) ??
    null
  )
}
