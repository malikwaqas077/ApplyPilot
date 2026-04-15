import { useEffect, useState } from 'react'
import { getReferees, saveReferee } from '../api/referees'
import FieldGroup from '../components/FieldGroup'
import Toast from '../components/Toast'

const labels = ['Primary Referee', 'Secondary Referee']

export default function Referees() {
  const [referees, setReferees] = useState<any[]>([])
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => { getReferees().then(setReferees) }, [])

  const set = (idx: number, k: string, v: any) => {
    const next = [...referees]
    next[idx] = { ...next[idx], [k]: v }
    setReferees(next)
  }

  const save = async (idx: number) => {
    const r = referees[idx]
    try {
      const updated = await saveReferee(r.id, r)
      const next = [...referees]
      next[idx] = updated
      setReferees(next)
      setToast(`${labels[idx]} saved!`)
    } catch {
      setToast('Failed to save')
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {referees.map((r, idx) => (
        <div key={r.id} className="card space-y-4">
          <h3 className="text-lg font-semibold text-slate-800">{labels[idx] || `Referee ${idx + 1}`}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FieldGroup label="Title">
              <input className="input" value={r.title || ''} onChange={e => set(idx, 'title', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Full Name">
              <input className="input" value={r.name || ''} onChange={e => set(idx, 'name', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Job Title">
              <input className="input" value={r.jobTitle || ''} onChange={e => set(idx, 'jobTitle', e.target.value)} />
            </FieldGroup>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FieldGroup label="Organisation">
              <input className="input" value={r.organisation || ''} onChange={e => set(idx, 'organisation', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Email">
              <input className="input" value={r.email || ''} onChange={e => set(idx, 'email', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Phone">
              <input className="input" value={r.phone || ''} onChange={e => set(idx, 'phone', e.target.value)} />
            </FieldGroup>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldGroup label="Address Line 1">
              <input className="input" value={r.addressLine1 || ''} onChange={e => set(idx, 'addressLine1', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Address Line 2">
              <input className="input" value={r.addressLine2 || ''} onChange={e => set(idx, 'addressLine2', e.target.value)} />
            </FieldGroup>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FieldGroup label="City">
              <input className="input" value={r.city || ''} onChange={e => set(idx, 'city', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Postcode">
              <input className="input" value={r.postcode || ''} onChange={e => set(idx, 'postcode', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Country">
              <input className="input" value={r.country || ''} onChange={e => set(idx, 'country', e.target.value)} />
            </FieldGroup>
          </div>
          <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
            <button className="btn-primary" onClick={() => save(idx)}>Save</button>
            {r.updatedAt && <span className="text-xs text-slate-500">Last saved: {new Date(r.updatedAt).toLocaleString()}</span>}
          </div>
        </div>
      ))}
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
