import { api } from './client'

export const getProfile = () => api.get('/api/profile').then(r => r.data)
export const saveProfile = (data: any) => api.put('/api/profile', data).then(r => r.data)
