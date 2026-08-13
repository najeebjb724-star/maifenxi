import type { ConsultationStep } from '../types'

const STEPS: { id: ConsultationStep; label: string }[] = [
  { id: 'portrait', label: 'Portrait' },
  { id: 'brief', label: 'Your brief' },
  { id: 'result', label: 'Style edit' },
]

type ProgressRailProps = {
  current: ConsultationStep
  furthest: ConsultationStep
  onNavigate: (step: ConsultationStep) => void
}

export function ProgressRail({ current, furthest, onNavigate }: ProgressRailProps) {
  const furthestIndex = STEPS.findIndex(({ id }) => id === furthest)

  return (
    <nav className="progress-rail" aria-label="Consultation progress">
      <ol>
        {STEPS.map((step, index) => (
          <li key={step.id}>
            <button
              type="button"
              aria-current={current === step.id ? 'step' : undefined}
              disabled={index > furthestIndex}
              onClick={() => onNavigate(step.id)}
            >
              <span>{index + 1}</span>
              {step.label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
