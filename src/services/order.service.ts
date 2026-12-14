import APIBase from './httpBase'
import type { BuyerInput, CreateOrderResponse, OrderPublic, Raffle } from '@/types'

export interface CreateOrderInput {
  raffleId: string
  quantity: number
  method: 'payphone' | 'transfer'
  buyer: BuyerInput
  acceptTerms: true
}

interface SavedOrder {
  code: string
  accessKey: string
}

const STORAGE_KEY = 'p1900_orders'

class OrderService extends APIBase {
  async create(input: CreateOrderInput): Promise<CreateOrderResponse> {
    const { data } = await this.post<CreateOrderResponse>('orders', input)
    if (data.order.accessKey) this.remember(data.order.code, data.order.accessKey)
    return data
  }

  async confirm(id: string, clientTransactionId: string): Promise<OrderPublic> {
    const { data } = await this.post<{ order: OrderPublic }>('orders/confirm', {
      id,
      clientTransactionId,
    })
    return data.order
  }

  async getOrder(code: string, key: string): Promise<OrderPublic> {
    const { data } = await this.get<{ order: OrderPublic }>(
      `orders/${encodeURIComponent(code)}?key=${encodeURIComponent(key)}`,
    )
    return data.order
  }

  async uploadReceipt(code: string, key: string, file: File): Promise<OrderPublic> {
    const form = new FormData()
    form.append('receipt', file)
    form.append('key', key)
    const { data } = await this.post<{ order: OrderPublic }>(
      `orders/${encodeURIComponent(code)}/receipt`,
      form,
      undefined,
      {
        timeout: 60000,
      },
    )
    return data.order
  }

  async lookup(documentId: string, email: string): Promise<OrderPublic[]> {
    const { data } = await this.post<{ orders: OrderPublic[] }>('tickets/lookup', {
      documentId,
      email,
    })
    return data.orders
  }

  /** Para mostrar las cuentas bancarias en la página de la orden. */
  async getRaffle(slug: string): Promise<Raffle> {
    const { data } = await this.get<Raffle>(`raffles/${encodeURIComponent(slug)}`)
    return data
  }

  // Solo código y llave de acceso: nunca datos del comprador en localStorage.
  saved(): SavedOrder[] {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      return Array.isArray(list) ? list : []
    } catch {
      return []
    }
  }

  remember(code: string, accessKey: string) {
    const list = this.saved().filter((item) => item.code !== code)
    list.unshift({ code, accessKey })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)))
  }

  keyFor(code: string): string {
    return this.saved().find((item) => item.code === code)?.accessKey || ''
  }

  orderLink(code: string): string {
    const key = this.keyFor(code)
    return key ? `/orden/${code}?key=${encodeURIComponent(key)}` : `/orden/${code}`
  }
}

export const orderService = new OrderService()
