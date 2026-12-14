<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps<{ expiresAt: string; label?: string }>()
const emit = defineEmits<{ expired: [] }>()

const now = ref(Date.now())
const left = computed(() => Math.max(0, new Date(props.expiresAt).getTime() - now.value))
let fired = false

const timer = window.setInterval(() => {
  now.value = Date.now()
  if (left.value === 0 && !fired) {
    fired = true
    window.clearInterval(timer)
    emit('expired')
  }
}, 1000)
onBeforeUnmount(() => window.clearInterval(timer))

const text = computed(() => {
  const total = Math.floor(left.value / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m}:${s}`
})
</script>

<template>
  <p class="timer" :class="{ 'timer--low': left < 120000 }">
    <i class="fa-solid fa-stopwatch" aria-hidden="true"></i>
    <span>{{ label || 'Tus números están reservados por' }}</span>
    <strong role="timer">{{ text }}</strong>
  </p>
</template>

<style scoped lang="scss">
.timer {
  @include flex(row, center, flex-start, 0.5rem);
  flex-wrap: wrap;
  margin: 0;
  padding: 0.7rem 0.95rem;
  border-radius: $radius-sm;
  background: $warning-bg;
  color: darken($warning, 16%);
  font-size: $text-sm;
  font-weight: 500;

  strong {
    font-family: $font-display;
    font-size: $text-lg;
    font-variant-numeric: tabular-nums;
  }

  &--low {
    background: $danger-bg;
    color: $danger;
  }
}
</style>
