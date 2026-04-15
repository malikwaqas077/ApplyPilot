import { api } from './client'

export const listInstructions = () => api.get('/api/instructions').then(r => r.data)
export const saveInstruction = (key: string, content: string) =>
  api.put(`/api/instructions/${key}`, { content }).then(r => r.data)
