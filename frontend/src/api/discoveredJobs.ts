import { api } from './client'

export interface DiscoveredJob {
  id: number
  university?: string | null
  jobTitle: string
  partnerCompany?: string | null
  portalUrl: string
  vacancyId?: string | null
  jobsAcUkUrl?: string | null
  closingDate?: string | null
  salary?: string | null
  duration?: string | null
  location?: string | null
  jobDescription?: string | null
  status: 'discovered' | 'approved' | 'applying' | 'submitted' | 'skipped'
  portalLoginId?: number | null
  notes?: string | null
  createdAt: string
  updatedAt: string
}

export const listDiscoveredJobs = (status?: string) => {
  const qs = status ? `?status=${encodeURIComponent(status)}&limit=500` : '?limit=500'
  return api
    .get(`/api/claude-context/discovered-jobs${qs}`)
    .then(r => r.data.jobs as DiscoveredJob[])
}

export const updateDiscoveredJob = (
  id: number,
  data: Partial<{
    status: string
    notes: string | null
    portalLoginId: number | null
  }>
) => api.patch(`/api/claude-context/discovered-job/${id}`, data).then(r => r.data)
