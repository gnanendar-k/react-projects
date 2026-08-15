import { useCallback } from 'react'
import { useLocalStorageState } from './useLocalStorageState'
import type { Order } from '../types'

export function useOrders() {
  const [orders, setOrders] = useLocalStorageState<Order[]>('orders', [])

  const addOrder = useCallback(
    (order: Order) => {
      setOrders((current) => [...current, order])
    },
    [setOrders],
  )

  const getOrder = useCallback(
    (id: string) => orders.find((order) => order.id === id),
    [orders],
  )

  return { orders, addOrder, getOrder }
}
