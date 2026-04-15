import { api } from './client'

export const listJobs = () => api.get('/api/jobs').then(r => r.data)
export const createJob = (data: any) => api.post('/api/jobs', data).then(r => r.data)
export const updateJob = (id: number, data: any) =>
  api.put(`/api/jobs/${id}`, data).then(r => r.data)
export const deleteJob = (id: number) => api.delete(`/api/jobs/${id}`).then(r => r.data)
