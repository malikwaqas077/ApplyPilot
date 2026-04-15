const colors: Record<string, string> = {
  submitted: 'bg-blue-100 text-blue-700',
  interview: 'bg-amber-100 text-amber-700',
  offer: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700'
}

export default function StatusBadge({ status }: { status?: string | null }) {
  const s = (status || 'submitted').toLowerCase()
  const cls = colors[s] || 'bg-slate-100 text-slate-700'
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {s}
    </span>
  )
}
