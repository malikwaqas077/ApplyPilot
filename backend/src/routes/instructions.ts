import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { requireAuth } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

router.get('/', requireAuth, async (_req, res) => {
  const instructions = await prisma.instruction.findMany({ orderBy: { id: 'asc' } })
  res.json(instructions)
})

router.put('/:key', requireAuth, async (req, res) => {
  const { key } = req.params
  const { content, label, hint } = req.body || {}
  const existing = await prisma.instruction.findUnique({ where: { key } })
  if (!existing) return res.status(404).json({ error: 'not found' })
  const updated = await prisma.instruction.update({
    where: { key },
    data: {
      content: content ?? existing.content,
      label: label ?? existing.label,
      hint: hint ?? existing.hint
    }
  })
  res.json(updated)
})

export default router
