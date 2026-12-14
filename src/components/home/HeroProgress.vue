<script setup lang="ts">
import { ref, watch } from 'vue'
import { useGsap, gsap } from '@/composables/useGsap'

const props = defineProps<{ percent: number }>()

// Copy local (no está en site.ts).
const LABEL = 'Boletos vendidos'

const raiz = ref<HTMLElement | null>(null)
// Arranca en el valor real: con "reducir movimiento" GSAP no corre y queda así.
const mostrado = ref(props.percent)
watch(
  () => props.percent,
  (v) => (mostrado.value = v),
)

useGsap(raiz, () => {
  const contador = { v: 0 }
  gsap.from('.progress__fill', { scaleX: 0, duration: 1.4, delay: 0.5, ease: 'power3.out' })
  gsap.to(contador, {
    v: props.percent,
    duration: 1.4,
    delay: 0.5,
    ease: 'power3.out',
    onUpdate: () => (mostrado.value = Math.round(contador.v)),
  })
})
</script>

<template>
  <div ref="raiz" class="progress">
    <div class="progress__head">
      <span class="progress__label">{{ LABEL }}</span>
      <span class="progress__value">{{ mostrado }}%</span>
    </div>
    <div
      class="progress__track"
      role="progressbar"
      :aria-label="LABEL"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="percent"
    >
      <span
        class="progress__fill"
        :style="{ transform: `scaleX(${Math.min(100, percent) / 100})` }"
      ></span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.progress {
  @include flex(column, stretch, flex-start, 0.55rem);

  &__head {
    @include flex(row, baseline, space-between, 1rem);
  }

  &__label {
    font-size: $text-sm;
    color: $on-dark-soft;
  }

  &__value {
    font-family: $font-display;
    font-size: $text-lg;
    font-weight: 700;
    color: $on-dark;
    font-variant-numeric: tabular-nums;
  }

  &__track {
    position: relative;
    height: 0.6rem;
    border-radius: $radius-pill;
    background: rgba($on-dark, 0.12);
    overflow: hidden;
  }

  &__fill {
    position: absolute;
    inset: 0;
    transform-origin: left center;
    border-radius: inherit;
    background: linear-gradient(90deg, $accent, $accent-bright);
    box-shadow: 0 0 18px rgba($accent-bright, 0.6);
  }
}
</style>
