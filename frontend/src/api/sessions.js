/*
 * Member and admin logins are stored separately, so both can be open in the same
 * browser (for example in two tabs) without one replacing the other.
 */
const KEYS = { member: 'csg_member', admin: 'csg_admin' }

function migrateOldSession() {
  const raw = localStorage.getItem('csg_auth')
  if (!raw) return
  localStorage.removeItem('csg_auth')
  try {
    const old = JSON.parse(raw)
    // Trust the role inside the token, not the saved profile: they could disagree.
    const role = JSON.parse(atob(old.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role
    if (role === old.user?.role) localStorage.setItem(role === 'ADMIN' ? KEYS.admin : KEYS.member, raw)
  } catch {
    // Unreadable session: the person logs in again.
  }
}
migrateOldSession()

export function readSession(kind) {
  try {
    const session = JSON.parse(localStorage.getItem(KEYS[kind]))
    if (!session?.token) return null
    if (session.expiresAt && new Date(session.expiresAt) < new Date()) return null
    return session
  } catch {
    return null
  }
}

export function writeSession(kind, session) {
  if (session) localStorage.setItem(KEYS[kind], JSON.stringify(session))
  else localStorage.removeItem(KEYS[kind])
}

export const isSessionKey = (key) => key === null || Object.values(KEYS).includes(key)
