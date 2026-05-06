export type Stage = 'saved' | 'applied' | 'interview' | 'offer' | 'rejected'

export interface Job {
  id: string
  url?: string
  title: string
  company: string
  location?: string
  salary?: string
  description?: string
  skills: string[]
  stage: Stage
  notes?: string
  match_score?: number
  match_gaps: string[]
  created_at: string
  updated_at: string
}