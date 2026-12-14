import { reactive, watch } from 'vue'
import type { BuyerInput } from '@/types'
import { documentError } from '@/utils/cedula'

export type BuyerField = keyof BuyerInput
export const BUYER_FIELDS: BuyerField[] = ['name', 'documentId', 'email', 'phone', 'city']

const DRAFT_KEY = 'p1900_buyer_draft'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// 09XXXXXXXX o +5939XXXXXXXX (el backend acepta los dos)
const PHONE = /^(09\d{8}|\+5939\d{8})$/

const rules: Record<BuyerField, (v: string) => string> = {
  name: (v) =>
    v.length < 3 || !/\p{L}{2}/u.test(v)
      ? 'Escribe tu nombre completo'
      : v.length > 80
        ? 'Máximo 80 caracteres'
        : '',
  documentId: documentError,
  email: (v) =>
    !v ? 'Ingresa tu correo' : EMAIL.test(v) ? '' : 'Revisa tu correo, parece incompleto',
  phone: (v) => (!v ? 'Ingresa tu celular' : PHONE.test(v) ? '' : 'Usa el formato 09XXXXXXXX'),
  city: (v) => (v.length < 2 ? 'Escribe tu ciudad' : v.length > 60 ? 'Máximo 60 caracteres' : ''),
}

export function normalizeBuyer(b: BuyerInput): BuyerInput {
  return {
    name: b.name.trim().replace(/\s+/g, ' '),
    documentId: b.documentId.trim().toUpperCase(),
    email: b.email.trim().toLowerCase(),
    phone: b.phone.replace(/[\s-]/g, ''),
    city: b.city.trim(),
  }
}

/** Estado y validación del formulario del comprador. Los errores se muestran al salir del campo. */
export function useBuyerForm() {
  const buyer = reactive<BuyerInput>({ name: '', documentId: '', email: '', phone: '', city: '' })
  // Si el comprador sale (bases, otra app) y vuelve, no pierde lo escrito. Solo en esta pestaña.
  try {
    Object.assign(buyer, JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}'))
  } catch {
    /* borrador corrupto: se ignora */
  }
  watch(buyer, (b) => sessionStorage.setItem(DRAFT_KEY, JSON.stringify(b)))
  const errors = reactive<Record<BuyerField, string>>({
    name: '',
    documentId: '',
    email: '',
    phone: '',
    city: '',
  })

  function validateField(field: BuyerField) {
    errors[field] = rules[field](normalizeBuyer(buyer)[field])
  }

  function validateAll(): boolean {
    BUYER_FIELDS.forEach(validateField)
    return BUYER_FIELDS.every((f) => !errors[f])
  }

  /** 400 del API: `{ details: { campo: mensaje } }`. Acepta "buyer.email" o "email". */
  function setServerErrors(details: Record<string, string>): boolean {
    let any = false
    for (const [key, message] of Object.entries(details)) {
      const field = key.replace(/^buyer\./, '') as BuyerField
      if (BUYER_FIELDS.includes(field)) {
        errors[field] = message
        any = true
      }
    }
    return any
  }

  return { buyer, errors, validateField, validateAll, setServerErrors }
}
