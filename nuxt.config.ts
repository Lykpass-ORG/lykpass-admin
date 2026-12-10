import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: false,
  modules: ['@nuxt/fonts', '@nuxtjs/color-mode'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      // Set NUXT_PUBLIC_API_BASE to sign in against the API. Leave empty to use the seeded admins in this browser.
      apiBase: '',
    },
  },
  vite: { plugins: [tailwindcss()] },
  colorMode: { preference: 'system', fallback: 'light', dataValue: 'theme', classSuffix: '', storageKey: 'theme', disableTransition: true },
  fonts: {
    families: [
      { name: 'Bricolage Grotesque', provider: 'google', weights: [500, 700, 800] },
      { name: 'Geist', provider: 'google', weights: [400, 500, 600] },
    ],
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Lykpass admin',
      meta: [{ name: 'robots', content: 'noindex' }, { name: 'theme-color', content: '#ff5709' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' }],
    },
  },
})
