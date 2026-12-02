<script setup lang="ts">
import { Info } from 'lucide-vue-next'
definePageMeta({ layout: 'admin' })
useHead({ title: 'AI controls · Admin · Lykpass' })
const flags = useAiFlags()
const guard = useAdminGuard()
const stepUp = useStepUp('admin')
const toast = useToast()
type Key = 'search' | 'support' | 'organizer' | 'personalization'
const features: { key: Key; name: string; desc: string; fallback: string; used: number; limit: number }[] = [
  { key: 'search', name: 'Conversational search', desc: 'Plain-language and semantic event search, with "why this event" reasons.', fallback: 'Standard keyword and filter search, with no loss of access to events.', used: 62, limit: 100 },
  { key: 'support', name: 'Support assistant', desc: 'Answers order, transfer and refund questions from the buyer\'s own records.', fallback: 'FAQ guide and chat with a human agent.', used: 38, limit: 100 },
  { key: 'organizer', name: 'Organizer co-pilot and analyst', desc: 'Boron for organizers, and the analyst for admins.', fallback: 'Dashboards, forecasts and manual tools work as normal.', used: 24, limit: 100 },
  { key: 'personalization', name: 'Personalized feed', desc: 'Interest-based picks for people who consented.', fallback: 'Everyone sees the same, non-personalized feed.', used: 17, limit: 100 },
]
const dlg = ref(false)
const pending = ref<Key | null>(null)
const askOff = (k: Key) => { if (!guard('ai')) return; pending.value = k; dlg.value = true }
const turnOff = (note: string) => { const k = pending.value; if (!k) return; flags.value[k] = false; logAudit('Switched AI feature off', features.find((f) => f.key === k)!.name, note || 'Kill switch'); toast.push('Switched off. It takes effect for everyone straight away, no redeploy.', { tone: 'warn' }) }
const turnOn = (k: Key) => { if (!guard('ai')) return; flags.value[k] = true; logAudit('Switched AI feature on', features.find((f) => f.key === k)!.name); toast.push('Switched on.') }
const tone = (n: number) => (n >= 90 ? 'var(--sys-red)' : n >= 70 ? 'var(--sys-orange)' : 'var(--sys-green)')
</script>

<template>
  <div class="max-w-4xl space-y-8">
    <header><h2 class="font-display text-3xl font-bold tracking-tight">AI controls</h2><p class="mt-1 text-mute">Switch any AI feature off instantly. Ticketing, search and support keep working without it.</p></header>
    <ul class="space-y-3">
      <li v-for="f in features" :key="f.key" class="rounded-[20px] bg-grp p-5">
        <div class="flex items-start justify-between gap-4"><div class="min-w-0"><p class="flex items-center gap-2 font-semibold">{{ f.name }}<span class="rounded-full px-2.5 py-0.5 text-xs font-semibold" :class="flags[f.key] ? 'bg-ok-tint text-ok' : 'bg-warn-tint text-warn'">{{ flags[f.key] ? 'On' : 'Off' }}</span></p><p class="mt-1 text-sm text-mute">{{ f.desc }}</p><p class="mt-1 text-sm"><span class="font-semibold">When off:</span> <span class="text-mute">{{ f.fallback }}</span></p></div>
          <button type="button" role="switch" :aria-checked="flags[f.key]" :aria-label="`${f.name} kill switch`" class="relative h-8 w-[3.25rem] shrink-0 rounded-full transition-colors duration-300" :class="flags[f.key] ? 'bg-ok' : 'bg-line'" @click="flags[f.key] ? askOff(f.key) : turnOn(f.key)"><span class="absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow transition-transform duration-300 ease-expo" :class="flags[f.key] ? 'translate-x-5' : ''" /></button></div>
        <div class="mt-4"><div class="flex justify-between text-xs text-mute"><span>Usage this month (sample)</span><span class="tabular">{{ f.used }}% of limit</span></div><div class="mt-1 h-2 overflow-hidden rounded-full bg-sep"><div class="h-full rounded-full" :style="{ width: f.used + '%', background: tone(f.used) }" /></div></div>
      </li>
    </ul>
    <section class="rounded-[20px] bg-grp p-5" aria-labelledby="deg-h"><h3 id="deg-h" class="flex items-center gap-2 font-display text-lg font-bold"><Info class="h-4 w-4 text-brand-ink" aria-hidden /> When usage limits near</h3>
      <ol class="mt-3 list-decimal space-y-1 pl-5 text-sm text-mute"><li>Tighten caching</li><li>Shorten responses</li><li>Use a lighter model</li><li>Disable the lowest-value feature</li><li>Fall back to deterministic search and tools</li></ol><p class="mt-3 text-sm text-mute">Users always keep standard search and ticketing.</p></section>
    <OrgDecisionDialog v-model="dlg" title="Switch this AI feature off?" body="It stops for everyone right away and the standard fallback takes over. You can switch it back on at any time." confirm="Switch off" danger note-label="Why?" @confirm="turnOff" />
  </div>
</template>
