import type { StylePlan } from '../types'

type StyleResultProps = {
  plan: StylePlan
  previewUrl: string
  onRestart: () => void
}

export function StyleResult({ plan, previewUrl, onRestart }: StyleResultProps) {
  return (
    <section className="style-result" aria-labelledby="result-title">
      <p className="eyebrow result-kicker">Step three · Your edit</p>
      <div className="result-board">
      <div className="result-portrait">
        <img src={previewUrl} alt="Your portrait in the style edit" />
        <p>Your portrait stayed in this browser.</p>
      </div>

      <article className="result-intro sample-card">
        <p>{plan.basis}</p>
        <h2 id="result-title">{plan.title}</h2>
        <p>{plan.summary}</p>
      </article>

      <article className="palette-card sample-card" aria-labelledby="palette-title">
        <h3 id="palette-title">The palette</h3>
        <ul>
          {plan.palette.map((color) => (
            <li key={color.hex}>
              <span className="color-chip" style={{ backgroundColor: color.hex }} aria-hidden="true" />
              <span>{color.name}</span>
              <small>{color.hex}</small>
            </li>
          ))}
        </ul>
      </article>

      <article className="silhouette-card sample-card">
        <h3>The silhouette</h3>
        <ul>{plan.outfit.map((item) => <li key={item}>{item}</li>)}</ul>
      </article>

      <article className="finishing-card sample-card">
        <h3>Finishing notes</h3>
        <dl>
          <div><dt>Hair</dt><dd>{plan.hair}</dd></div>
          <div><dt>Eyewear</dt><dd>{plan.eyewear}</dd></div>
        </dl>
      </article>

      <aside className="next-step-card">
        <p>Begin here</p>
        <p>{plan.next_step}</p>
      </aside>
      </div>
      <button className="text-action" type="button" onClick={onRestart}>Start a new edit</button>
    </section>
  )
}
