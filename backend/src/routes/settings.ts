import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { requireAuth } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

router.get('/', requireAuth, async (_req, res) => {
  const all = await prisma.appSetting.findMany()
  const map: Record<string, string | null> = {}
  for (const s of all) {
    if (s.key === 'adminPasswordHash') continue
    map[s.key] = s.value
  }
  res.json(map)
})

router.put('/claude-context-url', requireAuth, async (req, res) => {
  const { value } = req.body || {}
  const updated = await prisma.appSetting.upsert({
    where: { key: 'claudeContextUrl' },
    update: { value: value ?? '' },
    create: { key: 'claudeContextUrl', value: value ?? '' }
  })
  res.json(updated)
})

router.put('/password', requireAuth, async (req, res) => {
  const { oldPassword, newPassword } = req.body || {}
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: 'oldPassword and newPassword required' })
  }
  const hashSetting = await prisma.appSetting.findUnique({ where: { key: 'adminPasswordHash' } })
  if (!hashSetting?.value) return res.status(500).json({ error: 'Admin not seeded' })

  const ok = await bcrypt.compare(oldPassword, hashSetting.value)
  if (!ok) return res.status(401).json({ error: 'Old password incorrect' })

  const newHash = await bcrypt.hash(newPassword, 10)
  await prisma.appSetting.update({
    where: { key: 'adminPasswordHash' },
    data: { value: newHash }
  })
  res.json({ ok: true })
})

export default router
