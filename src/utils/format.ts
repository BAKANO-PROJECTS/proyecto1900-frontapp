const money = new Intl.NumberFormat('es-EC', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

export function formatMoney(value: number): string {
  return money.format(value)
}

const date = new Intl.DateTimeFormat('es-EC', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatDate(value: string | Date): string {
  return date.format(typeof value === 'string' ? new Date(value) : value)
}

/** El API manda centavos: 1990 → "$19,90". */
export function formatCents(cents: number): string {
  return money.format(cents / 100)
}

const dateTime = new Intl.DateTimeFormat('es-EC', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Guayaquil',
})

/** Fecha del sorteo en hora de Ecuador, la vea quien la vea. */
export function formatDrawDate(value: string): string {
  return dateTime.format(new Date(value))
}
