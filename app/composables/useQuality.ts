export interface QualityMark { status: 'pass' | 'fail'; at: number; note?: string }
export const useQuality = () => useState<Record<string, QualityMark>>('quality', () => ({}))
