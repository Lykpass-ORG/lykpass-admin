<script setup lang="ts">
import { ChevronDown, Check, X } from 'lucide-vue-next'
import { aiTests, gates, veTests } from '~/data/quality'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Quality and gates · Admin · Lykpass' })
const q = useQuality()
const st = useAdminState()
const toast = useToast()
const guard = useAdminGuard()
const canAct = useCanAct('risk')
const open = ref<string | null>('P0')
const mark = (id: string, label: string, status: 'pass' | 'fail') => {
  if (!guard('risk')) return
  if (q.value[id]?.status === status) { delete q.value[id]; logAudit('Cleared a quality check', label); return }
  q.value[id] = { status, at: Date.now() }
  logAudit(status === 'pass' ? 'Marked quality check passed' : 'Marked quality check failed', label)
  if (status === 'fail') toast.push(`${label} is marked failed. Releases for that tier stay blocked.`, { tone: 'warn' })
}
const gateStats = computed(() => gates.map((g) => { const pass = g.items.filter((i) => q.value[i.id]?.status === 'pass').length; const fail = g.items.filter((i) => q.value[i.id]?.status === 'fail').length; return { tier: g.tier, pass, fail, total: g.items.length, ready: pass === g.items.length } }))
const stat = (t: string) => gateStats.value.find((x) => x.tier === t)!
const testFilter = ref<'all' | 'open' | 'fail'>('all')
const tests = computed(() => [...aiTests, ...veTests].filter(([id]) => testFilter.value === 'all' || (testFilter.value === 'fail' ? q.value[id]?.status === 'fail' : !q.value[id])))
const testStat = computed(() => { const all = [...aiTests, ...veTests]; return { pass: all.filter(([id]) => q.value[id]?.status === 'pass').length, fail: all.filter(([id]) => q.value[id]?.status === 'fail').length, total: all.length } })
const dec = computed(() => Object.values(st.value.decided))
const risk = computed(() => { const esc = dec.value.filter((d) => d.decision === 'escalated').length, dis = dec.value.filter((d) => d.decision === 'dismissed').length; return { esc, dis, n: esc + dis } })
const metrics = computed(() => [
  { name: 'Search success', value: '+9 pts', target: 'Above the keyword-only baseline', sample: true },
  { name: 'Grounding error rate', value: '0', target: 'Zero tolerated for price, availability and ticket status', sample: true },
  { name: 'Fallback rate', value: '2.1%', target: 'Tracked, alert on spikes', sample: true },
  { name: 'Assistant resolution', value: '71%', target: 'Set from the first measured baseline', sample: true },
  { name: 'Cost per AI session', value: '₦38', target: 'Within the usage limits set by the client', sample: true },
  { name: 'Forecast accuracy', value: '68%', target: 'Improves each release', sample: true },
  { name: 'Fraud flags confirmed', value: risk.value.n ? `${Math.round((risk.value.esc / risk.value.n) * 100)}%` : '—', target: risk.value.n ? `${risk.value.esc} confirmed, ${risk.value.dis} dismissed by reviewers` : 'Appears after reviewers decide flags in Risk', sample: false },
])
</script>

<template>
  <div class="max-w-4xl space-y-10">
    <header><h2 class="font-display text-3xl font-bold tracking-tight">Quality and gates</h2><p class="mt-1 text-mute">A tier moves forward only when its gate is met. If a later tier isn't ready, live ticketing is unaffected.</p></header>
    <p v-if="!canAct" class="rounded-2xl bg-grp p-3.5 text-sm text-mute" role="status">Your role can view quality but not mark checks.</p>

    <section aria-labelledby="m-h"><h3 id="m-h" class="mb-3 px-0.5 font-display text-xl font-bold">Success metrics</h3>
      <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><li v-for="m in metrics" :key="m.name" class="rounded-[18px] bg-grp p-4"><p class="flex items-center justify-between gap-2 text-sm font-semibold text-mute">{{ m.name }}<span v-if="m.sample" class="rounded-full px-2 py-0.5 text-[0.65rem] font-normal ring-1 ring-sep">Sample</span></p><p class="tabular mt-1 font-display text-3xl font-bold">{{ m.value }}</p><p class="mt-1 text-xs text-mute">{{ m.target }}</p></li></ul></section>

    <section aria-labelledby="g-h"><h3 id="g-h" class="mb-3 px-0.5 font-display text-xl font-bold">Release gates</h3>
      <ul class="space-y-2.5"><li v-for="g in gates" :key="g.tier" class="overflow-hidden rounded-[18px] bg-grp">
        <button type="button" class="flex w-full items-center gap-3 px-4 py-3.5 text-left" :aria-expanded="open === g.tier" @click="open = open === g.tier ? null : g.tier">
          <span class="grid h-9 w-9 place-items-center rounded-[10px] text-sm font-bold" :class="stat(g.tier).ready ? 'bg-ok text-white' : stat(g.tier).fail ? 'bg-bad text-white' : 'bg-surface ring-1 ring-sep'">{{ g.tier }}</span>
          <span class="min-w-0 flex-1"><span class="block font-semibold">{{ g.theme }}</span><span class="block text-sm text-mute">{{ stat(g.tier).pass }} of {{ stat(g.tier).total }} passed<template v-if="stat(g.tier).fail"> · {{ stat(g.tier).fail }} failed</template></span></span>
          <span class="hidden h-2 w-24 overflow-hidden rounded-full bg-sep sm:block" aria-hidden="true"><span class="block h-full rounded-full bg-ok transition-[width] duration-700" :style="{ width: (stat(g.tier).pass / stat(g.tier).total) * 100 + '%' }" /></span>
          <ChevronDown class="h-4 w-4 text-mute transition-transform" :class="open === g.tier ? 'rotate-180' : ''" aria-hidden /></button>
        <div class="grid transition-[grid-template-rows] duration-300 ease-expo" :class="open === g.tier ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"><div class="overflow-hidden" :inert="open !== g.tier"><ul class="divide-y divide-sep border-t border-sep">
          <li v-for="i in g.items" :key="i.id" class="flex flex-wrap items-center gap-3 px-4 py-3"><p class="min-w-0 flex-1 text-sm">{{ i.text }}</p>
            <div class="flex gap-1.5"><button type="button" class="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40" :class="q[i.id]?.status === 'pass' ? 'bg-ok text-white' : 'bg-surface ring-1 ring-sep hover:bg-tint'" :disabled="!canAct" :aria-pressed="q[i.id]?.status === 'pass'" @click="mark(i.id, i.text, 'pass')"><Check class="h-3 w-3" aria-hidden /> Pass</button><button type="button" class="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40" :class="q[i.id]?.status === 'fail' ? 'bg-bad text-white' : 'bg-surface ring-1 ring-sep hover:bg-tint'" :disabled="!canAct" :aria-pressed="q[i.id]?.status === 'fail'" @click="mark(i.id, i.text, 'fail')"><X class="h-3 w-3" aria-hidden /> Fail</button></div></li></ul></div></div>
      </li></ul></section>

    <section aria-labelledby="t-h"><div class="mb-3 flex flex-wrap items-baseline justify-between gap-3 px-0.5"><h3 id="t-h" class="font-display text-xl font-bold">Acceptance tests <span class="tabular text-mute">{{ testStat.pass }}/{{ testStat.total }} passed</span></h3>
      <div class="inline-flex rounded-full bg-grp p-1" role="group" aria-label="Filter tests"><button v-for="[k, l] in [['all', 'All'], ['open', 'Not run'], ['fail', 'Failed']] as const" :key="k" type="button" :aria-pressed="testFilter === k" class="rounded-full px-3 py-1.5 text-xs font-semibold" :class="testFilter === k ? 'bg-surface shadow-soft' : 'text-mute'" @click="testFilter = k">{{ l }}</button></div></div>
      <ul class="overflow-hidden rounded-[20px] bg-grp"><li v-for="([id, name, rule], i) in tests" :key="id" class="flex flex-wrap items-center gap-3 px-4 py-3" :class="i ? 'border-t border-sep' : ''">
        <div class="min-w-0 flex-1"><p class="text-sm font-semibold"><span class="font-mono text-xs text-mute">{{ id }}</span> {{ name }}</p><p class="text-sm text-mute">{{ rule }}</p></div>
        <div class="flex gap-1.5"><button type="button" class="rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40" :class="q[id]?.status === 'pass' ? 'bg-ok text-white' : 'bg-surface ring-1 ring-sep hover:bg-tint'" :disabled="!canAct" :aria-pressed="q[id]?.status === 'pass'" @click="mark(id, `${id} ${name}`, 'pass')">Pass</button><button type="button" class="rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40" :class="q[id]?.status === 'fail' ? 'bg-bad text-white' : 'bg-surface ring-1 ring-sep hover:bg-tint'" :disabled="!canAct" :aria-pressed="q[id]?.status === 'fail'" @click="mark(id, `${id} ${name}`, 'fail')">Fail</button></div></li>
        <li v-if="!tests.length" class="px-4 py-8 text-center text-sm text-mute">Nothing in this view.</li></ul></section>
  </div>
</template>
