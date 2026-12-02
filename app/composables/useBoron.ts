/** Open/closed state and a pending question for the analyst sheet. */
export const useBoronOpen = () => useState<boolean>('boron-open', () => false)
export const useBoronPending = () => useState<string>('boron-pending', () => '')
