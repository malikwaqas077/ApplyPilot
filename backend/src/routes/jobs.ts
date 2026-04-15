import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { requireAuth } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

function parseDates(input: any) {
  const out: any = { ...input }
  delete out.id
  delete out.createdAt
  delete out.updatedAt
  if (out.submittedDate) out.submittedDate = new Date(out.submittedDate)
  else if (out.submittedDate === '') out.submittedDate = null
  if (out.closingDate) out.closingDate = new Date(out.closingDate)
  else if (out.closingDate === '') out.closingDate = null
  return out
}

router.get('/', requireAuth, async (_req, res) => {
  const jobs = await prisma.appliedJob.findMany({ orderBy: { createdAt: 'desc' } })
  res.json(jobs)
})

router.post('/', requireAuth, async (req, res) => {
  const data = parseDates(req.body)
  const job = await prisma.appliedJob.create({ data })
  res.json(job)
})

router.put('/:id', requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (Number.isNaN(id)) return res.status(400).json({ error: 'invalid id' })
  const data = parseDates(req.body)
  const job = await prisma.appliedJob.update({ where: { id }, data })
  res.json(job)
})

router.delete('/:id', requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (Number.isNaN(id)) return res.status(400).json({ error: 'invalid id' })
  await prisma.appliedJob.delete({ where: { id } })
  res.json({ ok: true })
})

export default router
