export default defineNuxtRouteMiddleware((to) => {
  const user = useAuthUser()
  if (to.path === '/login') return user.value ? navigateTo('/admin') : undefined
  if (!user.value) return navigateTo({ path: '/login', query: to.fullPath === '/' || to.fullPath === '/admin' ? undefined : { next: to.fullPath } })
})
