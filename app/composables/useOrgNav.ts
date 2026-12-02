import { LayoutDashboard, UsersRound, ShieldAlert, RotateCcw, Siren, Sparkles, ScrollText, BarChart3, Banknote, Settings, Gauge } from 'lucide-vue-next'
import type { Component } from 'vue'

export interface OrgLink { name: string; href: string; icon: Component; exact?: boolean; roles?: string[] }
export interface NavSection { title: string; links: OrgLink[] }

export type AdminRole = 'super' | 'moderator' | 'finance' | 'risk' | 'auditor'
export type AdminArea = 'moderation' | 'refunds' | 'payouts' | 'risk' | 'ai' | 'team'
export const adminRoleInfo: Record<AdminRole, { label: string; blurb: string }> = {
  super: { label: 'Super admin', blurb: 'Everything, including AI controls, the team and roles.' },
  moderator: { label: 'Moderator', blurb: 'Decides on flagged listings. Can view analytics and the audit log.' },
  finance: { label: 'Finance', blurb: 'Decides on refunds and payouts. Can view analytics and the audit log.' },
  risk: { label: 'Risk analyst', blurb: 'Reviews risk flags. Can view analytics and quality.' },
  auditor: { label: 'Auditor', blurb: 'Read-only: analytics, quality and the audit log.' },
}
const ACTS: Record<AdminRole, AdminArea[]> = { super: ['moderation', 'refunds', 'payouts', 'risk', 'ai', 'team'], moderator: ['moderation'], finance: ['refunds', 'payouts'], risk: ['risk'], auditor: [] }
export const adminCan = (role: AdminRole, area: AdminArea) => ACTS[role].includes(area)
export const adminSections: NavSection[] = [
  { title: 'Overview', links: [{ name: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true }, { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 }] },
  { title: 'Queues', links: [{ name: 'Moderation', href: '/admin/moderation', icon: ShieldAlert, roles: ['super', 'moderator'] }, { name: 'Refunds', href: '/admin/refunds', icon: RotateCcw, roles: ['super', 'finance'] }, { name: 'Payouts', href: '/admin/payouts', icon: Banknote, roles: ['super', 'finance'] }, { name: 'Risk', href: '/admin/risk', icon: Siren, roles: ['super', 'risk'] }] },
  { title: 'Platform', links: [{ name: 'AI controls', href: '/admin/ai', icon: Sparkles, roles: ['super'] }, { name: 'Quality and gates', href: '/admin/quality', icon: Gauge, roles: ['super', 'risk', 'auditor'] }, { name: 'Audit log', href: '/admin/audit', icon: ScrollText, roles: ['super', 'moderator', 'finance', 'auditor'] }, { name: 'Admins and roles', href: '/admin/team', icon: UsersRound, roles: ['super'] }, { name: 'Profile and settings', href: '/admin/settings', icon: Settings }] },
]

const flat = (secs: NavSection[]) => secs.flatMap((s) => s.links)
export function linkActive(l: OrgLink, path: string): boolean { return l.exact ? path === l.href : path === l.href || path.startsWith(`${l.href}/`) }
export function titleFor(secs: NavSection[], path: string, fallback = 'Dashboard'): string {
  const hit = flat(secs).filter((l) => linkActive(l, path)).sort((a, b) => b.href.length - a.href.length)[0]
  return hit?.name ?? fallback
}
export const roleAllows = (l: { roles?: string[] }, role: string) => !l.roles || l.roles.includes(role)

export function adminRouteAllowed(path: string, role: AdminRole): boolean {
  const hit = flat(adminSections).filter((l) => linkActive(l, path)).sort((a, b) => b.href.length - a.href.length)[0]
  return !hit || roleAllows(hit, role)
}
