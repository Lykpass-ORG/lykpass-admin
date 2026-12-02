<script setup lang="ts">
import { Ban, ChevronDown } from 'lucide-vue-next'
import type { AnalystAnswer } from '~/composables/useAdmin'
defineProps<{ a: AnalystAnswer }>()
// The query is kept for verification but never shown unless the admin asks for it.
const showQuery = ref(false)
</script>

<template>
  <div>
    <p v-if="a.restricted" class="flex items-start gap-2 rounded-2xl bg-bad-tint p-3 text-sm text-bad"><Ban class="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {{ a.text }}</p>
    <p v-else>{{ a.text }}</p>
    <div v-if="a.chart" class="mt-4 rounded-2xl bg-surface p-4 ring-1 ring-sep">
      <ChartDonut v-if="a.chart.kind === 'donut'" :items="a.chart.items" :center="a.chart.center" :sub="a.chart.sub" />
      <ChartBars v-else :items="a.chart.items" />
    </div>
    <div v-if="a.columns && a.rows" class="mt-3 overflow-x-auto rounded-xl bg-surface ring-1 ring-sep">
      <table class="w-full text-left text-sm"><thead><tr class="border-b border-sep text-xs text-mute"><th v-for="c in a.columns" :key="c" class="whitespace-nowrap px-3 py-2 font-semibold">{{ c }}</th></tr></thead>
        <tbody><tr v-for="(r, i) in a.rows" :key="i" class="border-b border-sep last:border-0"><td v-for="(c, j) in r" :key="j" class="tabular whitespace-nowrap px-3 py-2">{{ c }}</td></tr><tr v-if="!a.rows.length"><td :colspan="a.columns.length" class="px-3 py-4 text-center text-mute">No rows</td></tr></tbody></table>
    </div>
    <p v-if="a.note" class="mt-2 text-xs text-mute">{{ a.note }}</p>
    <template v-if="a.query">
      <button type="button" class="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-mute hover:text-ink" :aria-expanded="showQuery" @click="showQuery = !showQuery">How was this calculated?<ChevronDown class="h-3.5 w-3.5 transition-transform" :class="showQuery ? 'rotate-180' : ''" aria-hidden /></button>
      <pre v-if="showQuery" class="mt-2 overflow-x-auto rounded-xl bg-night p-3 text-xs leading-relaxed text-mute-on-ink"><code>{{ a.query }}</code></pre>
    </template>
  </div>
</template>
