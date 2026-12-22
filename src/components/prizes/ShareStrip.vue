<script setup lang="ts">
import type { PrizeShowcase } from '@/config/prizes'
import { site } from '@/config/site'
import { useToastStore } from '@/stores/toast'

const props = defineProps<{ copy: PrizeShowcase['social'] }>()
const toast = useToastStore()

// Solo las redes que ya tienen enlace en src/config/site.ts.
const redes = [
  { name: 'Facebook', icon: 'fa-facebook-f', url: site.social.facebook },
  { name: 'Instagram', icon: 'fa-instagram', url: site.social.instagram },
  { name: 'TikTok', icon: 'fa-tiktok', url: site.social.tiktok },
].filter((r) => r.url)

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
    <div v-if="redes.length" class="share__icons">
      <a
        v-for="r in redes"
        :key="r.name"
        :href="r.url"
        class="share__link"
        target="_blank"
        rel="noopener"
        :aria-label="`${r.name} de ${site.name}`"
      >
        <i class="fa-brands" :class="r.icon" aria-hidden="true"></i>
      </a>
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
    @include flex(row, center, flex-start, 0.75rem);
  }

  &__link {
    @include flex(row, center, center);
    width: 3rem;
    height: 3rem;
    border: 1px solid currentColor;
    border-radius: 50%;
    font-size: 1.35rem;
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
