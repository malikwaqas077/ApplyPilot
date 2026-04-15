import { useEffect, useState } from 'react'
import {
  listPortalLogins,
  createPortalLogin,
  updatePortalLogin,
  deletePortalLogin,
  PortalLogin
} from '../api/portalLogins'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import FieldGroup from '../components/FieldGroup'

const empty = { portalName: '', portalUrl: '', username: '', password: '', notes: '' }

export default function PortalLogins() {
  const [logins, setLogins] = useState<PortalLogin[]>([])
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<PortalLogin | null>(null)
  const [form, setForm] = useState<any>(empty)
  const [toast, setToast] = useState<string | null>(null)
  const [confirmDel, setConfirmDel] = useState<number | null>(null)

  const refresh = () => listPortalLogins().then(setLogins).catch(() => setToast('Failed to load portal logins'))
  useEffect(() => { refresh() }, [])

  const openAdd = () => {
    setEditing(null)
    setForm(empty)
    setModalOpen(true)
  }

  const openEdit = (p: PortalLogin) => {
    setEditing(p)
    setForm({
      portalName: p.portalName,
      portalUrl: p.portalUrl,
      username: p.username,
      password: '', // never prefilled — empty means "keep existing"
      notes: p.notes || ''
    })
    setModalOpen(true)
  }

  const save = async () => {
    try {
      if (editing) {
        const patch: any = {
          portalName: form.portalName,
          portalUrl: form.portalUrl,
          username: form.username,
          notes: form.notes
        }
        if (form.password && form.password.length > 0) patch.password = form.password
        await updatePortalLogin(editing.id, patch)
        setToast('Portal login updated')
      } else {
        if (!form.portalName || !form.portalUrl || !form.username || !form.password) {
          setToast('All fields except notes are required')
          return
        }
        await createPortalLogin(form)
        setToast('Portal login saved')
      }
      setModalOpen(false)
      refresh()
    } catch (err: any) {
      setToast(err?.response?.data?.error || 'Failed to save')
    }
  }

  const remove = async (id: number) => {
    try {
      await deletePortalLogin(id)
      setConfirmDel(null)
      setToast('Deleted')
      refresh()
    } catch {
      setToast('Failed to delete')
    }
  }

  const filtered = logins.filter(p => {
    if (!search) return true
    const s = search.toLowerCase()
    return [p.portalName, p.portalUrl, p.username, p.notes]
      .filter(Boolean)
      .some(x => String(x).toLowerCase().includes(s))
  })

  const set = (k: string, v: any) => setForm({ ...form, [k]: v })

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Portal Logins</h2>
            <p className="text-xs text-slate-500">
              Credentials for university / employer application portals. Passwords are encrypted at rest and only decrypted by the scheduler when it applies on your behalf.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <input
              className="input !w-56"
              placeholder="Search…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button className="btn-primary" onClick={openAdd}>+ Add Portal Login</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500 uppercase border-b">
              <tr>
                <th className="py-2 pr-3">Portal Name</th>
                <th className="pr-3">URL</th>
                <th className="pr-3">Username</th>
                <th className="pr-3">Password</th>
                <th className="pr-3">Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No portal logins saved yet.
                  </td>
                </tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-2 pr-3 font-medium">{p.portalName}</td>
                  <td className="pr-3 max-w-[220px] truncate">
                    <a href={p.portalUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                      {p.portalUrl}
                    </a>
                  </td>
                  <td className="pr-3">{p.username}</td>
                  <td className="pr-3 font-mono text-slate-500">{p.passwordHint}</td>
                  <td className="pr-3 max-w-[200px] truncate text-slate-600">{p.notes || '—'}</td>
                  <td className="pr-3 space-x-2 whitespace-nowrap">
                    <button className="text-brand-600 hover:underline" onClick={() => openEdit(p)}>Edit</button>
                    <button className="text-red-600 hover:underline" onClick={() => setConfirmDel(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Portal Login' : 'Add Portal Login'}
        size="lg"
      >
        <div className="space-y-4">
          <FieldGroup label="Portal Name">
            <input
              className="input"
              placeholder="e.g. Birmingham City University"
              value={form.portalName}
              onChange={e => set('portalName', e.target.value)}
            />
          </FieldGroup>
          <FieldGroup label="Portal URL">
            <input
              className="input"
              placeholder="https://jobs.bcu.ac.uk"
              value={form.portalUrl}
              onChange={e => set('portalUrl', e.target.value)}
            />
          </FieldGroup>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldGroup label="Username / Email">
              <input
                className="input"
                value={form.username}
                onChange={e => set('username', e.target.value)}
              />
            </FieldGroup>
            <FieldGroup label={editing ? 'Password (leave blank to keep)' : 'Password'}>
              <input
                className="input"
                type="password"
                value={form.password}
                onChange={e => set('password', e.target.value)}
              />
            </FieldGroup>
          </div>
          <FieldGroup label="Notes (optional)">
            <textarea
              className="input min-h-[80px]"
              placeholder="e.g. BCU jobs portal — used for all BCU KTP applications"
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
            />
          </FieldGroup>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </div>
        </div>
      </Modal>

      <Modal open={confirmDel !== null} onClose={() => setConfirmDel(null)} title="Delete portal login?">
        <p className="text-sm text-slate-600 mb-4">
          Any discovered jobs currently linked to this login will lose their link. This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => setConfirmDel(null)}>Cancel</button>
          <button className="btn-danger" onClick={() => confirmDel && remove(confirmDel)}>Delete</button>
        </div>
      </Modal>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
