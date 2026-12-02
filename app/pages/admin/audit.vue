<script setup lang="ts">
import { Search, ScrollText } from 'lucide-vue-next'
definePageMeta({ layout: 'admin' })
useHead({ title: 'Audit log · Admin · Lykpass' })
const audit = useAudit()
const q = ref('')
const actor = ref('all')
const actors = computed(() => [{ value: 'all', label: 'All actors' }, ...[...new Set(audit.value.map((a) => a.actor))].map((a) => ({ value: a, label: a }))])
const rows = computed(() => audit.value.filter((a) => (actor.value === 'all' || a.actor === actor.value) && (!q.value.trim() || `${a.action} ${a.subject} ${a.detail ?? ''}`.toLowerCase().includes(q.value.trim().toLowerCase()))))
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <header><h2 class="font-display text-3xl font-bold tracking-tight">Audit log</h2><p class="mt-1 text-mute">Every decision and override is recorded: who, what, and why. The log is append-only.</p></header>
    <div class="grid gap-3 sm:grid-cols-[1fr_14rem]"><div class="relative"><Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden /><label for="au-q" class="sr-only">Search the log</label><input id="au-q" v-model="q" type="search" autocomplete="off" placeholder="Search actions, subjects and notes" class="field-bare w-full rounded-[14px] bg-grp py-3 pl-10 pr-4 text-sm" /></div><UiAppSelect v-model="actor" :options="actors" label="Actor" size="sm" /></div>
    <ul v-if="rows.length" class="overflow-hidden rounded-[20px] bg-grp"><li v-for="(a, i) in rows" :key="a.id" class="flex flex-wrap items-start gap-x-4 gap-y-1 px-4 py-3.5" :class="i ? 'border-t border-sep' : ''"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-surface text-brand-ink ring-1 ring-sep"><ScrollText class="h-4 w-4" aria-hidden /></span><div class="min-w-0 flex-1"><p class="font-semibold">{{ a.action }}</p><p class="text-sm text-mute">{{ a.subject }}</p><p v-if="a.detail" class="mt-0.5 text-sm text-ink-2">{{ a.detail }}</p></div><p class="tabular shrink-0 text-xs text-mute">{{ a.actor }} · {{ fmtDate(a.at) }} {{ fmtTime(a.at) }}</p></li></ul>
    <p v-else class="rounded-[20px] bg-grp p-8 text-center text-sm text-mute">{{ audit.length ? 'Nothing matches your search.' : 'No decisions recorded yet. Approve, reject or switch something in another page and it shows up here.' }}</p>
  </div>
</template>
