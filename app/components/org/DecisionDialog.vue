<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
const props = withDefaults(defineProps<{ title: string; body?: string; confirm: string; danger?: boolean; requireNote?: boolean; noteLabel?: string }>(), { noteLabel: 'Note for the record' })
const emit = defineEmits<{ confirm: [note: string] }>()
const note = ref('')
const touched = ref(false)
const panel = ref<HTMLElement | null>(null)
useFocusTrap(panel, open)
watch(open, (v) => { if (v) { note.value = ''; touched.value = false } })
const go = () => { touched.value = true; if (props.requireNote && note.value.trim().length < 5) return; emit('confirm', note.value.trim()); open.value = false }
</script>

<template>
  <Teleport to="body">
    <Transition name="pop">
      <div v-if="open" class="fixed inset-0 z-[95] grid place-items-end sm:place-items-center sm:p-6" role="alertdialog" aria-modal="true" aria-labelledby="dd-h" @keydown.esc="open = false">
        <div class="absolute inset-0 bg-night/50 backdrop-blur-sm" aria-hidden="true" @click="open = false" />
        <div ref="panel" class="pop-panel relative w-full max-w-md rounded-t-[28px] bg-surface p-6 shadow-lift sm:rounded-[28px]" tabindex="-1">
          <h2 id="dd-h" class="font-display text-2xl font-bold" :class="danger ? 'text-bad' : ''">{{ title }}</h2>
          <p v-if="body" class="mt-2 text-sm text-mute">{{ body }}</p>
          <label for="dd-n" class="mt-4 block text-sm font-semibold">{{ noteLabel }}<span v-if="!requireNote" class="font-normal text-mute"> (optional)</span></label>
          <textarea id="dd-n" v-model="note" data-autofocus rows="3" class="mt-1.5 w-full rounded-[14px] border border-line bg-paper px-4 py-3 focus:border-brand focus:outline-none" />
          <p v-if="touched && requireNote && note.trim().length < 5" class="mt-1 text-sm text-bad" role="alert">Add a short reason. It goes in the audit log and, where relevant, to the person affected.</p>
          <div class="mt-5 flex gap-3"><UiAppButton variant="soft" block @click="open = false">Cancel</UiAppButton><UiAppButton block :class="danger ? '!bg-bad !text-white' : ''" @click="go">{{ confirm }}</UiAppButton></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
