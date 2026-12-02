<script setup lang="ts">
import { events } from '~/data/events'
import { Check, Info, Pause } from 'lucide-vue-next'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Payouts · Admin · Lykpass' })
const q = useAdminQueues()
const org = useOrganizer()
const st = useAdminState()
const toast = useToast()
const orders = useOrders()
const guard = useAdminGuard()
const canAct = useCanAct('payouts')
const stepUp = useStepUp('admin')
const ev = (slug: string) => events.find((e) => e.slug === slug)
const openRefunds = (slug: string) => orders.value.filter((o) => o.eventSlug === slug && o.status === 'refund-requested').length
interface Row { key: string; sample: boolean; title: string; meta: string; gross: number; note: string; open: number; slug?: string; sid?: string }
const rows = computed<Row[]>(() => [
  ...q.payReal.value.map((p) => ({ key: p.slug, sample: false, title: ev(p.slug)?.title ?? p.slug, meta: `${ev(p.slug)?.organizer.name} · ${ev(p.slug) ? naira(grossOf(ev(p.slug)!)) : ''}`, gross: ev(p.slug) ? grossOf(ev(p.slug)!) : 0, note: `Requested ${fmtDate(new Date(p.at).toISOString())}`, open: openRefunds(p.slug), slug: p.slug })),
  ...q.paySample.value.map((s) => ({ key: s.id, sample: true, title: s.event, meta: `${s.organizer} · ${naira(s.gross)}`, gross: s.gross, note: s.note, open: s.openRefunds, sid: s.id })),
])
const shown = ref(5)
const dlg = ref(false)
const target = ref<Row | null>(null)
const approve = async (r: Row) => {
  if (!guard('payouts')) return
  if (r.open > 0) { toast.push(`${r.open} refund request${r.open === 1 ? ' is' : 's are'} still open. Decide those first, or hold this payout.`, { tone: 'warn' }); return }
  if (!(await stepUp.ask(`Approving a ${naira(r.gross)} payout`))) return
  if (r.slug) { const p = org.value.payouts[r.slug]; if (!p || p.state !== 'requested') { toast.push('That request was already decided.', { tone: 'warn' }); return } p.state = 'approved'; logAudit('Approved payout', r.title, 'Paid out by the payment provider on its normal schedule'); toast.push('Payout approved. The organizer is told.', { action: { label: 'Undo', run: () => { p.state = 'requested' } } }) }
  else { st.value.decided[r.sid!] = { decision: 'approved', at: Date.now() }; logAudit('Approved payout (sample)', r.title); toast.push('Payout approved.', { action: { label: 'Undo', run: () => { delete st.value.decided[r.sid!] } } }) }
}
const askHold = (r: Row) => { if (!guard('payouts')) return; target.value = r; dlg.value = true }
const hold = (note: string) => {
  const r = target.value
  if (!r) return
  if (r.slug) { const p = org.value.payouts[r.slug]!; p.state = 'held'; p.note = note; logAudit('Held payout', r.title, note) }
  else { st.value.decided[r.sid!] = { decision: 'held', at: Date.now(), note }; logAudit('Held payout (sample)', r.title, note) }
  toast.push('Payout held. The organizer sees your reason.')
}
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <header><h2 class="font-display text-3xl font-bold tracking-tight">Payouts</h2><p class="mt-1 text-mute">Releasing funds is a person's decision. AI never holds or releases money.</p></header>
    <p v-if="!canAct" class="rounded-2xl bg-grp p-3.5 text-sm text-mute" role="status">Your role can view this queue but not decide.</p>
    <div class="flex items-start gap-3 rounded-[20px] bg-grp p-4 text-sm text-mute"><Info class="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><p>Check the event has ended, no refund requests are open and nothing is disputed. A payout can't be approved while refunds are open, and every approval needs a fresh two-factor code.</p></div>
    <h3 class="px-0.5 font-display text-xl font-bold">Waiting for a decision <span class="tabular text-mute">({{ rows.length }})</span></h3>
    <ul v-if="rows.length" class="space-y-2.5">
      <OrgQueueItem v-for="r in rows.slice(0, shown)" :key="r.key" :title="r.title" :meta="r.meta">
        <template #badges><span v-if="r.sample" class="rounded-full px-2 py-0.5 text-xs font-normal text-mute ring-1 ring-sep">Sample</span><span v-if="r.open" class="rounded-full bg-warn-tint px-2 py-0.5 text-xs font-semibold text-warn">{{ r.open }} refund{{ r.open === 1 ? '' : 's' }} open</span></template>
        <p class="text-sm text-ink-2">{{ r.note }}</p><p v-if="r.open" class="text-sm font-semibold text-warn">{{ r.open }} refund request{{ r.open === 1 ? '' : 's' }} still open. Decide those first.</p>
        <template #actions><UiAppButton :disabled="!canAct || r.open > 0" @click="approve(r)"><Check class="h-4 w-4" aria-hidden /> Approve</UiAppButton><UiAppButton variant="outline" :disabled="!canAct" @click="askHold(r)"><Pause class="h-4 w-4" aria-hidden /> Hold</UiAppButton></template>
      </OrgQueueItem>
    </ul>
    <p v-else class="rounded-[20px] bg-grp p-8 text-center text-sm text-mute">No payout requests waiting.</p>
    <div v-if="rows.length > shown" class="text-center"><UiAppButton variant="soft" @click="shown += 5">Show {{ Math.min(5, rows.length - shown) }} more</UiAppButton></div>
    <OrgDecisionDialog v-model="dlg" title="Hold this payout?" body="Funds stay where they are until released. The organizer sees your reason." confirm="Hold payout" danger require-note note-label="Reason for the organizer" @confirm="hold" />
  </div>
</template>
