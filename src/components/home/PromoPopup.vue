<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { site } from '@/config/site'
import { useCountdown } from '@/composables/useCountdown'
import { useBodyScroll } from '@/composables/useBodyScroll'
import { useFocusTrap } from '@/composables/useFocusTrap'

const props = defineProps<{ promo: { title: string; text: string; endsAt: string } }>()

// Una vez por sesión y por promo: si la cierran no vuelve a interrumpir al navegar.
const clave = `p1900_promo_${props.promo.endsAt}`
const abierta = ref(false)
const caja = ref<HTMLElement | null>(null)
const { partes, ended } = useCountdown(() => props.promo.endsAt)

// Con días por delante se muestran días; si no, horas, minutos y segundos como la referencia.
const bloques = computed(() => {
  const u = site.promo.units
  const p = partes.value
  const lista = [
    { v: p.hours, l: u.hours },
    { v: p.minutes, l: u.minutes },
    { v: p.seconds, l: u.seconds },
  ]
  return p.days > 0 ? [{ v: p.days, l: u.days }, ...lista] : lista
})

function cerrar() {
  abierta.value = false
  sessionStorage.setItem(clave, '1')
}

useBodyScroll(abierta)
useFocusTrap(abierta, () => [caja.value], cerrar)

let espera: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  if (sessionStorage.getItem(clave)) return
  // Deja ver el hero antes de interrumpir.
  espera = setTimeout(() => (abierta.value = !ended.value), 2500)
})
onUnmounted(() => clearTimeout(espera))
</script>

<template>
  <Teleport to="body">
    <Transition name="promo">
      <div v-if="abierta && !ended" class="promo" @click.self="cerrar">
        <div ref="caja" class="promo__box" role="dialog" aria-modal="true" :aria-label="promo.title">
          <button type="button" class="promo__x" :aria-label="site.promo.close" @click="cerrar">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
          <span class="promo__icon"><i class="fa-solid fa-bell" aria-hidden="true"></i></span>
          <h2 class="promo__title">{{ promo.title }}</h2>
          <p v-if="promo.text" class="promo__text">{{ promo.text }}</p>

          <p class="promo__ends">{{ site.promo.ends }}</p>
          <div class="promo__clock">
            <span v-for="b in bloques" :key="b.l" class="promo__unit">
              <strong>{{ String(b.v).padStart(2, '0') }}</strong>
              {{ b.l }}
            </span>
          </div>

          <a href="#comprar" class="btn btn--primary shine promo__cta" @click="cerrar">
            {{ site.promo.cta }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </a>
          <button type="button" class="promo__close" @click="cerrar">{{ site.promo.close }}</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.promo {
  position: fixed;
  inset: 0;
  z-index: 210;
  @include flex(row, center, center);
  padding: 1rem;
  background: $overlay;
  backdrop-filter: blur(3px);

  &__box {
    position: relative;
    @include flex(column, center, flex-start, 0.8rem);
    width: 100%;
    max-width: 26rem;
    max-height: 100%;
    overflow-y: auto;
    padding: 2.4rem 1.4rem 1.4rem;
    border-radius: $radius-lg;
    background: radial-gradient(circle at 50% 0%, $forest-700, $forest-950 75%);
    color: $on-dark;
    text-align: center;
    box-shadow: $shadow-lg;
  }

  &__x {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    @include flex(row, center, center);
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 50%;
    color: $on-dark;
    font-size: 1.2rem;
  }

  &__icon {
    font-size: 2.6rem;
    color: $gold;
    animation: timbre 1.6s ease-in-out infinite;
    transform-origin: 50% 10%;
  }

  &__title {
    @include display($display-sm, 800);
    text-transform: uppercase;
  }

  &__text {
    color: $on-dark-soft;
    white-space: pre-line;
  }

  &__ends {
    margin-top: 0.4rem;
    font-size: $text-sm;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  &__clock {
    @include flex(row, stretch, center, 0.5rem);
    width: 100%;
  }

  &__unit {
    @include flex(column, center, center, 0.1rem);
    flex: 1;
    max-width: 6rem;
    padding: 0.7rem 0.2rem;
    border-radius: $radius-md;
    background: rgba($forest-950, 0.7);
    border: 1px solid rgba($accent-bright, 0.3);
    font-size: 0.8rem;
    color: $on-dark-soft;

    strong {
      font-family: $font-display;
      font-size: 2rem;
      line-height: 1;
      color: $on-dark;
      font-variant-numeric: tabular-nums;
    }
  }

  &__cta {
    width: 100%;
    margin-top: 0.6rem;
  }

  &__close {
    min-height: 2.75rem;
    padding-inline: 1rem;
    font-weight: 600;
    color: $on-dark-soft;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
}

@keyframes timbre {
  0%, 60%, 100% { transform: rotate(0); }
  15% { transform: rotate(-14deg); }
  30% { transform: rotate(12deg); }
  45% { transform: rotate(-6deg); }
}

.promo-enter-active {
  transition: opacity 0.25s ease-out;

  .promo__box {
    transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
}

.promo-leave-active {
  transition: opacity 0.18s ease-in;
}

.promo-enter-from,
.promo-leave-to {
  opacity: 0;

  .promo__box {
    transform: scale(0.92);
  }
}

@include reduced-motion {
  .promo__icon {
    animation: none;
  }
  .promo-enter-from .promo__box {
    transform: none;
  }
}
</style>
