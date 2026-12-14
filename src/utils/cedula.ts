/**
 * Validación del documento del comprador (mismo criterio que el backend).
 *
 * Cédula ecuatoriana (10 dígitos), algoritmo módulo 10:
 *  1. Los dos primeros dígitos son la provincia: 01 a 24, o 30 (ecuatorianos registrados en el exterior).
 *  2. El tercer dígito es menor que 6 (persona natural).
 *  3. Los nueve primeros dígitos se multiplican, en orden, por 2, 1, 2, 1, 2, 1, 2, 1, 2.
 *     Si un producto pasa de 9 se le resta 9. Se suman todos los productos.
 *  4. Verificador = (10 - suma % 10) % 10, y debe ser igual al décimo dígito.
 *
 * RUC (13 dígitos): persona natural = cédula válida + establecimiento (001…); sociedades (tercer dígito 6 o 9)
 * no se validan con dígito verificador porque el SRI ya emite RUC nuevos que no lo cumplen.
 * Pasaporte: 5 a 20 letras o números.
 */
export function isValidCedula(value: string): boolean {
  if (!/^\d{10}$/.test(value)) return false
  const province = Number(value.slice(0, 2))
  if (!((province >= 1 && province <= 24) || province === 30)) return false
  if (Number(value[2]) >= 6) return false

  let sum = 0
  for (let i = 0; i < 9; i++) {
    let product = Number(value[i]) * (i % 2 === 0 ? 2 : 1)
    if (product > 9) product -= 9
    sum += product
  }
  return (10 - (sum % 10)) % 10 === Number(value[9])
}

export function isValidRuc(value: string): boolean {
  if (!/^\d{13}$/.test(value) || value.endsWith('000')) return false
  const third = Number(value[2])
  if (third < 6) return isValidCedula(value.slice(0, 10))
  const province = Number(value.slice(0, 2))
  return (third === 6 || third === 9) && ((province >= 1 && province <= 24) || province === 30)
}

/** Devuelve el mensaje de error o '' si el documento es válido. */
export function documentError(raw: string): string {
  const value = raw.trim().toUpperCase()
  if (!value) return 'Ingresa tu cédula, RUC o pasaporte'
  if (/^\d{10}$/.test(value))
    return isValidCedula(value) ? '' : 'Esta cédula no es válida, revisa los dígitos'
  if (/^\d{13}$/.test(value)) return isValidRuc(value) ? '' : 'Este RUC no es válido'
  return /^[A-Z0-9]{5,20}$/.test(value)
    ? ''
    : 'Ingresa una cédula de 10 dígitos, un RUC o un pasaporte válido'
}
