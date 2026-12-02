<script setup lang="ts">
const props = defineProps<{ points: { label: string; value: number }[]; unit?: string }>()
const W = 640, H = 220, PL = 40, PR = 10, PT = 12, PB = 26
const max = computed(() => Math.max(1, ...props.points.map((p) => p.value)))
const x = (i: number) => PL + (i / Math.max(1, props.points.length - 1)) * (W - PL - PR)
const y = (v: number) => PT + (1 - v / max.value) * (H - PT - PB)
const line = computed(() => props.points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' '))
const area = computed(() => `${line.value} L${x(props.points.length - 1).toFixed(1)} ${H - PB} L${PL} ${H - PB} Z`)
const ticks = computed(() => [0, 0.5, 1].map((t) => Math.round(max.value * t)))
const hover = ref<number | null>(null)
const onMove = (e: MouseEvent) => { const r = (e.currentTarget as SVGElement).getBoundingClientRect(); const rel = ((e.clientX - r.left) / r.width) * W; hover.value = Math.max(0, Math.min(props.points.length - 1, Math.round(((rel - PL) / (W - PL - PR)) * (props.points.length - 1)))) }
</script>

<template>
  <figure>
    <svg :viewBox="`0 0 ${W} ${H}`" class="h-auto w-full" role="img" :aria-label="`Line chart, ${points.length} points, peak ${max} ${unit ?? ''}`" @mousemove="onMove" @mouseleave="hover = null">
      <g v-for="t in ticks" :key="t"><line :x1="PL" :x2="W - PR" :y1="y(t)" :y2="y(t)" stroke="var(--sep)" /><text :x="PL - 8" :y="y(t) + 4" text-anchor="end" font-size="11" fill="var(--mute)">{{ t }}</text></g>
      <path :d="area" fill="var(--brand)" fill-opacity=".14" /><path :d="line" fill="none" stroke="var(--brand)" stroke-width="2.5" stroke-linejoin="round" />
      <text :x="PL" :y="H - 6" font-size="11" fill="var(--mute)">{{ points[0]?.label }}</text><text :x="W - PR" :y="H - 6" text-anchor="end" font-size="11" fill="var(--mute)">{{ points[points.length - 1]?.label }}</text>
      <g v-if="hover !== null"><line :x1="x(hover)" :x2="x(hover)" :y1="PT" :y2="H - PB" stroke="var(--ink)" stroke-opacity=".3" /><circle :cx="x(hover)" :cy="y(points[hover]!.value)" r="4.5" fill="var(--brand)" stroke="var(--surface)" stroke-width="2" />
        <g :transform="`translate(${Math.min(W - 120, Math.max(PL, x(hover) - 50))} ${PT})`"><rect width="108" height="40" rx="10" fill="var(--night)" /><text x="10" y="17" font-size="11" fill="#fff" fill-opacity=".7">{{ points[hover]!.label }}</text><text x="10" y="33" font-size="13" font-weight="700" fill="#fff">{{ points[hover]!.value }} {{ unit }}</text></g></g>
    </svg>
  </figure>
</template>
