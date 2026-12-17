/** Forma con la que httpBase rechaza cualquier error del API. */
export interface ApiError {
  status: number
  message: string
  data?: unknown
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  pages: number
}

/** Lo que devuelve el backapp en /auth/login y /auth/me. */
export interface SessionUser {
  id: string
  email: string
  name: string
  phone: string
  accountType: 'customer' | 'admin' | string
}

// ─── Dominio: sorteos (contrato en proyecto1900-backapp/API.md) ───────────
export type RaffleStatus = 'draft' | 'active' | 'closed' | 'drawn'

export interface Winner {
  prize: string
  ticket: string
  buyerName: string
  city: string
  drawnAt: string
}

export interface BankAccount {
  bank: string
  type: string
  number: string
  holder: string
  idNumber: string
}

export interface Raffle {
  id: string
  slug: string
  title: string
  subtitle: string
  prize: { name: string; description: string; images: string[] }
  ticketPrice: number
  totalTickets: number
  soldTickets: number
  soldPercent: number
  minPerOrder: number
  maxPerOrder: number
  packs: number[]
  drawAt: string | null
  status: RaffleStatus
  rules: string
  promo: { title: string; text: string; endsAt: string } | null
  paymentMethods: { payphone: boolean; transfer: boolean }
  bankAccounts: BankAccount[]
  winners: Winner[]
}

export interface PromoAdmin {
  active: boolean
  title: string
  text: string
  endsAt: string | null
}

export interface RaffleAdmin extends Omit<Raffle, 'promo'> {
  promo: PromoAdmin
  createdAt: string
  reservedTickets: number
}

export type RaffleInput = Pick<
  Raffle,
  | 'title'
  | 'subtitle'
  | 'ticketPrice'
  | 'totalTickets'
  | 'minPerOrder'
  | 'maxPerOrder'
  | 'packs'
  | 'drawAt'
  | 'status'
  | 'rules'
  | 'paymentMethods'
  | 'bankAccounts'
> & { prize: { name: string; description: string }; promo: PromoAdmin }

export type OrderStatus = 'pending' | 'review' | 'paid' | 'rejected' | 'expired'
export type PaymentMethod = 'payphone' | 'transfer' | 'manual'

export interface OrderPublic {
  code: string
  accessKey?: string
  status: OrderStatus
  method: PaymentMethod
  quantity: number
  total: number
  raffle: { id: string; title: string; slug: string; drawAt: string | null }
  tickets: string[]
  expiresAt: string | null
  receiptUploaded: boolean
  rejectReason: string
  createdAt: string
}

export interface BuyerInput {
  name: string
  documentId: string
  email: string
  phone: string
  city: string
}

export interface BuyerAdmin extends BuyerInput {
  id: string
}

export interface OrderAdmin extends OrderPublic {
  id: string
  buyer: BuyerAdmin
  payphone: { transactionId: string; authorizationCode: string; cardBrand: string; lastDigits: string } | null
  reviewedAt: string | null
}

export interface PayphoneBox {
  token: string
  storeId: string
  clientTransactionId: string
  amount: number
  amountWithoutTax: number
  currency: 'USD'
  reference: string
  email: string
  phoneNumber: string
  documentId: string
}

export interface CreateOrderResponse {
  order: OrderPublic
  payphone?: PayphoneBox
  transfer?: { bankAccounts: BankAccount[]; amount: number }
}

export interface AdminStats {
  raffle: Raffle | null
  soldTickets: number
  revenue: number
  pendingReview: number
  pendingPayment: number
  buyers: number
  ordersToday: number
  salesByDay: Array<{ date: string; tickets: number; revenue: number }>
}

export interface TicketRow {
  ticket: string
  status: 'reserved' | 'sold'
  buyerName: string
  orderCode: string
}

export interface BuyerRow extends BuyerAdmin {
  orders: number
  tickets: number
  createdAt: string
}
