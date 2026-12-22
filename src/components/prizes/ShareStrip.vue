<script setup lang="ts">
import type { PrizeShowcase } from '@/config/prizes'
import { useToastStore } from '@/stores/toast'

const props = defineProps<{ copy: PrizeShowcase['social'] }>()
const toast = useToastStore()

const redes = ['fa-facebook-f', 'fa-instagram', 'fa-tiktok', 'fa-youtube']

// En el celular abre el menú de compartir del sistema; en escritorio copia el enlace.
async function compartir() {
  const url = window.location.origin
  if (navigator.share) {
    // Cerrar el menú sin compartir rechaza la promesa: no es un error.
    await navigator.share({ text: props.copy.message, url }).catch(() => undefined)
    return
  }
  try {
    await navigator.clipboard.writeText(`${props.copy.message} ${url}`)
    toast.success(props.copy.copied)
  } catch {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${props.copy.message} ${url}`)}`,
      '_blank',
      'noopener',
    )
  }
}
</script>

<template>
  <div class="share">
    <div class="share__icons" aria-hidden="true">
      <i v-for="r in redes" :key="r" class="fa-brands" :class="r" aria-hidden="true"></i>
    </div>
    <div class="share__copy">
      <h3 class="share__title">{{ copy.title }}</h3>
      <p>{{ copy.text }}</p>
    </div>
    <button type="button" class="btn btn--bright share__btn" @click="compartir">
      <i class="fa-solid fa-share-nodes" aria-hidden="true"></i> {{ copy.cta }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.share {
  @include flex(column, flex-start, flex-start, 1.25rem);
  color: $on-dark;

  @include from('lg') {
    flex-direction: row;
    align-items: center;
    gap: 2.5rem;
  }

  &__icons {
    @include flex(row, center, flex-start, 1.25rem);
    font-size: 1.6rem;
    color: $accent-bright;
  }

  &__copy {
    flex: 1 1 auto;
    color: $on-dark-soft;
  }

  &__title {
    font-size: $text-xl;
    font-weight: 700;
    color: $on-dark;
    margin-bottom: 0.25rem;
  }

  &__btn {
    min-height: 3rem;
    flex-shrink: 0;
  }
}
</style>
