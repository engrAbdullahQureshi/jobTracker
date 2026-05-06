import api from './client'
import type  { Job, Stage } from '../types/job'

export const getJobs = async (stage?: string, search?: string): Promise<Job[]> => {
  const params: Record<string, string> = {}
  if (stage) params.stage = stage
  if (search) params.search = search
  const res = await api.get('/jobs', { params })
  return res.data
}

export const createJob = async (job: Partial<Job>): Promise<Job> => {
  const res = await api.post('/jobs', job)
  return res.data
}

export const scrapeJob = async (url: string) => {
  const res = await api.post('/jobs/scrape', { url })
  return res.data
}

export const updateStage = async (id: string, stage: Stage) => {
  await api.patch(`/jobs/${id}/stage`, { stage })
}

export const updateNotes = async (id: string, notes: string) => {
  await api.patch(`/jobs/${id}/notes`, { notes })
}

export const scoreJob = async (id: string, user_skills: string[]) => {
  const res = await api.post(`/jobs/${id}/score`, { user_skills })
  return res.data
}

export const deleteJob = async (id: string) => {
  await api.delete(`/jobs/${id}`)
}

export const getStats = async () => {
  const res = await api.get('/jobs/stats')
  return res.data
}