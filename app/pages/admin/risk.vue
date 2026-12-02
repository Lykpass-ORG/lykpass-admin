<script setup lang="ts">
import { Check, ShieldCheck, Siren, UserCheck, X } from 'lucide-vue-next'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Risk · Admin · Lykpass' })
const q = useAdminQueues()
const st = useAdminState()
const toast = useToast()
const guard = useAdminGuard()
const canAct = useCanAct('risk')
const level = ref<'all' | 'high' | 'medium' | 'low'>('all')
const shown = ref(5)
const lvl = (n: number) => (n >= 75 ? 'high' : n >= 55 ? 'medium' : 'low')
const rows = computed(() => q.risk.value.filter((r) => level.value === 'all' || lvl(r.score) === level.value))
const counts = computed(() => ({ all: q.risk.value.length, high: q.risk.value.filter((r) => lvl(r.score) === 'high').length, medium: q.risk.value.filter((r) => lvl(r.score) === 'medium').length, low: q.risk.value.filter((r) => lvl(r.score) === 'low').length }))
watch(level, () => (shown.value = 5))
const done = (id: string, label: string, action: string, decision: string, note?: string) => {
  if (!guard('risk')) return
  if (st.value.decided[id]) { toast.push('Someone already decided this one.', { tone: 'warn' }); return }
  st.value.decided[id] = { decision, at: Date.now(), note }
  logAudit(action, label, note)
  toast.push(`${action}.`, { action: { label: 'Undo', run: () => { delete st.value.decided[id]; delete st.value.friction[id]; logAudit(`Undid: ${action}`, label) } } })
}
const friction = (id: string, label: string) => { if (!guard('risk')) return; st.value.friction[id] = true; done(id, label, 'Applied step-up verification', 'friction', 'Reversible: the buyer verifies before their next purchase') }
const tone = { high: 'var(--sys-red)', medium: 'var(--sys-orange)', low: 'var(--sys-yellow)' } as const
const dlg = ref(false)
const tgt = ref<{ id: string; label: string } | null>(null)
const askDismiss = (r: { id: string; subject: string }) => { if (!guard('risk')) return; tgt.value = { id: r.id, label: r.subject }; dlg.value = true }
const dismiss = (note: string) => { if (tgt.value) done(tgt.value.id, tgt.value.label, 'Dismissed as false positive', 'dismissed', note) }
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <header><h2 class="font-display text-3xl font-bold tracking-tight">Risk</h2><p class="mt-1 text-mute">Rules and a model score purchases, transfers and listings. A person reviews every flag.</p></header>
    <p v-if="!canAct" class="rounded-2xl bg-grp p-3.5 text-sm text-mute" role="status">Your role can view this queue but not decide.</p>
    <div class="flex items-start gap-3 rounded-[20px] bg-warn-tint p-4 text-sm text-warn"><ShieldCheck class="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><p><strong>Shadow mode.</strong> Scores create review items only. They never ban anyone or hold funds. The only action is reversible, logged friction such as step-up verification, and only when you apply it.</p></div>
    <div class="flex flex-wrap gap-2" role="group" aria-label="Score"><button v-for="[k, l] in [['all', 'All'], ['high', 'High 75+'], ['medium', 'Medium 55–74'], ['low', 'Low']] as const" :key="k" type="button" :aria-pressed="level === k" class="rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors" :class="level === k ? 'bg-night text-white' : 'bg-grp hover:bg-tint-2'" @click="level = k">{{ l }} <span class="tabular opacity-70">{{ counts[k] }}</span></button></div>
    <ul v-if="rows.length" class="space-y-2.5">
      <OrgQueueItem v-for="r in rows.slice(0, shown)" :key="r.id" :title="r.subject" :meta="r.signals.join(' · ')">
        <template #badges><span class="tabular rounded-full px-2 py-0.5 text-xs font-bold text-white" :style="{ background: tone[lvl(r.score)] }">{{ r.score }}</span><span v-if="r.id.startsWith('rk') && !r.id.startsWith('rko')" class="rounded-full px-2 py-0.5 text-xs font-normal text-mute ring-1 ring-sep">Sample</span></template>
        <p class="text-sm text-ink-2">{{ r.detail }}</p>
        <ul class="flex flex-wrap gap-1.5"><li v-for="s in r.signals" :key="s" class="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-medium ring-1 ring-sep"><Siren class="h-3 w-3 text-warn" aria-hidden /> {{ s }}</li></ul>
        <template #actions><UiAppButton variant="outline" :disabled="!canAct" @click="askDismiss(r)"><X class="h-4 w-4" aria-hidden /> Dismiss</UiAppButton><UiAppButton variant="outline" :disabled="!canAct" @click="friction(r.id, r.subject)"><UserCheck class="h-4 w-4" aria-hidden /> Step-up</UiAppButton><UiAppButton :disabled="!canAct" @click="done(r.id, r.subject, 'Confirmed risk, escalated', 'escalated')"><Check class="h-4 w-4" aria-hidden /> Escalate</UiAppButton></template>
      </OrgQueueItem>
    </ul>
    <p v-else class="rounded-[20px] bg-grp p-8 text-center text-sm text-mute">{{ q.risk.value.length ? 'Nothing at that level.' : 'The risk queue is clear. New flags appear as purchases, transfers and listings are scored.' }}</p>
    <div v-if="rows.length > shown" class="text-center"><UiAppButton variant="soft" @click="shown += 5">Show {{ Math.min(5, rows.length - shown) }} more <span class="text-mute">({{ rows.length - shown }} left)</span></UiAppButton></div>
    <OrgDecisionDialog v-model="dlg" title="Dismiss as a false positive?" body="This teaches the shadow-mode comparison that the flag was wrong." confirm="Dismiss" require-note note-label="Why is this fine?" @confirm="dismiss" />
  </div>
</template>
