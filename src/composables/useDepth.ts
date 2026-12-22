import type { Ref } from 'vue'
import { gsap } from 'gsap'
import { useGsap } from './useGsap'

/**
 * Profundidad con el puntero: cada hijo con `data-depth="12"` se desplaza hasta
 * 12 px según dónde esté el mouse, y las capas parecen estar a distinta distancia.
 * Solo con mouse: en táctil no hay hover y no aporta nada.
 */
export function useDepth(raiz: Ref<HTMLElement | null>) {
  useGsap(raiz, () => {
    const el = raiz.value
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const capas = gsap.utils.toArray<HTMLElement>('[data-depth]', el).map((capa) => ({
      x: gsap.quickTo(capa, 'x', { duration: 0.9, ease: 'power3.out' }),
      y: gsap.quickTo(capa, 'y', { duration: 0.9, ease: 'power3.out' }),
      fuerza: Number(capa.dataset.depth),
    }))
    const mover = (dx: number, dy: number) =>
      capas.forEach((c) => {
        c.x(-dx * c.fuerza)
        c.y(-dy * c.fuerza * 0.4)
      })
    const alMover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      mover(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    }
    const alSalir = () => mover(0, 0)

    el.addEventListener('pointermove', alMover)
    el.addEventListener('pointerleave', alSalir)
    return () => {
      el.removeEventListener('pointermove', alMover)
      el.removeEventListener('pointerleave', alSalir)
    }
  })
}
