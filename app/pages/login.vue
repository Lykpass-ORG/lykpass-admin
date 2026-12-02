<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'Sign in · Lykpass admin' })
const route = useRoute()
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)
const submit = async () => {
  error.value = ''
  if (!email.value.trim() || !password.value) { error.value = 'Enter your email and password.'; return }
  busy.value = true
  const res = await signIn(email.value, password.value)
  busy.value = false
  if (!res.ok) { error.value = res.error; return }
  const next = typeof route.query.next === 'string' && route.query.next.startsWith('/admin') ? route.query.next : '/admin'
  await navigateTo(next)
}
const inputCls = 'mt-1.5 w-full rounded-[14px] border border-line bg-paper px-4 py-3 focus:border-brand focus:outline-none'
</script>

<template>
  <div>
    <div class="flex items-center gap-2"><BrandLogo /><span class="rounded-full bg-night px-2 py-0.5 text-[0.65rem] font-semibold text-white">Admin</span></div>
    <h1 class="mt-8 font-display text-3xl font-bold tracking-tight">Sign in</h1>
    <form class="mt-6 space-y-4" novalidate @submit.prevent="submit">
      <div><label for="li-e" class="text-sm font-semibold">Email</label><input id="li-e" v-model="email" type="email" autocomplete="username" data-autofocus :class="inputCls" /></div>
      <div><label for="li-p" class="text-sm font-semibold">Password</label><input id="li-p" v-model="password" type="password" autocomplete="current-password" :class="inputCls" /></div>
      <p v-if="error" class="text-sm text-bad" role="alert">{{ error }}</p>
      <UiAppButton type="submit" size="lg" block :disabled="busy">Sign in</UiAppButton>
    </form>
  </div>
</template>
