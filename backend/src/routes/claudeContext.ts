import { Router, Request, Response, NextFunction } from 'express'
import { PrismaClient } from '@prisma/client'
import { requireAuth } from '../middleware/auth'
import { rateLimit } from '../middleware/rateLimit'
import { encrypt, decrypt } from '../lib/crypto'

const router = Router()
const prisma = new PrismaClient()

const MASKED_PASSWORD = '••••••••'

// ---------------------------------------------------------------------------
// Scheduler-secret middleware — protects the one endpoint that returns
// decrypted portal passwords. Only Job 2 (the application scheduler) should
// be calling it, and it must present the shared secret via header.
// ---------------------------------------------------------------------------
function requireSchedulerSecret(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.SCHEDULER_SECRET
  if (!expected) {
    return res.status(500).json({ error: 'SCHEDULER_SECRET not configured on server' })
  }
  const provided = req.headers['x-scheduler-secret']
  if (!provided || provided !== expected) {
    return res.status(401).json({ error: 'Invalid or missing scheduler secret' })
  }
  return next()
}

// ---------------------------------------------------------------------------
// GET /api/claude-context — PUBLIC, no auth required
// Claude calls this URL at the start of every session
// ---------------------------------------------------------------------------
router.get('/claude-context', async (_req, res) => {
  const [profile, referees, appliedJobs, instructions, discoveredJobs, portalLogins] =
    await Promise.all([
      prisma.candidateProfile.findFirst(),
      prisma.referee.findMany({ orderBy: { order: 'asc' } }),
      prisma.appliedJob.findMany({ orderBy: { submittedDate: 'desc' } }),
      prisma.instruction.findMany(),
      prisma.discoveredJob.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.portalLogin.findMany({ orderBy: { createdAt: 'asc' } })
    ])

  const instrMap = Object.fromEntries(
    instructions.map(i => [i.key, i.content ?? ''])
  )

  const formatAddress = (obj: any) =>
    [obj.addressLine1, obj.addressLine2, obj.city, obj.county, obj.postcode, obj.country]
      .filter(Boolean).join(', ')

  res.json({
    fetchedAt: new Date().toISOString(),
    candidate: profile ? {
      fullName: [profile.title, profile.firstName, profile.lastName].filter(Boolean).join(' '),
      email: profile.email,
      phone: profile.phone,
      address: formatAddress(profile),
      dob: profile.dob,
      gender: profile.gender,
      genderSameAsBirth: profile.genderSameAsBirth,
      nationality: profile.nationality,
      maritalStatus: profile.maritalStatus,
      sexualOrientation: profile.sexualOrientation,
      religion: profile.religion,
      ethnicity: profile.ethnicity,
      niNumber: profile.niNumber,
      disability: profile.disability,
      rightToWork: profile.rightToWork,
      requiresSponsorship: profile.requiresSponsorship
    } : null,
    cvJson: profile?.cvJson ?? null,
    referees: referees.map(r => ({
      order: r.order,
      name: [r.title, r.name].filter(Boolean).join(' '),
      jobTitle: r.jobTitle,
      organisation: r.organisation,
      email: r.email,
      phone: r.phone,
      address: formatAddress(r)
    })),
    appliedJobs: appliedJobs.map(j => ({
      university: j.university,
      jobTitle: j.jobTitle,
      partnerCompany: j.partnerCompany,
      portalUrl: j.portalUrl,
      vacancyId: j.vacancyId,
      appRefNumber: j.appRefNumber,
      submittedDate: j.submittedDate,
      status: j.status
    })),
    instructions: instrMap,
    discoveredJobs: discoveredJobs.map(d => ({
      id: d.id,
      university: d.university,
      jobTitle: d.jobTitle,
      partnerCompany: d.partnerCompany,
      portalUrl: d.portalUrl,
      vacancyId: d.vacancyId,
      jobsAcUkUrl: d.jobsAcUkUrl,
      closingDate: d.closingDate,
      salary: d.salary,
      duration: d.duration,
      location: d.location,
      jobDescription: d.jobDescription,
      status: d.status,
      portalLoginId: d.portalLoginId,
      notes: d.notes,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt
    })),
    portalLogins: portalLogins.map(p => ({
      id: p.id,
      portalName: p.portalName,
      portalUrl: p.portalUrl,
      username: p.username,
      passwordHint: MASKED_PASSWORD,
      notes: p.notes
    }))
  })
})

// ---------------------------------------------------------------------------
// POST /api/claude-context/applied-job — PUBLIC
// Claude calls this after completing a job application to log it
// ---------------------------------------------------------------------------
router.post(
  '/claude-context/applied-job',
  rateLimit({ windowMs: 60 * 60 * 1000, max: 100, key: 'applied-job' }),
  async (req, res) => {
    const body = req.body || {}
    const data: any = {}

    const stringFields = [
      'university', 'jobTitle', 'partnerCompany', 'portalUrl',
      'vacancyId', 'appRefNumber', 'salary', 'duration', 'notes', 'status'
    ]
    for (const f of stringFields) {
      if (body[f] !== undefined) data[f] = String(body[f])
    }

    if (body.submittedDate) data.submittedDate = new Date(body.submittedDate)
    if (body.closingDate) data.closingDate = new Date(body.closingDate)

    if (!data.status) data.status = 'submitted'

    const job = await prisma.appliedJob.create({ data })
    res.json({ ok: true, id: job.id, message: 'Application logged successfully' })
  }
)

// ---------------------------------------------------------------------------
// Extract a normalised hostname from any URL string. Returns null if the
// input isn't parseable. Used to match discovered jobs to existing portal
// logins by domain, so the user never has to re-enter credentials for a
// university they've already set up.
// ---------------------------------------------------------------------------
function hostnameOf(url?: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    return u.hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return null
  }
}

async function findPortalLoginIdForUrl(portalUrl: string): Promise<number | null> {
  const host = hostnameOf(portalUrl)
  if (!host) return null
  const logins = await prisma.portalLogin.findMany()
  // Prefer exact host match; fall back to "one host is suffix of the other"
  // so jobs.bcu.ac.uk matches against a login saved as bcu.ac.uk.
  const exact = logins.find(l => hostnameOf(l.portalUrl) === host)
  if (exact) return exact.id
  const suffixMatch = logins.find(l => {
    const lh = hostnameOf(l.portalUrl)
    if (!lh) return false
    return host.endsWith('.' + lh) || lh.endsWith('.' + host)
  })
  return suffixMatch ? suffixMatch.id : null
}

// ---------------------------------------------------------------------------
// POST /api/claude-context/discovered-job — PUBLIC
// Job 1 (Discovery Scheduler) calls this when a new job is found
// ---------------------------------------------------------------------------
router.post(
  '/claude-context/discovered-job',
  rateLimit({ windowMs: 60 * 60 * 1000, max: 100, key: 'discovered-job' }),
  async (req, res) => {
    const body = req.body || {}

    if (!body.jobTitle || !body.portalUrl) {
      return res.status(400).json({
        ok: false,
        error: 'jobTitle and portalUrl are required'
      })
    }

    const jobTitle = String(body.jobTitle)
    const university = body.university ? String(body.university) : null
    const vacancyId = body.vacancyId ? String(body.vacancyId) : null

    // Duplicate check — same vacancyId OR same jobTitle+university combo,
    // across BOTH discovered_jobs and applied_jobs.
    const orClauses: any[] = []
    if (vacancyId) orClauses.push({ vacancyId })
    if (university) {
      orClauses.push({ AND: [{ jobTitle }, { university }] })
    }

    if (orClauses.length > 0) {
      const [dupDiscovered, dupApplied] = await Promise.all([
        prisma.discoveredJob.findFirst({ where: { OR: orClauses } }),
        prisma.appliedJob.findFirst({ where: { OR: orClauses } })
      ])
      if (dupDiscovered || dupApplied) {
        return res.json({
          ok: false,
          duplicate: true,
          message: 'Job already exists'
        })
      }
    }

    const data: any = {
      jobTitle,
      portalUrl: String(body.portalUrl)
    }
    const optionalStrings = [
      'university', 'partnerCompany', 'vacancyId', 'jobsAcUkUrl',
      'salary', 'duration', 'location', 'jobDescription', 'notes', 'status'
    ]
    for (const f of optionalStrings) {
      if (body[f] !== undefined && body[f] !== null) data[f] = String(body[f])
    }
    if (body.closingDate) data.closingDate = new Date(body.closingDate)
    if (!data.status) data.status = 'discovered'

    // Auto-link to an existing portal login if we already have credentials
    // for this domain. Saves the user from re-entering the same login twice.
    if (body.portalLoginId !== undefined && body.portalLoginId !== null) {
      data.portalLoginId = Number(body.portalLoginId)
    } else {
      const matchedId = await findPortalLoginIdForUrl(data.portalUrl)
      if (matchedId) data.portalLoginId = matchedId
    }

    const created = await prisma.discoveredJob.create({ data })
    res.json({
      ok: true,
      id: created.id,
      portalLoginId: created.portalLoginId,
      message: 'Job discovered and logged successfully'
    })
  }
)

// ---------------------------------------------------------------------------
// GET /api/claude-context/discovered-jobs — PUBLIC
// Dashboard + Job 2 read the discovery queue. Optional status filter.
// ---------------------------------------------------------------------------
router.get('/claude-context/discovered-jobs', async (req, res) => {
  const where: any = {}
  if (typeof req.query.status === 'string' && req.query.status.length > 0) {
    where.status = req.query.status
  }

  const limit = Math.min(parseInt(String(req.query.limit ?? '50'), 10) || 50, 500)
  const offset = Math.max(parseInt(String(req.query.offset ?? '0'), 10) || 0, 0)

  const [total, jobs] = await Promise.all([
    prisma.discoveredJob.count({ where }),
    prisma.discoveredJob.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    })
  ])

  res.json({
    ok: true,
    total,
    jobs: jobs.map(d => ({
      id: d.id,
      university: d.university,
      jobTitle: d.jobTitle,
      partnerCompany: d.partnerCompany,
      portalUrl: d.portalUrl,
      vacancyId: d.vacancyId,
      jobsAcUkUrl: d.jobsAcUkUrl,
      closingDate: d.closingDate,
      salary: d.salary,
      duration: d.duration,
      location: d.location,
      jobDescription: d.jobDescription,
      status: d.status,
      portalLoginId: d.portalLoginId,
      notes: d.notes,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt
    }))
  })
})

// ---------------------------------------------------------------------------
// PATCH /api/claude-context/discovered-job/:id — PUBLIC
// Update status / notes / portalLoginId of a discovered job.
// ---------------------------------------------------------------------------
const VALID_STATUSES = new Set(['discovered', 'approved', 'applying', 'submitted', 'skipped'])

router.patch('/claude-context/discovered-job/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (Number.isNaN(id)) return res.status(400).json({ ok: false, error: 'invalid id' })

  const body = req.body || {}
  const data: any = {}

  if (body.status !== undefined) {
    const s = String(body.status)
    if (!VALID_STATUSES.has(s)) {
      return res.status(400).json({
        ok: false,
        error: `Invalid status. Must be one of: ${Array.from(VALID_STATUSES).join(', ')}`
      })
    }
    data.status = s
  }
  if (body.notes !== undefined) data.notes = body.notes === null ? null : String(body.notes)
  if (body.portalLoginId !== undefined) {
    data.portalLoginId = body.portalLoginId === null ? null : Number(body.portalLoginId)
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ ok: false, error: 'No updatable fields provided' })
  }

  try {
    await prisma.discoveredJob.update({ where: { id }, data })
    res.json({ ok: true, message: 'Job updated successfully' })
  } catch (err: any) {
    if (err?.code === 'P2025') {
      return res.status(404).json({ ok: false, error: 'Discovered job not found' })
    }
    throw err
  }
})

// ---------------------------------------------------------------------------
// POST /api/claude-context/portal-login — AUTH REQUIRED (user session)
// Dashboard creates portal credentials. Password is encrypted at rest.
// ---------------------------------------------------------------------------
router.post('/claude-context/portal-login', requireAuth, async (req, res) => {
  const body = req.body || {}
  if (!body.portalName || !body.portalUrl || !body.username || !body.password) {
    return res.status(400).json({
      ok: false,
      error: 'portalName, portalUrl, username, and password are required'
    })
  }

  let passwordEnc: string
  try {
    passwordEnc = encrypt(String(body.password))
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message || 'Encryption failed' })
  }

  const created = await prisma.portalLogin.create({
    data: {
      portalName: String(body.portalName),
      portalUrl: String(body.portalUrl),
      username: String(body.username),
      passwordEnc,
      notes: body.notes ? String(body.notes) : null
    }
  })

  res.json({ ok: true, id: created.id, message: 'Portal login saved successfully' })
})

// ---------------------------------------------------------------------------
// GET /api/claude-context/portal-logins — AUTH REQUIRED (dashboard list)
// Returns all portal logins with passwords masked. Never exposes plaintext.
// ---------------------------------------------------------------------------
router.get('/claude-context/portal-logins', requireAuth, async (_req, res) => {
  const logins = await prisma.portalLogin.findMany({ orderBy: { createdAt: 'asc' } })
  res.json({
    ok: true,
    logins: logins.map(p => ({
      id: p.id,
      portalName: p.portalName,
      portalUrl: p.portalUrl,
      username: p.username,
      passwordHint: MASKED_PASSWORD,
      notes: p.notes,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt
    }))
  })
})

// ---------------------------------------------------------------------------
// PATCH /api/claude-context/portal-login/:id — AUTH REQUIRED
// Allow the dashboard to edit portal name/URL/username/password/notes.
// Password is re-encrypted on update; an empty/absent password is ignored.
// ---------------------------------------------------------------------------
router.patch('/claude-context/portal-login/:id', requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (Number.isNaN(id)) return res.status(400).json({ ok: false, error: 'invalid id' })

  const body = req.body || {}
  const data: any = {}

  if (body.portalName !== undefined) data.portalName = String(body.portalName)
  if (body.portalUrl !== undefined) data.portalUrl = String(body.portalUrl)
  if (body.username !== undefined) data.username = String(body.username)
  if (body.notes !== undefined) data.notes = body.notes === null ? null : String(body.notes)
  if (body.password !== undefined && body.password !== null && String(body.password).length > 0) {
    try {
      data.passwordEnc = encrypt(String(body.password))
    } catch (err: any) {
      return res.status(500).json({ ok: false, error: err.message || 'Encryption failed' })
    }
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ ok: false, error: 'No updatable fields provided' })
  }

  try {
    await prisma.portalLogin.update({ where: { id }, data })
    res.json({ ok: true, message: 'Portal login updated successfully' })
  } catch (err: any) {
    if (err?.code === 'P2025') {
      return res.status(404).json({ ok: false, error: 'Portal login not found' })
    }
    throw err
  }
})

// ---------------------------------------------------------------------------
// GET /api/claude-context/portal-login/:id — SCHEDULER SECRET REQUIRED
// Returns decrypted credentials. Called exclusively by Job 2.
// ---------------------------------------------------------------------------
router.get('/claude-context/portal-login/:id', requireSchedulerSecret, async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (Number.isNaN(id)) return res.status(400).json({ ok: false, error: 'invalid id' })

  const login = await prisma.portalLogin.findUnique({ where: { id } })
  if (!login) return res.status(404).json({ ok: false, error: 'Portal login not found' })

  let password: string
  try {
    password = decrypt(login.passwordEnc)
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: 'Failed to decrypt password' })
  }

  res.json({
    ok: true,
    id: login.id,
    portalName: login.portalName,
    portalUrl: login.portalUrl,
    username: login.username,
    password,
    notes: login.notes
  })
})

// ---------------------------------------------------------------------------
// DELETE /api/claude-context/portal-login/:id — AUTH REQUIRED
// ---------------------------------------------------------------------------
router.delete('/claude-context/portal-login/:id', requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (Number.isNaN(id)) return res.status(400).json({ ok: false, error: 'invalid id' })

  try {
    await prisma.portalLogin.delete({ where: { id } })
    res.json({ ok: true, message: 'Portal login deleted' })
  } catch (err: any) {
    if (err?.code === 'P2025') {
      return res.status(404).json({ ok: false, error: 'Portal login not found' })
    }
    throw err
  }
})

export default router
