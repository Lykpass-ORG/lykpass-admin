import { events } from '~/data/events'
import { isPublic } from '~/composables/useEventOps'
import type { LykEvent, Order } from '~/types'

export interface Decision { decision: string; at: number; note?: string }
export interface AdminState { decided: Record<string, Decision>; friction: Record<string, boolean> }
export const useAdminState = () => useState<AdminState>('admin-state', () => ({ decided: {}, friction: {} }))

/** Sample queue items so each queue can be tried before real activity exists. Marked Sample everywhere they show. */
export const sampleModeration = [
  { id: 'sm1', title: 'WIN ₦1,000,000!!! FREE ENTRY BUY NOW!!!', organizer: 'Quick Prize Events', reasons: ['Looks like spam', 'Says "free" but has priced tickets (misleading pricing)'], priority: 'medium' as const, summary: 'Giveaway listing with ALL-CAPS copy and a ₦15,000 "free entry" ticket.' },
  { id: 'sm2', title: 'Private Arms Expo Lagos', organizer: 'Ironside Trade', reasons: ['Possible prohibited content'], priority: 'high' as const, summary: 'Listing promotes a weapons trade show. Reported by 2 users.' },
  { id: 'sm3', title: 'Rooftop Jazz Night', organizer: 'Late Hour Live', reasons: ['Possible duplicate listing'], priority: 'low' as const, summary: 'Same title and date as an existing verified listing from another organizer.' },
  { id: 'sm4', title: 'Crypto Giveaway Meetup: guaranteed returns', organizer: 'Moonshot Network', reasons: ['Possible prohibited content'], priority: 'high' as const, summary: 'Promises "guaranteed returns" in the description and asks attendees to send funds before the event.' },
  { id: 'sm5', title: 'Detty December Mega Festival (Official)', organizer: 'Festival Hub NG', reasons: ['Possible duplicate listing', 'Unusually high ticket price'], priority: 'medium' as const, summary: 'Uses the name of a verified festival from another organizer and lists a ₦650,000 "Official VIP" ticket.' },
  { id: 'sm6', title: 'Brunch & Beats Sundays', organizer: 'Weekend Plug', reasons: ['Looks like spam'], priority: 'low' as const, summary: 'Description has five external links and repeats the same sentence several times.' },
  { id: 'sm7', title: 'Private Lounge Night (adult services)', organizer: 'After Dark Co', reasons: ['Possible prohibited content', 'Reported by users'], priority: 'high' as const, summary: 'Reported by 3 users. Copy hints at adult services, which the platform does not allow.' },
]
export const sampleRefunds = [
  { id: 'sr1', event: 'Abuja Comedy Live', tier: 'Regular', qty: 2, total: 20000, buyer: 'Sample buyer', reason: 'Double-booked that evening', policy: 'No refunds, but tickets can be transferred until 2 hours before doors.', daysBefore: 9, boughtHoursAgo: 5 },
  { id: 'sr2', event: 'Sunday Sound Bath and Brunch', tier: 'Session and brunch', qty: 1, total: 14000, buyer: 'Sample buyer', reason: 'Ill', policy: 'Refund up to 72 hours before the event.', daysBefore: 4, boughtHoursAgo: 60 },
  { id: 'sr3', event: 'Detty December: Main Stage', tier: 'Regular', qty: 4, total: 140000, buyer: 'Sample buyer', reason: 'Group pulled out', policy: 'Refunds up to 14 days before the event. Tickets are transferable until gates open.', daysBefore: 24, boughtHoursAgo: 30 },
  { id: 'sr4', event: 'Afrobeats Sunset Session', tier: 'VIP cabana', qty: 1, total: 150000, buyer: 'Sample buyer', reason: 'Weather forecast looks bad', policy: 'Refunds up to 72 hours before the event. Weather delays are rescheduled, not refunded.', daysBefore: 4, boughtHoursAgo: 2 },
  { id: 'sr5', event: 'Build with AI: Online Workshop', tier: 'Live + replay', qty: 1, total: 4500, buyer: 'Sample buyer', reason: "Can't attend the live slot", policy: 'Full refund up to 24 hours before the stream starts.', daysBefore: 1, boughtHoursAgo: 90 },
]
export const samplePayouts = [
  { id: 'sp1', event: 'Lagos Comedy Night (ended)', organizer: 'Laugh Capital', gross: 1240000, openRefunds: 0, note: 'Event ended 6 days ago. Payout account verified.' },
  { id: 'sp2', event: 'Founders Breakfast Series (ended)', organizer: 'Founders Table', gross: 300000, openRefunds: 0, note: 'Event ended 3 days ago. Long-standing organizer, 21 events, no disputes.' },
  { id: 'sp3', event: 'Port Harcourt Food Fair (ended)', organizer: 'South-South Eats', gross: 2150000, openRefunds: 2, note: 'Event ended 5 days ago. Two refund requests are still waiting for a decision.' },
  { id: 'sp4', event: 'Sunday Session (ended)', organizer: 'Stillpoint', gross: 480000, openRefunds: 0, note: 'Event ended yesterday. Payout account was added today.' },
]
export const sampleRisk = [
  { id: 'rk1', score: 82, subject: 'Buyer on 11 orders in 4 minutes', signals: ['Purchase velocity', 'Bulk buying'], detail: '48 tickets across 3 events from one account, new device.', kind: 'purchase' },
  { id: 'rk2', score: 64, subject: 'Ticket changed hands 5 times in an hour', signals: ['Rapid transfer chain'], detail: 'A single VIP ticket moved between 5 accounts before the event.', kind: 'transfer' },
  { id: 'rk3', score: 47, subject: 'Repeated failed payments, then success', signals: ['Repeated failed payments', 'Geography mismatch'], detail: '6 declined cards from one session, order placed from a different country.', kind: 'purchase' },
  { id: 'rk4', score: 91, subject: 'One card used on 9 new accounts', signals: ['Card reuse across accounts', 'Purchase velocity'], detail: 'Nine accounts created within the hour each bought 2 tickets to the same event with one card fingerprint.', kind: 'purchase' },
  { id: 'rk5', score: 71, subject: 'New organizer priced 20 times above comparables', signals: ['Unusual pricing', 'New organizer account'], detail: 'A 2-day-old organizer account lists a ₦400,000 general ticket where comparable events charge about ₦20,000.', kind: 'listing' },
  { id: 'rk6', score: 58, subject: 'Refund requested minutes after every purchase', signals: ['Fast refund request', 'Many orders from one buyer'], detail: 'Seven orders in two weeks, each followed by a refund request within 10 minutes.', kind: 'purchase' },
  { id: 'rk7', score: 39, subject: 'Every attendee on one disposable email domain', signals: ['All attendees share one email domain'], detail: 'A 10-person group order where all ten emails use the same temporary-mail domain.', kind: 'purchase' },
]

/** Risk items from the real orders on this device, using the same rules as the model's inputs. Shadow mode: they only create review items. */
export function riskFromOrders(orders: Order[]) {
  const out: { id: string; score: number; subject: string; signals: string[]; detail: string; kind: string; orderId?: string }[] = []
  const byBuyer = new Map<string, Order[]>()
  for (const o of orders) byBuyer.set(o.buyer.email.toLowerCase(), [...(byBuyer.get(o.buyer.email.toLowerCase()) ?? []), o])
  for (const o of orders) {
    const people = o.attendees.length
    const sig: string[] = []
    if (people >= 8) sig.push('Bulk buying')
    if (o.status === 'refund-requested' && Date.now() - new Date(o.placedAt).getTime() < 86400000) sig.push('Fast refund request')
    if ((byBuyer.get(o.buyer.email.toLowerCase())?.length ?? 0) >= 3) sig.push('Many orders from one buyer')
    if (new Set(o.attendees.map((a) => a.email.split('@')[1])).size === 1 && people >= 5) sig.push('All attendees share one email domain')
    if (sig.length) out.push({ id: `rko-${o.id}`, score: Math.min(95, 35 + sig.length * 18 + Math.min(people, 10)), subject: `${o.buyer.name}: ${o.tierName} order of ${people} ${people === 1 ? 'person' : 'people'}`, signals: sig, detail: `${naira(o.total)} for ${events.find((e) => e.slug === o.eventSlug)?.title ?? 'an event'}.`, kind: 'purchase', orderId: o.id })
  }
  return out
}

export interface ChartSpec { kind: 'bars' | 'donut'; items: { label: string; value: number; display?: string }[]; center?: string; sub?: string }
export interface AnalystAnswer { text: string; query?: string; columns?: string[]; rows?: (string | number)[][]; note?: string; restricted?: boolean; chart?: ChartSpec }

/** Prototype of AI-06: questions become a read-only query over approved reporting views. The query and table are always shown. */
export function answerAdmin(text: string, list: LykEvent[], orders: Order[]): AnalystAnswer {
  const t = text.toLowerCase()
  const sold = (e: LykEvent) => e.tiers.reduce((s, x) => s + (x.capacity - x.remaining), 0)
  const gmv = (e: LykEvent) => e.tiers.reduce((s, x) => s + (x.capacity - x.remaining) * x.price, 0)
  const pub = list.filter(isPublic)
  const lim = 'Limited to 50 rows, read-only, no personal identifiers.'
  if (/card|bank|password|secret|phone|home address|email list|emails of|personal|identity|raw payment|bvn/.test(t))
    return { text: "I can't answer that. Raw payment data and personal identifiers are outside what I can query. I can give aggregated figures from the approved reporting views.", restricted: true }
  const group = (key: (e: LykEvent) => string, label: string, view: string) => {
    const m = new Map<string, { g: number; n: number; c: number }>()
    for (const e of pub) { const k = key(e); const v = m.get(k) ?? { g: 0, n: 0, c: 0 }; v.g += gmv(e); v.n += sold(e); v.c += 1; m.set(k, v) }
    const sorted = [...m.entries()].sort((a, b) => b[1].g - a[1].g)
    const rows = sorted.map(([k, v]) => [k, naira(v.g), v.n, v.c])
    const chart: ChartSpec = { kind: 'bars', items: sorted.map(([k, v]) => ({ label: k, value: v.g, display: naira(v.g) })) }
    return { chart, text: `GMV by ${label}, highest first. ${rows[0] ? `${rows[0][0]} leads with ${rows[0][1]}.` : ''}`, query: `SELECT ${label}, SUM(price * tickets_sold) AS gmv, SUM(tickets_sold) AS tickets, COUNT(*) AS events\nFROM ${view}\nWHERE moderation_state = 'clear'\nGROUP BY ${label}\nORDER BY gmv DESC\nLIMIT 50;`, columns: [label, 'GMV', 'Tickets', 'Events'], rows, note: lim }
  }
  if (/gmv|revenue|sales|gross/.test(t) && /city|cities|location/.test(t)) return group((e) => e.city, 'city', 'v_event_sales')
  if (/gmv|revenue|sales|gross/.test(t) && /categor/.test(t)) return group((e) => e.category, 'category', 'v_event_sales')
  if (/gmv|revenue|sales|gross|how much/.test(t)) { const g = pub.reduce((s, e) => s + gmv(e), 0); return { text: `Total GMV across ${pub.length} live events is ${naira(g)} from ${pub.reduce((s, e) => s + sold(e), 0)} tickets.`, query: `SELECT SUM(price * tickets_sold) AS gmv, SUM(tickets_sold) AS tickets\nFROM v_event_sales\nWHERE moderation_state = 'clear';`, columns: ['GMV', 'Tickets'], rows: [[naira(g), pub.reduce((s, e) => s + sold(e), 0)]], note: lim } }
  if (/refund/.test(t)) {
    const rows = pub.map((e) => { const os = orders.filter((o) => o.eventSlug === e.slug); const r = os.filter((o) => o.status !== 'paid').length; return [e.title, os.length, r, os.length ? `${Math.round((r / os.length) * 100)}%` : '0%'] }).filter((r) => (r[1] as number) > 0)
    return { text: rows.length ? 'Refund requests as a share of orders, per event.' : 'No orders have been placed on this device yet, so there are no refund rates to show.', query: `SELECT event_title, COUNT(*) AS orders,\n  COUNT(*) FILTER (WHERE status <> 'paid') AS refund_requests\nFROM v_orders_summary\nGROUP BY event_title\nHAVING COUNT(*) > 0\nLIMIT 50;`, columns: ['Event', 'Orders', 'Refund requests', 'Rate'], rows, note: lim }
  }
  if (/group|duo|trio|table|tier type/.test(t)) {
    const m = new Map<string, { n: number; g: number }>()
    for (const e of pub) for (const x of e.tiers) { const k = x.groupSize > 1 ? `${x.name} (admits ${x.groupSize})` : x.preset === 'vip' ? 'VIP' : 'Individual'; const v = m.get(k) ?? { n: 0, g: 0 }; v.n += x.capacity - x.remaining; v.g += (x.capacity - x.remaining) * x.price; m.set(k, v) }
    const sorted = [...m.entries()].sort((a, b) => b[1].n - a[1].n)
    const rows = sorted.map(([k, v]) => [k, v.n, naira(v.g)])
    const chart: ChartSpec = { kind: 'donut', center: String(sorted.reduce((s, [, v]) => s + v.n, 0)), sub: 'tickets', items: sorted.map(([k, v]) => ({ label: k, value: v.n })) }
    return { chart, text: 'Tickets sold by tier type, including group tickets.', query: `SELECT tier_label, SUM(tickets_sold) AS tickets, SUM(price * tickets_sold) AS gmv\nFROM v_tier_sales\nGROUP BY tier_label\nORDER BY tickets DESC\nLIMIT 50;`, columns: ['Tier type', 'Tickets', 'GMV'], rows, note: lim }
  }
  if (/review|moderation|flagged/.test(t)) { const n = list.filter((e) => e.moderation?.state === 'in-review').length; return { text: `${n} real listing${n === 1 ? ' is' : 's are'} waiting in the moderation queue, plus ${sampleModeration.length} sample items.`, query: `SELECT COUNT(*) AS in_review\nFROM v_events\nWHERE moderation_state = 'in-review';`, columns: ['In review'], rows: [[n]], note: lim } }
  if (/organi[sz]er/.test(t)) { const m = new Map<string, { g: number; n: number }>(); for (const e of pub) { const v = m.get(e.organizer.name) ?? { g: 0, n: 0 }; v.g += gmv(e); v.n += 1; m.set(e.organizer.name, v) } return { chart: { kind: 'bars', items: [...m.entries()].sort((a, b) => b[1].g - a[1].g).map(([k, v]) => ({ label: k, value: v.g, display: naira(v.g) })) }, text: 'GMV by organizer.', query: `SELECT organizer_name, COUNT(*) AS events, SUM(price * tickets_sold) AS gmv\nFROM v_event_sales\nGROUP BY organizer_name\nORDER BY gmv DESC\nLIMIT 50;`, columns: ['Organizer', 'Events', 'GMV'], rows: [...m.entries()].sort((a, b) => b[1].g - a[1].g).map(([k, v]) => [k, v.n, naira(v.g)]), note: lim } }
  if (/top|best|most|popular|events/.test(t)) { const top = [...pub].sort((a, b) => sold(b) - sold(a)).slice(0, 8); const rows = top.map((e) => [e.title, e.city, sold(e), naira(gmv(e))]); return { chart: { kind: 'bars', items: top.map((e) => ({ label: e.title, value: sold(e), display: String(sold(e)) })) }, text: 'Top events by tickets sold.', query: `SELECT title, city, SUM(tickets_sold) AS tickets, SUM(price * tickets_sold) AS gmv\nFROM v_event_sales\nGROUP BY title, city\nORDER BY tickets DESC\nLIMIT 8;`, columns: ['Event', 'City', 'Tickets', 'GMV'], rows, note: lim } }
  return { text: "I can answer questions about GMV by city, category or organizer, top events, group ticket share, refund rates and the moderation queue, from approved reporting views. Try one of those." }
}

/** A smooth sample trend that adds up to the tickets sold so far. Labeled "sample" wherever it shows; real timestamps come from the API. */
export function salesTrend(days: number, totalSold: number) {
  const raw = Array.from({ length: days }, (_, i) => (0.55 + 0.9 * (i / days)) * (1 + 0.25 * Math.sin(i * 0.9)))
  const sum = raw.reduce((s, v) => s + v, 0) || 1
  const day = (i: number) => new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short' }).format(new Date(Date.now() - (days - 1 - i) * 86400000))
  return raw.map((v, i) => ({ label: day(i), value: Math.round((v / sum) * totalSold) }))
}
