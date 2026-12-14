<script setup lang="ts">
import { computed } from 'vue'
import type { OrderStatus } from '@/types'

const props = defineProps<{ status: OrderStatus }>()

const map: Record<OrderStatus, { label: string; icon: string }> = {
  pending: { label: 'Esperando pago', icon: 'fa-solid fa-hourglass-half' },
  review: { label: 'Revisando tu pago', icon: 'fa-solid fa-magnifying-glass' },
  paid: { label: 'Pagado', icon: 'fa-solid fa-circle-check' },
  rejected: { label: 'Pago rechazado', icon: 'fa-solid fa-circle-xmark' },
  expired: { label: 'Reserva vencida', icon: 'fa-solid fa-clock-rotate-left' },
}

const info = computed(() => map[props.status] ?? map.pending)
</script>

<template>
  <span class="badge" :class="`badge--${status}`">
    <i :class="info.icon" aria-hidden="true"></i>
    {{ info.label }}
  </span>
</template>

<style scoped lang="scss">
.badge {
  @include flex(row, center, flex-start, 0.4rem);
  display: inline-flex;
  padding: 0.35rem 0.8rem;
  border-radius: $radius-pill;
  font-size: $text-sm;
  font-weight: 600;
  white-space: nowrap;

  &--pending {
    background: $warning-bg;
    color: darken($warning, 12%);
  }

  &--review {
    background: $info-bg;
    color: $info;
  }

  &--paid {
    background: $success-bg;
    color: $accent-deep;
  }

  &--rejected {
    background: $danger-bg;
    color: $danger;
  }

  &--expired {
    background: $sand;
    color: $ink-soft;
  }
}
</style>
