import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { requireAuth } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

router.get('/', requireAuth, async (_req, res) => {
  const referees = await prisma.referee.findMany({ orderBy: { order: 'asc' } })
  res.json(referees)
})

router.put('/:id', requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (Number.isNaN(id)) return res.status(400).json({ error: 'invalid id' })
  const data = { ...req.body }
  delete data.id
  delete data.updatedAt
  const referee = await prisma.referee.upsert({
    where: { id },
    update: data,
    create: { id, order: data.order ?? id, ...data }
  })
  res.json(referee)
})

export default router
