import { useEffect, useState } from 'react'

import { PortraitUpload } from './components/PortraitUpload'

export default function App() {
  const [portrait, setPortrait] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function selectPortrait(file: File, nextPreviewUrl: string) {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPortrait(file)
    setPreviewUrl(nextPreviewUrl)
  }

  return (
    <main>
      <header>
        <p>Atelier Mei</p>
        <h1>Your personal style, edited with intention.</h1>
      </header>
      <PortraitUpload previewUrl={previewUrl} onSelect={selectPortrait} />
      {portrait && <p>Portrait ready. Your image remains on this device.</p>}
    </main>
  )
}
