import { useEffect, useState } from 'react'

import { analyzeStyle } from './api/styleConsultant'
import { PortraitUpload } from './components/PortraitUpload'
import { ProgressRail } from './components/ProgressRail'
import { StyleBrief } from './components/StyleBrief'
import { StyleResult } from './components/StyleResult'
import type { ConsultationStep, StylePlan, StyleRequest } from './types'

const INITIAL_BRIEF: StyleRequest = {
  occasion: 'work',
  direction: 'polished',
  notes: null,
}

const STEP_ORDER: ConsultationStep[] = ['portrait', 'brief', 'result']

export default function App() {
  const [step, setStep] = useState<ConsultationStep>('portrait')
  const [furthest, setFurthest] = useState<ConsultationStep>('portrait')
  const [portrait, setPortrait] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [brief, setBrief] = useState<StyleRequest>(INITIAL_BRIEF)
  const [plan, setPlan] = useState<StylePlan | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  function selectPortrait(file: File, nextPreviewUrl: string) {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPortrait(file)
    setPreviewUrl(nextPreviewUrl)
  }

  function goTo(nextStep: ConsultationStep) {
    if (STEP_ORDER.indexOf(nextStep) <= STEP_ORDER.indexOf(furthest)) setStep(nextStep)
  }

  function continueToBrief() {
    setStep('brief')
    setFurthest('brief')
  }

  async function submitBrief() {
    setSubmitting(true)
    setError(null)
    try {
      const nextPlan = await analyzeStyle({
        ...brief,
        notes: brief.notes?.trim() || null,
      })
      setPlan(nextPlan)
      setStep('result')
      setFurthest('result')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The style service is unavailable.')
    } finally {
      setSubmitting(false)
    }
  }

  function restart() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setStep('portrait')
    setFurthest('portrait')
    setPortrait(null)
    setPreviewUrl(null)
    setBrief(INITIAL_BRIEF)
    setPlan(null)
    setError(null)
  }

  return (
    <main className="site-shell">
      <header className="masthead">
        <a href="#consultation" aria-label="Atelier Mei home">Atelier Mei</a>
        <p>Private style consultation · Your image stays with you</p>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <p className="eyebrow">Personal style, thoughtfully edited</p>
        <h1 id="page-title">Dress like yourself,<br /><em>with more intention.</em></h1>
        <p>
          Bring a portrait and a point of view. Leave with a practical color,
          silhouette, and finishing edit built only from the choices you share.
        </p>
      </section>

      <div className="consultation" id="consultation">
        <ProgressRail current={step} furthest={furthest} onNavigate={goTo} />

        {step === 'portrait' && (
          <div className="consultation-panel upload-step">
            <PortraitUpload previewUrl={previewUrl} onSelect={selectPortrait} />
            <button className="primary-action" type="button" disabled={!portrait} onClick={continueToBrief}>
              Continue to your brief
            </button>
          </div>
        )}

        {step === 'brief' && (
          <StyleBrief
            value={brief}
            submitting={submitting}
            error={error}
            onChange={setBrief}
            onSubmit={submitBrief}
          />
        )}

        {step === 'result' && plan && previewUrl && (
          <StyleResult plan={plan} previewUrl={previewUrl} onRestart={restart} />
        )}
      </div>

      <footer className="footer">
        <p>Style guidance, never a judgment.</p>
        <p>No identity, health, personality, or attractiveness analysis.</p>
      </footer>
    </main>
  )
}
