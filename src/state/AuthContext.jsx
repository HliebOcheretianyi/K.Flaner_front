import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { backend } from '../api/backend'

const STORAGE_KEY = 'kflaner.session'
const EXPIRY_MARGIN_MS = 30_000

const AuthContext = createContext(null)

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

function toSession(tokens) {
  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)
  const [user, setUser] = useState(null)
  const refreshing = useRef(null)

  const saveSession = useCallback((next) => {
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    else localStorage.removeItem(STORAGE_KEY)
    setSession(next)
  }, [])

  const accessToken = useCallback(async () => {
    const current = loadSession()
    if (!current) return null
    if (current.expiresAt - EXPIRY_MARGIN_MS > Date.now()) return current.accessToken

    // Refresh tokens are single-use, so parallel callers must share one refresh request.
    refreshing.current ??= backend
      .refresh(current.refreshToken)
      .then((tokens) => {
        const next = toSession(tokens)
        saveSession(next)
        return next.accessToken
      })
      .catch(() => {
        saveSession(null)
        return null
      })
      .finally(() => {
        refreshing.current = null
      })
    return refreshing.current
  }, [saveSession])

  useEffect(() => {
    if (!session) return
    let cancelled = false
    accessToken()
      .then((token) => (token ? backend.me(token) : null))
      .then((profile) => !cancelled && setUser(profile))
      .catch(() => !cancelled && setUser(null))
    return () => {
      cancelled = true
    }
  }, [session, accessToken])

  const login = useCallback(
    async (credentials) => saveSession(toSession(await backend.login(credentials))),
    [saveSession],
  )

  const register = useCallback(
    async (data) => saveSession(toSession(await backend.register(data))),
    [saveSession],
  )

  const logout = useCallback(async () => {
    const current = loadSession()
    saveSession(null)
    if (current) await backend.logout(current.refreshToken).catch(() => {})
  }, [saveSession])

  const value = useMemo(
    () => ({ isAuthenticated: Boolean(session), user: session ? user : null, login, register, logout, accessToken }),
    [session, user, login, register, logout, accessToken],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
