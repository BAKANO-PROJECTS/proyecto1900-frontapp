// Textos y tonos de los estados del dominio, compartidos por las vistas del panel.
import type { OrderStatus, PaymentMethod, RaffleStatus } from '@/types'

export type Tono = 'ok' | 'warn' | 'info' | 'danger' | 'muted'

export const estadoSorteo: Record<RaffleStatus, { label: string; tono: Tono }> = {
  draft: { label: 'Borrador', tono: 'muted' },
  active: { label: 'Activo', tono: 'ok' },
  closed: { label: 'Cerrado', tono: 'warn' },
  drawn: { label: 'Sorteado', tono: 'info' },
}

export const estadoOrden: Record<OrderStatus, { label: string; tono: Tono }> = {
  pending: { label: 'Pendiente de pago', tono: 'warn' },
  review: { label: 'Comprobante por revisar', tono: 'info' },
  paid: { label: 'Pagada', tono: 'ok' },
  rejected: { label: 'Rechazada', tono: 'danger' },
  expired: { label: 'Vencida', tono: 'muted' },
}

export const metodoPago: Record<PaymentMethod, { label: string; icono: string }> = {
  payphone: { label: 'Payphone', icono: 'fa-solid fa-credit-card' },
  transfer: { label: 'Transferencia', icono: 'fa-solid fa-building-columns' },
  manual: { label: 'Efectivo', icono: 'fa-solid fa-money-bill-wave' },
}

/** Opciones para BaseSelect a partir de un mapa de etiquetas. */
export const opciones = <K extends string>(mapa: Record<K, { label: string }>) =>
  (Object.keys(mapa) as K[]).map((value) => ({ value, label: mapa[value].label }))

/** Enlace de WhatsApp desde un celular ecuatoriano (09… o +593…). */
export function whatsapp(celular: string): string {
  const digitos = celular.replace(/\D/g, '')
  const numero = digitos.startsWith('0') ? `593${digitos.slice(1)}` : digitos
  return `https://wa.me/${numero}`
}
