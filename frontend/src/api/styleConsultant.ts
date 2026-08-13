import type { StylePlan, StyleRequest } from '../types'

const SERVICE_ERROR =
  "We couldn't create your edit. Check that the style service is running, then try again."

export async function analyzeStyle(
  input: StyleRequest,
  signal?: AbortSignal,
): Promise<StylePlan> {
  try {
    const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'
    const response = await fetch(`${baseUrl}/api/v1/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal,
    })

    if (!response.ok) throw new Error(SERVICE_ERROR)
    return (await response.json()) as StylePlan
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error(SERVICE_ERROR)
  }
}
