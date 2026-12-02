<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'
/** One compact queue row. Header shows who and what; details fold open; actions stay in reach. */
const props = defineProps<{ title: string; meta?: string; image?: string; selectable?: boolean; selected?: boolean; open?: boolean }>()
const emit = defineEmits<{ 'update:selected': [boolean] }>()
const expanded = ref(!!props.open)
</script>

<template>
  <li class="overflow-hidden rounded-[18px] bg-grp transition-shadow" :class="expanded ? 'shadow-soft' : ''">
    <div class="flex items-center gap-3 px-3 py-3 sm:px-4">
      <input v-if="selectable" type="checkbox" class="h-5 w-5 shrink-0 accent-[var(--brand)]" :checked="selected" :aria-label="`Select ${title}`" @change="emit('update:selected', ($event.target as HTMLInputElement).checked)" />
      <button type="button" class="flex min-w-0 flex-1 items-center gap-3 text-left" :aria-expanded="expanded" @click="expanded = !expanded">
        <img v-if="image" :src="image" alt="" class="hidden h-11 w-11 shrink-0 rounded-xl object-cover sm:block" />
        <span class="min-w-0 flex-1"><span class="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold"><span class="truncate">{{ title }}</span><slot name="badges" /></span><span v-if="meta" class="block truncate text-sm text-mute">{{ meta }}</span></span>
        <ChevronDown class="h-4 w-4 shrink-0 text-mute transition-transform duration-300" :class="expanded ? 'rotate-180' : ''" aria-hidden />
      </button>
      <div class="hidden shrink-0 gap-2 md:flex"><slot name="actions" /></div>
    </div>
    <div class="grid transition-[grid-template-rows] duration-300 ease-expo" :class="expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'">
      <div class="overflow-hidden" :inert="!expanded"><div class="space-y-3 border-t border-sep px-4 pb-4 pt-3"><slot /><div class="flex flex-wrap gap-2 md:hidden"><slot name="actions" /></div></div></div>
    </div>
  </li>
</template>
