<script setup lang="ts">
import type { Winner } from '@/types'

defineProps<{ winner: Winner; compact?: boolean }>()

// Copy local (no está en site.ts).
const COPY = { ticket: 'Boleto', from: 'de' }
</script>

<template>
  <article class="winner" :class="{ 'winner--compact': compact }">
    <span class="winner__icon"><i class="fa-solid fa-trophy" aria-hidden="true"></i></span>
    <div class="winner__body">
      <p class="winner__prize">{{ winner.prize }}</p>
      <p class="winner__name">{{ winner.buyerName }}</p>
      <p class="winner__meta">
        {{ COPY.ticket }} <strong>{{ winner.ticket }}</strong>
        <template v-if="winner.city"> · {{ COPY.from }} {{ winner.city }}</template>
      </p>
    </div>
  </article>
</template>

<style scoped lang="scss">
.winner {
  @include flex(row, center, flex-start, 1.1rem);
  padding: 1.4rem 1.5rem;
  border-radius: $radius-md;
  background: linear-gradient(150deg, rgba($gold, 0.16), rgba($gold, 0.04));
  border: 1px solid rgba($gold, 0.55);
  color: $on-dark;
  text-align: left;

  &__icon {
    @include flex(row, center, center);
    flex-shrink: 0;
    width: 3.25rem;
    height: 3.25rem;
    border-radius: 50%;
    background: $gold;
    color: $forest-950;
    font-size: 1.3rem;
  }

  &__body {
    min-width: 0;
  }

  &__prize {
    font-size: $text-xs;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: $gold;
  }

  &__name {
    @include display($text-xl, 700);
    overflow-wrap: anywhere;
  }

  &__meta {
    font-size: $text-sm;
    color: $on-dark-soft;

    strong {
      color: $on-dark;
      font-variant-numeric: tabular-nums;
    }
  }

  &--compact {
    padding: 1rem 1.1rem;

    .winner__icon {
      width: 2.5rem;
      height: 2.5rem;
      font-size: 1rem;
    }
  }
}
</style>
