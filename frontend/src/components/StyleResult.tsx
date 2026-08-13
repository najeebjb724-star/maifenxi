import type { StylePlan } from '../types'

type StyleResultProps = {
  plan: StylePlan
  previewUrl: string
  onRestart: () => void
}

export function StyleResult({ plan, previewUrl, onRestart }: StyleResultProps) {
  return (
    <section aria-labelledby="result-title">
      <p>Step three · Your edit</p>
      <div>
        <img src={previewUrl} alt="Your portrait in the style edit" />
        <p>Your portrait stayed in this browser.</p>
      </div>

      <article>
        <p>{plan.basis}</p>
        <h2 id="result-title">{plan.title}</h2>
        <p>{plan.summary}</p>
      </article>

      <article aria-labelledby="palette-title">
        <h3 id="palette-title">The palette</h3>
        <ul>
          {plan.palette.map((color) => (
            <li key={color.hex}>
              <span style={{ backgroundColor: color.hex }} aria-hidden="true" />
              <span>{color.name}</span>
              <small>{color.hex}</small>
            </li>
          ))}
        </ul>
      </article>

      <article>
        <h3>The silhouette</h3>
        <ul>{plan.outfit.map((item) => <li key={item}>{item}</li>)}</ul>
      </article>

      <article>
        <h3>Finishing notes</h3>
        <dl>
          <div><dt>Hair</dt><dd>{plan.hair}</dd></div>
          <div><dt>Eyewear</dt><dd>{plan.eyewear}</dd></div>
        </dl>
      </article>

      <aside>
        <p>Begin here</p>
        <p>{plan.next_step}</p>
      </aside>
      <button type="button" onClick={onRestart}>Start a new edit</button>
    </section>
  )
}
