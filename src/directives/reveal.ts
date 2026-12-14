import type { Directive } from 'vue'

// v-reveal: el elemento sube y aparece la primera vez que entra en pantalla.
// v-reveal="120" lo retrasa 120 ms (para escalonar hermanos).
// La clase que lo oculta la pone el JS al montar: sin JS el contenido se ve igual.
// Con "reducir movimiento" solo se funde, sin desplazamiento (ver global.scss).
let observer: IntersectionObserver | null = null

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('is-revealed')
        observer?.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  )
  return observer
}

export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, { value }) {
    if (!('IntersectionObserver' in window)) return
    el.classList.add('reveal')
    if (value) el.style.setProperty('--reveal-delay', `${value}ms`)
    getObserver().observe(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
}
