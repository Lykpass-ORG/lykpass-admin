<script setup lang="ts">
import { events } from '~/data/events'
import { answerAdmin, salesTrend, type AnalystAnswer } from '~/composables/useAdmin'
import { isPublic } from '~/composables/useEventOps'
import { ArrowUp, Percent, ReceiptText, Ticket, Users, Wallet } from 'lucide-vue-next'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Analytics · Admin · Lykpass' })
const orders = useOrders()
const flags = useAiFlags()
const guard = useAdminGuard()
const range = ref(28)
const ranges = [{ value: 7, label: 'Last 7 days' }, { value: 28, label: 'Last 28 days' }, { value: 90, label: 'Last 90 days' }]
const pub = computed(() => events.filter(isPublic))
const sold = (e: (typeof events)[number]) => e.tiers.reduce((s, x) => s + x.capacity - x.remaining, 0)
const gmv = (e: (typeof events)[number]) => e.tiers.reduce((s, x) => s + (x.capacity - x.remaining) * x.price, 0)
const tot = computed(() => {
  const g = pub.value.reduce((s, e) => s + gmv(e), 0), n = pub.value.reduce((s, e) => s + sold(e), 0)
  const grp = pub.value.reduce((s, e) => s + e.tiers.filter((t) => t.groupSize > 1).reduce((a, t) => a + t.capacity - t.remaining, 0), 0)
  const refunds = orders.value.filter((o) => o.status !== 'paid').length
  return { g, n, avg: n ? Math.round(g / n) : 0, grp: n ? Math.round((grp / n) * 100) : 0, refundRate: orders.value.length ? Math.round((refunds / orders.value.length) * 100) : 0 }
})
const trend = computed(() => salesTrend(range.value, Math.round(tot.value.n * (range.value / 90 > 1 ? 1 : Math.min(1, 0.35 + range.value / 90)))))
const group = (key: (e: (typeof events)[number]) => string) => { const m = new Map<string, number>(); for (const e of pub.value) m.set(key(e), (m.get(key(e)) ?? 0) + gmv(e)); return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value, display: naira(value) })) }
const byCity = computed(() => group((e) => e.city))
const byCat = computed(() => group((e) => e.category))
const tierMix = computed(() => { const m = new Map<string, number>(); for (const e of pub.value) for (const t of e.tiers) { const k = t.groupSize > 1 ? 'Group tickets' : t.preset === 'vip' ? 'VIP' : 'Individual'; m.set(k, (m.get(k) ?? 0) + t.capacity - t.remaining) } return [...m.entries()].map(([label, value]) => ({ label, value })) })
const top = computed(() => [...pub.value].sort((a, b) => sold(b) - sold(a)).slice(0, 6).map((e) => ({ label: e.title, value: sold(e), display: String(sold(e)) })))

const text = ref('')
const busy = ref(false)
const history = ref<{ q: string; a: AnalystAnswer }[]>([])
const chips = ['GMV by category', 'Group ticket share', 'Events with refund requests', 'Top events', 'GMV by organizer']
const ask = (q: string) => { const v = q.trim(); if (!v || busy.value || !flags.value.organizer) return; text.value = ''; busy.value = true; setTimeout(() => { const a = answerAdmin(v, events.slice(), orders.value); history.value.unshift({ q: v, a }); busy.value = false; logAudit(a.restricted ? 'Refused analytics query' : 'Analytics query', v, a.restricted ? 'Asked for raw payment data or personal identifiers' : 'Read-only, approved views', 'Analyst') }, 550) }
</script>

<template>
  <div class="max-w-5xl space-y-8">
    <header class="flex flex-wrap items-end justify-between gap-4"><div><h2 class="font-display text-3xl font-bold tracking-tight">Analytics</h2><p class="mt-1 text-mute">Live listings only. Sample figures in this prototype.</p></div><div class="w-48"><UiAppSelect v-model="range" :options="ranges" label="Time range" size="sm" /></div></header>

    <section class="grid grid-cols-2 gap-3 lg:grid-cols-5" aria-label="Key figures">
      <OrgStatTile :icon="Wallet" tone="brand" label="GMV" :value="naira(tot.g)" :delay="0" />
      <OrgStatTile :icon="Ticket" tone="teal" label="Tickets" :value="String(tot.n)" :delay="40" />
      <OrgStatTile :icon="ReceiptText" tone="blue" label="Avg ticket" :value="naira(tot.avg)" :delay="80" />
      <OrgStatTile :icon="Users" tone="indigo" label="Group share" :value="`${tot.grp}%`" :delay="120" />
      <OrgStatTile :icon="Percent" tone="red" label="Refund rate" :value="orders.length < 5 ? '—' : `${tot.refundRate}%`" :footnote="orders.length < 5 ? 'Needs 5+ orders to mean anything' : 'Of orders on this device'" :delay="160" />
    </section>

    <section class="rounded-[20px] bg-grp p-5 sm:p-6" aria-labelledby="tr-h"><div class="flex items-baseline justify-between gap-2"><h3 id="tr-h" class="font-display text-xl font-bold">Tickets sold per day</h3><span class="rounded-full px-2 py-0.5 text-xs text-mute ring-1 ring-sep">Sample trend</span></div><div class="mt-3"><ChartLine :points="trend" unit="tickets" /></div></section>

    <div class="grid gap-3 lg:grid-cols-2">
      <section class="rounded-[20px] bg-grp p-5 sm:p-6" aria-labelledby="c-h"><h3 id="c-h" class="font-display text-xl font-bold">GMV by city</h3><div class="mt-4"><ChartBars :items="byCity" /></div></section>
      <section class="rounded-[20px] bg-grp p-5 sm:p-6" aria-labelledby="k-h"><h3 id="k-h" class="font-display text-xl font-bold">GMV by category</h3><div class="mt-4"><ChartDonut :items="byCat" :center="naira(tot.g)" sub="GMV" /></div></section>
      <section class="rounded-[20px] bg-grp p-5 sm:p-6" aria-labelledby="t-h"><h3 id="t-h" class="font-display text-xl font-bold">Ticket mix</h3><div class="mt-4"><ChartDonut :items="tierMix" :center="String(tot.n)" sub="tickets" /></div></section>
      <section class="rounded-[20px] bg-grp p-5 sm:p-6" aria-labelledby="e-h"><h3 id="e-h" class="font-display text-xl font-bold">Top events</h3><div class="mt-4"><ChartBars :items="top" color="var(--sys-teal)" /></div></section>
    </div>

    <section aria-labelledby="ask-h" class="space-y-4"><div><h3 id="ask-h" class="font-display text-xl font-bold">Ask a question</h3><p class="text-sm text-mute">Plain language, read-only, approved views. Raw payment data and personal details are refused.</p></div>
      <p v-if="!flags.organizer" class="rounded-2xl bg-warn-tint p-4 text-sm text-warn" role="status">The analyst is switched off in AI controls.</p>
      <form class="boron-composer" :data-busy="busy || undefined" @submit.prevent="ask(text)"><div class="flex items-center gap-2 p-2 pl-5"><label for="an" class="sr-only">Ask a question</label><input id="an" v-model="text" class="field-bare min-w-0 flex-1 bg-transparent py-3 text-base" placeholder="e.g. GMV by category" autocomplete="off" :disabled="!flags.organizer" /><button type="submit" class="grid h-11 w-11 shrink-0 place-items-center rounded-full" :class="text.trim() && !busy ? 'bg-brand text-on-brand' : 'bg-line text-mute'" :disabled="!text.trim() || busy" aria-label="Ask"><ArrowUp class="h-5 w-5" aria-hidden /></button></div></form>
      <UiCollapse id="analytics-suggestions" title="Suggested questions" ai><ul class="flex flex-wrap gap-2"><li v-for="c in chips" :key="c"><button type="button" class="rounded-full bg-surface px-3.5 py-2 text-sm font-medium ring-1 ring-line hover:bg-tint-2" @click="ask(c)">{{ c }}</button></li></ul></UiCollapse>
      <p v-if="busy" class="flex items-center gap-2 text-sm text-mute"><BrandBoron :size="22" thinking /> Working on it…</p>
      <ul class="space-y-3"><li v-for="(h, i) in history" :key="i + h.q" class="dash-in rounded-[20px] bg-grp p-5"><p class="mb-2 text-sm font-semibold text-mute">{{ h.q }}</p><OrgAnalystAnswer :a="h.a" /></li></ul>
    </section>
  </div>
</template>
