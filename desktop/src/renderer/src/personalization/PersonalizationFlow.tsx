import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Funnel, Clock, ChevronLeft, Check, CircleCheckBig, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandBand } from '@/components/brand/BrandBand'
import { QUIZ_QUESTIONS, IGNORABLE_TAGS, PLAYSTYLES, playstyleFor, type Playstyle } from './data'
import { useUpdatePersonalization } from './useUpdatePersonalization'
import { usePersonalization } from './usePersonalization'

type Screen = 'intro' | 'quiz' | 'result'
type Answer = 'ignore' | 'keep'

function TakeoverDeco() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className="absolute -top-35 right-30 h-[160%] w-30 skew-x-[-22deg] bg-brand-red opacity-5" />
      <span className="absolute -top-35 right-0 h-[160%] w-30 skew-x-[-22deg] bg-brand-yellow opacity-5" />
      <span className="absolute -top-35 -right-30 h-[160%] w-30 skew-x-[-22deg] bg-brand-green opacity-5" />
    </div>
  )
}

function QuizCard({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-145 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_70px_rgba(0,0,0,0.5)]">
      <BrandBand />
      <div className="px-9 pt-8 pb-7.5">{children}</div>
    </div>
  )
}

function BrandLockup() {
  return (
    <div className="mb-6.5 flex items-center gap-2.75">
      <svg className="size-7.5 flex-none" viewBox="0 0 48 48">
        <polygon points="12,24 38,11 38,19" fill="var(--brand-red)" />
        <polygon points="12,24 38,19 38,29" fill="var(--brand-yellow)" />
        <polygon points="12,24 38,29 38,37" fill="var(--brand-green)" />
        <path d="M13,24 L5,20 L8,24 L5,28 Z" fill="var(--foreground)" />
      </svg>
      <span className="font-display text-base tracking-[1px] text-muted-foreground">SQUAWK</span>
    </div>
  )
}

function IntroScreen({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  return (
    <QuizCard>
      <BrandLockup />
      <div className="mb-5.5 grid size-16 place-items-center rounded-2xl border border-brand-green/30 bg-brand-green/10 text-brand-green">
        <Funnel className="size-8" strokeWidth={1.9} />
      </div>
      <h1 className="font-display text-2xl leading-tight tracking-[0.3px]">
        What counts as your 100%?
      </h1>
      <p className="mt-3.5 max-w-[30em] text-base leading-relaxed text-muted-foreground">
        Raw completion counts every achievement the same, even ones nobody can earn anymore, and
        ones you'll never chase. Answer a few quick questions and Squawk will count only the ones
        that matter to you.
      </p>
      <div className="mt-6.5 flex flex-wrap items-center gap-3">
        <Button variant="brand" size="brand" onClick={onStart}>
          <CircleCheckBig className="size-5" />
          Take the quiz
        </Button>
        <Button variant="outline" size="brand" onClick={onSkip}>
          Skip for now
        </Button>
      </div>
      <div className="mt-4.5 flex items-center gap-1.75 text-xs text-muted-foreground">
        <Clock className="size-3.5 flex-none" />
        It takes about a minute. You can change it anytime in Settings
      </div>
    </QuizCard>
  )
}

function QuizScreen({
  step,
  answers,
  onAnswer,
  onBack,
  onNext
}: {
  step: number
  answers: Record<string, Answer>
  onAnswer: (tag: string, value: Answer) => void
  onBack: () => void
  onNext: () => void
}) {
  const item = QUIZ_QUESTIONS[step]
  const current = answers[item.tag]
  const last = step === QUIZ_QUESTIONS.length - 1

  return (
    <QuizCard>
      <div className="mb-5.5 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="flex h-full transition-all"
          style={{ width: `${((step + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
        >
          <span className="flex-1 bg-brand-red" />
          <span className="flex-1 bg-brand-yellow" />
          <span className="flex-1 bg-brand-green" />
        </div>
      </div>
      <div className="mb-3 font-display text-xs tracking-[1.5px] text-muted-foreground">
        QUESTION {step + 1} OF {QUIZ_QUESTIONS.length}
      </div>
      <h2 className="text-xl font-semibold leading-snug">{item.question}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.help}</p>

      <div className="mt-5.5 flex flex-col gap-2.5">
        {(
          [
            ['ignore', item.ignoreLabel],
            ['keep', item.keepLabel]
          ] as [Answer, string][]
        ).map(([value, text]) => {
          const selected = current === value
          return (
            <button
              key={value}
              onClick={() => onAnswer(item.tag, value)}
              className={`flex w-full items-center gap-3.25 rounded-xl border px-4 py-3.75 text-left text-sm font-medium transition-colors ${
                selected
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-secondary hover:bg-accent'
              }`}
            >
              <span
                className={`grid size-5 flex-none place-items-center rounded-full border-2 ${
                  selected ? 'border-primary' : 'border-muted-foreground'
                }`}
              >
                {selected && <span className="size-2.25 rounded-full bg-primary" />}
              </span>
              <span className="flex-1">{text}</span>
              <span className="flex-none text-xs text-muted-foreground">
                {value === 'ignore' ? `hides "${item.tag}"` : 'keeps it'}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-6.5 flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="brand"
          onClick={onBack}
          className={step === 0 ? 'invisible' : ''}
        >
          <ChevronLeft className="size-4" />
          Back
        </Button>
        <Button variant="brand" size="brand" onClick={onNext} disabled={!current}>
          {last ? 'See my playstyle' : 'Next'}
        </Button>
      </div>
    </QuizCard>
  )
}

function ResultScreen({
  ignored,
  onToggle,
  onPreset,
  onSave,
  onRestart,
  isSaving
}: {
  ignored: Set<string>
  onToggle: (tag: string) => void
  onPreset: (playstyle: Playstyle) => void
  onSave: () => void
  onRestart: () => void
  isSaving: boolean
}) {
  const match = playstyleFor(ignored)

  return (
    <QuizCard>
      <div className="flex items-center gap-2 font-display text-xs tracking-[1.5px] text-brand-green">
        <Check className="size-3.75" strokeWidth={2.4} />
        YOUR PLAYSTYLE
      </div>
      <h1 className="mt-3 font-display text-3xl leading-none tracking-[0.4px]">
        {match ? `The ${match.name}` : 'Custom'}
      </h1>
      <p className="mt-2.5 max-w-[34em] text-sm leading-relaxed text-muted-foreground">
        {match ? match.description : 'Your own mix of what counts toward completion.'}
      </p>

      <div className="mt-5.5 border-t border-border pt-5">
        <div className="mb-2.75 font-display text-xs tracking-[1px] text-muted-foreground">
          HIDDEN FROM YOUR COMPLETION
        </div>
        <div className="flex flex-wrap gap-2.25">
          {IGNORABLE_TAGS.map((tag) => {
            const on = ignored.has(tag)
            const warn = tag === 'unobtainable'
            return (
              <button
                key={tag}
                onClick={() => onToggle(tag)}
                className={`inline-flex h-8.5 items-center gap-2 rounded-full border px-3.25 text-xs font-medium transition-colors ${
                  on && warn
                    ? 'border-destructive/40 bg-destructive/10 text-destructive'
                    : on
                      ? 'border-accent bg-secondary text-foreground'
                      : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                <span
                  className={`grid size-4 flex-none place-items-center rounded border ${
                    on && warn
                      ? 'border-destructive bg-destructive text-destructive-foreground'
                      : on
                        ? 'border-muted-foreground bg-muted-foreground text-card'
                        : 'border-muted-foreground text-transparent'
                  }`}
                >
                  <Check className="size-2.75" strokeWidth={3} />
                </span>
                {tag}
              </button>
            )
          })}
        </div>
        <p className="mt-2.25 text-xs text-muted-foreground">
          Tap a tag to change what counts. Hidden achievements drop from both sides of your
          completion.
        </p>
      </div>

      <div className="mt-5.5 border-t border-border pt-5">
        <div className="mb-2.75 font-display text-xs tracking-[1px] text-muted-foreground">
          QUICK PLAYSTYLES
        </div>
        <div className="flex flex-wrap gap-2.25">
          {PLAYSTYLES.map((p) => {
            const active = p.tags.length === ignored.size && p.tags.every((t) => ignored.has(t))
            return (
              <button
                key={p.name}
                onClick={() => onPreset(p)}
                className={`flex min-w-32 flex-col items-start gap-0.5 rounded-xl border px-3.75 py-2.75 text-left transition-colors ${
                  active
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-secondary hover:bg-accent'
                }`}
              >
                <span className="font-display text-sm tracking-[0.3px]">{p.name}</span>
                <span className="text-xs text-muted-foreground">
                  hides {p.tags.length} tag{p.tags.length > 1 ? 's' : ''}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-7 flex items-center gap-3.5">
        <Button variant="brand" size="brand" onClick={onSave} disabled={isSaving}>
          <Check className="size-5" />
          {isSaving ? 'Saving…' : 'Use this playstyle'}
        </Button>
        <Button variant="ghost" onClick={onRestart} className="text-muted-foreground">
          <RotateCcw className="size-3.5" />
          Start over
        </Button>
      </div>
    </QuizCard>
  )
}

export function PersonalizationFlow() {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: personalization } = usePersonalization()
  const { savePersonalization, isSaving } = useUpdatePersonalization()

  const editing =
    Boolean((location.state as { edit?: boolean } | null)?.edit) &&
    (personalization?.questionnaireCompleted ?? false)

  const [screen, setScreen] = useState<Screen>(editing ? 'result' : 'intro')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [ignored, setIgnored] = useState<Set<string>>(
    () => new Set(editing ? (personalization?.ignoredTags ?? []) : [])
  )

  const handleAnswer = (tag: string, value: Answer) =>
    setAnswers((prev) => ({ ...prev, [tag]: value }))

  const handleNext = () => {
    if (step < QUIZ_QUESTIONS.length - 1) {
      setStep(step + 1)
    } else {
      setIgnored(new Set(IGNORABLE_TAGS.filter((t) => answers[t] === 'ignore')))
      setScreen('result')
    }
  }

  const handleToggle = (tag: string) =>
    setIgnored((prev) => {
      const next = new Set(prev)
      if (next.has(tag)) next.delete(tag)
      else next.add(tag)
      return next
    })

  const handleSave = async () => {
    const tags = IGNORABLE_TAGS.filter((t) => ignored.has(t))
    const match = playstyleFor(ignored)
    await savePersonalization({
      filterPresetName: match ? match.name : 'Custom',
      ignoredTags: tags
    })
    navigate('/library')
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-auto bg-background px-6 py-8">
      <TakeoverDeco />
      {screen === 'intro' && (
        <IntroScreen onStart={() => setScreen('quiz')} onSkip={() => navigate('/')} />
      )}
      {screen === 'quiz' && (
        <QuizScreen
          step={step}
          answers={answers}
          onAnswer={handleAnswer}
          onBack={() => setStep(Math.max(0, step - 1))}
          onNext={handleNext}
        />
      )}
      {screen === 'result' && (
        <ResultScreen
          ignored={ignored}
          onToggle={handleToggle}
          onPreset={(p) => setIgnored(new Set(p.tags))}
          onSave={handleSave}
          onRestart={() => {
            setStep(0)
            setScreen('quiz')
          }}
          isSaving={isSaving}
        />
      )}
    </div>
  )
}
