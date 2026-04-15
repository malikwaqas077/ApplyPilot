import { useEffect, useState } from 'react'
import { getProfile, saveProfile } from '../api/profile'
import FieldGroup from '../components/FieldGroup'
import Toast from '../components/Toast'

const titleOptions = ['Mr', 'Mrs', 'Ms', 'Dr', 'Prof', 'Other']
const genderOptions = ['Male', 'Female', 'Non-binary', 'Prefer not to say', 'Other']
const maritalOptions = ['Single', 'Married', 'Civil Partnership', 'Divorced', 'Widowed', 'Prefer not to say']
const sexualityOptions = ['Heterosexual', 'Gay or Lesbian', 'Bisexual', 'Prefer not to say', 'Other']
const religionOptions = ['Muslim', 'Christian', 'Hindu', 'Sikh', 'Jewish', 'Buddhist', 'No religion', 'Prefer not to say', 'Other']
const ethnicityOptions = [
  '— White —',
  'White - English/Welsh/Scottish/Northern Irish/British',
  'White - Irish',
  'White - Gypsy or Irish Traveller',
  'White - Any other White background',
  '— Mixed —',
  'Mixed - White and Black Caribbean',
  'Mixed - White and Black African',
  'Mixed - White and Asian',
  'Mixed - Any other Mixed background',
  '— Asian —',
  'Asian - Indian',
  'Asian - Pakistani',
  'Asian - Bangladeshi',
  'Asian - Chinese',
  'Asian - Any other Asian background',
  '— Black —',
  'Black - African',
  'Black - Caribbean',
  'Black - Any other Black background',
  '— Other —',
  'Arab',
  'Any other ethnic group',
  'Prefer not to say'
]

export default function Profile() {
  const [form, setForm] = useState<any>({})
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getProfile().then(p => {
      setForm(p || {})
      if (p?.updatedAt) setSavedAt(new Date(p.updatedAt).toLocaleString())
    })
  }, [])

  const set = (k: string, v: any) => setForm({ ...form, [k]: v })

  const save = async () => {
    setLoading(true)
    try {
      const p = await saveProfile(form)
      setSavedAt(new Date(p.updatedAt).toLocaleString())
      setToast('Profile saved!')
    } catch {
      setToast('Failed to save')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="card space-y-6">
        <h2 className="text-lg font-semibold text-slate-800">My Profile</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FieldGroup label="Title">
            <select className="input" value={form.title || ''} onChange={e => set('title', e.target.value)}>
              <option value="">—</option>
              {titleOptions.map(o => <option key={o}>{o}</option>)}
            </select>
          </FieldGroup>
          <FieldGroup label="First Name">
            <input className="input" value={form.firstName || ''} onChange={e => set('firstName', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Last Name">
            <input className="input" value={form.lastName || ''} onChange={e => set('lastName', e.target.value)} />
          </FieldGroup>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldGroup label="Email">
            <input className="input" value={form.email || ''} onChange={e => set('email', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Phone">
            <input className="input" value={form.phone || ''} onChange={e => set('phone', e.target.value)} />
          </FieldGroup>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldGroup label="Address Line 1">
            <input className="input" value={form.addressLine1 || ''} onChange={e => set('addressLine1', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Address Line 2">
            <input className="input" value={form.addressLine2 || ''} onChange={e => set('addressLine2', e.target.value)} />
          </FieldGroup>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <FieldGroup label="City">
            <input className="input" value={form.city || ''} onChange={e => set('city', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="County">
            <input className="input" value={form.county || ''} onChange={e => set('county', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Postcode">
            <input className="input" value={form.postcode || ''} onChange={e => set('postcode', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Country">
            <input className="input" value={form.country || ''} onChange={e => set('country', e.target.value)} />
          </FieldGroup>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FieldGroup label="Date of Birth">
            <input type="date" className="input" value={form.dob || ''} onChange={e => set('dob', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Gender">
            <select className="input" value={form.gender || ''} onChange={e => set('gender', e.target.value)}>
              <option value="">—</option>
              {genderOptions.map(o => <option key={o}>{o}</option>)}
            </select>
          </FieldGroup>
          <FieldGroup label="Gender same as at birth?">
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" checked={form.genderSameAsBirth === true} onChange={() => set('genderSameAsBirth', true)} /> Yes
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" checked={form.genderSameAsBirth === false} onChange={() => set('genderSameAsBirth', false)} /> No
              </label>
            </div>
          </FieldGroup>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FieldGroup label="Nationality">
            <input className="input" value={form.nationality || ''} onChange={e => set('nationality', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Marital Status">
            <select className="input" value={form.maritalStatus || ''} onChange={e => set('maritalStatus', e.target.value)}>
              <option value="">—</option>
              {maritalOptions.map(o => <option key={o}>{o}</option>)}
            </select>
          </FieldGroup>
          <FieldGroup label="Sexual Orientation">
            <select className="input" value={form.sexualOrientation || ''} onChange={e => set('sexualOrientation', e.target.value)}>
              <option value="">—</option>
              {sexualityOptions.map(o => <option key={o}>{o}</option>)}
            </select>
          </FieldGroup>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldGroup label="Religion">
            <select className="input" value={form.religion || ''} onChange={e => set('religion', e.target.value)}>
              <option value="">—</option>
              {religionOptions.map(o => <option key={o}>{o}</option>)}
            </select>
          </FieldGroup>
          <FieldGroup label="Ethnicity">
            <select className="input" value={form.ethnicity || ''} onChange={e => set('ethnicity', e.target.value)}>
              <option value="">—</option>
              {ethnicityOptions.map(o => o.startsWith('—') ? <option key={o} disabled>{o}</option> : <option key={o}>{o}</option>)}
            </select>
          </FieldGroup>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FieldGroup label="National Insurance Number">
            <input className="input" value={form.niNumber || ''} onChange={e => set('niNumber', e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Disability">
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" checked={form.disability === true} onChange={() => set('disability', true)} /> Yes
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" checked={form.disability === false} onChange={() => set('disability', false)} /> No
              </label>
            </div>
          </FieldGroup>
          <FieldGroup label="Requires Sponsorship">
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" checked={form.requiresSponsorship === true} onChange={() => set('requiresSponsorship', true)} /> Yes
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" checked={form.requiresSponsorship === false} onChange={() => set('requiresSponsorship', false)} /> No
              </label>
            </div>
          </FieldGroup>
        </div>

        <FieldGroup label="Right to Work">
          <input className="input" placeholder="e.g. Skilled Worker Visa" value={form.rightToWork || ''} onChange={e => set('rightToWork', e.target.value)} />
        </FieldGroup>

        <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
          <button className="btn-primary" onClick={save} disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
          {savedAt && <span className="text-xs text-slate-500">Last saved: {savedAt}</span>}
        </div>
      </div>
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
