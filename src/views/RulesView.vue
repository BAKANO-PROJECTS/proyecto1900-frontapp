<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { whatsappLink } from '@/config/site'
import { useRaffleStore } from '@/stores/raffle'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'

const store = useRaffleStore()
const { raffle, loading, error } = storeToRefs(store)

onMounted(() => {
  if (!raffle.value) store.fetchCurrent()
})

// Copy local (no está en site.ts).
const COPY = {
  eyebrow: 'Bases y condiciones',
  title: 'Bases del sorteo',
  empty: 'Las bases del sorteo se publicarán pronto',
  emptyText: 'Si tienes dudas mientras tanto, escríbenos por WhatsApp.',
  whatsapp: 'Escribir por WhatsApp',
  retry: 'Reintentar',
  back: 'Volver al sorteo',
}
</script>

<template>
  <article class="rules">
    <header class="rules__head">
      <p class="rules__eyebrow">{{ COPY.eyebrow }}</p>
      <h1 class="rules__title">{{ COPY.title }}</h1>
      <p v-if="raffle" class="rules__raffle">{{ raffle.title }}</p>
      <BaseSkeleton
        v-else-if="loading || (!error && !store.notFound)"
        variant="text"
        width="14rem"
        height="1.3rem"
      />
    </header>

    <div v-if="raffle?.rules" class="rules__body">{{ raffle.rules }}</div>

    <div v-else-if="raffle || store.notFound" class="rules__empty">
      <i class="fa-regular fa-file-lines" aria-hidden="true"></i>
      <p class="rules__empty-title">{{ COPY.empty }}</p>
      <p>{{ COPY.emptyText }}</p>
      <a :href="whatsappLink()" class="btn btn--primary" target="_blank" rel="noopener">
        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> {{ COPY.whatsapp }}
      </a>
    </div>

    <div v-else-if="error" class="rules__empty" role="alert">
      <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
      <p class="rules__empty-title">{{ error }}</p>
      <button type="button" class="btn btn--primary" @click="store.fetchCurrent()">
        <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> {{ COPY.retry }}
      </button>
    </div>

    <div v-else class="rules__body" aria-busy="true">
      <BaseSkeleton variant="text" :lines="12" />
    </div>

    <RouterLink to="/" class="rules__back">
      <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> {{ COPY.back }}
    </RouterLink>
  </article>
</template>

<style scoped lang="scss">
.rules {
  @include container(760px);
  @include flex(column, stretch, flex-start, $space-lg);
  padding-block: $space-xl $space-section;

  &__head {
    @include flex(column, flex-start, flex-start, 0.6rem);
    padding-bottom: $space-md;
    border-bottom: 1px solid $line;
  }

  &__eyebrow {
    @include eyebrow;
  }

  &__title {
    @include display($display-md, 700);
  }

  &__raffle {
    font-size: $text-lg;
    color: $ink-soft;
  }

  // Texto plano del admin: se respetan sus saltos de línea y se lee cómodo.
  &__body {
    white-space: pre-line;
    font-size: $text-base;
    line-height: 1.8;
    color: $ink-soft;
    max-width: 68ch;
    overflow-wrap: anywhere;
  }

  &__empty {
    @include flex(column, center, center, 0.75rem);
    padding: $space-lg 1.25rem;
    border-radius: $radius-md;
    background: $sand;
    text-align: center;
    color: $ink-soft;

    > i {
      font-size: 2rem;
      color: $accent;
    }

    .btn {
      min-height: 3rem;
      margin-top: 0.5rem;
    }
  }

  &__empty-title {
    @include display($text-xl, 700);
    color: $ink;
  }

  &__back {
    @include flex(row, center, flex-start, 0.5rem);
    align-self: flex-start;
    min-height: 2.75rem;
    font-weight: 600;
    color: $accent-deep;
  }
}
</style>
