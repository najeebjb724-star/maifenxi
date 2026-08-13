import { useState, type ChangeEvent } from 'react'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

type PortraitUploadProps = {
  previewUrl: string | null
  onSelect: (file: File, previewUrl: string) => void
}

export function PortraitUpload({ previewUrl, onSelect }: PortraitUploadProps) {
  const [error, setError] = useState<string | null>(null)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!ACCEPTED_TYPES.has(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Choose an image smaller than 10 MB.')
      return
    }

    setError(null)
    onSelect(file, URL.createObjectURL(file))
  }

  return (
    <section className="portrait-upload" aria-labelledby="portrait-title">
      <p className="eyebrow">Step one</p>
      <h2 id="portrait-title">Begin with a portrait</h2>
      <p>
        Choose a clear, front-facing photo in natural light. It stays in this
        browser and is never sent to the style service.
      </p>

      <label className="upload-control">
        <span className="upload-prompt">Choose a portrait</span>
        <span className="upload-detail">JPG, PNG or WebP · up to 10 MB</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
        />
      </label>

      {error && <p className="error-message" role="alert">{error}</p>}
      {previewUrl && (
        <div className="portrait-preview">
          <img src={previewUrl} alt="Your selected portrait preview" />
          <span>Ready for your edit</span>
        </div>
      )}
    </section>
  )
}
