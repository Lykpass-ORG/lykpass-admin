<script setup lang="ts">
import { Plus, Trash2, X, Mail } from 'lucide-vue-next'
import { adminRoleInfo, type AdminRole } from '~/composables/useOrgNav'
import type { AdminMember } from '~/composables/useAdminTeam'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Admins and roles · Admin · Lykpass' })
const team = useAdminTeam()
const toast = useToast()
const stepUp = useStepUp('admin')
const guard = useAdminGuard()
const opts = (Object.keys(adminRoleInfo) as AdminRole[]).map((r) => ({ value: r, label: adminRoleInfo[r].label, hint: adminRoleInfo[r].blurb }))
const supers = computed(() => team.value.members.filter((m) => m.role === 'super' && m.status === 'active'))
const lastSuper = (m: AdminMember) => m.role === 'super' && m.status === 'active' && supers.value.length === 1

const setRole = async (m: AdminMember, r: AdminRole) => {
  if (!guard('team')) return
  if (m.role === r) return
  if (lastSuper(m) && r !== 'super') { toast.push('There has to be at least one super admin. Promote someone else first.', { tone: 'warn' }); return }
  if (!(await stepUp.ask(`Changing ${m.name || m.email} to ${adminRoleInfo[r].label}`))) return
  const was = m.role
  m.role = r
  logAudit('Changed admin role', m.email, `${adminRoleInfo[was].label} to ${adminRoleInfo[r].label}`)
  toast.push(`${m.name || m.email} is now ${adminRoleInfo[r].label.toLowerCase()}.`, { action: { label: 'Undo', run: () => { m.role = was; logAudit('Undid role change', m.email) } } })
}
const remove = async (m: AdminMember) => {
  if (!guard('team')) return
  if (lastSuper(m)) { toast.push("You can't remove the only super admin.", { tone: 'warn' }); return }
  if (m.id === 'a1') { toast.push("You can't remove your own account here.", { tone: 'warn' }); return }
  if (!(await stepUp.ask(`Removing ${m.name || m.email}`))) return
  const i = team.value.members.findIndex((x) => x.id === m.id)
  team.value.members.splice(i, 1)
  logAudit('Removed admin', m.email)
  toast.push(`${m.name || m.email} ${m.status === 'invited' ? 'invitation cancelled' : 'removed'}.`, { action: { label: 'Undo', run: () => { team.value.members.splice(Math.min(i, team.value.members.length), 0, m); logAudit('Undid removal', m.email) } } })
}
const dlg = ref(false)
const inv = reactive({ name: '', email: '', role: 'moderator' as AdminRole })
const touched = ref(false)
const err = computed(() => {
  if (inv.name.trim().length < 2) return 'Enter their name'
  if (!/^\S+@\S+\.\S+$/.test(inv.email.trim())) return 'Enter a valid email'
  if (!/@lykpass\.(example|com)$/i.test(inv.email.trim())) return 'Admins need a Lykpass staff email address'
  if (team.value.members.some((m) => m.email.toLowerCase() === inv.email.trim().toLowerCase())) return 'That email is already on the team'
  return ''
})
const open = () => { if (!guard('team')) return; Object.assign(inv, { name: '', email: '', role: 'moderator' }); touched.value = false; dlg.value = true }
const send = async () => {
  touched.value = true
  if (err.value) return
  if (inv.role === 'super' && !(await stepUp.ask('Inviting a super admin'))) return
  if (inv.role !== 'super' && !(await stepUp.ask(`Inviting ${inv.email.trim()}`))) return
  team.value.members.push({ id: `a${Date.now()}`, name: inv.name.trim(), email: inv.email.trim(), role: inv.role, status: 'invited' })
  logAudit('Invited admin', inv.email.trim(), adminRoleInfo[inv.role].label)
  dlg.value = false
  toast.push(`Invitation sent to ${inv.email.trim()} (simulated). They must set a password and turn on two-factor before they can act.`)
}
const accept = (m: AdminMember) => { m.status = 'active'; logAudit('Admin accepted invite', m.email) }
const inputCls = 'mt-1.5 w-full rounded-[14px] border border-line bg-paper px-4 py-3 focus:border-brand focus:outline-none'
const panel = ref<HTMLElement | null>(null)
useFocusTrap(panel, dlg)
</script>

<template>
  <div class="max-w-3xl space-y-8">
    <header class="flex flex-wrap items-end justify-between gap-4"><div><h2 class="font-display text-3xl font-bold tracking-tight">Admins and roles</h2><p class="mt-1 text-mute">Give each person only what they need. Inviting, removing and changing roles needs a fresh two-factor code.</p></div><UiAppButton @click="open"><Plus class="h-4 w-4" aria-hidden /> Invite admin</UiAppButton></header>
    <section aria-labelledby="rl-h"><h3 id="rl-h" class="mb-3 px-0.5 font-display text-xl font-bold">What each role can do</h3>
      <ul class="overflow-hidden rounded-[20px] bg-grp"><li v-for="(r, i) in (Object.keys(adminRoleInfo) as AdminRole[])" :key="r" class="px-4 py-3" :class="i ? 'border-t border-sep' : ''"><p class="font-semibold">{{ adminRoleInfo[r].label }}</p><p class="text-sm text-mute">{{ adminRoleInfo[r].blurb }}</p></li></ul></section>
    <section aria-labelledby="mm-h"><h3 id="mm-h" class="mb-3 px-0.5 font-display text-xl font-bold">Members</h3>
      <ul class="overflow-hidden rounded-[20px] bg-grp"><li v-for="(m, i) in team.members" :key="m.id" class="flex flex-wrap items-center gap-3 px-4 py-3.5" :class="i ? 'border-t border-sep' : ''">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tint-2 text-sm font-bold text-brand-ink" aria-hidden="true">{{ (m.name || m.email).slice(0, 1).toUpperCase() }}</span>
        <div class="min-w-0 flex-1"><p class="flex items-center gap-2 font-semibold"><span class="truncate">{{ m.name }}</span><span v-if="m.id === 'a1'" class="rounded-full bg-surface px-2 py-0.5 text-[0.7rem] font-medium ring-1 ring-sep">You</span><span v-if="m.status === 'invited'" class="rounded-full bg-warn-tint px-2 py-0.5 text-[0.7rem] font-semibold text-warn">Invited</span></p><p class="truncate text-sm text-mute">{{ m.email }}</p></div>
        <div class="w-48"><UiAppSelect :model-value="m.role" :options="opts" label="Role" size="sm" @update:model-value="(v: AdminRole) => setRole(m, v)" /></div>
        <button v-if="m.status === 'invited'" type="button" class="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-2 text-sm font-semibold ring-1 ring-sep hover:bg-tint" @click="accept(m)"><Mail class="h-4 w-4" aria-hidden /> Mark accepted</button>
        <button type="button" class="grid h-9 w-9 place-items-center rounded-full text-mute hover:bg-bad-tint hover:text-bad" :aria-label="`Remove ${m.name || m.email}`" @click="remove(m)"><Trash2 class="h-4 w-4" aria-hidden /></button></li></ul></section>
    <Teleport to="body"><Transition name="sheet"><div v-if="dlg" class="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-labelledby="ia-h"><div class="absolute inset-0 bg-night/45" aria-hidden="true" @click="dlg = false" />
      <div ref="panel" class="sheet-panel absolute inset-x-0 bottom-0 rounded-t-[28px] bg-surface p-5 shadow-lift sm:inset-y-3 sm:left-auto sm:right-3 sm:w-[28rem] sm:rounded-[28px] sm:p-6" tabindex="-1">
        <div class="flex items-start justify-between gap-3"><h2 id="ia-h" class="font-display text-2xl font-bold">Invite an admin</h2><button type="button" class="grid h-9 w-9 place-items-center rounded-full bg-tint hover:bg-tint-2" aria-label="Close" @click="dlg = false"><X class="h-4 w-4" aria-hidden /></button></div>
        <div class="mt-4 space-y-3"><div><label for="ia-n" class="text-sm font-semibold">Name</label><input id="ia-n" v-model="inv.name" data-autofocus :class="inputCls" /></div><div><label for="ia-e" class="text-sm font-semibold">Staff email</label><input id="ia-e" v-model="inv.email" type="email" :class="inputCls" placeholder="name@lykpass.example" /></div><div><label class="text-sm font-semibold">Role</label><UiAppSelect v-model="inv.role" :options="opts" label="Role" class="mt-1.5" /></div></div>
        <p v-if="touched && err" class="mt-3 text-sm text-bad" role="alert">{{ err }}</p>
        <div class="mt-6 flex gap-3"><UiAppButton variant="soft" block @click="dlg = false">Cancel</UiAppButton><UiAppButton block @click="send">Send invite</UiAppButton></div></div></div></Transition></Teleport>
  </div>
</template>
