<script setup lang="ts">
// Números de boleto como "ticketitos": muesca a los lados y número grande.
withDefaults(defineProps<{ tickets: string[]; size?: 'sm' | 'lg' }>(), { size: 'lg' })
</script>

<template>
  <ul class="tickets" :class="`tickets--${size}`" aria-label="Tus números">
    <li v-for="ticket in tickets" :key="ticket" class="tickets__item">
      <span class="tickets__label" aria-hidden="true">N.º</span>
      <span class="tickets__number">{{ ticket }}</span>
    </li>
  </ul>
</template>

<style scoped lang="scss">
.tickets {
  @include flex(row, stretch, flex-start, 0.6rem);
  flex-wrap: wrap;
  list-style: none;
  margin: 0;
  padding: 0;

  &__item {
    position: relative;
    @include flex(column, center, center, 0.1rem);
    min-width: 5.6rem;
    padding: 0.7rem 1.1rem;
    background: $surface;
    border: 1.5px dashed rgba($accent, 0.45);
    border-radius: $radius-sm;
    box-shadow: $shadow-sm;

    // Muescas laterales del ticket
    &::before,
    &::after {
      content: '';
      position: absolute;
      top: 50%;
      width: 0.8rem;
      height: 0.8rem;
      margin-top: -0.4rem;
      border-radius: 50%;
      background: $paper;
      border: 1.5px dashed rgba($accent, 0.45);
    }

    &::before {
      left: -0.45rem;
      clip-path: inset(0 0 0 50%);
    }

    &::after {
      right: -0.45rem;
      clip-path: inset(0 50% 0 0);
    }
  }

  &__label {
    font-size: $text-xs;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: $ink-muted;
  }

  &__number {
    font-family: $font-display;
    font-size: 1.7rem;
    font-weight: 600;
    line-height: 1;
    color: $accent-deep;
    font-variant-numeric: tabular-nums;
  }

  &--sm {
    gap: 0.4rem;

    .tickets__item {
      min-width: 4.2rem;
      padding: 0.45rem 0.75rem;
      box-shadow: none;
    }

    .tickets__label {
      display: none;
    }

    .tickets__number {
      font-size: 1.15rem;
    }
  }
}
</style>
