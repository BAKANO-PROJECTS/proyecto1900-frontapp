import APIBase from './httpBase'
import type { Raffle } from '@/types'

class RaffleService extends APIBase {
  /** El sorteo activo o, si no hay, el último sorteado. 404 si no existe ninguno. */
  async current(): Promise<Raffle> {
    const { data } = await this.get<Raffle>('raffles/current')
    return data
  }
}

export const raffleService = new RaffleService()
