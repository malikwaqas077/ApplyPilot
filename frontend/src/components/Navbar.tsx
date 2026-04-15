import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { username } = useAuth()
  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <div className="text-sm text-slate-500">Welcome back</div>
      <div className="text-sm font-medium text-slate-700">{username || 'admin'}</div>
    </header>
  )
}
