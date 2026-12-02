<script setup lang="ts">
import { ArrowUp, Eraser, X } from 'lucide-vue-next'
import { answerAdmin } from '~/composables/useAdmin'
const emit = defineEmits<{ close: [] }>()
const msgs = useAnalystChat()
const pending = useBoronPending()
const flags = useAiFlags()
const text = ref('')
const busy = ref(false)
const scroller = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const chips = ['GMV by city', 'Group ticket share', 'Events with refund requests', 'Top events', 'How many events are in review?']
const toEnd = () => nextTick(() => scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: 'smooth' }))
const send = (q: string) => {
  const v = q.trim()
  if (!v || busy.value || !flags.value.organizer) return
  msgs.value.push({ id: analystId(), role: 'you', text: v }); text.value = ''; busy.value = true; toEnd()
  setTimeout(() => { const a = answerAdmin(v, events.slice(), useOrders().value); logAudit(a.restricted ? 'Refused analytics query' : 'Analytics query', v, a.restricted ? 'Asked for raw payment data or personal identifiers' : 'Read-only, approved views', 'Analyst'); msgs.value.push({ id: analystId(), role: 'analyst', text: '', answer: a }); busy.value = false; toEnd() }, 600)
}
import { events } from '~/data/events'
onMounted(() => { toEnd(); if (pending.value) { const q = pending.value; pending.value = ''; send(q) } else setTimeout(() => input.value?.focus(), 380) })
</script>

<template>
  <div class="flex h-full min-h-0 flex-col overflow-hidden bg-surface">
    <header class="flex shrink-0 items-center gap-3 px-4 pb-3 pt-4">
      <div class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-tint"><BrandBoron :size="34" :thinking="busy" title="Boron" /></div>
      <div class="min-w-0 flex-1"><h2 class="font-display text-lg font-bold leading-tight">Analyst</h2><p class="text-xs text-mute">Approved views only · queries are logged</p></div>
      <button type="button" class="grid h-9 w-9 place-items-center rounded-full text-mute hover:bg-tint" aria-label="Clear conversation" @click="msgs.splice(1)"><Eraser class="h-4 w-4" aria-hidden /></button>
      <button type="button" class="grid h-9 w-9 place-items-center rounded-full text-mute hover:bg-tint" aria-label="Close analyst" @click="emit('close')"><X class="h-[1.1rem] w-[1.1rem]" aria-hidden /></button>
    </header>
    <div v-if="!flags.organizer" class="mx-4 mb-2 rounded-2xl bg-warn-tint p-3 text-sm text-warn" role="status">The analyst is switched off in AI controls. Reports and queues still work.</div>
    <div ref="scroller" class="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-3" aria-live="polite">
      <div v-for="m in msgs" :key="m.id" class="flex" :class="m.role === 'you' ? 'justify-end' : ''"><div class="dash-in max-w-[94%] rounded-[20px] px-4 py-3 text-[0.9rem] leading-relaxed" :class="m.role === 'you' ? 'rounded-br-md bg-night text-white' : 'min-w-0 rounded-bl-md bg-grp'"><OrgAnalystAnswer v-if="m.answer" :a="m.answer" /><p v-else>{{ m.text }}</p></div></div>
      <div v-if="busy" class="flex"><div class="inline-flex gap-1 rounded-[20px] rounded-bl-md bg-grp px-4 py-3.5"><span v-for="i in 3" :key="i" class="typing-dot h-1.5 w-1.5 rounded-full bg-mute" :style="{ animationDelay: `${i * 0.15}s` }" /></div></div>
    </div>
    <div class="shrink-0 px-3 pb-3">
      <UiCollapse id="analyst-suggestions" title="Suggestions" class="mb-3"><ul class="flex flex-wrap gap-2"><li v-for="c in chips" :key="c"><button type="button" class="rounded-full bg-surface px-3.5 py-2 text-sm font-medium ring-1 ring-line hover:bg-tint-2" @click="send(c)">{{ c }}</button></li></ul></UiCollapse>
      <form class="boron-composer" :data-busy="busy || undefined" @submit.prevent="send(text)"><div class="flex items-center gap-2 p-2 pl-4"><label for="an-in" class="sr-only">Ask the analyst</label><input id="an-in" ref="input" v-model="text" class="field-bare min-w-0 flex-1 bg-transparent py-2.5 text-[0.95rem]" placeholder="Ask about GMV, refunds, tiers…" autocomplete="off" :disabled="!flags.organizer" /><button type="submit" class="grid h-10 w-10 shrink-0 place-items-center rounded-full" :class="text.trim() && !busy ? 'bg-brand text-on-brand' : 'bg-line text-mute'" :disabled="!text.trim() || busy" aria-label="Send"><ArrowUp class="h-4 w-4" aria-hidden /></button></div></form>
    </div>
  </div>
</template>
