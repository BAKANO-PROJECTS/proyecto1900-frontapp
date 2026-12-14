<script setup lang="ts">
import { computed } from 'vue'
import type { Raffle } from '@/types'
import { formatDrawDate } from '@/utils/format'

const props = defineProps<{ raffle: Raffle }>()

const state = computed(() => {
  const r = props.raffle
  if (r.status === 'drawn')
    return {
      icon: 'fa-solid fa-trophy',
      title: 'Este sorteo ya se realizó',
      text: 'Gracias por participar. Muy pronto anunciamos el próximo sorteo.',
    }
  if (r.status === 'active')
    return {
      icon: 'fa-solid fa-ticket',
      title: '¡Boletos agotados!',
      text: 'Se vendieron todos los boletos. Sigue el sorteo en vivo en esta página.',
    }
  return {
    icon: 'fa-solid fa-lock',
    title: 'Las ventas están cerradas',
    text: 'Por ahora no se pueden comprar boletos. Escríbenos si tienes dudas.',
  }
})
</script>

<template>
  <div class="closed" role="status">
    <span class="closed__icon"><i :class="state.icon" aria-hidden="true"></i></span>
    <h3 class="closed__title">{{ state.title }}</h3>
    <p class="closed__text">{{ state.text }}</p>
    <p v-if="raffle.drawAt && raffle.status !== 'drawn'" class="closed__date">
      Sorteo: {{ formatDrawDate(raffle.drawAt) }}
    </p>
    <RouterLink to="/#mis-boletos" class="btn btn--ghost">Consultar mis boletos</RouterLink>
  </div>
</template>

<style scoped lang="scss">
.closed {
  @include flex(column, center, center, 0.75rem);
  padding: $space-lg 0.5rem;
  text-align: center;

  &__icon {
    @include flex(row, center, center);
    width: 4rem;
    height: 4rem;
    border-radius: 50%;
    background: $sand;
    color: $accent-deep;
    font-size: 1.5rem;
  }

  &__title {
    @include display($text-xl, 600);
  }

  &__text {
    max-width: 30rem;
    color: $ink-soft;
  }

  &__date {
    font-weight: 600;
    color: $accent-deep;
    text-transform: capitalize;
  }
}
</style>
