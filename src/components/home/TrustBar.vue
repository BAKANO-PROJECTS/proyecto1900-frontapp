<script setup lang="ts">
import { site } from '@/config/site'
</script>

<template>
  <section class="trust" aria-label="Garantías">
    <ul class="trust__list">
      <li v-for="item in site.trust" :key="item.text" class="trust__item">
        <i :class="item.icon" aria-hidden="true"></i>
        <span>{{ item.text }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.trust {
  background: $forest-900;
  border-top: 1px solid rgba($on-dark, 0.08);
  color: $on-dark;

  &__list {
    @include container;
    @include flex(column, flex-start, center, 0.85rem);
    list-style: none;
    padding-block: 1.25rem;

    @include from('md') {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      padding-block: 1.4rem;
    }
  }

  &__item {
    @include flex(row, center, flex-start, 0.7rem);
    font-size: $text-sm;
    font-weight: 600;

    i {
      @include flex(row, center, center);
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
      background: rgba($accent-bright, 0.14);
      color: $accent-bright;
      font-size: 0.95rem;
    }
  }
}
</style>
