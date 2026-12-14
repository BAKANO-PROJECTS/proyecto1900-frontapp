<script setup lang="ts">
// Tómbola tipo bingo. Con `ticket`, las bolas salen del bombo una por una y
// revelan cada dígito; luego entra la tarjeta del ganador (slot). Se monta con
// :key="ticket" desde el padre, así un ganador nuevo vuelve a correr la revelación.
// Con "reducir movimiento" GSAP no corre y el número se ve directo.
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { site } from '@/config/site'
import { useGsap, gsap } from '@/composables/useGsap'

const props = defineProps<{ ticket?: string | null; digits: number; spinning?: boolean }>()

const raiz = ref<HTMLElement | null>(null)
// Antes del sorteo el bombo se puede tocar: gira y saca un "número de la suerte"
// (solo un juego, no reserva nada). Sube la expectativa y lleva a comprar.
const suerte = ref<string[] | null>(null)
const girando = ref(false)
const jugable = computed(() => !props.ticket && !props.spinning)
const bolas = computed(
  () =>
    props.ticket?.split('') ?? suerte.value ?? Array.from({ length: props.digits }, () => '?'),
)

async function probarSuerte() {
  if (girando.value) return
  girando.value = true
  suerte.value = null
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const spin = raiz.value?.querySelector('.tombola__spin')
  if (!quieto && spin) {
    await gsap.to(spin, { rotate: '+=1080', duration: 1.3, ease: 'power3.inOut' })
  }
  const n = Math.floor(Math.random() * 10 ** props.digits)
  suerte.value = String(n).padStart(props.digits, '0').split('')
  girando.value = false
  await nextTick()
  if (!quieto) {
    gsap.from(raiz.value?.querySelectorAll('.tombola__ball') ?? [], {
      y: -90,
      scale: 0.4,
      autoAlpha: 0,
      stagger: 0.14,
      duration: 0.55,
      ease: 'back.out(1.8)',
    })
  }
}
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
    <component
      :is="jugable ? 'button' : 'div'"
      :type="jugable ? 'button' : undefined"
      class="tombola__drum"
      :class="{ 'tombola__drum--play': jugable }"
      :aria-hidden="jugable ? undefined : 'true'"
      :aria-label="jugable ? site.lucky.hint : undefined"
      @click="jugable && probarSuerte()"
    >
      <div
        class="tombola__spin"
        :class="{ 'is-spinning': spinning, 'is-idle': jugable && !girando && !suerte }"
      >
        <span
          v-for="d in deco"
          :key="d.n"
          class="tombola__mini"
          :style="{ transform: `rotate(${d.a}deg) translateY(-${d.r}px) rotate(-${d.a}deg)` }"
        >
          {{ d.n }}
        </span>
      </div>
    </component>

    <p v-if="jugable" class="tombola__hint" aria-live="polite">
      <template v-if="suerte">{{ site.lucky.result }}</template>
      <template v-else>
        <i class="fa-solid fa-hand-pointer" aria-hidden="true"></i> {{ site.lucky.hint }}
      </template>
    </p>

    <div class="tombola__result">
      <p v-if="ticket" class="visually-hidden" aria-live="polite">Número ganador: {{ ticket }}</p>
      <span
        v-for="(b, i) in bolas"
        :key="i"
        class="tombola__ball"
        :class="{ 'tombola__ball--empty': !ticket && !suerte }"
        aria-hidden="true"
      >
        {{ b }}
      </span>
    </div>

    <a v-if="suerte" href="#comprar" class="btn btn--bright shine">
      {{ site.lucky.cta }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
    </a>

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

  &__drum--play {
    cursor: pointer;
    touch-action: manipulation;
    transition: transform 0.15s ease-out;

    &:active {
      transform: scale(0.96);
    }

    @include focus-ring($accent-bright);
  }

  &__hint {
    @include flex(row, center, center, 0.5rem);
    margin-top: -0.6rem;
    color: $on-dark-soft;
    font-size: $text-sm;
    text-align: center;
  }

  &__spin {
    position: absolute;
    inset: 0;

    // En reposo gira lento: el bombo se siente vivo antes del sorteo.
    &.is-idle {
      animation: girar 22s linear infinite;
    }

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
  .tombola__spin.is-idle,
  .tombola__spin.is-spinning {
    animation: none;
  }
}
</style>
