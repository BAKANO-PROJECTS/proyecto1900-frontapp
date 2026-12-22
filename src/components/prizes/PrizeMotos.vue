<script setup lang="ts">
import { ref } from 'vue'
import type { PrizeCopy } from '@/config/prizes'
import { useGsap, gsap } from '@/composables/useGsap'
import PrizeHeading from './PrizeHeading.vue'
import moto from '@/assets/premios/moto.webp'

defineProps<{ prize: PrizeCopy }>()

const raiz = ref<HTMLElement | null>(null)
const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Caballito: sube sobre la llanta de atrás y cae con un rebote. Sale desde el ángulo
// en que esté la moto, así que tocar varias veces seguidas no la hace saltar.
let vuelta: gsap.core.Timeline | null = null
function caballito(motos: NodeListOf<Element>) {
  vuelta?.kill()
  gsap.killTweensOf(motos, 'rotation')
  vuelta = gsap.timeline()
  motos.forEach((moto, i) =>
    vuelta!
      .to(moto, { rotation: -17, duration: 0.34, ease: 'power2.out' }, i * 0.13)
      .to(moto, { rotation: 0, duration: 0.75, ease: 'bounce.out' }, i * 0.13 + 0.34),
  )
}

function acelerar() {
  if (calmo || !raiz.value) return
  caballito(raiz.value.querySelectorAll('.motos__tilt'))
  gsap.fromTo(
    raiz.value.querySelectorAll('.motos__line'),
    { xPercent: 130, autoAlpha: 0.9 },
    {
      xPercent: -260,
      autoAlpha: 0,
      duration: 0.7,
      stagger: 0.05,
      ease: 'power2.in',
      overwrite: true,
    },
  )
}

// Entran rodando desde la izquierda, una detrás de otra, con la llanta en el aire.
useGsap(raiz, () => {
  const st = { trigger: '.motos__stage', start: 'top 78%', once: true }
  gsap
    .timeline({ scrollTrigger: st })
    .from('.motos__ride--front', { xPercent: -170, duration: 1.15, ease: 'power3.out' }, 0)
    .from('.motos__ride--back', { xPercent: -210, duration: 1.25, ease: 'power3.out' }, 0.16)
    .from('.motos__tilt', { rotation: -15, duration: 0.8, stagger: 0.14, ease: 'bounce.out' }, 0.6)
})
</script>

<template>
  <article ref="raiz" class="motos">
    <PrizeHeading :prize="prize" />

    <button type="button" class="motos__stage" :aria-label="prize.action" @click="acelerar">
      <span v-for="n in 5" :key="n" class="motos__line" :style="{ top: `${22 + n * 12}%` }"></span>
      <span class="motos__ride motos__ride--back">
        <img
          class="motos__tilt"
          :src="moto"
          alt=""
          width="772"
          height="518"
          loading="lazy"
          decoding="async"
        />
      </span>
      <span class="motos__ride motos__ride--front">
        <img
          class="motos__tilt"
          :src="moto"
          alt=""
          width="772"
          height="518"
          loading="lazy"
          decoding="async"
        />
      </span>
    </button>
    <p class="motos__hint" aria-hidden="true">
      <i class="fa-solid fa-hand-pointer" aria-hidden="true"></i> {{ prize.action }}
    </p>
  </article>
</template>

<style scoped lang="scss">
.motos {
  position: relative;
  overflow: hidden;
  @include flex(column, stretch, flex-start, 1rem);
  padding: 2rem 1.5rem 1.25rem;
  border-radius: $radius-lg;
  background: linear-gradient(165deg, $accent-deep, $accent);
  color: $on-dark;

  @include from('md') {
    padding: 2.5rem 2.5rem 1.5rem;
  }

  &__stage {
    position: relative;
    width: 100%;
    margin-top: auto;
    aspect-ratio: 16 / 9.4;
    -webkit-tap-highlight-color: transparent;
    @include focus-ring($on-dark);
  }

  &__ride {
    position: absolute;
    display: block;

    // Sombra de contacto: ancla la moto al piso.
    &::before {
      content: '';
      position: absolute;
      inset: 90% 2% -6%;
      background: radial-gradient(ellipse, rgba($forest-950, 0.65), transparent 68%);
    }

    &--front {
      left: 0;
      bottom: 3%;
      width: 72%;
    }

    &--back {
      right: -3%;
      bottom: 15%;
      width: 58%;
    }
  }

  &__tilt {
    position: relative;
    width: 100%;
    height: auto;
    // Centro de la llanta trasera en la foto.
    transform-origin: 15% 86%;
  }

  &__line {
    position: absolute;
    right: 0;
    width: 34%;
    height: 3px;
    border-radius: $radius-pill;
    background: rgba($on-dark, 0.8);
    visibility: hidden;
  }

  &__hint {
    @include flex(row, center, center, 0.5rem);
    font-size: $text-sm;
    font-weight: 600;
  }
}
</style>
