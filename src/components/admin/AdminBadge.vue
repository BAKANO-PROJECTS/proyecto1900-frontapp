<script setup lang="ts">
import type { Tono } from './etiquetas'

defineProps<{ tono: Tono; label: string }>()
</script>

<template>
  <span class="badge" :class="`badge--${tono}`">{{ label }}</span>
</template>

<style scoped lang="scss">
.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.6rem;
  border-radius: $radius-pill;
  font-size: $text-xs;
  font-weight: 600;
  white-space: nowrap;

  &::before {
    content: '';
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 50%;
    background: currentColor;
  }

  &--ok {
    color: $accent-deep;
    background: $success-bg;
  }

  &--warn {
    color: darken($warning, 10%);
    background: $warning-bg;
  }

  &--info {
    color: $info;
    background: $info-bg;
  }

  &--danger {
    color: $danger;
    background: $danger-bg;
  }

  &--muted {
    color: $ink-muted;
    background: $sand;
  }
}
</style>
