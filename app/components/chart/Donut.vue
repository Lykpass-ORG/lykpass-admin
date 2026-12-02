<script setup lang="ts">
const props = withDefaults(defineProps<{ items: { label: string; value: number; display?: string }[]; center?: string; sub?: string; size?: number }>(), { size: 168 })
const palette = ['var(--brand)', 'var(--sys-teal)', 'var(--sys-indigo)', 'var(--sys-green)', 'var(--sys-pink)', 'var(--sys-yellow)', 'var(--mute)']
const total = computed(() => props.items.reduce((s, i) => s + i.value, 0) || 1)
const r = 52, c = 2 * Math.PI * r
const arcs = computed(() => { let acc = 0; return props.items.map((i, k) => { const len = (i.value / total.value) * c; const a = { ...i, len, off: -acc, color: palette[k % palette.length]! }; acc += len; return a }) })
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <div class="relative shrink-0" :style="{ width: size + 'px', height: size + 'px' }">
      <svg viewBox="0 0 140 140" class="-rotate-90" role="img" :aria-label="`${center ?? ''} ${items.map((i) => `${i.label} ${i.display ?? i.value}`).join(', ')}`">
        <circle cx="70" cy="70" :r="r" fill="none" stroke="var(--sep)" stroke-width="16" />
        <circle v-for="a in arcs" :key="a.label" cx="70" cy="70" :r="r" fill="none" :stroke="a.color" stroke-width="16" :stroke-dasharray="`${Math.max(0, a.len - 2)} ${c}`" :stroke-dashoffset="a.off" class="transition-[stroke-dasharray] duration-1000 ease-expo" />
      </svg>
      <div class="absolute inset-0 grid place-items-center text-center"><div><p class="tabular font-display text-xl font-bold leading-tight">{{ center }}</p><p v-if="sub" class="text-xs text-mute">{{ sub }}</p></div></div>
    </div>
    <ul class="min-w-[10rem] flex-1 space-y-2 text-sm"><li v-for="a in arcs" :key="a.label" class="flex items-center gap-2.5"><span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ background: a.color }" /><span class="min-w-0 flex-1 truncate text-mute">{{ a.label }}</span><span class="tabular font-semibold">{{ a.display ?? a.value }}</span></li></ul>
  </div>
</template>
