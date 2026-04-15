import { api } from './client'

export const getReferees = () => api.get('/api/referees').then(r => r.data)
export const saveReferee = (id: number, data: any) =>
  api.put(`/api/referees/${id}`, data).then(r => r.data)
