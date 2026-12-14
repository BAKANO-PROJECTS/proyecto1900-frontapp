<script setup lang="ts">
// Avance del sorteo activo y cuenta regresiva corta ("3 d 4 h") al sorteo.
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { formatDrawDate } from '@/utils/format'
import type { Raffle } from '@/types'

const props = defineProps<{ raffle: Raffle }>()

const ahora = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (ahora.value = Date.now()), 30000)))
onUnmounted(() => clearInterval(timer))

const faltan = computed(() => {
  if (!props.raffle.drawAt) return ''
  const ms = new Date(props.raffle.drawAt).getTime() - ahora.value
  if (ms <= 0) return 'Ya es hora de sortear'
  const min = Math.floor(ms / 60000)
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  return d ? `Faltan ${d} d ${h} h` : `Faltan ${h} h ${min % 60} min`
})
</script>

<template>
  <article class="prog">
    <div class="prog__top">
      <div class="prog__info">
        <p class="prog__eyebrow">Sorteo activo</p>
        <h2 class="prog__title">{{ raffle.title }}</h2>
      </div>
      <p v-if="faltan" class="prog__count">
        <i class="fa-regular fa-clock" aria-hidden="true"></i> {{ faltan }}
      </p>
    </div>
    <div
      class="prog__track"
      role="progressbar"
      :aria-valuenow="raffle.soldPercent"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label="Boletos vendidos"
    >
      <span class="prog__fill" :style="{ transform: `scaleX(${raffle.soldPercent / 100})` }"></span>
    </div>
    <p class="prog__nums">
      <strong>{{ raffle.soldPercent }}%</strong>
      <span>{{ raffle.soldTickets.toLocaleString('es-EC') }} de {{ raffle.totalTickets.toLocaleString('es-EC') }} boletos</span>
    </p>
    <p v-if="raffle.drawAt" class="prog__fecha">Sorteo: {{ formatDrawDate(raffle.drawAt) }}</p>
  </article>
</template>

<style scoped lang="scss">
.prog {
  @include flex(column, stretch, flex-start, 0.75rem);
  padding: 1.25rem;
  border-radius: 14px;
  color: $on-dark;
  background: $forest-900;

  &__top {
    @include flex(row, flex-start, space-between, 1rem);
    flex-wrap: wrap;
  }

  &__info {
    min-width: 0;
  }

  &__eyebrow {
    @include eyebrow;
    color: $accent-bright;
  }

  &__title {
    @include display($text-xl, 600);
    margin-top: 0.25rem;
  }

  &__count {
    @include flex(row, center, flex-start, 0.4rem);
    padding: 0.35rem 0.75rem;
    border-radius: $radius-pill;
    font-size: $text-sm;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    background: rgba($on-dark, 0.1);
  }

  &__track {
    height: 0.75rem;
    border-radius: $radius-pill;
    overflow: hidden;
    background: rgba($on-dark, 0.14);
  }

  &__fill {
    display: block;
    height: 100%;
    background: $accent-bright;
    transform-origin: left;
    transition: transform 0.8s $ease;
  }

  &__nums {
    @include flex(row, baseline, space-between, 0.75rem);
    flex-wrap: wrap;
    font-variant-numeric: tabular-nums;
    color: $on-dark-soft;

    strong {
      @include display($text-xl, 600);
      color: $on-dark;
    }
  }

  &__fecha {
    font-size: $text-sm;
    color: $on-dark-soft;
  }
}
</style>
