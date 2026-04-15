import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import authRoutes from './routes/auth'
import profileRoutes from './routes/profile'
import refereesRoutes from './routes/referees'
import jobsRoutes from './routes/jobs'
import instructionsRoutes from './routes/instructions'
import settingsRoutes from './routes/settings'
import claudeContextRoutes from './routes/claudeContext'

const app = express()

// /api/claude-context — public, allow ALL origins (Claude needs to call this)
app.use('/api/claude-context', cors({ origin: '*' }))

// All other routes — restrict to frontend origin
app.use(cors({
  origin: [
    process.env.CORS_ORIGIN || 'http://localhost:5173',
    'http://localhost:5173'
  ],
  credentials: true
}))

app.use(express.json({ limit: '5mb' }))

app.get('/', (_req, res) => {
  res.json({ name: 'applypilot-backend', status: 'ok' })
})

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/referees', refereesRoutes)
app.use('/api/jobs', jobsRoutes)
app.use('/api/instructions', instructionsRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api', claudeContextRoutes)

const PORT = parseInt(process.env.PORT || '3001', 10)
app.listen(PORT, () => {
  console.log(`ApplyPilot backend listening on :${PORT}`)
})
