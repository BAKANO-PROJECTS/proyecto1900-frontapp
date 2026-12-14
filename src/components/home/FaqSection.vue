<script setup lang="ts">
import { ref } from 'vue'
import { site } from '@/config/site'

// Copy local (no está en site.ts).
const COPY = { eyebrow: 'Resolvemos tus dudas', title: 'Preguntas frecuentes' }

const abierta = ref<number | null>(0)
const alternar = (i: number) => (abierta.value = abierta.value === i ? null : i)
</script>

<template>
  <section id="preguntas" class="faq">
    <div class="faq__inner">
      <header v-reveal class="faq__head">
        <p class="faq__eyebrow">{{ COPY.eyebrow }}</p>
        <h2 class="faq__title">{{ COPY.title }}</h2>
      </header>

      <div class="faq__list">
        <div
          v-for="(item, i) in site.faq"
          :key="item.q"
          v-reveal="i * 70"
          class="faq__item"
          :class="{ 'is-open': abierta === i }"
        >
          <h3>
            <button
              :id="`faq-q-${i}`"
              type="button"
              class="faq__q"
              :aria-expanded="abierta === i"
              :aria-controls="`faq-a-${i}`"
              @click="alternar(i)"
            >
              <span>{{ item.q }}</span>
              <i class="fa-solid fa-plus faq__icon" aria-hidden="true"></i>
            </button>
          </h3>
          <div
            v-show="abierta === i"
            :id="`faq-a-${i}`"
            class="faq__a"
            role="region"
            :aria-labelledby="`faq-q-${i}`"
          >
            <p>{{ item.a }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.faq {
  padding-block: $space-section;

  &__inner {
    @include container(1240px);
    @include flex(column, stretch, flex-start, $space-lg);

    @include from('lg') {
      flex-direction: row;
      align-items: flex-start;
      gap: 5rem;
    }
  }

  &__head {
    @include flex(column, flex-start, flex-start, 0.6rem);

    @include from('lg') {
      flex: 0 0 22rem;
      position: sticky;
      top: 6rem;
    }
  }

  &__eyebrow {
    @include eyebrow;
  }

  &__title {
    @include display($display-md, 700);
  }

  &__list {
    flex: 1 1 auto;
    min-width: 0;
    border-top: 1px solid $line;
  }

  &__item {
    border-bottom: 1px solid $line;
  }

  &__q {
    @include flex(row, center, space-between, 1rem);
    width: 100%;
    min-height: 3.5rem;
    padding-block: 1.1rem;
    text-align: left;
    font-family: $font-display;
    font-size: $text-lg;
    font-weight: 600;
    color: $ink;
    touch-action: manipulation;

    @media (hover: hover) {
      &:hover {
        color: $accent-deep;
      }
    }
  }

  &__icon {
    flex-shrink: 0;
    color: $accent;
    transition: transform 0.25s cubic-bezier(0.23, 1, 0.32, 1);

    .is-open & {
      transform: rotate(45deg);
    }
  }

  &__a {
    padding-bottom: 1.25rem;
    color: $ink-soft;
    max-width: 62ch;
  }
}
</style>
