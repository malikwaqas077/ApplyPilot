import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/dashboard', label: '🏠  Dashboard' },
  { to: '/profile', label: '👤  My Profile' },
  { to: '/cv-editor', label: '📄  CV Editor' },
  { to: '/referees', label: '👥  Referees' },
  { to: '/discovered-jobs', label: '🔎  Discovered Jobs' },
  { to: '/applications', label: '📋  Applications' },
  { to: '/portal-logins', label: '🔑  Portal Logins' },
  { to: '/instructions', label: '📝  Instructions' },
  { to: '/settings', label: '⚙️   Settings' }
]

export default function Sidebar() {
  const { logout } = useAuth()
  return (
    <aside className="w-60 bg-slate-900 text-slate-100 flex flex-col">
      <div className="px-5 py-6 border-b border-slate-800">
        <div className="text-lg font-bold">ApplyPilot</div>
        <div className="text-xs text-slate-400">Job applications on autopilot</div>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-md text-sm transition ${
                isActive ? 'bg-brand-600 text-white' : 'hover:bg-slate-800 text-slate-200'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
      <button
        onClick={logout}
        className="m-3 px-3 py-2 rounded-md text-sm bg-slate-800 hover:bg-red-700 text-left"
      >
        🚪  Logout
      </button>
    </aside>
  )
}
