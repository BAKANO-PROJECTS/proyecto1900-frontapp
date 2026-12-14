<script setup lang="ts">
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
</script>

<template>
  <!-- Misma caja que HomeHero (fondo, alto y dos columnas) para que nada salte al llegar los datos. -->
  <section class="hero-skeleton" aria-busy="true">
    <span class="visually-hidden">Cargando el sorteo</span>
    <div class="hero-skeleton__inner">
      <div class="hero-skeleton__copy">
        <BaseSkeleton variant="rect" width="3.5rem" height="4rem" radius="14px" />
        <BaseSkeleton variant="text" width="11rem" />
        <BaseSkeleton variant="rect" width="90%" height="3.2rem" radius="10px" />
        <BaseSkeleton variant="rect" width="70%" height="3.2rem" radius="10px" />
        <BaseSkeleton variant="text" width="14rem" height="1.4rem" />
        <BaseSkeleton variant="text" width="9rem" height="2rem" />
        <div class="hero-skeleton__actions">
          <BaseSkeleton variant="rect" height="3.25rem" radius="999px" />
          <BaseSkeleton variant="rect" height="3.25rem" radius="999px" />
        </div>
      </div>
      <div class="hero-skeleton__panel">
        <BaseSkeleton variant="text" width="10rem" />
        <div class="hero-skeleton__cells">
          <BaseSkeleton v-for="n in 4" :key="n" variant="rect" height="5.5rem" radius="10px" />
        </div>
        <BaseSkeleton variant="text" width="80%" />
        <BaseSkeleton variant="rect" height="0.6rem" radius="999px" />
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero-skeleton {
  min-height: 100svh;
  @include flex(column, stretch, center);
  background: linear-gradient(150deg, $forest-950 0%, $forest-900 45%, $forest-800 100%);
  padding-block: calc(5.5rem + env(safe-area-inset-top, 0px)) 3rem;

  // El brillo claro de BaseSkeleton se apaga para que lea bien sobre el verde.
  :deep(.skeleton) {
    opacity: 0.1;
  }

  &__inner {
    @include container(1240px);
    @include flex(column, stretch, center, 2.5rem);

    @include from('lg') {
      flex-direction: row;
      align-items: center;
      gap: 4rem;
    }
  }

  &__copy {
    @include flex(column, flex-start, flex-start, 1.1rem);

    @include from('lg') {
      flex: 1 1 55%;
    }
  }

  &__actions {
    @include flex(column, stretch, flex-start, 0.75rem);
    width: 100%;

    @include from('sm') {
      flex-direction: row;
      width: 26rem;
    }
  }

  &__panel {
    @include flex(column, stretch, flex-start, 1.4rem);
    padding: 1.5rem 1.25rem;
    border-radius: $radius-lg;
    border: 1px solid rgba($on-dark, 0.12);

    @include from('md') {
      padding: 2rem;
    }

    @include from('lg') {
      flex: 0 1 30rem;
    }
  }

  &__cells {
    @include flex(row, stretch, space-between, 0.6rem);
  }
}
</style>
