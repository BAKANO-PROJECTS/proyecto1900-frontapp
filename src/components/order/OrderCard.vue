<script setup lang="ts">
import type { OrderPublic } from '@/types'
import { formatCents, formatDrawDate } from '@/utils/format'
import TicketChips from './TicketChips.vue'
import OrderStatusBadge from './OrderStatusBadge.vue'

withDefaults(defineProps<{ order: OrderPublic; compact?: boolean; link?: string }>(), {
  compact: false,
  link: '',
})
</script>

<template>
  <article class="ocard" :class="{ 'ocard--compact': compact }">
    <header class="ocard__head">
      <div class="ocard__info">
        <p class="ocard__code">Orden {{ order.code }}</p>
        <p class="ocard__raffle">{{ order.raffle.title }}</p>
        <p v-if="order.raffle.drawAt" class="ocard__date">
          <i class="fa-regular fa-calendar" aria-hidden="true"></i>
          Sorteo: {{ formatDrawDate(order.raffle.drawAt) }}
        </p>
      </div>
      <OrderStatusBadge :status="order.status" />
    </header>
    <TicketChips :tickets="order.tickets" :size="compact ? 'sm' : 'lg'" />
    <footer class="ocard__foot">
      <span>{{ order.quantity }} {{ order.quantity === 1 ? 'boleto' : 'boletos' }}</span>
      <strong>{{ formatCents(order.total) }}</strong>
    </footer>
    <RouterLink v-if="link" :to="link" class="ocard__link">
      Ver orden <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
    </RouterLink>
  </article>
</template>

<style scoped lang="scss">
.ocard {
  @include card;
  @include flex(column, stretch, flex-start, 1.1rem);
  padding: 1.25rem;
  border-radius: $radius-md;

  @include from('md') {
    padding: 1.6rem;
  }

  &__head {
    @include flex(row, flex-start, space-between, 0.8rem);
    flex-wrap: wrap;
  }

  &__info {
    @include flex(column, flex-start, flex-start, 0.2rem);
    min-width: 0;
  }

  &__code {
    @include eyebrow;
    font-variant-numeric: tabular-nums;
    user-select: all;
  }

  &__raffle {
    @include display($text-xl, 600);
  }

  &__date {
    @include flex(row, center, flex-start, 0.4rem);
    font-size: $text-sm;
    color: $ink-soft;

    &::first-letter {
      text-transform: uppercase;
    }
  }

  &__foot {
    @include flex(row, baseline, space-between, 1rem);
    padding-top: 0.9rem;
    border-top: 1px dashed $line;
    color: $ink-soft;

    strong {
      font-family: $font-display;
      font-size: $text-xl;
      color: $ink;
      font-variant-numeric: tabular-nums;
    }
  }

  &__link {
    @include flex(row, center, center, 0.45rem);
    min-height: 2.75rem;
    border-radius: $radius-pill;
    background: $accent-soft;
    color: $accent-deep;
    font-weight: 600;
    touch-action: manipulation;

    &:active {
      transform: scale(0.98);
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        background: darken($accent-soft, 4%);
      }
    }
  }

  &--compact {
    padding: 1.1rem;
    gap: 0.8rem;

    .ocard__raffle {
      font-size: $text-lg;
    }
  }
}
</style>
