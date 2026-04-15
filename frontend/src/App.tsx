import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import CVEditor from './pages/CVEditor'
import Referees from './pages/Referees'
import Applications from './pages/Applications'
import DiscoveredJobs from './pages/DiscoveredJobs'
import PortalLogins from './pages/PortalLogins'
import Instructions from './pages/Instructions'
import Settings from './pages/Settings'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'

function Protected({ children }: { children: JSX.Element }) {
  const { token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/cv-editor" element={<Protected><CVEditor /></Protected>} />
      <Route path="/referees" element={<Protected><Referees /></Protected>} />
      <Route path="/applications" element={<Protected><Applications /></Protected>} />
      <Route path="/discovered-jobs" element={<Protected><DiscoveredJobs /></Protected>} />
      <Route path="/portal-logins" element={<Protected><PortalLogins /></Protected>} />
      <Route path="/instructions" element={<Protected><Instructions /></Protected>} />
      <Route path="/settings" element={<Protected><Settings /></Protected>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
