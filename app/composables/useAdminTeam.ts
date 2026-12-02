import type { AdminRole, AdminArea } from '~/composables/useOrgNav'
import { adminCan, adminRoleInfo } from '~/composables/useOrgNav'

export interface AdminMember { id: string; name: string; email: string; role: AdminRole; status: 'active' | 'invited' }
export interface AdminTeam { members: AdminMember[]; role: AdminRole }
export const useAdminTeam = () => useState<AdminTeam>('admin-team', () => ({ role: 'super', members: [{ id: 'a1', name: 'Lykpass staff', email: 'staff@lykpass.example', role: 'super', status: 'active' }] }))

/** Returns a checker for decision buttons. A read-only role gets a clear message instead of a silent no-op. */
export function useAdminGuard() {
  const team = useAdminTeam()
  const toast = useToast()
  return (area: AdminArea) => {
    if (adminCan(team.value.role, area)) return true
    toast.push(`${adminRoleInfo[team.value.role].label} can look at this page but can't decide here.`, { tone: 'warn' })
    return false
  }
}
export const useCanAct = (area: AdminArea) => { const team = useAdminTeam(); return computed(() => adminCan(team.value.role, area)) }
