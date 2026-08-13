import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { PortraitUpload } from './PortraitUpload'


test('rejects a non-image file with correction guidance', () => {
  render(<PortraitUpload previewUrl={null} onSelect={vi.fn()} />)
  const file = new File(['text'], 'notes.txt', { type: 'text/plain' })

  fireEvent.change(screen.getByLabelText(/choose a portrait/i), {
    target: { files: [file] },
  })

  expect(screen.getByRole('alert')).toHaveTextContent(
    'Choose a JPG, PNG, or WebP image.',
  )
})

test('rejects an image larger than ten megabytes', () => {
  render(<PortraitUpload previewUrl={null} onSelect={vi.fn()} />)
  const file = new File(['image'], 'portrait.jpg', { type: 'image/jpeg' })
  Object.defineProperty(file, 'size', { value: 10 * 1024 * 1024 + 1 })

  fireEvent.change(screen.getByLabelText(/choose a portrait/i), {
    target: { files: [file] },
  })

  expect(screen.getByRole('alert')).toHaveTextContent(
    'Choose an image smaller than 10 MB.',
  )
})

test('returns a local preview for a valid image', () => {
  const onSelect = vi.fn()
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:portrait') })
  render(<PortraitUpload previewUrl={null} onSelect={onSelect} />)
  const file = new File(['image'], 'portrait.jpg', { type: 'image/jpeg' })

  fireEvent.change(screen.getByLabelText(/choose a portrait/i), {
    target: { files: [file] },
  })

  expect(onSelect).toHaveBeenCalledWith(file, 'blob:portrait')
})
