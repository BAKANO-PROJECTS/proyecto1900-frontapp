<script setup lang="ts">
// Ventas por día en barras de CSS: suficiente para ver la tendencia sin una librería.
import { computed } from 'vue'
import { formatCents } from '@/utils/format'
import type { AdminStats } from '@/types'

const props = defineProps<{ dias: AdminStats['salesByDay'] }>()

const corto = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const tope = computed(() => Math.max(1, ...props.dias.map((d) => d.tickets)))
const totalBoletos = computed(() => props.dias.reduce((s, d) => s + d.tickets, 0))
</script>

<template>
  <article class="chart">
    <header class="chart__head">
      <h2 class="chart__title">Ventas por día</h2>
      <p class="chart__sub">{{ totalBoletos }} boletos en {{ dias.length }} días</p>
    </header>
    <p v-if="!dias.length" class="chart__vacio">Todavía no hay ventas para graficar.</p>
    <ol v-else class="chart__bars">
      <li
        v-for="d in dias"
        :key="d.date"
        class="chart__col"
        :title="`${corto.format(new Date(d.date))}: ${d.tickets} boletos, ${formatCents(d.revenue)}`"
      >
        <span class="chart__num">{{ d.tickets }}</span>
        <span class="chart__bar" :style="{ height: `${Math.max(2, (d.tickets / tope) * 100)}%` }"></span>
        <span class="chart__dia">{{ corto.format(new Date(d.date)) }}</span>
        <span class="visually-hidden">{{ d.tickets }} boletos, {{ formatCents(d.revenue) }}</span>
      </li>
    </ol>
  </article>
</template>

<style scoped lang="scss">
.chart {
  @include card;
  padding: 1.25rem;

  &__head {
    @include flex(row, baseline, space-between, 0.75rem);
    flex-wrap: wrap;
    margin-bottom: 1rem;
  }

  &__title {
    @include display($text-lg, 600);
  }

  &__sub,
  &__vacio {
    font-size: $text-sm;
    color: $ink-muted;
  }

  &__bars {
    @include flex(row, stretch, flex-start, 0.3rem);
    height: 12rem;
    list-style: none;
    padding: 0;
    overflow-x: auto;
  }

  &__col {
    @include flex(column, center, flex-end, 0.3rem);
    flex: 1 0 1.6rem;
    min-width: 1.6rem;
  }

  &__num {
    font-size: 0.7rem;
    color: $ink-muted;
    font-variant-numeric: tabular-nums;
  }

  &__bar {
    width: 100%;
    max-width: 2.5rem;
    border-radius: 6px 6px 2px 2px;
    background: $accent;
    transform-origin: bottom;
    animation: crecer 0.6s $ease both;
  }

  &__dia {
    font-size: 0.65rem;
    color: $ink-muted;
    white-space: nowrap;
  }
}

@keyframes crecer {
  from {
    transform: scaleY(0);
  }
}

@include reduced-motion {
  .chart__bar {
    animation: none;
  }
}
</style>
