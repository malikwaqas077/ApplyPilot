import { useEffect, useState } from 'react'
import { listJobs, createJob, updateJob, deleteJob } from '../api/jobs'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import FieldGroup from '../components/FieldGroup'

const STATUS_OPTIONS = ['submitted', 'interview', 'offer', 'rejected']

const empty = {
  university: '', jobTitle: '', partnerCompany: '', portalUrl: '', vacancyId: '',
  appRefNumber: '', submittedDate: '', closingDate: '', salary: '', duration: '',
  status: 'submitted', notes: ''
}

export default function Applications() {
  const [jobs, setJobs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(empty)
  const [toast, setToast] = useState<string | null>(null)
  const [confirmDel, setConfirmDel] = useState<number | null>(null)

  const refresh = () => listJobs().then(setJobs)
  useEffect(() => { refresh() }, [])

  const openAdd = () => {
    setEditing(null)
    setForm(empty)
    setModalOpen(true)
  }

  const openEdit = (j: any) => {
    setEditing(j)
    setForm({
      ...empty,
      ...j,
      submittedDate: j.submittedDate ? j.submittedDate.slice(0, 10) : '',
      closingDate: j.closingDate ? j.closingDate.slice(0, 10) : ''
    })
    setModalOpen(true)
  }

  const save = async () => {
    try {
      if (editing) {
        await updateJob(editing.id, form)
        setToast('Application updated!')
      } else {
        await createJob(form)
        setToast('Application added!')
      }
      setModalOpen(false)
      refresh()
    } catch {
      setToast('Failed to save')
    }
  }

  const remove = async (id: number) => {
    await deleteJob(id)
    setConfirmDel(null)
    setToast('Deleted')
    refresh()
  }

  const filtered = jobs.filter(j => {
    if (statusFilter && j.status !== statusFilter) return false
    if (search) {
      const s = search.toLowerCase()
      const hay = [j.university, j.jobTitle, j.partnerCompany, j.appRefNumber, j.vacancyId]
        .filter(Boolean).join(' ').toLowerCase()
      if (!hay.includes(s)) return false
    }
    return true
  })

  const set = (k: string, v: any) => setForm({ ...form, [k]: v })

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Applications</h2>
          <div className="flex gap-2 flex-wrap">
            <input className="input !w-48" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
            <select className="input !w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
            <button className="btn-primary" onClick={openAdd}>+ Add Application</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500 uppercase border-b">
              <tr>
                <th className="py-2 pr-3">University</th>
                <th className="pr-3">Job Title</th>
                <th className="pr-3">Partner</th>
                <th className="pr-3">App Ref</th>
                <th className="pr-3">Portal URL</th>
                <th className="pr-3">Vacancy</th>
                <th className="pr-3">Submitted</th>
                <th className="pr-3">Closing</th>
                <th className="pr-3">Salary</th>
                <th className="pr-3">Duration</th>
                <th className="pr-3">Status</th>
                <th className="pr-3">Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={13} className="py-6 text-center text-slate-500">No applications yet.</td></tr>
              ) : filtered.map(j => (
                <tr key={j.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-2 pr-3">{j.university || '—'}</td>
                  <td className="pr-3">{j.jobTitle || '—'}</td>
                  <td className="pr-3">{j.partnerCompany || '—'}</td>
                  <td className="pr-3">{j.appRefNumber || '—'}</td>
                  <td className="pr-3 max-w-[140px] truncate">
                    {j.portalUrl ? <a href={j.portalUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">link</a> : '—'}
                  </td>
                  <td className="pr-3">{j.vacancyId || '—'}</td>
                  <td className="pr-3">{j.submittedDate ? new Date(j.submittedDate).toLocaleDateString() : '—'}</td>
                  <td className="pr-3">{j.closingDate ? new Date(j.closingDate).toLocaleDateString() : '—'}</td>
                  <td className="pr-3">{j.salary || '—'}</td>
                  <td className="pr-3">{j.duration || '—'}</td>
                  <td className="pr-3"><StatusBadge status={j.status} /></td>
                  <td className="pr-3 max-w-[160px] truncate">{j.notes || '—'}</td>
                  <td className="pr-3 space-x-2 whitespace-nowrap">
                    <button className="text-brand-600 hover:underline" onClick={() => openEdit(j)}>Edit</button>
                    <button className="text-red-600 hover:underline" onClick={() => setConfirmDel(j.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Application' : 'Add Application'} size="xl">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldGroup label="University"><input className="input" value={form.university} onChange={e => set('university', e.target.value)} /></FieldGroup>
            <FieldGroup label="Job Title"><input className="input" value={form.jobTitle} onChange={e => set('jobTitle', e.target.value)} /></FieldGroup>
            <FieldGroup label="Partner Company"><input className="input" value={form.partnerCompany} onChange={e => set('partnerCompany', e.target.value)} /></FieldGroup>
            <FieldGroup label="Portal URL"><input className="input" value={form.portalUrl} onChange={e => set('portalUrl', e.target.value)} /></FieldGroup>
            <FieldGroup label="Vacancy ID"><input className="input" value={form.vacancyId} onChange={e => set('vacancyId', e.target.value)} /></FieldGroup>
            <FieldGroup label="App Reference Number"><input className="input" value={form.appRefNumber} onChange={e => set('appRefNumber', e.target.value)} /></FieldGroup>
            <FieldGroup label="Submitted Date"><input type="date" className="input" value={form.submittedDate} onChange={e => set('submittedDate', e.target.value)} /></FieldGroup>
            <FieldGroup label="Closing Date"><input type="date" className="input" value={form.closingDate} onChange={e => set('closingDate', e.target.value)} /></FieldGroup>
            <FieldGroup label="Salary"><input className="input" value={form.salary} onChange={e => set('salary', e.target.value)} /></FieldGroup>
            <FieldGroup label="Duration"><input className="input" placeholder="e.g. 30 months" value={form.duration} onChange={e => set('duration', e.target.value)} /></FieldGroup>
            <FieldGroup label="Status">
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
            </FieldGroup>
          </div>
          <FieldGroup label="Notes">
            <textarea className="input min-h-[100px]" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </FieldGroup>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </div>
        </div>
      </Modal>

      <Modal open={confirmDel !== null} onClose={() => setConfirmDel(null)} title="Delete application?">
        <p className="text-sm text-slate-600 mb-4">Are you sure you want to delete this application? This cannot be undone.</p>
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => setConfirmDel(null)}>Cancel</button>
          <button className="btn-danger" onClick={() => confirmDel && remove(confirmDel)}>Delete</button>
        </div>
      </Modal>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
