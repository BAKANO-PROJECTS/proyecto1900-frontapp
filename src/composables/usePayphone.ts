import { ref } from 'vue'
import type { PayphoneBox } from '@/types'

const CDN = 'https://cdn.payphonetodoesposible.com/box/v2.0/payphone-payment-box'

// Una sola carga por sesión, la compartan los componentes que la compartan.
let loading: Promise<void> | null = null

function loadPayphone(): Promise<void> {
  if (loading) return loading
  loading = new Promise<void>((resolve, reject) => {
    if (!document.querySelector(`link[href="${CDN}.css"]`)) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = `${CDN}.css`
      document.head.append(link)
    }
    const script = document.createElement('script')
    script.type = 'module'
    script.src = `${CDN}.js`
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      loading = null
      reject(new Error('No se pudo cargar el formulario de pago'))
    }
    document.head.append(script)
  })
  return loading
}

/** Monta la Cajita de Pagos de Payphone en el elemento con id `elementId`. */
export function usePayphone() {
  const status = ref<'loading' | 'ready' | 'error'>('loading')

  async function render(config: PayphoneBox, elementId = 'pp-button') {
    status.value = 'loading'
    try {
      await loadPayphone()
      if (typeof PPaymentButtonBox === 'undefined') throw new Error('Payphone no está disponible')
      new PPaymentButtonBox({ ...config, lang: 'es', defaultMethod: 'card', timeZone: -5 }).render(
        elementId,
      )
      status.value = 'ready'
    } catch {
      status.value = 'error'
    }
  }

  return { status, render }
}
