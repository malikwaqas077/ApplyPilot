import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

interface AuthState {
  token: string | null
  username: string | null
  login: (token: string, username: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthState>({
  token: null,
  username: null,
  login: () => {},
  logout: () => {}
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [username, setUsername] = useState<string | null>(null)

  useEffect(() => {
    const t = localStorage.getItem('ap_token')
    const u = localStorage.getItem('ap_user')
    if (t) setToken(t)
    if (u) setUsername(u)
  }, [])

  const login = (t: string, u: string) => {
    localStorage.setItem('ap_token', t)
    localStorage.setItem('ap_user', u)
    setToken(t)
    setUsername(u)
  }

  const logout = () => {
    localStorage.removeItem('ap_token')
    localStorage.removeItem('ap_user')
    setToken(null)
    setUsername(null)
  }

  return (
    <AuthContext.Provider value={{ token, username, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
