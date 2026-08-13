export type ConsultationStep = 'portrait' | 'brief' | 'result'

export type Occasion = 'work' | 'weekend' | 'event' | 'date'
export type StyleDirection = 'polished' | 'relaxed' | 'creative' | 'minimal'

export type StyleRequest = {
  occasion: Occasion
  direction: StyleDirection
  notes: string | null
}

export type PaletteColor = {
  name: string
  hex: string
}

export type StylePlan = {
  title: string
  summary: string
  basis: string
  palette: PaletteColor[]
  outfit: string[]
  hair: string
  eyewear: string
  next_step: string
}
