import { useEffect, useState } from 'react'
import { listJobs } from '../api/jobs'
import { getClaudeContext, claudeContextUrl } from '../api/claudeContext'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import Toast from '../components/Toast'

export default function Dashboard() {
  const [jobs, setJobs] = useState<any[]>([])
  const [contextOpen, setContextOpen] = useState(false)
  const [contextJson, setContextJson] = useState<any>(null)
  const [toast, setToast] = useState<string | null>(null)
  const url = claudeContextUrl()

  useEffect(() => {
    listJobs().then(setJobs).catch(() => {})
  }, [])

  const stats = {
    total: jobs.length,
    submitted: jobs.filter(j => j.status === 'submitted').length,
    interview: jobs.filter(j => j.status === 'interview').length,
    offer: jobs.filter(j => j.status === 'offer').length,
    rejected: jobs.filter(j => j.status === 'rejected').length
  }

  const copyUrl = async () => {
    await navigator.clipboard.writeText(url)
    setToast('Copied URL to clipboard!')
  }

  const testLive = async () => {
    try {
      const data = await getClaudeContext()
      setContextJson(data)
      setContextOpen(true)
    } catch (e: any) {
      setToast('Failed to fetch context')
    }
  }

  const promptText = `Fetch my job application context from\n${url}\nand begin searching for new KTP jobs to apply for.`

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-lg font-semibold text-slate-800 mb-2">Your Claude Context URL</h2>
        <p className="text-sm text-slate-500 mb-4">
          Claude calls this single URL at the start of every session. No copy-paste, no giant prompts.
        </p>
        <div className="bg-slate-100 rounded-md px-4 py-3 font-mono text-sm break-all text-slate-700 mb-4">
          {url}
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn-primary" onClick={copyUrl}>📋 Copy URL</button>
          <button className="btn-secondary" onClick={testLive}>🧪 Test Live Data</button>
        </div>

        <div className="mt-6 border border-dashed border-slate-300 rounded-md p-4 bg-slate-50">
          <div className="text-xs font-medium text-slate-500 mb-2">
            Paste this into a new Claude conversation:
          </div>
          <pre className="text-sm text-slate-700 whitespace-pre-wrap font-mono">{promptText}</pre>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Applied', value: stats.total, color: 'text-slate-700' },
          { label: 'Submitted', value: stats.submitted, color: 'text-blue-600' },
          { label: 'Interview', value: stats.interview, color: 'text-amber-600' },
          { label: 'Offer', value: stats.offer, color: 'text-green-600' },
          { label: 'Rejected', value: stats.rejected, color: 'text-red-600' }
        ].map(s => (
          <div key={s.label} className="card text-center">
            <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="text-md font-semibold text-slate-800 mb-4">Recent Applications</h3>
        {jobs.length === 0 ? (
          <p className="text-sm text-slate-500">No applications yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500 uppercase">
              <tr>
                <th className="py-2">University</th>
                <th>Job Title</th>
                <th>Submitted</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {jobs.slice(0, 5).map(j => (
                <tr key={j.id} className="border-t border-slate-100">
                  <td className="py-2">{j.university || '—'}</td>
                  <td>{j.jobTitle || '—'}</td>
                  <td>{j.submittedDate ? new Date(j.submittedDate).toLocaleDateString() : '—'}</td>
                  <td><StatusBadge status={j.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={contextOpen} onClose={() => setContextOpen(false)} title="Live Claude Context" size="xl">
        <pre className="text-xs bg-slate-900 text-green-300 p-4 rounded-md overflow-auto">
          {JSON.stringify(contextJson, null, 2)}
        </pre>
      </Modal>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
