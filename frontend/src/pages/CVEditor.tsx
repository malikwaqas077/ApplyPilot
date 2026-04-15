import { useEffect, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import { getProfile, saveProfile } from '../api/profile'
import Toast from '../components/Toast'

export default function CVEditor() {
  const [value, setValue] = useState<string>('')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [validation, setValidation] = useState<{ ok: boolean; message: string } | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    getProfile().then(p => {
      setValue(p?.cvJson || '{\n  "name": "",\n  "title": "",\n  "summary": "",\n  "experience": [],\n  "education": [],\n  "skills": []\n}')
      if (p?.updatedAt) setSavedAt(new Date(p.updatedAt).toLocaleString())
    })
  }, [])

  const validate = () => {
    try {
      JSON.parse(value)
      setValidation({ ok: true, message: 'Valid JSON ✓' })
    } catch (e: any) {
      setValidation({ ok: false, message: e.message })
    }
  }

  const save = async () => {
    try {
      JSON.parse(value)
    } catch (e: any) {
      setToast('Invalid JSON — fix before saving')
      return
    }
    const p = await saveProfile({ cvJson: value })
    setSavedAt(new Date(p.updatedAt).toLocaleString())
    setToast('CV saved!')
  }

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-semibold text-slate-800">CV Editor (JSON)</h2>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={validate}>Validate JSON</button>
          <button className="btn-secondary" onClick={() => window.open('https://smart-resume-builder-fy3u.vercel.app', '_blank')}>
            Open Smart Resume Builder
          </button>
          <button className="btn-primary" onClick={save}>Save CV</button>
        </div>
      </div>

      {validation && (
        <div className={`text-sm p-2 rounded ${validation.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {validation.message}
        </div>
      )}

      <div className="flex-1 border border-slate-300 rounded-md overflow-hidden">
        <CodeMirror
          value={value}
          extensions={[json()]}
          onChange={v => setValue(v)}
          height="100%"
          style={{ height: '100%', fontSize: 13 }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{value.length} characters</span>
        {savedAt && <span>Last saved: {savedAt}</span>}
      </div>
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
