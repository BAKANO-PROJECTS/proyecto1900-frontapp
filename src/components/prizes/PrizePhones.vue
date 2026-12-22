<script setup lang="ts">
import { ref } from 'vue'
import type { PrizeCopy } from '@/config/prizes'
import { useGsap, gsap } from '@/composables/useGsap'
import PrizeHeading from './PrizeHeading.vue'
import negro from '@/assets/premios/iphone-negro.webp'
import blanco from '@/assets/premios/iphone-blanco.webp'
import celeste from '@/assets/premios/iphone-celeste.webp'
import vino from '@/assets/premios/iphone-vino.webp'

defineProps<{ prize: PrizeCopy }>()

// Posición y ancho en % de la foto original: cada uno tapa el borde del de atrás.
const telefonos = [
  { src: negro, x: 0, w: 22.2, r: 291 / 686 },
  { src: blanco, x: 21.9, w: 22.7, r: 298 / 735 },
  { src: celeste, x: 44.5, w: 22.5, r: 294 / 761 },
  { src: vino, x: 66.8, w: 33.2, r: 436 / 778 },
]

const raiz = ref<HTMLElement | null>(null)

function flash() {
  if (!raiz.value) return
  gsap.fromTo(
    raiz.value.querySelector('.phones__flash'),
    { autoAlpha: 0.9 },
    { autoAlpha: 0, duration: 0.75, ease: 'power2.out', overwrite: true },
  )
}

// Salen de la ranura de derecha a izquierda: el de adelante primero, para que
// nunca se vea el borde recortado de los de atrás.
useGsap(raiz, () => {
  gsap
    .timeline({ scrollTrigger: { trigger: '.phones__stage', start: 'top 80%', once: true } })
    .from('.phones__item', {
      yPercent: 108,
      duration: 0.95,
      ease: 'back.out(1.15)',
      stagger: { each: 0.12, from: 'end' },
    })
    .call(flash, undefined, 1.15)
})
</script>

<template>
  <article ref="raiz" class="phones">
    <PrizeHeading :prize="prize" />

    <button type="button" class="phones__stage" :aria-label="prize.action" @click="flash">
      <img
        v-for="(t, i) in telefonos"
        :key="t.src"
        class="phones__item"
        :src="t.src"
        alt=""
        loading="lazy"
        decoding="async"
        :style="{ left: `${t.x}%`, width: `${t.w}%`, aspectRatio: t.r, zIndex: i + 1 }"
      />
      <span class="phones__flash"></span>
    </button>
    <p class="phones__hint" aria-hidden="true">
      <i class="fa-solid fa-bolt" aria-hidden="true"></i> {{ prize.action }}
    </p>
  </article>
</template>

<style scoped lang="scss">
.phones {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  @include flex(column, stretch, flex-start, 1.25rem);
  --place: #{$accent-deep};
  padding: 2rem 1.5rem 0;
  border-radius: $radius-lg;
  background: $sand;
  color: $ink;

  @include from('md') {
    padding: 2.5rem 2.5rem 0;
  }

  &__stage {
    position: relative;
    width: 100%;
    margin-top: auto;
    aspect-ratio: 1314 / 792;
    overflow: hidden;
    @include focus-ring;
  }

  &__item {
    position: absolute;
    bottom: 0;
    height: auto;
    max-width: none;
  }

  // El flash nace en la lámpara del último iPhone y blanquea la escena.
  &__flash {
    position: absolute;
    inset: 0;
    z-index: 9;
    visibility: hidden;
    background: radial-gradient(
      circle at 95.6% 21%,
      #fff 0 8%,
      rgba(#fff, 0.85) 30%,
      rgba(#fff, 0.35) 75%
    );
  }

  // Tapa la base recortada de los teléfonos, como si salieran de una caja.
  &__hint {
    @include flex(row, center, center, 0.5rem);
    position: relative;
    margin: -1.25rem -2.5rem 0;
    padding: 0.9rem 1rem;
    background: $ink;
    color: $on-dark;
    font-size: $text-sm;
    font-weight: 600;
  }
}
</style>
