/**
 * Escenas animadas de premios. Cada sorteo tiene las suyas, amarradas a su `slug`:
 * si se crea otro sorteo en /admin y no está acá, la portada usa la sección de
 * premio genérica con las fotos y textos del panel, y nunca muestra premios viejos.
 */
export interface PrizeCopy {
  /** Se usa como orden real del sorteo: primer premio, segundo premio… */
  place: string
  name: string
  detail: string
  action: string
}

export interface PrizeShowcase {
  title: string
  lead: string
  hero: { name: string; detail: string; lead: string }
  truck: PrizeCopy & { actionOff: string }
  motos: PrizeCopy
  phones: PrizeCopy
  cash: PrizeCopy & { amount: string; winners: number }
  social: { title: string; text: string; cta: string; message: string; copied: string }
}

const showcases: Record<string, PrizeShowcase> = {
  'gran-sorteo-febrero-2027': {
    title: 'Esto es lo que te puedes llevar',
    lead: 'Cuatro premios en un solo sorteo. Tócalos, que se mueven.',
    hero: {
      name: 'Camioneta Kia Tasman 2027',
      detail: 'Cero kilómetros',
      lead: 'También sorteamos dos motos Honda Navi, cinco iPhone 18 Pro Max y cinco premios de $100.',
    },
    truck: {
      place: 'Primer premio',
      name: 'Camioneta Kia Tasman 2027',
      detail: 'Cero kilómetros',
      action: 'Encender las luces',
      actionOff: 'Apagar las luces',
    },
    motos: {
      place: 'Segundo premio',
      name: 'Dos motos Honda Navi 2027',
      detail: 'Cero kilómetros. Dos ganadores, una moto para cada uno.',
      action: 'Acelerar las motos',
    },
    phones: {
      place: 'Tercer premio',
      name: 'iPhone 18 Pro Max',
      detail: 'Cinco ganadores',
      action: 'Disparar el flash',
    },
    cash: {
      place: 'Cuarto premio',
      name: '$100 para cada uno',
      detail: 'Cinco ganadores',
      action: 'Lanzar los billetes',
      amount: '$100',
      winners: 5,
    },
    social: {
      title: 'Comparte y también puedes ganar',
      text: 'Hay premios económicos para quienes compartan e interactúen en nuestras redes sociales.',
      cta: 'Compartir el sorteo',
      message:
        'Mira este sorteo: una Kia Tasman 2027, motos Honda Navi, iPhone 18 Pro Max y premios de $100.',
      copied: 'Enlace copiado. Pégalo donde quieras compartirlo.',
    },
  },
}

export function prizeShowcase(slug: string): PrizeShowcase | null {
  return showcases[slug] ?? null
}
