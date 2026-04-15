import { api, API_URL } from './client'

export const getClaudeContext = () => api.get('/api/claude-context').then(r => r.data)
export const claudeContextUrl = () => `${API_URL}/api/claude-context`
