<script setup lang="ts">
import { events } from '~/data/events'
import { sampleRefunds } from '~/composables/useAdmin'
import { Check, Info, X } from 'lucide-vue-next'
import type { Order } from '~/types'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Refunds · Admin · Lykpass' })
const q = useAdminQueues()
const st = useAdminState()
const toast = useToast()
const guard = useAdminGuard()
const canAct = useCanAct('refunds')
const stepUp = useStepUp('admin')
const ev = (slug: string) => events.find((e) => e.slug === slug)
const ago = (iso: string) => { const h = Math.round((Date.now() - new Date(iso).getTime()) / 3600000); return h < 1 ? 'just now' : h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago` }
const BIG = 100000
interface Row { key: string; sample: boolean; title: string; meta: string; total: number; reason: string; policy: string; starts: string; o?: Order; sid?: string }
const rows = computed<Row[]>(() => [
  ...q.refReal.value.map((o) => ({ key: o.id, sample: false, title: `${ev(o.eventSlug)?.title ?? 'Event'} · ${o.qty} × ${o.tierName}`, meta: `${o.buyer.name} · ${naira(o.total)} · bought ${ago(o.placedAt)}`, total: o.total, reason: o.refundReason || 'Requested by the buyer', policy: ev(o.eventSlug)?.refundPolicy ?? '', starts: ev(o.eventSlug) ? fmtDate(ev(o.eventSlug)!.startsAt, { weekday: 'long', day: 'numeric', month: 'long' }) : '', o })),
  ...q.refSample.value.map((s) => ({ key: s.id, sample: true, title: `${s.event} · ${s.qty} × ${s.tier}`, meta: `${s.buyer} · ${naira(s.total)} · bought ${s.boughtHoursAgo} h ago`, total: s.total, reason: s.reason, policy: s.policy, starts: `in ${s.daysBefore} days`, sid: s.id })),
])
const shown = ref(5)
const dlg = ref(false)
const target = ref<Row | null>(null)

const approve = async (r: Row) => {
  if (!guard('refunds')) return
  if (r.total >= BIG && !(await stepUp.ask(`Approving a ${naira(r.total)} refund`))) return
  if (r.o) {
    const o = r.o
    if (o.status !== 'refund-requested') { toast.push('That request was already decided.', { tone: 'warn' }); return }
    const t = ev(o.eventSlug)?.tiers.find((x) => x.id === o.tierId)
    o.status = 'refunded'; if (t) t.remaining += o.qty
    logAudit('Approved refund', `${o.tierName} order ${o.id}`, `${naira(o.total)} returned via payment provider (simulated)`)
    toast.push(`Refund approved for ${o.buyer.name}. The tickets go back on sale.`, { action: { label: 'Undo', run: () => { o.status = 'refund-requested'; if (t) t.remaining -= o.qty; logAudit('Undid refund approval', `order ${o.id}`) } } })
  } else { st.value.decided[r.sid!] = { decision: 'approved', at: Date.now() }; logAudit('Approved refund (sample)', r.title); toast.push('Refund approved.', { action: { label: 'Undo', run: () => { delete st.value.decided[r.sid!] } } }) }
}
const askDecline = (r: Row) => { if (!guard('refunds')) return; target.value = r; dlg.value = true }
const decline = (note: string) => {
  const r = target.value
  if (!r) return
  if (r.o) { if (r.o.status !== 'refund-requested') { toast.push('That request was already decided.', { tone: 'warn' }); return } r.o.status = 'paid'; r.o.refundReason = undefined; logAudit('Declined refund', `order ${r.o.id}`, note) }
  else { st.value.decided[r.sid!] = { decision: 'declined', at: Date.now(), note }; logAudit('Declined refund (sample)', r.title, note) }
  toast.push('Refund declined. The buyer is told why.')
}
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <header><h2 class="font-display text-3xl font-bold tracking-tight">Refunds</h2><p class="mt-1 text-mute">Boron prepares requests and explains the policy. Approving or paying a refund is always a person's decision.</p></header>
    <p v-if="!canAct" class="rounded-2xl bg-grp p-3.5 text-sm text-mute" role="status">Your role can view this queue but not decide.</p>
    <div class="flex items-start gap-3 rounded-[20px] bg-grp p-4 text-sm text-mute"><Info class="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><p>Judge against the event's own policy. Approved refunds go back through the payment provider and the tickets return to sale. Refunds of {{ naira(BIG) }} or more need a fresh two-factor code.</p></div>
    <h3 class="px-0.5 font-display text-xl font-bold">Waiting for a decision <span class="tabular text-mute">({{ rows.length }})</span></h3>
    <ul v-if="rows.length" class="space-y-2.5">
      <OrgQueueItem v-for="r in rows.slice(0, shown)" :key="r.key" :title="r.title" :meta="r.meta">
        <template #badges><span v-if="r.sample" class="rounded-full px-2 py-0.5 text-xs font-normal text-mute ring-1 ring-sep">Sample</span><span v-if="r.total >= BIG" class="rounded-full bg-warn-tint px-2 py-0.5 text-xs font-semibold text-warn">Large</span></template>
        <dl class="grid gap-3 text-sm sm:grid-cols-2"><div><dt class="text-xs font-semibold text-mute">Reason</dt><dd>{{ r.reason }}</dd></div><div><dt class="text-xs font-semibold text-mute">Event policy</dt><dd>{{ r.policy }}</dd></div><div><dt class="text-xs font-semibold text-mute">Event starts</dt><dd>{{ r.starts }}</dd></div></dl>
        <template #actions><UiAppButton :disabled="!canAct" @click="approve(r)"><Check class="h-4 w-4" aria-hidden /> Approve</UiAppButton><UiAppButton variant="outline" :disabled="!canAct" @click="askDecline(r)"><X class="h-4 w-4" aria-hidden /> Decline</UiAppButton></template>
      </OrgQueueItem>
    </ul>
    <p v-else class="rounded-[20px] bg-grp p-8 text-center text-sm text-mute">No refund requests waiting. Buy tickets on the attendee site and request a refund from My tickets, or cancel an event as an organizer, to see real ones.</p>
    <div v-if="rows.length > shown" class="text-center"><UiAppButton variant="soft" @click="shown += 5">Show {{ Math.min(5, rows.length - shown) }} more <span class="text-mute">({{ rows.length - shown }} left)</span></UiAppButton></div>
    <OrgDecisionDialog v-model="dlg" title="Decline this refund?" body="The buyer is told why. Their tickets stay valid." confirm="Decline refund" danger require-note note-label="Reason for the buyer" @confirm="decline" />
  </div>
</template>
