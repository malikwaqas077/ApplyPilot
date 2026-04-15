import { useEffect, useRef, useState } from 'react'
import { listInstructions, saveInstruction } from '../api/instructions'
import Toast from '../components/Toast'

function AutoTextarea({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto'
      ref.current.style.height = ref.current.scrollHeight + 'px'
    }
  }, [value])
  return (
    <textarea
      ref={ref}
      className="input min-h-[120px] resize-none"
      value={value}
      onChange={e => onChange(e.target.value)}
    />
  )
}

export default function Instructions() {
  const [items, setItems] = useState<any[]>([])
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => { listInstructions().then(setItems) }, [])

  const set = (idx: number, content: string) => {
    const next = [...items]
    next[idx] = { ...next[idx], content }
    setItems(next)
  }

  const save = async (idx: number) => {
    const it = items[idx]
    const updated = await saveInstruction(it.key, it.content || '')
    const next = [...items]
    next[idx] = updated
    setItems(next)
    setToast(`${it.label} saved!`)
  }

  return (
    <div className="space-y-4 max-w-4xl">
      {items.map((it, idx) => (
        <div key={it.key} className="card space-y-3">
          <div>
            <h3 className="text-md font-semibold text-slate-800">{it.label}</h3>
            {it.hint && <p className="text-xs text-slate-500 mt-1">{it.hint}</p>}
          </div>
          <AutoTextarea value={it.content || ''} onChange={v => set(idx, v)} />
          <div className="flex items-center gap-4">
            <button className="btn-primary" onClick={() => save(idx)}>Save</button>
            {it.updatedAt && <span className="text-xs text-slate-500">Last saved: {new Date(it.updatedAt).toLocaleString()}</span>}
          </div>
        </div>
      ))}
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
