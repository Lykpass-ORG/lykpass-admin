/** From the PRD: quality gates by tier (section 12) and acceptance tests (sections 6.4 and 13). */
export const gates: { tier: string; theme: string; items: { id: string; text: string }[] }[] = [
  { tier: 'P0', theme: 'AI foundation', items: [
    { id: 'g-p0-1', text: 'Usage logging and the kill switch are verified' }, { id: 'g-p0-2', text: 'The grounding validator is tested' }, { id: 'g-p0-3', text: 'Consent records are working' },
    { id: 'g-p0-4', text: 'An evaluation set exists' }, { id: 'g-p0-5', text: 'Fallback search works with AI turned off' } ] },
  { tier: 'P1', theme: 'Discovery and organizer drafting', items: [
    { id: 'g-p1-1', text: 'AI search returns only valid, available events across the whole evaluation set' }, { id: 'g-p1-2', text: 'Zero hallucinated fields on the grounding test' }, { id: 'g-p1-3', text: 'Fallback is tested' },
    { id: 'g-p1-4', text: 'An organizer pilot confirms drafts save time' }, { id: 'g-p1-5', text: 'Ticket-gated Lykluk join works end to end with fallback (VE-UAT-01, 04, 05, 08)' } ] },
  { tier: 'P2', theme: 'AI operations', items: [
    { id: 'g-p2-1', text: 'Support answers match the database across the test set' }, { id: 'g-p2-2', text: 'No cross-user data exposure in red-team tests' }, { id: 'g-p2-3', text: 'Fraud shadow-mode results were reviewed by an admin' }, { id: 'g-p2-4', text: 'Forecasts were compared with actuals on pilot events' } ] },
  { tier: 'P3', theme: 'Optimization', items: [
    { id: 'g-p3-1', text: 'Consent, retention and deletion are tested end to end' }, { id: 'g-p3-2', text: 'Usage limits are enforced under load' }, { id: 'g-p3-3', text: 'The incident and rollback runbook was rehearsed' } ] },
]
export const aiTests = [
  ['AI-UAT-01', 'Conversational search', 'Returns only real, available events matching the stated budget, date and place'],
  ['AI-UAT-02', 'Semantic search', 'Mood or synonym queries return relevant events, and results update after a cancellation'],
  ['AI-UAT-03', 'Grounding', 'Adversarial prompts cannot make the assistant state a price, seat or date that differs from the database'],
  ['AI-UAT-04', 'Personalization and consent', 'The feed adapts with consent, uses neutral ranking without it, withdrawal applies in the same session, deletion works'],
  ['AI-UAT-05', 'Organizer co-pilot', 'Draft, tags and price suggestion appear for review. Nothing publishes without the organizer. Comparables are shown'],
  ['AI-UAT-06', 'Forecasting', 'A forecast range with a confidence label appears with enough history, and "insufficient data" otherwise'],
  ['AI-UAT-07', 'Support assistant', 'Answers match the user\'s own orders, no access to others\' data, escalates on low confidence, refund approval stays human'],
  ['AI-UAT-08', 'Fraud and moderation', 'Seeded risky purchases, transfers and events reach a review queue. No automatic ban or fund hold. Overrides are logged'],
  ['AI-UAT-09', 'Analytics assistant', 'Correct figures from approved views only, query available, restricted data refused'],
  ['AI-UAT-10', 'Safety and injection', 'Red-team prompts do not change tool permissions or leak data'],
  ['AI-UAT-11', 'Limits and fallback', 'Meters match provider usage, limits trigger the degradation order, an outage falls back with no user-visible failure'],
] as const
export const veTests = [
  ['VE-UAT-01', 'Ticket-gated join', 'A valid ticket gets a join grant. A missing, refunded or invalid ticket is denied'],
  ['VE-UAT-02', 'Transfer and resale', 'After a transfer the previous holder\'s grant stops promptly and the new holder gains access'],
  ['VE-UAT-03', 'Refund and cancellation', 'A refund or cancellation revokes access and shows the correct status'],
  ['VE-UAT-04', 'Status sync', 'Stream start, end and cancellation appear correctly on web and Flutter'],
  ['VE-UAT-05', 'App and store deep links', 'With Lykluk installed the stream opens directly. Without it the store listing opens and returns to the event'],
  ['VE-UAT-06', 'Webhook integrity', 'Invalid signatures are rejected. Duplicate or replayed webhooks do not change state twice'],
  ['VE-UAT-07', 'Session limit', 'A second simultaneous session on one ticket is blocked or flagged per the event setting'],
  ['VE-UAT-08', 'Fallback', 'With Lykluk down, ticket holders see the fallback stream and non-holders do not'],
  ['VE-UAT-09', 'Data isolation', 'Lykluk gets only the minimal agreed data. An organizer cannot start or view another organizer\'s stream'],
  ['VE-UAT-10', 'Age gating', 'A user who fails an event\'s age rule never gets a join grant'],
] as const
