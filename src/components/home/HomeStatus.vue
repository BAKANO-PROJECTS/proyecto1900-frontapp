<script setup lang="ts">
import { site, whatsappLink } from '@/config/site'
import HeroBackdrop from './HeroBackdrop.vue'

defineProps<{ kind: 'error' | 'empty'; message?: string }>()
const emit = defineEmits<{ retry: [] }>()

// Copy local (no está en site.ts): portada sin sorteo y estado de error.
const COPY = {
  emptyTitle: 'Muy pronto nuevo sorteo',
  emptyText:
    'Estamos preparando el próximo premio. Escríbenos y te avisamos apenas abra la venta de boletos.',
  emptyCta: 'Avísame por WhatsApp',
  errorTitle: 'No pudimos cargar el sorteo',
  errorText: 'Revisa tu conexión e inténtalo de nuevo.',
  retry: 'Reintentar',
}
</script>

<template>
  <section class="status">
    <HeroBackdrop />
    <div class="status__inner">
      <img class="status__logo" src="/logo-mark.svg" alt="" width="88" height="99" />

      <template v-if="kind === 'empty'">
        <p class="status__eyebrow">{{ site.tagline }}</p>
        <h1 class="status__title">{{ COPY.emptyTitle }}</h1>
        <p class="status__text">{{ COPY.emptyText }}</p>
        <a
          :href="whatsappLink()"
          class="btn btn--bright status__cta"
          target="_blank"
          rel="noopener"
        >
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> {{ COPY.emptyCta }}
        </a>
      </template>

      <template v-else>
        <h1 class="status__title status__title--sm">{{ COPY.errorTitle }}</h1>
        <p class="status__text" role="alert">{{ message || COPY.errorText }}</p>
        <button type="button" class="btn btn--bright status__cta" @click="emit('retry')">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> {{ COPY.retry }}
        </button>
      </template>
    </div>
  </section>
</template>

<style scoped lang="scss">
.status {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 100svh;
  @include flex(column, stretch, center);
  background: linear-gradient(150deg, $forest-950 0%, $forest-900 45%, $forest-800 100%);
  color: $on-dark;
  padding-block: calc(5.5rem + env(safe-area-inset-top, 0px)) 4rem;

  &__inner {
    @include container(720px);
    position: relative;
    z-index: 1;
    @include flex(column, center, center, 1.1rem);
    text-align: center;
  }

  &__logo {
    width: 5rem;
    height: auto;
    margin-bottom: 0.5rem;
    filter: drop-shadow(0 6px 24px rgba($accent-bright, 0.45));
  }

  &__eyebrow {
    @include eyebrow;
    color: $accent-bright;
  }

  &__title {
    @include display($display-lg, 800);

    &--sm {
      font-size: $display-md;
    }
  }

  &__text {
    font-size: $text-lg;
    color: $on-dark-soft;
    max-width: 44ch;
  }

  &__cta {
    min-height: 3.25rem;
    margin-top: 0.6rem;
  }
}
</style>
