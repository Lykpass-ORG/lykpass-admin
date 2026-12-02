import { events } from '~/data/events'
import { riskFromOrders, sampleModeration, samplePayouts, sampleRefunds, sampleRisk } from '~/composables/useAdmin'

/** The four human-decision queues, real items first and clearly-labeled samples after. */
export function useAdminQueues() {
  const st = useAdminState()
  const orders = useOrders()
  const org = useOrganizer()
  const open = <T extends { id: string }>(l: T[]) => l.filter((x) => !st.value.decided[x.id])
  const modReal = computed(() => events.filter((e) => e.moderation?.state === 'in-review'))
  const rank = { high: 0, medium: 1, low: 2 } as const
  const modSample = computed(() => open(sampleModeration).sort((a, b) => rank[a.priority] - rank[b.priority]))
  const refReal = computed(() => orders.value.filter((o) => o.status === 'refund-requested'))
  const refSample = computed(() => open(sampleRefunds))
  const payReal = computed(() => Object.entries(org.value.payouts).filter(([, p]) => p.state === 'requested').map(([slug, p]) => ({ slug, ...p })))
  const paySample = computed(() => open(samplePayouts))
  const risk = computed(() => open([...riskFromOrders(orders.value), ...sampleRisk]).sort((a, b) => b.score - a.score))
  const counts = computed(() => ({ moderation: modReal.value.length + modSample.value.length, refunds: refReal.value.length + refSample.value.length, payouts: payReal.value.length + paySample.value.length, risk: risk.value.length }))
  const total = computed(() => counts.value.moderation + counts.value.refunds + counts.value.payouts + counts.value.risk)
  return { modReal, modSample, refReal, refSample, payReal, paySample, risk, counts, total }
}
