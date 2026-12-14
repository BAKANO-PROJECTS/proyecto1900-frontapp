<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue'
import { useCountdown } from '@/composables/useCountdown'
import { useRaffleStore } from '@/stores/raffle'
import type { Raffle } from '@/types'
import DrawTombola from './DrawTombola.vue'
import WinnerCard from './WinnerCard.vue'

const props = defineProps<{ raffle: Raffle }>()
const store = useRaffleStore()
const { ended } = useCountdown(() => props.raffle.drawAt)

// Copy local (no está en site.ts).
const COPY = {
  eyebrow: 'Sorteo en vivo',
  before: 'El día del sorteo los números salen aquí, en vivo',
  beforeText:
    'Como en un bingo: el bombo gira y las bolas revelan el número ganador, dígito por dígito.',
  live: 'El sorteo está en curso',
  liveText: 'Quédate en esta página: el número ganador aparece aquí en cuanto salga.',
  done: '¡Tenemos ganador!',
  doneMany: 'Ganadores del sorteo',
  others: 'Otros ganadores',
}

const ganadores = computed(() =>
  [...props.raffle.winners].sort(
    (a, b) => new Date(a.drawnAt).getTime() - new Date(b.drawnAt).getTime(),
  ),
)
const ultimo = computed(() => ganadores.value[ganadores.value.length - 1] ?? null)
const anteriores = computed(() => ganadores.value.slice(0, -1).reverse())
const enVivo = computed(() => ended.value || props.raffle.status === 'drawn')
const digitos = computed(
  () => ultimo.value?.ticket.length ?? String(Math.max(0, props.raffle.totalTickets - 1)).length,
)

const titulo = computed(() => {
  if (ultimo.value) return ganadores.value.length > 1 ? COPY.doneMany : COPY.done
  return enVivo.value ? COPY.live : COPY.before
})

// Mientras el sorteo corre (pasó la fecha y no está cerrado como sorteado, o
// aún no hay ganadores) se consulta el API cada 5 s para mostrar cada número.
const debeConsultar = computed(
  () => ended.value && (props.raffle.status !== 'drawn' || ganadores.value.length === 0),
)
watch(debeConsultar, (si) => (si ? store.startPolling() : store.stopPolling()), { immediate: true })
onUnmounted(() => store.stopPolling())
</script>

<template>
  <section id="sorteo" class="live">
    <div class="live__inner">
      <header v-reveal class="live__head">
        <p class="live__eyebrow">
          <span v-if="enVivo && !ultimo" class="live__dot" aria-hidden="true"></span>
          {{ COPY.eyebrow }}
        </p>
        <h2 class="live__title">{{ titulo }}</h2>
        <p v-if="!ultimo" class="live__text">{{ enVivo ? COPY.liveText : COPY.beforeText }}</p>
      </header>

      <DrawTombola
        :key="ultimo?.ticket ?? 'reposo'"
        :ticket="ultimo?.ticket ?? null"
        :digits="digitos"
        :spinning="enVivo && !ultimo"
      >
        <WinnerCard v-if="ultimo" :winner="ultimo" />
      </DrawTombola>

      <div v-if="anteriores.length" class="live__others">
        <h3 class="live__others-title">{{ COPY.others }}</h3>
        <div class="live__others-list">
          <WinnerCard v-for="w in anteriores" :key="w.ticket" :winner="w" compact />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.live {
  position: relative;
  overflow: hidden;
  padding-block: $space-section;
  background:
    radial-gradient(ellipse at 50% 0%, rgba($accent-bright, 0.16), transparent 60%),
    linear-gradient(180deg, $forest-950, $forest-900);
  color: $on-dark;
  text-align: center;

  &__inner {
    @include container(960px);
    @include flex(column, center, flex-start, $space-lg);
  }

  &__head {
    @include flex(column, center, flex-start, 0.75rem);
  }

  &__eyebrow {
    @include eyebrow;
    @include flex(row, center, center, 0.5rem);
    color: $accent-bright;
  }

  &__dot {
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    background: #ff4d4d;
    animation: latido 1.2s ease-in-out infinite;
  }

  &__title {
    @include display($display-md, 800);
    max-width: 22ch;
  }

  &__text {
    color: $on-dark-soft;
    max-width: 48ch;
  }

  &__others {
    width: 100%;
    @include flex(column, stretch, flex-start, 1rem);
  }

  &__others-title {
    @include eyebrow;
    color: $on-dark-soft;
  }

  &__others-list {
    @include flex-cards(260px, 1rem);
  }
}

@keyframes latido {
  50% {
    opacity: 0.3;
  }
}
</style>
