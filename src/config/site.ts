/**
 * El copy es configuración: todos los textos y datos de la marca viven acá.
 * Los datos de cada sorteo (premio, precio, fecha, bases) vienen del API y se
 * editan en /admin. Lo marcado con PENDIENTE se confirma con el cliente.
 */
export const PENDIENTE = '[Por confirmar]'

export const site = {
  name: 'Proyecto 1900',
  tagline: 'La suerte te está buscando.',
  description:
    'Proyecto 1900: sorteos en Cuenca, Ecuador. Compra tus boletos en línea, recibe tus números por correo y sigue el sorteo en vivo.',
  url: 'https://www.proyecto1900.com',
  city: 'Cuenca, Ecuador',
  // PENDIENTE: correo oficial del cliente
  email: 'hola@proyecto1900.com',
  // Solo dígitos con código de país
  whatsapp: '593987804520',
  social: {
    // Las redes vacías no se muestran
    instagram: 'https://www.instagram.com/1900grupo',
    facebook: 'https://www.facebook.com/profile.php?id=61597115113666',
    tiktok: 'https://www.tiktok.com/@grupo1900',
  },
  nav: [
    { label: 'Los premios', to: '/#premio' },
    { label: 'Cómo participar', to: '/#como-participar' },
    { label: 'Comprar boletos', to: '/#comprar' },
    { label: 'Mis boletos', to: '/#mis-boletos' },
    { label: 'Preguntas', to: '/#preguntas' },
  ],
  hero: {
    eyebrow: 'Sorteo oficial',
    cta: 'Comprar mis boletos',
    ctaSecondary: 'Cómo participar',
    countdownLabel: 'El sorteo empieza en',
    noDate: 'Fecha del sorteo por anunciar',
  },
  stepsCard: {
    title: 'Cómo participar',
    lead: 'Cuatro casillas y estás dentro. Toca cada una para marcarla.',
    bingo: '¡Bingo! Ya sabes cómo ganar',
    cta: 'Elegir mis boletos',
  },
  promo: {
    ends: 'La promo termina en',
    cta: 'Aprovechar la promo',
    close: 'Cerrar',
    units: { days: 'días', hours: 'horas', minutes: 'minutos', seconds: 'segundos' },
  },
  sold: {
    title: '¡Cantidades limitadas!',
    label: 'Números vendidos',
    text: 'Cada boleto vendido es un número menos disponible. Asegura los tuyos antes de que se agoten.',
    cta: 'Comprar antes de que se agoten',
  },
  lucky: {
    title: 'Prueba tu suerte',
    hint: 'Toca el bombo y descubre tu número de la suerte',
    result: 'Tu número de la suerte es',
    again: 'Girar otra vez',
    cta: 'Comprar boletos',
  },
  steps: [
    {
      icon: 'fa-solid fa-ticket',
      title: 'Elige tus boletos',
      text: 'Escoge cuántos boletos quieres. Mientras más tengas, más chances de ganar.',
    },
    {
      icon: 'fa-solid fa-credit-card',
      title: 'Paga seguro',
      text: 'Con tarjeta en línea o por transferencia. Tus datos viajan y se guardan cifrados.',
    },
    {
      icon: 'fa-solid fa-envelope-open-text',
      title: 'Recibe tus números',
      text: 'Tus números llegan a tu correo y los puedes consultar aquí cuando quieras.',
    },
    {
      icon: 'fa-solid fa-trophy',
      title: 'Sigue el sorteo en vivo',
      text: 'El día del sorteo los números salen aquí mismo, como en un bingo. ¡Atento!',
    },
  ],
  trust: [
    { icon: 'fa-solid fa-lock', text: 'Pago y datos cifrados' },
    { icon: 'fa-solid fa-bolt', text: 'Números apartados al instante' },
    { icon: 'fa-brands fa-whatsapp', text: 'Soporte por WhatsApp' },
  ],
  faq: [
    {
      q: '¿Cómo compro mis boletos?',
      a: 'Elige la cantidad en la sección "Comprar boletos", llena tus datos y paga con tarjeta o transferencia. Tus números se asignan al azar y te llegan al correo.',
    },
    {
      q: '¿Cuándo es el sorteo?',
      a: 'La fecha y hora exactas están en el contador de arriba. El sorteo se transmite en vivo y los números ganadores aparecen en esta misma página.',
    },
    {
      q: '¿Cómo sé que mi compra quedó registrada?',
      a: 'Al terminar el pago ves tus números en pantalla y te llega un correo. También puedes consultarlos en "Mis boletos" con tu cédula y tu correo.',
    },
    {
      q: 'Pagué por transferencia, ¿qué hago?',
      a: 'Sube la foto del comprobante en el enlace de tu orden. Revisamos el pago y confirmamos tus boletos por correo. Tus números quedan apartados mientras tanto.',
    },
    {
      q: '¿Mis datos están seguros?',
      a: 'Sí. La web usa HTTPS y tu cédula, correo y celular se guardan cifrados. Solo los usamos para contactarte si ganas.',
    },
    {
      q: '¿Cómo se elige al ganador?',
      a: 'Entre todos los boletos pagados, el sistema elige uno al azar, al estilo bingo, y lo muestra en vivo. Ningún número se puede elegir a mano.',
    },
  ],
  legal: {
    // PENDIENTE: razón social, RUC y permiso del sorteo
    owner: 'Jimmy Nelson Ordóñez Torres',
    note: 'Bases y condiciones del sorteo publicadas en esta página.',
  },
} as const

export function whatsappLink(
  message = 'Hola, quiero información sobre el sorteo de Proyecto 1900',
): string {
  if (!site.whatsapp) return '#'
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`
}
