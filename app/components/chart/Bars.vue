<script setup lang="ts">
/** Horizontal bars: label, bar, value. Bars grow from zero when they appear. */
const props = defineProps<{ items: { label: string; value: number; display?: string }[]; color?: string; max?: number }>()
const top = computed(() => props.max ?? Math.max(1, ...props.items.map((i) => i.value)))
const shown = ref(false)
onMounted(() => requestAnimationFrame(() => (shown.value = true)))
</script>

<template>
  <ul class="space-y-3" role="list">
    <li v-for="i in items" :key="i.label" class="grid grid-cols-[minmax(5rem,9rem)_1fr_auto] items-center gap-3 text-sm">
      <span class="truncate text-mute" :title="i.label">{{ i.label }}</span>
      <span class="h-3 overflow-hidden rounded-full bg-sep" aria-hidden="true"><span class="block h-full rounded-full transition-[width] duration-1000 ease-expo" :style="{ width: shown ? `${Math.max(2, (i.value / top) * 100)}%` : '0%', background: color ?? 'var(--brand)' }" /></span>
      <span class="tabular min-w-[4.5rem] text-right font-semibold">{{ i.display ?? i.value }}</span>
    </li>
    <li v-if="!items.length" class="text-sm text-mute">No data yet.</li>
  </ul>
</template>
