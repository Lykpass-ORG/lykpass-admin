export const useOrders = () => useState<import('~/types').Order[]>('orders', () => [])
