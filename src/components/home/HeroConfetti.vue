<script setup lang="ts">
// Ráfaga de confeti que celebra la entrada del hero, una sola vez por visita.
// Sale del centro, sube y cae con gravedad mientras gira y se apaga.
// Con "reducir movimiento" useGsap no corre y el confeti nunca aparece.
import { ref } from 'vue'
import { useGsap, gsap } from '@/composables/useGsap'

const raiz = ref<HTMLElement | null>(null)
// Colores de marca: verde brillante, blanco y el dorado de los acentos.
const piezas = Array.from({ length: 36 }, (_, i) => ({ n: i, c: ['v', 'b', 'd'][i % 3] }))

useGsap(raiz, () => {
  // El contenedor mide 0 (solo es el punto de salida): el ancho real es el del hero.
  const ancho = raiz.value?.parentElement?.offsetWidth ?? 390
  const r = gsap.utils.random
  gsap.utils.toArray<HTMLElement>('.confetti__piece').forEach((p) => {
    const tl = gsap.timeline({ delay: 0.55 + r(0, 0.25) })
    // Cada pieza sale de un punto distinto de una franja central, no todas del mismo pixel.
    tl.set(p, { autoAlpha: 1, x: r(-0.15, 0.15) * ancho, y: r(-40, 40), rotation: r(0, 360) })
      // Subida rápida que frena (impulso) y caída que acelera (gravedad).
      .to(p, {
        x: `+=${r(-0.42, 0.42) * ancho}`,
        y: -r(140, 300),
        rotation: `+=${r(180, 540)}`,
        duration: r(0.6, 0.9),
        ease: 'power2.out',
      })
      .to(p, {
        y: `+=${r(380, 620)}`,
        x: `+=${r(-0.08, 0.08) * ancho}`,
        rotation: `+=${r(180, 540)}`,
        duration: r(1.4, 2),
        ease: 'power1.in',
      })
      .to(p, { autoAlpha: 0, duration: 0.5 }, '-=0.5')
  })
})
</script>

<template>
  <div ref="raiz" class="confetti" aria-hidden="true">
    <span
      v-for="p in piezas"
      :key="p.n"
      class="confetti__piece"
      :class="`confetti__piece--${p.c}`"
    ></span>
  </div>
</template>

<style scoped lang="scss">
.confetti {
  position: absolute;
  left: 50%;
  top: 46%;
  width: 0;
  height: 0;
  z-index: 1;
  pointer-events: none;

  &__piece {
    position: absolute;
    width: 8px;
    height: 14px;
    border-radius: 2px;
    // Oculto hasta que GSAP lo lanza: es decoración, no contenido.
    visibility: hidden;
    opacity: 0;

    &--v {
      background: $accent-bright;
    }

    &--b {
      width: 6px;
      height: 10px;
      background: $on-dark;
    }

    &--d {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: $gold;
    }
  }
}
</style>
