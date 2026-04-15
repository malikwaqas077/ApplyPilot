import { useState } from 'react'
import { api } from '../api/client'
import { claudeContextUrl } from '../api/claudeContext'
import Toast from '../components/Toast'
import FieldGroup from '../components/FieldGroup'

export default function Settings() {
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const url = claudeContextUrl()

  const save = async () => {
    if (newPassword !== confirm) {
      setToast('New passwords do not match')
      return
    }
    if (newPassword.length < 6) {
      setToast('New password must be at least 6 characters')
      return
    }
    try {
      await api.put('/api/settings/password', { oldPassword, newPassword })
      setOldPassword('')
      setNewPassword('')
      setConfirm('')
      setToast('Password updated!')
    } catch (e: any) {
      setToast(e?.response?.data?.error || 'Failed to update password')
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="card space-y-2">
        <h2 className="text-lg font-semibold text-slate-800">Claude Context URL</h2>
        <p className="text-sm text-slate-500">Read-only — derived from your backend deployment.</p>
        <div className="bg-slate-100 rounded-md px-4 py-3 font-mono text-sm break-all text-slate-700">
          {url}
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">Change Password</h2>
        <FieldGroup label="Old Password">
          <input type="password" className="input" value={oldPassword} onChange={e => setOldPassword(e.target.value)} />
        </FieldGroup>
        <FieldGroup label="New Password">
          <input type="password" className="input" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
        </FieldGroup>
        <FieldGroup label="Confirm New Password">
          <input type="password" className="input" value={confirm} onChange={e => setConfirm(e.target.value)} />
        </FieldGroup>
        <button className="btn-primary" onClick={save}>Save Password</button>
      </div>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
