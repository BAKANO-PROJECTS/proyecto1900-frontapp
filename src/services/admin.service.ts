import APIBase from './httpBase'
import type {
  AdminStats,
  BuyerInput,
  BuyerRow,
  OrderAdmin,
  Paginated,
  RaffleAdmin,
  RaffleInput,
  TicketRow,
  Winner,
} from '@/types'

export type ListParams = Record<string, string>

export interface DrawResult {
  winner: Winner
  buyer: { name: string; phone: string; email: string; city: string }
}

// Contrato en proyecto1900-backapp/API.md, sección Admin.
class AdminService extends APIBase {
  async stats(): Promise<AdminStats> {
    return (await this.get<AdminStats>('admin/stats')).data
  }

  async raffles(): Promise<RaffleAdmin[]> {
    return (await this.get<RaffleAdmin[]>('admin/raffles')).data
  }

  async createRaffle(input: RaffleInput): Promise<RaffleAdmin> {
    return (await this.post<RaffleAdmin>('admin/raffles', input)).data
  }

  async updateRaffle(id: string, input: Partial<RaffleInput>): Promise<RaffleAdmin> {
    return (await this.put<RaffleAdmin>(`admin/raffles/${id}`, input)).data
  }

  async deleteRaffle(id: string): Promise<void> {
    await this.delete(`admin/raffles/${id}`)
  }

  async uploadImage(id: string, file: File): Promise<string> {
    const body = new FormData()
    body.append('image', file)
    // Subir imágenes tarda más que el timeout por defecto en redes móviles.
    return (await this.post<{ url: string }>(`admin/raffles/${id}/images`, body, undefined, { timeout: 60000 })).data.url
  }

  async removeImage(id: string, url: string): Promise<RaffleAdmin> {
    return (await this.delete<RaffleAdmin>(`admin/raffles/${id}/images`, undefined, { data: { url } })).data
  }

  async tickets(id: string, params: ListParams): Promise<Paginated<TicketRow>> {
    return (await this.get<Paginated<TicketRow>>(`admin/raffles/${id}/tickets`, undefined, { params })).data
  }

  async draw(id: string, prize: string): Promise<DrawResult> {
    return (await this.post<DrawResult>(`admin/raffles/${id}/draw`, { prize })).data
  }

  async orders(params: ListParams): Promise<Paginated<OrderAdmin>> {
    return (await this.get<Paginated<OrderAdmin>>('admin/orders', undefined, { params })).data
  }

  async receipt(id: string): Promise<string> {
    return (await this.get<{ url: string }>(`admin/orders/${id}/receipt`)).data.url
  }

  async approve(id: string): Promise<OrderAdmin> {
    return (await this.post<OrderAdmin>(`admin/orders/${id}/approve`, {})).data
  }

  async reject(id: string, reason: string): Promise<OrderAdmin> {
    return (await this.post<OrderAdmin>(`admin/orders/${id}/reject`, { reason })).data
  }

  async manualOrder(raffleId: string, quantity: number, buyer: BuyerInput): Promise<OrderAdmin> {
    return (await this.post<OrderAdmin>('admin/orders/manual', { raffleId, quantity, buyer })).data
  }

  async buyers(params: ListParams): Promise<Paginated<BuyerRow>> {
    return (await this.get<Paginated<BuyerRow>>('admin/buyers', undefined, { params })).data
  }
}

export const adminService = new AdminService()
