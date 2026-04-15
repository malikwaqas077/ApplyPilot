import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const router = Router()
const prisma = new PrismaClient()

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password required' })
  }

  const userSetting = await prisma.appSetting.findUnique({ where: { key: 'adminUsername' } })
  const hashSetting = await prisma.appSetting.findUnique({ where: { key: 'adminPasswordHash' } })

  if (!userSetting?.value || !hashSetting?.value) {
    return res.status(500).json({ error: 'Admin not seeded' })
  }
  if (username !== userSetting.value) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }
  const ok = await bcrypt.compare(password, hashSetting.value)
  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  const token = jwt.sign({ username }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '30d' })
  res.json({ token, username })
})

export default router
