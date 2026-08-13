import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, vi } from 'vitest'

import App from './App'
import type { StylePlan } from './types'


const samplePlan: StylePlan = {
  title: 'Quiet authority',
  summary: 'A polished work edit built around proportion, texture, and ease.',
  basis: 'Based on your work occasion and polished style direction.',
  palette: [
    { name: 'Ink', hex: '#17233C' },
    { name: 'Porcelain', hex: '#F7F4EE' },
    { name: 'Soft gold', hex: '#C8A66A' },
    { name: 'Coral thread', hex: '#E66A5C' },
  ],
  outfit: ['Use one softly tailored layer.'],
  hair: 'Keep the silhouette clean with natural movement.',
  eyewear: 'Try a medium-scale frame with a defined brow line.',
  next_step: 'Start with the ink layer and add one lighter texture.',
}

function addPortrait() {
  const file = new File(['image'], 'portrait.jpg', { type: 'image/jpeg' })
  fireEvent.change(screen.getByLabelText(/choose a portrait/i), {
    target: { files: [file] },
  })
}

function completeBrief() {
  fireEvent.click(screen.getByRole('button', { name: /continue to your brief/i }))
  fireEvent.click(screen.getByLabelText(/^work$/i))
  fireEvent.click(screen.getByLabelText(/^polished$/i))
}

beforeEach(() => {
  vi.stubGlobal('URL', {
    createObjectURL: vi.fn(() => 'blob:portrait'),
    revokeObjectURL: vi.fn(),
  })
})

test('completes the consultation and renders the style plan', async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => samplePlan,
  })
  vi.stubGlobal('fetch', fetchMock)
  render(<App />)

  addPortrait()
  completeBrief()
  fireEvent.click(screen.getByRole('button', { name: /create my style edit/i }))

  expect(
    await screen.findByRole('heading', { name: samplePlan.title }),
  ).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith(
    expect.stringContaining('/api/v1/analyze'),
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        occasion: 'work',
        direction: 'polished',
        notes: null,
      }),
    }),
  )
  expect(screen.getByText(samplePlan.basis)).toBeInTheDocument()
})

test('keeps the brief and retries after a service error', async () => {
  const fetchMock = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce({ ok: true, json: async () => samplePlan })
  vi.stubGlobal('fetch', fetchMock)
  render(<App />)

  addPortrait()
  completeBrief()
  fireEvent.change(screen.getByLabelText(/anything else/i), {
    target: { value: 'Comfortable layers' },
  })
  fireEvent.click(screen.getByRole('button', { name: /create my style edit/i }))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    "We couldn't create your edit.",
  )
  fireEvent.click(screen.getByRole('button', { name: /try again/i }))

  expect(
    await screen.findByRole('heading', { name: samplePlan.title }),
  ).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledTimes(2)
  expect(fetchMock.mock.calls[1][1]).toEqual(
    expect.objectContaining({
      body: JSON.stringify({
        occasion: 'work',
        direction: 'polished',
        notes: 'Comfortable layers',
      }),
    }),
  )
})
