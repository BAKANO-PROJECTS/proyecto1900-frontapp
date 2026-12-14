import { defineStore } from 'pinia'
import { raffleService } from '@/services/raffle.service'
import type { ApiError, Raffle } from '@/types'

const POLL_MS = 5000
let timer: ReturnType<typeof setInterval> | null = null

export const useRaffleStore = defineStore('raffle', {
  state: () => ({
    raffle: null as Raffle | null,
    loading: false,
    error: '',
    notFound: false,
  }),

  actions: {
    /** `silent` no toca loading ni error: lo usa el polling para no parpadear la página. */
    async fetchCurrent(silent = false) {
      if (!silent) {
        this.loading = true
        this.error = ''
      }
      try {
        this.raffle = await raffleService.current()
        this.notFound = false
      } catch (e) {
        const err = e as ApiError
        if (err.status === 404) {
          this.raffle = null
          this.notFound = true
        } else if (!silent) {
          this.error = err.message
        }
      } finally {
        if (!silent) this.loading = false
      }
    },

    startPolling() {
      if (timer) return
      timer = setInterval(() => this.fetchCurrent(true), POLL_MS)
    },

    stopPolling() {
      if (timer) clearInterval(timer)
      timer = null
    },
  },
})
