// Modelo del formulario de sorteo: lo que se edita en pantalla (dólares, fecha y
// hora por separado) y su conversión desde y hacia el contrato del API.
import type { BankAccount, RaffleAdmin, RaffleInput, RaffleStatus } from '@/types'

export interface RaffleForm {
  title: string
  subtitle: string
  prizeName: string
  prizeDescription: string
  price: string
  totalTickets: string
  minPerOrder: string
  maxPerOrder: string
  packs: number[]
  date: string
  time: string | null
  status: RaffleStatus
  payphone: boolean
  transfer: boolean
  bankAccounts: BankAccount[]
  rules: string
  promoActive: boolean
  promoTitle: string
  promoText: string
  promoDate: string
  promoTime: string | null
}

export type FormErrors = Partial<Record<keyof RaffleForm | `bank${number}`, string>>

export const nuevaCuenta = (): BankAccount => ({ bank: '', type: 'Ahorros', number: '', holder: '', idNumber: '' })

export const formVacio = (): RaffleForm => ({
  title: '',
  subtitle: '',
  prizeName: '',
  prizeDescription: '',
  price: '',
  totalTickets: '10000',
  minPerOrder: '5',
  maxPerOrder: '100',
  packs: [5, 10, 20, 50],
  date: '',
  time: '20:00',
  status: 'draft',
  payphone: true,
  transfer: true,
  bankAccounts: [nuevaCuenta()],
  rules: '',
  promoActive: false,
  promoTitle: '',
  promoText: '',
  promoDate: '',
  promoTime: '23:45',
})

// Ecuador no tiene horario de verano: siempre UTC-5.
const OFFSET_MS = 5 * 3600 * 1000
const aLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - OFFSET_MS).toISOString() : '')
const aIso = (fecha: string, hora: string | null) =>
  fecha && hora ? new Date(`${fecha}T${hora}:00-05:00`).toISOString() : null

export function desdeApi(r: RaffleAdmin): RaffleForm {
  const local = aLocal(r.drawAt)
  const finPromo = aLocal(r.promo.endsAt)
  return {
    title: r.title,
    subtitle: r.subtitle,
    prizeName: r.prize.name,
    prizeDescription: r.prize.description,
    price: (r.ticketPrice / 100).toFixed(2),
    totalTickets: String(r.totalTickets),
    minPerOrder: String(r.minPerOrder),
    maxPerOrder: String(r.maxPerOrder),
    packs: [...r.packs],
    date: local.slice(0, 10),
    time: local ? local.slice(11, 16) : '20:00',
    status: r.status,
    payphone: r.paymentMethods.payphone,
    transfer: r.paymentMethods.transfer,
    bankAccounts: r.bankAccounts.map((c) => ({ ...c })),
    rules: r.rules,
    promoActive: r.promo.active,
    promoTitle: r.promo.title,
    promoText: r.promo.text,
    promoDate: finPromo.slice(0, 10),
    promoTime: finPromo ? finPromo.slice(11, 16) : '23:45',
  }
}

const entero = (v: string) => (/^\d+$/.test(v.trim()) ? Number(v) : NaN)

export function haciaApi(f: RaffleForm): RaffleInput {
  return {
    title: f.title.trim(),
    subtitle: f.subtitle.trim(),
    prize: { name: f.prizeName.trim(), description: f.prizeDescription.trim() },
    // Redondeo a centavos: 1.1 * 100 da 110.00000000000001 en coma flotante.
    ticketPrice: Math.round(Number(f.price.replace(',', '.')) * 100),
    totalTickets: entero(f.totalTickets),
    minPerOrder: entero(f.minPerOrder),
    maxPerOrder: entero(f.maxPerOrder),
    packs: [...f.packs].sort((a, b) => a - b),
    drawAt: aIso(f.date, f.time),
    status: f.status,
    rules: f.rules.trim(),
    promo: {
      active: f.promoActive,
      title: f.promoTitle.trim(),
      text: f.promoText.trim(),
      endsAt: aIso(f.promoDate, f.promoTime),
    },
    paymentMethods: { payphone: f.payphone, transfer: f.transfer },
    bankAccounts: f.transfer ? f.bankAccounts.map((c) => ({ ...c, number: c.number.trim() })) : [],
  }
}

export function validar(f: RaffleForm): FormErrors {
  const e: FormErrors = {}
  const precio = Number(f.price.replace(',', '.'))
  const total = entero(f.totalTickets)
  const min = entero(f.minPerOrder)
  const max = entero(f.maxPerOrder)

  if (f.title.trim().length < 3) e.title = 'Escribe un título de al menos 3 letras'
  if (!f.prizeName.trim()) e.prizeName = 'Escribe el nombre del premio'
  if (!(precio > 0)) e.price = 'Escribe un precio mayor a $0'
  if (!(total >= 1)) e.totalTickets = 'Debe ser un número entero mayor a 0'
  // El API tampoco acepta menos de 5: pedido del cliente.
  if (!(min >= 5)) e.minPerOrder = 'Mínimo 5 boletos'
  if (!(max >= 1)) e.maxPerOrder = 'Debe ser un número entero mayor a 0'
  else if (min >= 1 && max < min) e.maxPerOrder = 'No puede ser menor que el mínimo'
  else if (total >= 1 && max > total) e.maxPerOrder = 'No puede pasar del total de boletos'
  if (f.packs.some((p) => (min >= 1 && p < min) || (max >= 1 && p > max))) {
    e.packs = 'Cada paquete debe estar entre el mínimo y el máximo por compra'
  }

  const publicado = f.status !== 'draft'
  if (publicado && !f.date) e.date = 'Elige la fecha del sorteo'
  if (f.date && !f.time) e.time = 'Elige la hora'
  if (publicado && !f.payphone && !f.transfer) e.payphone = 'Activa al menos un método de pago'
  if (f.transfer) {
    if (!f.bankAccounts.length) e.bankAccounts = 'Agrega al menos una cuenta para recibir transferencias'
    f.bankAccounts.forEach((c, i) => {
      if (!c.bank.trim() || !c.number.trim() || !c.holder.trim() || !c.idNumber.trim()) {
        e[`bank${i}`] = 'Completa banco, número, titular y cédula/RUC'
      }
    })
  }
  if (f.promoActive) {
    if (!f.promoTitle.trim()) e.promoTitle = 'Escribe el título de la promo'
    const fin = aIso(f.promoDate, f.promoTime)
    if (!fin) e.promoDate = 'Elige cuándo termina la promo'
    else if (new Date(fin).getTime() <= Date.now()) e.promoDate = 'La fecha de fin ya pasó'
  }
  return e
}
