<script setup lang="ts">
import { CornerDownLeft, Megaphone, Radio, Search, Users, LayoutDashboard } from 'lucide-vue-next'
import type { Component } from 'vue'
const open = defineModel<boolean>({ required: true })
const router = useRouter()
const boronOpen = useBoronOpen()
const pending = useBoronPending()
const q = ref('')
const active = ref(0)
const panel = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
useFocusTrap(panel, open)
interface Item { id: string; label: string; hint?: string; icon: Component; group: string; run: () => void }
const go = (to: string) => () => { router.push(to) }
const items0: Item[] = [
  { id: 'a-dash', label: 'Dashboard', icon: LayoutDashboard, group: 'Pages', run: go('/admin') },
  { id: 'a-mod', label: 'Moderation queue', icon: Megaphone, group: 'Queues', run: go('/admin/moderation') },
  { id: 'a-ref', label: 'Refund requests', icon: Users, group: 'Queues', run: go('/admin/refunds') },
  { id: 'a-pay', label: 'Payout requests', icon: Radio, group: 'Queues', run: go('/admin/payouts') },
  { id: 'a-risk', label: 'Risk queue', icon: Search, group: 'Queues', run: go('/admin/risk') },
  { id: 'a-ana', label: 'Analytics', icon: Search, group: 'Pages', run: go('/admin/analytics') },
  { id: 'a-ai', label: 'AI controls and kill switches', icon: Search, group: 'Platform', run: go('/admin/ai') },
  { id: 'a-aud', label: 'Audit log', icon: Search, group: 'Platform', run: go('/admin/audit') },
]
const items = computed<Item[]>(() => {
  const s = q.value.trim().toLowerCase()
  const hits = items0.filter((i) => !s || i.label.toLowerCase().includes(s) || i.hint?.toLowerCase().includes(s))
  if (s.length >= 2) hits.push({ id: 'ask', label: `Ask the analyst: “${q.value.trim()}”`, hint: 'Answers from approved reporting views', icon: Search, group: 'Analyst', run: () => { pending.value = q.value.trim(); boronOpen.value = true } })
  return hits
})
watch(items, () => (active.value = 0))
watch(open, (v) => { if (v) { q.value = ''; active.value = 0 } })
const choose = (i: Item | undefined) => { if (!i) return; open.value = false; i.run() }
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); active.value = Math.min(items.value.length - 1, active.value + 1) }
  else if (e.key === 'ArrowUp') { e.preventDefault(); active.value = Math.max(0, active.value - 1) }
  else if (e.key === 'Enter') { e.preventDefault(); choose(items.value[active.value]) }
  else if (e.key === 'Escape') { e.stopPropagation(); open.value = false }
  nextTick(() => panel.value?.querySelector('[data-on=true]')?.scrollIntoView({ block: 'nearest' }))
}
const groups = computed(() => { const m = new Map<string, { item: Item; i: number }[]>(); items.value.forEach((item, i) => m.set(item.group, [...(m.get(item.group) ?? []), { item, i }])); return [...m.entries()] })
</script>

<template>
  <Teleport to="body">
    <Transition name="pop">
      <div v-if="open" class="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search and actions">
        <div class="absolute inset-0 bg-night/40 backdrop-blur-[2px]" aria-hidden="true" @click="open = false" />
        <div ref="panel" class="pop-panel relative w-full max-w-xl overflow-hidden rounded-[22px] border border-sep bg-surface/95 shadow-lift backdrop-blur-2xl" @keydown="onKey">
          <div class="flex items-center gap-3 border-b border-sep px-4"><Search class="h-5 w-5 shrink-0 text-mute" aria-hidden /><label for="cp-in" class="sr-only">Search pages and actions, or ask the analyst</label><input id="cp-in" ref="input" v-model="q" data-autofocus type="text" autocomplete="off" placeholder="Search pages, actions, or ask the analyst" class="field-bare w-full bg-transparent py-4 text-base" /><kbd class="shrink-0 rounded-md bg-tint px-1.5 py-0.5 text-[0.7rem] font-semibold text-mute">esc</kbd></div>
          <div class="max-h-[50vh] overflow-y-auto p-2" role="listbox">
            <p v-if="!items.length" class="px-3 py-8 text-center text-sm text-mute">Nothing matches. Type a question to ask the analyst.</p>
            <div v-for="[g, list] in groups" :key="g" class="pb-1">
              <p class="px-3 pb-1 pt-2 text-xs font-semibold text-mute">{{ g }}</p>
              <button v-for="{ item, i } in list" :key="item.id" type="button" role="option" :aria-selected="i === active" :data-on="i === active" class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors" :class="i === active ? 'bg-brand text-on-brand' : 'hover:bg-tint'" @mouseenter="active = i" @click="choose(item)">
                <component :is="item.icon" class="h-[1.1rem] w-[1.1rem] shrink-0" :class="i === active ? '' : 'text-brand-ink'" aria-hidden /><span class="min-w-0 flex-1"><span class="block truncate text-[0.95rem] font-medium">{{ item.label }}</span><span v-if="item.hint" class="block truncate text-xs" :class="i === active ? 'text-on-brand/70' : 'text-mute'">{{ item.hint }}</span></span><CornerDownLeft v-if="i === active" class="h-4 w-4 shrink-0 opacity-70" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
