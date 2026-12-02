import type { AdminRole } from '~/composables/useOrgNav'

export interface AuthUser { id: string; name: string; email: string; role: AdminRole }
export type SignInResult = { ok: true } | { ok: false; error: string }

const KEY = 'lyk-admin-session'

export const useAuthUser = () => useState<AuthUser | null>('auth-user', () => null)

/** Reads the saved session from this browser. Called once from the persist plugin. */
export function restoreSession() {
  const user = useAuthUser()
  try {
    const raw = localStorage.getItem(KEY)
    user.value = raw ? (JSON.parse(raw) as AuthUser) : null
  } catch { user.value = null }
  if (user.value) useAdminTeam().value.role = user.value.role
}

function startSession(u: AuthUser) {
  useAuthUser().value = u
  useAdminTeam().value.role = u.role
  try { localStorage.setItem(KEY, JSON.stringify(u)) } catch { /* private mode */ }
}

/**
 * With `apiBase` set, signs in against the API (POST {apiBase}/admin/auth/login -> { user }).
 * Without it, signs in as one of the seeded admins in this browser, so the dashboard runs without a backend.
 */
export async function signIn(email: string, password: string): Promise<SignInResult> {
  const apiBase = useRuntimeConfig().public.apiBase as string
  const mail = email.trim().toLowerCase()
  if (apiBase) {
    try {
      const res = await $fetch<{ user: AuthUser }>(`${apiBase}/admin/auth/login`, { method: 'POST', body: { email: mail, password } })
      startSession(res.user)
      return { ok: true }
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode
      return { ok: false, error: status === 401 || status === 403 ? 'Wrong email or password.' : "Couldn't reach the server. Try again." }
    }
  }
  const member = useAdminTeam().value.members.find((m) => m.status === 'active' && m.email.toLowerCase() === mail)
  if (!member || !password) return { ok: false, error: 'Wrong email or password.' }
  startSession({ id: member.id, name: member.name, email: member.email, role: member.role })
  return { ok: true }
}

export function signOut() {
  useAuthUser().value = null
  try { localStorage.removeItem(KEY) } catch { /* private mode */ }
  return navigateTo('/login')
}
