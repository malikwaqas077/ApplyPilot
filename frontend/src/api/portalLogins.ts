import { api } from './client'

export interface PortalLogin {
  id: number
  portalName: string
  portalUrl: string
  username: string
  passwordHint: string
  notes?: string | null
  createdAt?: string
  updatedAt?: string
}

export const listPortalLogins = () =>
  api.get('/api/claude-context/portal-logins').then(r => r.data.logins as PortalLogin[])

export const createPortalLogin = (data: {
  portalName: string
  portalUrl: string
  username: string
  password: string
  notes?: string
}) => api.post('/api/claude-context/portal-login', data).then(r => r.data)

export const updatePortalLogin = (
  id: number,
  data: Partial<{
    portalName: string
    portalUrl: string
    username: string
    password: string
    notes: string | null
  }>
) => api.patch(`/api/claude-context/portal-login/${id}`, data).then(r => r.data)

export const deletePortalLogin = (id: number) =>
  api.delete(`/api/claude-context/portal-login/${id}`).then(r => r.data)
