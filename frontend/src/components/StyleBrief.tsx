import type { FormEvent } from 'react'

import type { Occasion, StyleDirection, StyleRequest } from '../types'

const OCCASIONS: { value: Occasion; label: string; detail: string }[] = [
  { value: 'work', label: 'Work', detail: 'Confident, capable, considered' },
  { value: 'weekend', label: 'Weekend', detail: 'Easy layers and everyday polish' },
  { value: 'event', label: 'Event', detail: 'A memorable entrance with restraint' },
  { value: 'date', label: 'Date night', detail: 'Personal, expressive, comfortable' },
]

const DIRECTIONS: { value: StyleDirection; label: string; detail: string }[] = [
  { value: 'polished', label: 'Polished', detail: 'Soft structure and precise detail' },
  { value: 'relaxed', label: 'Relaxed', detail: 'Fluid shapes and tactile layers' },
  { value: 'creative', label: 'Creative', detail: 'Considered contrast and one surprise' },
  { value: 'minimal', label: 'Minimal', detail: 'Clear form and quiet materials' },
]

type StyleBriefProps = {
  value: StyleRequest
  submitting: boolean
  error: string | null
  onChange: (value: StyleRequest) => void
  onSubmit: () => void
}

export function StyleBrief({ value, submitting, error, onChange, onSubmit }: StyleBriefProps) {
  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <section className="consultation-panel style-brief" aria-labelledby="brief-title">
      <p className="eyebrow">Step two</p>
      <h2 id="brief-title">Set the brief</h2>
      <p>Your choices—not assumptions about your portrait—shape this edit.</p>

      <form onSubmit={submit}>
        <fieldset className="choice-group">
          <legend>Where are you dressing for?</legend>
          {OCCASIONS.map((option) => (
            <label className="choice-card" key={option.value}>
              <input
                type="radio"
                name="occasion"
                value={option.value}
                aria-label={option.label}
                checked={value.occasion === option.value}
                onChange={() => onChange({ ...value, occasion: option.value })}
              />
              <span>{option.label}</span>
              <small>{option.detail}</small>
            </label>
          ))}
        </fieldset>

        <fieldset className="choice-group">
          <legend>What should the look feel like?</legend>
          {DIRECTIONS.map((option) => (
            <label className="choice-card" key={option.value}>
              <input
                type="radio"
                name="direction"
                value={option.value}
                aria-label={option.label}
                checked={value.direction === option.value}
                onChange={() => onChange({ ...value, direction: option.value })}
              />
              <span>{option.label}</span>
              <small>{option.detail}</small>
            </label>
          ))}
        </fieldset>

        <label className="notes-field">
          <span>Anything else your stylist should know?</span>
          <textarea
            maxLength={300}
            value={value.notes ?? ''}
            placeholder="Comfort, favorite layers, colors you already wear…"
            onChange={(event) =>
              onChange({ ...value, notes: event.target.value || null })
            }
          />
        </label>

        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="primary-action" type="submit" disabled={submitting}>
          {submitting ? 'Creating your edit…' : error ? 'Try again' : 'Create my style edit'}
        </button>
      </form>
    </section>
  )
}
