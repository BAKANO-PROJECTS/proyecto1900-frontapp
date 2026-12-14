<script setup lang="ts">
// Tómbola tipo bingo. Con `ticket`, las bolas salen del bombo una por una y
// revelan cada dígito; luego entra la tarjeta del ganador (slot). Se monta con
// :key="ticket" desde el padre, así un ganador nuevo vuelve a correr la revelación.
// Con "reducir movimiento" GSAP no corre y el número se ve directo.
import { computed, onUnmounted, ref } from 'vue'
import { useGsap, gsap } from '@/composables/useGsap'

const props = defineProps<{ ticket?: string | null; digits: number; spinning?: boolean }>()

const raiz = ref<HTMLElement | null>(null)
const bolas = computed(() =>
  props.ticket ? props.ticket.split('') : Array.from({ length: props.digits }, () => '?'),
)
let observer: IntersectionObserver | null = null
onUnmounted(() => observer?.disconnect())

// Bolas decorativas dentro del bombo, repartidas en círculo.
const deco = Array.from({ length: 10 }, (_, i) => ({ n: i, a: i * 36, r: i % 2 ? 28 : 52 }))

useGsap(raiz, () => {
  if (!props.ticket) return
  // IntersectionObserver y no ScrollTrigger: el ganador llega por polling cuando
  // la página ya cargó, y ScrollTrigger podía quedar con posiciones viejas y no
  // disparar nunca, dejando las bolas ocultas.
  const tl = gsap.timeline({ paused: true })
  observer = new IntersectionObserver(
    ([e]) => {
      if (!e?.isIntersecting) return
      tl.play()
      observer?.disconnect()
    },
    { threshold: 0.25 },
  )
  if (raiz.value) observer.observe(raiz.value)
  tl.to('.tombola__spin', { rotate: 540, duration: 1.4, ease: 'power2.inOut' })
  gsap.utils.toArray<HTMLElement>('.tombola__ball').forEach((bola, i) => {
    if (i > 0) tl.to('.tombola__spin', { rotate: `+=${180}`, duration: 0.5, ease: 'power2.inOut' })
    tl.from(bola, { y: -120, scale: 0.4, autoAlpha: 0, duration: 0.65, ease: 'back.out(1.7)' })
  })
  tl.from(
    '.tombola__card',
    { autoAlpha: 0, y: 24, scale: 0.97, duration: 0.7, ease: 'power3.out' },
    '+=0.25',
  )
})
</script>

<template>
  <div ref="raiz" class="tombola">
    <div class="tombola__drum" aria-hidden="true">
      <div class="tombola__spin" :class="{ 'is-spinning': spinning }">
        <span
          v-for="d in deco"
          :key="d.n"
          class="tombola__mini"
          :style="{ transform: `rotate(${d.a}deg) translateY(-${d.r}px) rotate(-${d.a}deg)` }"
        >
          {{ d.n }}
        </span>
      </div>
    </div>

    <div class="tombola__result">
      <p v-if="ticket" class="visually-hidden" aria-live="polite">Número ganador: {{ ticket }}</p>
      <span
        v-for="(b, i) in bolas"
        :key="i"
        class="tombola__ball"
        :class="{ 'tombola__ball--empty': !ticket }"
        aria-hidden="true"
      >
        {{ b }}
      </span>
    </div>

    <div v-if="ticket && $slots.default" class="tombola__card">
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss">
.tombola {
  @include flex(column, center, flex-start, 2rem);

  &__drum {
    position: relative;
    width: 11rem;
    height: 11rem;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, rgba($on-dark, 0.18), rgba($on-dark, 0.03) 60%);
    border: 2px solid rgba($accent-bright, 0.45);
    box-shadow:
      inset 0 0 40px rgba($accent-bright, 0.15),
      0 0 60px rgba($accent-bright, 0.18);

    // Soporte del bombo.
    &::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: -1.1rem;
      width: 5rem;
      height: 0.5rem;
      border-radius: $radius-pill;
      background: rgba($on-dark, 0.18);
      transform: translateX(-50%);
    }
  }

  &__spin {
    position: absolute;
    inset: 0;

    &.is-spinning {
      animation: girar 2.4s linear infinite;
    }
  }

  &__mini {
    position: absolute;
    left: 50%;
    top: 50%;
    @include flex(row, center, center);
    width: 1.6rem;
    height: 1.6rem;
    margin: -0.8rem 0 0 -0.8rem;
    border-radius: 50%;
    background: $on-dark;
    color: $forest-900;
    font-size: 0.7rem;
    font-weight: 800;

    &:nth-child(3n) {
      background: $accent-bright;
    }
  }

  &__result {
    @include flex(row, center, center, 0.5rem);
    flex-wrap: wrap;

    @include from('sm') {
      gap: 0.8rem;
    }
  }

  &__ball {
    @include flex(row, center, center);
    width: 3.5rem;
    height: 3.5rem;
    border-radius: 50%;
    background: radial-gradient(
      circle at 35% 30%,
      lighten($gold, 22%),
      $gold 55%,
      darken($gold, 18%)
    );
    color: $forest-950;
    font-family: $font-display;
    font-size: 1.6rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    box-shadow: 0 10px 30px rgba($gold, 0.35);

    @include from('md') {
      width: 4.5rem;
      height: 4.5rem;
      font-size: 2.1rem;
    }

    &--empty {
      background: transparent;
      border: 2px dashed rgba($on-dark, 0.3);
      color: rgba($on-dark, 0.45);
      box-shadow: none;
    }
  }

  &__card {
    width: 100%;
    max-width: 30rem;
  }
}

@keyframes girar {
  to {
    transform: rotate(360deg);
  }
}

@include reduced-motion {
  .tombola__spin.is-spinning {
    animation: none;
  }
}
</style>
