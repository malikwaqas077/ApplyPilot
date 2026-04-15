import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { requireAuth } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

router.get('/', requireAuth, async (_req, res) => {
  const profile = await prisma.candidateProfile.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 }
  })
  res.json(profile)
})

router.put('/', requireAuth, async (req, res) => {
  const data = { ...req.body }
  delete data.id
  delete data.updatedAt
  const profile = await prisma.candidateProfile.upsert({
    where: { id: 1 },
    update: data,
    create: { id: 1, ...data }
  })
  res.json(profile)
})

export default router
