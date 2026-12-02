<script setup lang="ts">
import { LogOut, Settings } from 'lucide-vue-next'
defineProps<{ name: string; sub: string; initial: string }>()
const { open, trigger, panel, sheet, style, toggle, close } = usePopover({ minWidth: 260, estHeight: 260 })
const go = (to: string) => { close(); navigateTo(to) }
</script>

<template>
  <div>
    <button ref="trigger" type="button" class="grid h-9 w-9 place-items-center rounded-full bg-brand font-display text-sm font-extrabold text-on-brand ring-2 ring-transparent transition-shadow hover:ring-brand/30" aria-label="Account menu" aria-haspopup="menu" :aria-expanded="open" @click="toggle">{{ initial }}</button>
    <Teleport to="body">
      <Transition name="pop">
        <div v-if="open" class="fixed inset-0 z-[90] sm:pointer-events-none">
          <div v-if="sheet" class="absolute inset-0 bg-night/40" aria-hidden="true" @click="close()" />
          <div ref="panel" role="menu" aria-label="Account" class="pop-panel pointer-events-auto border border-sep bg-surface/95 p-1.5 shadow-lift backdrop-blur-2xl" :class="sheet ? 'absolute inset-x-0 bottom-0 rounded-t-[28px] pb-6' : 'rounded-[18px]'" :style="sheet ? undefined : style">
            <div class="flex items-center gap-3 px-3 pb-3 pt-2.5"><span class="grid h-10 w-10 place-items-center rounded-full bg-brand font-display font-extrabold text-on-brand">{{ initial }}</span><span class="min-w-0"><span class="block truncate text-sm font-semibold">{{ name }}</span><span class="block text-xs text-mute">{{ sub }}</span></span></div>
            <div class="border-t border-sep pt-1.5">
              <button type="button" role="menuitem" class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-tint" @click="go('/admin/settings')"><Settings class="h-4 w-4 text-mute" aria-hidden /> Profile and settings</button>
              <button type="button" role="menuitem" class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-bad hover:bg-bad-tint" @click="close(); signOut()"><LogOut class="h-4 w-4" aria-hidden /> Sign out</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
