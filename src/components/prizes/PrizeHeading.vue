<script setup lang="ts">
import type { PrizeCopy } from '@/config/prizes'

defineProps<{ prize: PrizeCopy }>()
</script>

<template>
  <header class="heading">
    <p class="heading__place">{{ prize.place }}</p>
    <h3 class="heading__name">{{ prize.name }}</h3>
    <p class="heading__detail">{{ prize.detail }}</p>
  </header>
</template>

<style scoped lang="scss">
// Los colores salen de la escena que lo contiene (--place) y de su `color`.
.heading {
  @include flex(column, flex-start, flex-start, 0.5rem);

  &__place {
    font-family: $font-display;
    font-size: $text-lg;
    font-weight: 700;
    color: var(--place, currentColor);
  }

  &__name {
    @include display($display-md, 800);
    max-width: 14ch;
  }

  &__detail {
    font-size: $text-lg;
    font-weight: 600;
    opacity: 0.86;
  }
}
</style>
