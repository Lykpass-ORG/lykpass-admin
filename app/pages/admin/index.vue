<script setup lang="ts">
import { events } from '~/data/events'
import { isPublic } from '~/composables/useEventOps'
import { CalendarDays, ChevronRight, Inbox, RotateCcw, ShieldAlert, Siren, Banknote, Ticket, Wallet, Sparkles } from 'lucide-vue-next'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Admin · Lykpass' })
const q = useAdminQueues()
const audit = useAudit()
const flags = useAiFlags()
const ready = ref(false)
onMounted(() => setTimeout(() => (ready.value = true), 250))
const now = new Date()
const hello = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'
const today = new Intl.DateTimeFormat('en-NG', { weekday: 'long', day: 'numeric', month: 'long' }).format(now)
const pub = computed(() => events.filter(isPublic))
const tot = computed(() => ({ gmv: pub.value.reduce((s, e) => s + grossOf(e), 0), sold: pub.value.reduce((s, e) => s + soldOf(e), 0), live: pub.value.filter((e) => !['ended', 'cancelled'].includes(e.status)).length }))
const palette = ['var(--brand)', 'var(--sys-teal)', 'var(--sys-indigo)', 'var(--sys-green)', 'var(--sys-pink)']
const byCity = computed(() => { const m = new Map<string, number>(); for (const e of pub.value) m.set(e.city, (m.get(e.city) ?? 0) + grossOf(e)); const total = Math.max(1, tot.value.gmv); return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([city, g], i) => ({ city, g, pct: (g / total) * 100, color: palette[i % palette.length]! })) })
const queues = computed(() => [
  { name: 'Moderation', n: q.counts.value.moderation, to: '/admin/moderation', icon: ShieldAlert, tone: 'bg-[var(--sys-orange)]', hint: 'Listings AI flagged' },
  { name: 'Refunds', n: q.counts.value.refunds, to: '/admin/refunds', icon: RotateCcw, tone: 'bg-[var(--sys-red)]', hint: 'Only a person approves' },
  { name: 'Payouts', n: q.counts.value.payouts, to: '/admin/payouts', icon: Banknote, tone: 'bg-[var(--sys-green)]', hint: 'After the event' },
  { name: 'Risk', n: q.counts.value.risk, to: '/admin/risk', icon: Siren, tone: 'bg-[var(--sys-indigo)]', hint: 'Shadow mode scores' },
])
const adm = useAdminState()
const toast = useToast()
const resetSamples = () => { adm.value = { decided: {}, friction: {} }; toast.push('Sample queue items restored. Real items and the audit log are untouched.') }
const aiOff = computed(() => Object.entries(flags.value).filter(([, v]) => !v).map(([k]) => k))
</script>

<template>
  <div class="dash">
    <div v-if="!ready" class="space-y-3" aria-busy="true"><div class="skel h-4 w-40 rounded-md" /><div class="skel h-10 w-72 rounded-lg" /><div class="grid grid-cols-2 gap-3 lg:grid-cols-4"><div v-for="i in 4" :key="i" class="skel h-28 rounded-[20px]" /></div><div class="skel h-56 rounded-[20px]" /></div>
    <template v-else>
      <header class="mb-8"><p class="text-[0.8rem] font-semibold uppercase tracking-wide text-mute">{{ today }}</p><h2 class="mt-1 font-display text-[clamp(1.9rem,4vw,2.5rem)] font-bold leading-[1.05] tracking-tight">{{ hello }}</h2><p class="mt-1.5 text-mute">AI scores and sorts. You decide. Figures are sample data in this prototype.</p></header>
      <p v-if="aiOff.length" class="mb-6 flex items-start gap-3 rounded-2xl bg-warn-tint p-4 text-sm text-warn" role="status"><Sparkles class="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> AI is switched off for: {{ aiOff.join(', ') }}. Those features fall back to standard behaviour. <NuxtLink to="/admin/ai" class="font-semibold underline">AI controls</NuxtLink></p>
      <section class="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Summary">
        <OrgStatTile :icon="Wallet" tone="brand" label="GMV" :value="naira(tot.gmv)" footnote="Live listings" :delay="0" />
        <OrgStatTile :icon="Ticket" tone="teal" label="Tickets sold" :value="String(tot.sold)" footnote="Across events" :delay="50" />
        <OrgStatTile :icon="CalendarDays" tone="blue" label="Live events" :value="String(tot.live)" footnote="Public and upcoming" :delay="100" />
        <OrgStatTile :icon="Inbox" tone="indigo" label="Open queue items" :value="String(q.total.value)" footnote="Waiting for a person" :delay="150" />
      </section>
      <section class="mt-10" aria-labelledby="q-h"><div class="mb-3 flex items-baseline justify-between px-0.5"><h2 id="q-h" class="font-display text-[1.3rem] font-bold tracking-tight">Queues</h2><button type="button" class="text-sm font-medium text-brand-ink hover:opacity-70" @click="resetSamples">Reset sample items</button></div>
        <ul class="overflow-hidden rounded-[20px] bg-grp"><li v-for="(x, i) in queues" :key="x.name" :class="i ? 'border-t border-sep' : ''"><NuxtLink :to="x.to" class="group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-tint/70"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-white" :class="x.tone"><component :is="x.icon" class="h-[1.1rem] w-[1.1rem]" aria-hidden /></span><span class="min-w-0 flex-1"><span class="block font-semibold">{{ x.name }}</span><span class="block text-sm text-mute">{{ x.hint }}</span></span><span class="tabular rounded-full px-2.5 py-1 text-sm font-bold" :class="x.n ? 'bg-brand text-on-brand' : 'bg-line text-mute'">{{ x.n }}</span><ChevronRight class="h-4 w-4 text-mute transition-transform group-hover:translate-x-0.5" aria-hidden /></NuxtLink></li></ul>
      </section>
      <section class="mt-10 grid gap-3 xl:grid-cols-2">
        <div class="rounded-[20px] bg-grp p-5 sm:p-6"><h2 class="font-display text-[1.15rem] font-bold">GMV by city</h2>
          <div class="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full bg-sep" role="img" :aria-label="`GMV by city: ${byCity.map((c) => `${c.city} ${naira(c.g)}`).join(', ')}`"><div v-for="c in byCity" :key="c.city" class="h-full first:rounded-l-full last:rounded-r-full" :style="{ width: c.pct + '%', background: c.color }" /></div>
          <ul class="mt-4 space-y-2.5 text-[0.9rem]"><li v-for="c in byCity" :key="c.city" class="flex items-center gap-2.5"><span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ background: c.color }" /><span class="flex-1">{{ c.city }}</span><span class="tabular font-semibold">{{ naira(c.g) }}</span><span class="tabular w-10 text-right text-mute">{{ Math.round(c.pct) }}%</span></li></ul></div>
        <div class="rounded-[20px] bg-grp p-5 sm:p-6"><div class="flex items-baseline justify-between"><h2 class="font-display text-[1.15rem] font-bold">Recent decisions</h2><NuxtLink to="/admin/audit" class="text-sm font-medium text-brand-ink hover:opacity-70">Audit log</NuxtLink></div>
          <ul v-if="audit.length" class="mt-3 divide-y divide-sep text-sm"><li v-for="a in audit.slice(0, 5)" :key="a.id" class="py-2.5"><p class="font-semibold">{{ a.action }}</p><p class="truncate text-mute">{{ a.subject }} · {{ fmtTime(a.at) }}</p></li></ul>
          <p v-else class="mt-3 text-sm text-mute">Nothing decided yet. Every approval, rejection and override you make is recorded here.</p></div>
      </section>
    </template>
  </div>
</template>
