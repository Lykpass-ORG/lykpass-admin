import { events } from '~/data/events'

/** Prototype persistence: keeps admin state in this browser so a refresh doesn't lose it. */
export default defineNuxtPlugin(() => {
  const load = <T>(key: string): T | null => {
    try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : null } catch { return null }
  }
  const save = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* private mode */ } }

  const orders = useOrders()
  const o = load<typeof orders.value>('lyk-orders')
  if (o) orders.value = o.filter((x) => Array.isArray((x as { attendees?: unknown }).attendees))
  watch(orders, (v) => save('lyk-orders', v), { deep: true })

  // Moderation decisions and other event edits are stored as patches and replayed onto the catalogue.
  const org = useOrganizer()
  const og = load<typeof org.value>('lyk-org')
  if (og) {
    const base = org.value
    org.value = { ...base, published: og.published ?? [], patches: og.patches ?? {}, tierEdits: og.tierEdits ?? {}, payouts: og.payouts ?? {}, payoutAccount: og.payoutAccount ?? 'none' }
    for (const ev of org.value.published) if (!events.some((x) => x.slug === ev.slug)) events.push(ev)
    for (const [slug, patch] of Object.entries(org.value.patches)) { const e = events.find((x) => x.slug === slug); if (e) Object.assign(e, patch) }
    for (const [slug, eds] of Object.entries(org.value.tierEdits)) {
      const e = events.find((x) => x.slug === slug)
      if (!e) continue
      for (const [id, ed] of Object.entries(eds)) { const t = e.tiers.find((x) => x.id === id); if (!t) continue; if (ed.price !== undefined) t.price = ed.price; if (ed.capacityAdd) { t.capacity += ed.capacityAdd; t.remaining += ed.capacityAdd } }
    }
  }
  watch(org, (v) => save('lyk-org', v), { deep: true })
  applyInventory(orders.value)

  const persist = <T>(key: string, state: Ref<T>, merge?: (saved: T, cur: T) => T) => {
    const v = load<T>(key)
    if (v) state.value = merge ? merge(v, state.value) : v
    watch(state, (x) => save(key, x), { deep: true })
  }
  persist('lyk-audit', useAudit())
  persist('lyk-quality', useQuality())
  persist('lyk-ai-flags', useAiFlags(), (v, cur) => ({ ...cur, ...v }))
  persist('lyk-admin', useAdminState(), (v) => ({ decided: v.decided ?? {}, friction: v.friction ?? {} }))
  persist('lyk-admin-team', useAdminTeam(), (v, cur) => (v.members?.length ? v : cur))
  persist('lyk-acct-admin', useAccount('admin'), (v, cur) => ({ ...cur, ...v, twoFa: v.twoFa ?? cur.twoFa, notif: { ...cur.notif, ...(v.notif ?? {}) } }))

  restoreSession()
})
