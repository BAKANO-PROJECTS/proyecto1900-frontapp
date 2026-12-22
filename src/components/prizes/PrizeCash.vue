<script setup lang="ts">
import { ref } from 'vue'
import type { PrizeShowcase } from '@/config/prizes'
import { site } from '@/config/site'
import { useGsap, gsap } from '@/composables/useGsap'
import PrizeHeading from './PrizeHeading.vue'

const props = defineProps<{ prize: PrizeShowcase['cash'] }>()

const raiz = ref<HTMLElement | null>(null)
const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Abanico: un billete por ganador, repartidos alrededor del centro.
const medio = (props.prize.winners - 1) / 2
const billetes = Array.from({ length: props.prize.winners }, (_, i) => ({
  giro: (i - medio) * 13,
  x: (i - medio) * 26,
  y: Math.abs(i - medio) ** 2 * 5,
}))

let vuelo: gsap.core.Timeline | null = null
function lanzar() {
  if (calmo || !raiz.value) return
  const notas = raiz.value.querySelectorAll('.cash__flip')
  // Si aún están en el aire, el nuevo lanzamiento sigue desde donde van.
  vuelo?.kill()
  vuelo = gsap
    .timeline()
    .to(notas, {
      yPercent: () => gsap.utils.random(-95, -55),
      xPercent: (i: number) => (i - medio) * 24,
      rotationX: () => gsap.utils.random([360, -360]),
      rotationZ: () => gsap.utils.random(-22, 22),
      duration: 0.6,
      stagger: 0.04,
      ease: 'power2.out',
    })
    .to(notas, {
      yPercent: 0,
      xPercent: 0,
      rotationZ: 0,
      duration: 0.7,
      stagger: 0.04,
      ease: 'bounce.out',
    })
    .set(notas, { rotationX: 0 })
}

// El fajo cerrado se abre en abanico.
useGsap(raiz, () => {
  gsap.from('.cash__note', {
    x: 0,
    y: 60,
    rotation: 0,
    duration: 0.9,
    stagger: 0.05,
    ease: 'back.out(1.5)',
    scrollTrigger: { trigger: '.cash__fan', start: 'top 82%', once: true },
  })
})
</script>

<template>
  <article ref="raiz" class="cash">
    <div class="cash__copy">
      <PrizeHeading :prize="prize" />
      <button type="button" class="btn btn--dark cash__btn" @click="lanzar">
        <i class="fa-solid fa-money-bill-wave" aria-hidden="true"></i> {{ prize.action }}
      </button>
    </div>

    <div class="cash__fan" aria-hidden="true">
      <div
        v-for="(b, i) in billetes"
        :key="i"
        class="cash__note"
        :style="{ transform: `translate(${b.x}px, ${b.y}px) rotate(${b.giro}deg)` }"
      >
        <div class="cash__flip">
          <img src="/logo-mark.svg" alt="" width="28" height="31" />
          <strong>{{ prize.amount }}</strong>
          <span>{{ site.name }}</span>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.cash {
  @include flex(column, stretch, flex-start, 2rem);
  overflow: hidden;
  padding: 2rem 1.5rem 2.5rem;
  border-radius: $radius-lg;
  background: $gold;
  color: $forest-950;

  @include from('md') {
    flex-direction: row;
    align-items: center;
    padding: 2.5rem;
  }

  &__copy {
    @include flex(column, flex-start, flex-start, 1.5rem);

    @include from('md') {
      flex: 1 1 50%;
    }
  }

  &__btn {
    min-height: 3rem;
  }

  &__fan {
    position: relative;
    height: 13.5rem;
    perspective: 900px;

    @include from('md') {
      flex: 1 1 50%;
      height: 16rem;
    }
  }

  &__note {
    position: absolute;
    left: calc(50% - 5.25rem);
    top: 1.75rem;
    width: 10.5rem;
    height: 5.2rem;
    transform-origin: 50% 190%;
    transform-style: preserve-3d;

    @include from('md') {
      left: calc(50% - 6.5rem);
      width: 13rem;
      height: 6.2rem;
    }

    @include from('lg') {
      left: calc(50% - 8rem);
      width: 16rem;
      height: 7.6rem;
    }
  }

  &__flip {
    position: relative;
    @include flex(column, center, center, 0);
    height: 100%;
    border-radius: $radius-sm;
    background: linear-gradient(120deg, #e6f6ea, #bfe6cb);
    box-shadow:
      inset 0 0 0 5px #e6f6ea,
      inset 0 0 0 7px $accent,
      0 8px 22px rgba($forest-950, 0.28);
    color: $accent-deep;

    img {
      position: absolute;
      left: 1.1rem;
      top: 1rem;
      width: 1.5rem;
      height: auto;
    }

    strong {
      font-family: $font-display;
      font-size: clamp(2.3rem, 1.9rem + 1.6vw, 2.9rem);
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.03em;
    }

    span {
      font-size: 0.72rem;
      font-weight: 700;
    }
  }
}
</style>
