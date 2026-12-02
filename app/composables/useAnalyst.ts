import type { AnalystAnswer } from '~/composables/useAdmin'
export interface AnalystMsg { id: number; role: 'you' | 'analyst'; text: string; answer?: AnalystAnswer }
let n = 0
export const analystId = () => ++n
export const useAnalystChat = () => useState<AnalystMsg[]>('analyst-chat', () => [{ id: analystId(), role: 'analyst', text: "I'm the platform analyst. Ask in plain language. I answer from approved, read-only reporting views and always show the query and the table." }])
