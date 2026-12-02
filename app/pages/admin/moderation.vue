<script setup lang="ts">
import { events } from '~/data/events'
import { patchEvent } from '~/composables/useEventOps'
import { sampleModeration } from '~/composables/useAdmin'
import { Check, RotateCcw, Search, ShieldAlert, X } from 'lucide-vue-next'
import type { LykEvent } from '~/types'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Moderation · Admin · Lykpass' })
const q = useAdminQueues()
const st = useAdminState()
const toast = useToast()
const guard = useAdminGuard()
const canAct = useCanAct('moderation')

type Pri = 'high' | 'medium' | 'low'
interface Row { key: string; sample: boolean; id: string; title: string; org: string; pri: Pri; reasons: string[]; summary: string; image?: string; ev?: LykEvent }
const rank: Record<Pri, number> = { high: 0, medium: 1, low: 2 }
const tone: Record<Pri, string> = { high: 'bg-bad-tint text-bad', medium: 'bg-warn-tint text-warn', low: 'bg-line text-mute' }
const open = computed<Row[]>(() => [
  ...q.modReal.value.map((e) => ({ key: e.slug, sample: false, id: e.slug, title: e.title, org: e.organizer.name, pri: e.moderation!.priority, reasons: e.moderation!.reasons, summary: e.description, image: e.image, ev: e })),
  ...q.modSample.value.map((s) => ({ key: s.id, sample: true, id: s.id, title: s.title, org: s.organizer, pri: s.priority, reasons: s.reasons, summary: s.summary })),
].sort((a, b) => rank[a.pri] - rank[b.pri]))
const decided = computed(() => [
  ...events.filter((e) => e.moderation && e.moderation.state !== 'clear' ? false : !!e.moderation?.decidedAt).map((e) => ({ key: e.slug, sample: false, title: e.title, what: 'Approved', note: e.moderation?.note, ev: e })),
  ...events.filter((e) => e.moderation?.state === 'rejected').map((e) => ({ key: e.slug, sample: false, title: e.title, what: 'Rejected', note: e.moderation?.note, ev: e })),
  ...sampleModeration.filter((x) => st.value.decided[x.id]).map((x) => ({ key: x.id, sample: true, title: x.title, what: st.value.decided[x.id]!.decision === 'approved' ? 'Approved' : 'Rejected', note: st.value.decided[x.id]!.note, ev: undefined as LykEvent | undefined })),
])

const tab = ref<'open' | 'decided'>('open')
const pri = ref<'all' | Pri>('all')
const search = ref('')
const shown = ref(5)
const counts = computed(() => ({ all: open.value.length, high: open.value.filter((r) => r.pri === 'high').length, medium: open.value.filter((r) => r.pri === 'medium').length, low: open.value.filter((r) => r.pri === 'low').length }))
const filtered = computed(() => open.value.filter((r) => (pri.value === 'all' || r.pri === pri.value) && (!search.value.trim() || `${r.title} ${r.org} ${r.reasons.join(' ')}`.toLowerCase().includes(search.value.trim().toLowerCase()))))
watch([pri, search, tab], () => (shown.value = 5))
const picked = ref<string[]>([])
const toggle = (k: string, on: boolean) => { picked.value = on ? [...picked.value, k] : picked.value.filter((x) => x !== k) }
const pickedRows = computed(() => open.value.filter((r) => picked.value.includes(r.key)))

const approveRow = (r: Row, quiet = false) => {
  if (r.ev) {
    const cur = events.find((e) => e.slug === r.id)
    if (!cur || cur.moderation?.state !== 'in-review') { toast.push(`${r.title} was already decided by someone else.`, { tone: 'warn' }); return }
    const prev = cur.moderation
    patchEvent(r.id, { moderation: { ...prev!, state: 'clear', decidedAt: new Date().toISOString(), note: 'Approved by a reviewer' } })
    logAudit('Approved listing', r.title, 'Human review after AI flag')
    if (!quiet) toast.push(`${r.title} approved and live.`, { action: { label: 'Undo', run: () => { patchEvent(r.id, { moderation: prev }); logAudit('Undid approval', r.title) } } })
  } else {
    st.value.decided[r.id] = { decision: 'approved', at: Date.now() }
    logAudit('Approved listing (sample)', r.title)
    if (!quiet) toast.push(`${r.title} approved.`, { action: { label: 'Undo', run: () => { delete st.value.decided[r.id] } } })
  }
}
const rejectRow = (r: Row, note: string) => {
  if (r.ev) { const cur = events.find((e) => e.slug === r.id); if (!cur || cur.moderation?.state !== 'in-review') { toast.push(`${r.title} was already decided by someone else.`, { tone: 'warn' }); return } patchEvent(r.id, { moderation: { ...cur.moderation!, state: 'rejected', decidedAt: new Date().toISOString(), note } }); logAudit('Rejected listing', r.title, note) }
  else { st.value.decided[r.id] = { decision: 'rejected', at: Date.now(), note }; logAudit('Rejected listing (sample)', r.title, note) }
}
const reopen = (d: { key: string; sample: boolean; ev?: LykEvent }) => {
  if (!guard('moderation')) return
  if (d.sample) delete st.value.decided[d.key]
  else if (d.ev) patchEvent(d.key, { moderation: { ...d.ev.moderation!, state: 'in-review', decidedAt: undefined } })
  logAudit('Reopened decision', d.key); toast.push('Moved back to the review queue.')
}

const dlg = ref(false)
const rejectTargets = ref<Row[]>([])
const askReject = (rows: Row[]) => { if (!guard('moderation')) return; rejectTargets.value = rows; dlg.value = true }
const doReject = (note: string) => { const rows = rejectTargets.value; rows.forEach((r) => rejectRow(r, note)); picked.value = []; toast.push(rows.length === 1 ? `${rows[0]!.title} rejected. The organizer is told why.` : `${rows.length} listings rejected.`) }
const bulkApprove = ref(false)
const doBulkApprove = () => { if (!guard('moderation')) return; const rows = pickedRows.value; rows.forEach((r) => approveRow(r, true)); picked.value = []; bulkApprove.value = false; toast.push(`${rows.length} listings approved.`) }
const approve = (r: Row) => { if (guard('moderation')) approveRow(r) }
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <header><h2 class="font-display text-3xl font-bold tracking-tight">Moderation</h2><p class="mt-1 text-mute">AI flags a listing and says why. A person approves or rejects. Nothing is blocked automatically.</p></header>
    <p v-if="!canAct" class="rounded-2xl bg-grp p-3.5 text-sm text-mute" role="status">Your role can view this queue but not decide.</p>

    <div class="flex flex-wrap items-center gap-3">
      <div role="tablist" aria-label="Queue" class="inline-flex rounded-full bg-grp p-1"><button type="button" role="tab" :aria-selected="tab === 'open'" class="rounded-full px-4 py-2 text-sm font-semibold transition-all" :class="tab === 'open' ? 'bg-surface shadow-soft' : 'text-mute hover:text-ink'" @click="tab = 'open'">Needs review <span class="tabular text-mute">{{ counts.all }}</span></button><button type="button" role="tab" :aria-selected="tab === 'decided'" class="rounded-full px-4 py-2 text-sm font-semibold transition-all" :class="tab === 'decided' ? 'bg-surface shadow-soft' : 'text-mute hover:text-ink'" @click="tab = 'decided'">Decided <span class="tabular text-mute">{{ decided.length }}</span></button></div>
      <div v-if="tab === 'open'" class="relative min-w-[12rem] flex-1"><Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden /><label for="mq" class="sr-only">Search the queue</label><input id="mq" v-model="search" type="search" autocomplete="off" placeholder="Search title, organizer or reason" class="field-bare w-full rounded-full bg-grp py-2.5 pl-10 pr-4 text-sm" /></div>
    </div>

    <template v-if="tab === 'open'">
      <div class="flex flex-wrap gap-2" role="group" aria-label="Priority"><button v-for="[k, l] in [['all', 'All'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']] as const" :key="k" type="button" :aria-pressed="pri === k" class="rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors" :class="pri === k ? 'bg-night text-white' : 'bg-grp text-ink hover:bg-tint-2'" @click="pri = k">{{ l }} <span class="tabular opacity-70">{{ counts[k] }}</span></button></div>

      <ul v-if="filtered.length" class="space-y-2.5">
        <OrgQueueItem v-for="r in filtered.slice(0, shown)" :key="r.key" :title="r.title" :meta="`${r.org} · ${r.reasons[0]}${r.reasons.length > 1 ? ` +${r.reasons.length - 1}` : ''}`" :image="r.image" selectable :selected="picked.includes(r.key)" @update:selected="(v) => toggle(r.key, v)">
          <template #badges><span class="rounded-full px-2 py-0.5 text-xs font-semibold capitalize" :class="tone[r.pri]">{{ r.pri }}</span><span v-if="r.sample" class="rounded-full px-2 py-0.5 text-xs font-normal text-mute ring-1 ring-sep">Sample</span></template>
          <ul class="flex flex-wrap gap-1.5"><li v-for="x in r.reasons" :key="x" class="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-medium ring-1 ring-sep"><ShieldAlert class="h-3 w-3 text-warn" aria-hidden /> {{ x }}</li></ul>
          <p class="line-clamp-4 text-sm text-ink-2">{{ r.summary }}</p>
          <template #actions><UiAppButton :disabled="!canAct" @click="approve(r)"><Check class="h-4 w-4" aria-hidden /> Approve</UiAppButton><UiAppButton variant="outline" :disabled="!canAct" @click="askReject([r])"><X class="h-4 w-4" aria-hidden /> Reject</UiAppButton></template>
        </OrgQueueItem>
      </ul>
      <p v-else class="rounded-[20px] bg-grp p-8 text-center text-sm text-mute">{{ open.length ? 'Nothing matches those filters.' : 'The queue is clear. A listing lands here when it is published with something the checks flag.' }}</p>
      <div v-if="filtered.length > shown" class="text-center"><UiAppButton variant="soft" @click="shown += 5">Show {{ Math.min(5, filtered.length - shown) }} more <span class="text-mute">({{ filtered.length - shown }} left)</span></UiAppButton></div>

      <Transition name="toast"><div v-if="picked.length" class="sticky bottom-24 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-night p-3 pl-4 text-white shadow-lift sm:bottom-6"><p class="text-sm font-semibold">{{ picked.length }} selected</p><div class="flex gap-2"><button type="button" class="rounded-full px-3 py-2 text-sm text-white/80 hover:bg-white/10" @click="picked = []">Clear</button><button type="button" class="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/25 disabled:opacity-40" :disabled="!canAct" @click="askReject(pickedRows)">Reject</button><button type="button" class="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-deep disabled:opacity-40" :disabled="!canAct || pickedRows.some((r) => r.pri === 'high')" :title="pickedRows.some((r) => r.pri === 'high') ? 'High priority items are approved one at a time' : ''" @click="bulkApprove = true">Approve</button></div></div></Transition>
    </template>

    <template v-else>
      <ul v-if="decided.length" class="overflow-hidden rounded-[20px] bg-grp"><li v-for="(d, i) in decided" :key="d.key + d.what" class="flex flex-wrap items-center gap-3 px-4 py-3.5" :class="i ? 'border-t border-sep' : ''"><div class="min-w-0 flex-1"><p class="truncate font-semibold">{{ d.title }}<span v-if="d.sample" class="ml-2 rounded-full px-2 py-0.5 text-xs font-normal text-mute ring-1 ring-sep">Sample</span></p><p class="text-sm text-mute">{{ d.what }}<template v-if="d.note"> · {{ d.note }}</template></p></div><button type="button" class="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-2 text-sm font-semibold ring-1 ring-sep hover:bg-tint disabled:opacity-40" :disabled="!canAct" @click="reopen(d)"><RotateCcw class="h-4 w-4" aria-hidden /> Reopen</button></li></ul>
      <p v-else class="rounded-[20px] bg-grp p-8 text-center text-sm text-mute">Nothing decided yet.</p>
    </template>

    <OrgDecisionDialog v-model="dlg" :title="rejectTargets.length > 1 ? `Reject ${rejectTargets.length} listings?` : 'Reject this listing?'" body="Organizers see your reason and can edit and resubmit." confirm="Reject" danger require-note note-label="Reason for the organizer" @confirm="doReject" />
    <OrgDecisionDialog v-model="bulkApprove" :title="`Approve ${picked.length} listings?`" body="Each goes live straight away and is logged. High-priority items can't be bulk approved." confirm="Approve all" @confirm="doBulkApprove" />
  </div>
</template>
