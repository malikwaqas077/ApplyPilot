import { Fragment, useEffect, useMemo, useState } from 'react'
import { listDiscoveredJobs, updateDiscoveredJob, DiscoveredJob } from '../api/discoveredJobs'
import { listPortalLogins, createPortalLogin, PortalLogin } from '../api/portalLogins'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import FieldGroup from '../components/FieldGroup'

const STATUS_OPTIONS = ['discovered', 'approved', 'applying', 'submitted', 'skipped']

const statusColors: Record<string, string> = {
  discovered: 'bg-slate-100 text-slate-700',
  approved: 'bg-green-100 text-green-700',
  applying: 'bg-amber-100 text-amber-700',
  submitted: 'bg-blue-100 text-blue-700',
  skipped: 'bg-red-100 text-red-700'
}

function hostnameOf(url?: string | null): string | null {
  if (!url) return null
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return null
  }
}

function defaultPortalNameFromJob(job: DiscoveredJob): string {
  if (job.university) return job.university
  const host = hostnameOf(job.portalUrl)
  return host || ''
}

export default function DiscoveredJobs() {
  const [jobs, setJobs] = useState<DiscoveredJob[]>([])
  const [logins, setLogins] = useState<PortalLogin[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('discovered')
  const [toast, setToast] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<number | null>(null)

  // Inline "add portal login" modal — launched from a job row
  const [portalModalJob, setPortalModalJob] = useState<DiscoveredJob | null>(null)
  const [portalForm, setPortalForm] = useState({
    portalName: '',
    portalUrl: '',
    username: '',
    password: '',
    notes: ''
  })

  const refresh = async () => {
    try {
      const [j, l] = await Promise.all([
        listDiscoveredJobs(statusFilter || undefined),
        listPortalLogins()
      ])
      setJobs(j)
      setLogins(l)
    } catch {
      setToast('Failed to load')
    }
  }

  useEffect(() => { refresh() /* eslint-disable-next-line */ }, [statusFilter])

  const loginsByHost = useMemo(() => {
    const map = new Map<string, PortalLogin>()
    for (const l of logins) {
      const h = hostnameOf(l.portalUrl)
      if (h && !map.has(h)) map.set(h, l)
    }
    return map
  }, [logins])

  const findAutoMatchLogin = (job: DiscoveredJob): PortalLogin | null => {
    const host = hostnameOf(job.portalUrl)
    if (!host) return null
    if (loginsByHost.has(host)) return loginsByHost.get(host)!
    for (const [h, login] of loginsByHost.entries()) {
      if (host.endsWith('.' + h) || h.endsWith('.' + host)) return login
    }
    return null
  }

  const patchJob = async (id: number, data: any, successMsg: string) => {
    try {
      await updateDiscoveredJob(id, data)
      setToast(successMsg)
      refresh()
    } catch (err: any) {
      setToast(err?.response?.data?.error || 'Failed to update')
    }
  }

  const approveJob = async (job: DiscoveredJob) => {
    // If not already linked, try to auto-match an existing login by domain
    const patch: any = { status: 'approved' }
    if (!job.portalLoginId) {
      const matched = findAutoMatchLogin(job)
      if (matched) patch.portalLoginId = matched.id
    }
    await patchJob(job.id, patch, 'Approved for application')
  }

  const skipJob = (job: DiscoveredJob) =>
    patchJob(job.id, { status: 'skipped' }, 'Marked as skipped')

  const requeueJob = (job: DiscoveredJob) =>
    patchJob(job.id, { status: 'discovered' }, 'Moved back to discovered')

  const linkLogin = (job: DiscoveredJob, loginId: number | null) =>
    patchJob(job.id, { portalLoginId: loginId }, 'Portal login linked')

  // --- Inline add-portal modal ---
  const openAddPortalFor = (job: DiscoveredJob) => {
    setPortalModalJob(job)
    setPortalForm({
      portalName: defaultPortalNameFromJob(job),
      portalUrl: job.portalUrl,
      username: '',
      password: '',
      notes: ''
    })
  }

  const savePortalFromJob = async () => {
    if (!portalModalJob) return
    if (
      !portalForm.portalName ||
      !portalForm.portalUrl ||
      !portalForm.username ||
      !portalForm.password
    ) {
      setToast('All fields except notes are required')
      return
    }
    try {
      const created = await createPortalLogin(portalForm)
      // Immediately link it to the job we launched the modal from
      await updateDiscoveredJob(portalModalJob.id, { portalLoginId: created.id })
      setToast('Portal login saved and linked')
      setPortalModalJob(null)
      refresh()
    } catch (err: any) {
      setToast(err?.response?.data?.error || 'Failed to save portal login')
    }
  }

  const setP = (k: string, v: any) => setPortalForm({ ...portalForm, [k]: v })

  const filtered = jobs.filter(j => {
    if (!search) return true
    const s = search.toLowerCase()
    return [j.university, j.jobTitle, j.partnerCompany, j.location, j.notes]
      .filter(Boolean)
      .some(x => String(x).toLowerCase().includes(s))
  })

  const countsByStatus = useMemo(() => {
    // Only reflects what's currently loaded (filtered server-side by statusFilter).
    // We still show the tabs; counts shown here are for convenience only.
    return jobs.reduce<Record<string, number>>((acc, j) => {
      acc[j.status] = (acc[j.status] || 0) + 1
      return acc
    }, {})
  }, [jobs])

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Discovered Jobs</h2>
            <p className="text-xs text-slate-500">
              Jobs found by the discovery scheduler. Approve the ones you want the application scheduler to apply for.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <input
              className="input !w-56"
              placeholder="Search title / uni / partner…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select
              className="input !w-44"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>
                  {s}{countsByStatus[s] ? ` (${countsByStatus[s]})` : ''}
                </option>
              ))}
            </select>
            <button className="btn-secondary" onClick={refresh}>Refresh</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500 uppercase border-b">
              <tr>
                <th className="py-2 pr-3">Job Title</th>
                <th className="pr-3">University</th>
                <th className="pr-3">Partner</th>
                <th className="pr-3">Closing</th>
                <th className="pr-3">Salary</th>
                <th className="pr-3">Location</th>
                <th className="pr-3">Portal Login</th>
                <th className="pr-3">Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-slate-500">
                    No discovered jobs match this filter.
                  </td>
                </tr>
              ) : filtered.map(j => {
                const linkedLogin = logins.find(l => l.id === j.portalLoginId)
                const autoMatch = !linkedLogin ? findAutoMatchLogin(j) : null
                return (
                  <Fragment key={j.id}>
                    <tr className="border-b border-slate-100 hover:bg-slate-50 align-top">
                      <td className="py-2 pr-3">
                        <button
                          className="text-left font-medium text-slate-800 hover:underline"
                          onClick={() => setExpanded(expanded === j.id ? null : j.id)}
                        >
                          {j.jobTitle}
                        </button>
                        <div className="text-xs text-slate-500 flex gap-3 mt-0.5">
                          {j.portalUrl && (
                            <a href={j.portalUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                              portal ↗
                            </a>
                          )}
                          {j.jobsAcUkUrl && (
                            <a href={j.jobsAcUkUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                              jobs.ac.uk ↗
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="pr-3">{j.university || '—'}</td>
                      <td className="pr-3">{j.partnerCompany || '—'}</td>
                      <td className="pr-3">{j.closingDate ? new Date(j.closingDate).toLocaleDateString() : '—'}</td>
                      <td className="pr-3">{j.salary || '—'}</td>
                      <td className="pr-3">{j.location || '—'}</td>
                      <td className="pr-3 min-w-[200px]">
                        <select
                          className="input !py-1 !text-xs"
                          value={j.portalLoginId ?? ''}
                          onChange={e => linkLogin(j, e.target.value ? Number(e.target.value) : null)}
                        >
                          <option value="">— none —</option>
                          {logins.map(l => (
                            <option key={l.id} value={l.id}>{l.portalName}</option>
                          ))}
                        </select>
                        {!linkedLogin && autoMatch && (
                          <div className="text-[11px] text-green-700 mt-1">
                            auto-match: {autoMatch.portalName}
                          </div>
                        )}
                        {!linkedLogin && !autoMatch && (
                          <button
                            className="text-[11px] text-brand-600 hover:underline mt-1"
                            onClick={() => openAddPortalFor(j)}
                          >
                            + add login for this portal
                          </button>
                        )}
                      </td>
                      <td className="pr-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[j.status] || 'bg-slate-100 text-slate-700'}`}>
                          {j.status}
                        </span>
                      </td>
                      <td className="pr-3 space-x-2 whitespace-nowrap">
                        {j.status !== 'approved' && j.status !== 'submitted' && (
                          <button className="text-green-700 hover:underline" onClick={() => approveJob(j)}>
                            Approve
                          </button>
                        )}
                        {j.status !== 'skipped' && j.status !== 'submitted' && (
                          <button className="text-red-600 hover:underline" onClick={() => skipJob(j)}>
                            Skip
                          </button>
                        )}
                        {(j.status === 'approved' || j.status === 'skipped') && (
                          <button className="text-slate-600 hover:underline" onClick={() => requeueJob(j)}>
                            Requeue
                          </button>
                        )}
                      </td>
                    </tr>
                    {expanded === j.id && (
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <td colSpan={9} className="px-4 py-3 text-sm text-slate-700">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <div className="text-xs text-slate-500 uppercase mb-1">Job Description</div>
                              <div className="whitespace-pre-wrap max-h-64 overflow-y-auto">
                                {j.jobDescription || '—'}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div>
                                <div className="text-xs text-slate-500 uppercase">Duration</div>
                                <div>{j.duration || '—'}</div>
                              </div>
                              <div>
                                <div className="text-xs text-slate-500 uppercase">Vacancy ID</div>
                                <div>{j.vacancyId || '—'}</div>
                              </div>
                              <div>
                                <div className="text-xs text-slate-500 uppercase">Notes</div>
                                <div className="whitespace-pre-wrap">{j.notes || '—'}</div>
                              </div>
                              <div>
                                <div className="text-xs text-slate-500 uppercase">Discovered</div>
                                <div>{new Date(j.createdAt).toLocaleString()}</div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={portalModalJob !== null}
        onClose={() => setPortalModalJob(null)}
        title={portalModalJob ? `Add Portal Login — ${defaultPortalNameFromJob(portalModalJob)}` : 'Add Portal Login'}
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            These credentials will be saved (password encrypted) and automatically linked to this job.
            Any future jobs discovered on the same portal will also pick them up automatically.
          </p>
          <FieldGroup label="Portal Name">
            <input className="input" value={portalForm.portalName} onChange={e => setP('portalName', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Portal URL">
            <input className="input" value={portalForm.portalUrl} onChange={e => setP('portalUrl', e.target.value)} />
          </FieldGroup>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldGroup label="Username / Email">
              <input className="input" value={portalForm.username} onChange={e => setP('username', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Password">
              <input className="input" type="password" value={portalForm.password} onChange={e => setP('password', e.target.value)} />
            </FieldGroup>
          </div>
          <FieldGroup label="Notes (optional)">
            <textarea className="input min-h-[80px]" value={portalForm.notes} onChange={e => setP('notes', e.target.value)} />
          </FieldGroup>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-secondary" onClick={() => setPortalModalJob(null)}>Cancel</button>
            <button className="btn-primary" onClick={savePortalFromJob}>Save & Link</button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
