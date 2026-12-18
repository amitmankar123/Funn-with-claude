import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { isSessionKey, readSession, writeSession } from '../api/sessions'
import { authApi } from '../api/endpoints'

const AuthContext = createContext(null)

const readBoth = () => ({ member: readSession('member'), admin: readSession('admin') })

export function AuthProvider({ children }) {
  const [sessions, setSessions] = useState(readBoth)

  const save = useCallback((kind, session) => {
    writeSession(kind, session)
    setSessions((s) => ({ ...s, [kind]: session }))
    return session?.user
  }, [])

  useEffect(() => {
    const onExpired = (e) => save(e.detail, null)
    // Another tab logged in or out: follow it, so the page never shows one
    // person while sending another person's token.
    const onStorage = (e) => isSessionKey(e.key) && setSessions(readBoth())
    window.addEventListener('auth:expired', onExpired)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('auth:expired', onExpired)
      window.removeEventListener('storage', onStorage)
    }
  }, [save])

  const value = useMemo(
    () => ({
      member: sessions.member?.user ?? null,
      admin: sessions.admin?.user ?? null,
      isMember: !!sessions.member,
      isAdmin: !!sessions.admin,
      register: async (body) => save('member', await authApi.register(body)),
      login: async (body) => save('member', await authApi.login(body)),
      adminLogin: async (body) => save('admin', await authApi.adminLogin(body)),
      logout: () => save('member', null),
      adminLogout: () => save('admin', null),
    }),
    [sessions, save],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
