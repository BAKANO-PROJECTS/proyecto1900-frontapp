/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_META_PIXEL_ID: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Cajita de Pagos de Payphone (se carga desde su CDN en usePayphone). */
declare class PPaymentButtonBox {
  constructor(config: Record<string, unknown>)
  render(elementId: string): void
}
