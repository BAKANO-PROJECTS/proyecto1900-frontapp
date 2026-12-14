<script setup lang="ts">
import { ref } from 'vue'
import { site } from '@/config/site'
import { useGsap, gsap } from '@/composables/useGsap'

// Copy local (no está en site.ts).
const COPY = { eyebrow: 'Así de fácil', title: 'Cómo participar' }

const raiz = ref<HTMLElement | null>(null)

// Uno de los dos momentos de scroll de la página: los pasos entran en orden.
useGsap(raiz, () => {
  gsap.from('.step', {
    autoAlpha: 0,
    y: 28,
    duration: 0.7,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.steps__list', start: 'top 82%', once: true },
  })
})
</script>

<template>
  <section id="como-participar" ref="raiz" class="steps">
    <div class="steps__inner">
      <header class="steps__head">
        <p class="steps__eyebrow">{{ COPY.eyebrow }}</p>
        <h2 class="steps__title">{{ COPY.title }}</h2>
      </header>

      <ol class="steps__list">
        <li v-for="(step, i) in site.steps" :key="step.title" class="step">
          <div class="step__top">
            <span class="step__icon"><i :class="step.icon" aria-hidden="true"></i></span>
            <span class="step__num" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          </div>
          <h3 class="step__title">{{ step.title }}</h3>
          <p class="step__text">{{ step.text }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped lang="scss">
.steps {
  background: $sand;
  padding-block: $space-section;

  &__inner {
    @include container(1240px);
  }

  &__head {
    @include flex(column, flex-start, flex-start, 0.6rem);
    margin-bottom: $space-lg;
  }

  &__eyebrow {
    @include eyebrow;
  }

  &__title {
    @include display($display-md, 700);
  }

  &__list {
    @include flex-cards(240px, 1.25rem);
    list-style: none;
  }
}

.step {
  @include card;
  @include flex(column, flex-start, flex-start, 0.6rem);
  padding: 1.6rem 1.5rem;

  &__top {
    @include flex(row, center, space-between);
    width: 100%;
    margin-bottom: 0.4rem;
  }

  &__icon {
    @include flex(row, center, center);
    width: 3rem;
    height: 3rem;
    border-radius: $radius-sm;
    background: $accent-soft;
    color: $accent-deep;
    font-size: 1.15rem;
  }

  &__num {
    font-family: $font-display;
    font-size: 2rem;
    font-weight: 800;
    color: rgba($accent, 0.18);
  }

  &__title {
    @include display($text-xl, 700);
  }

  &__text {
    font-size: $text-sm;
    color: $ink-soft;
  }
}
</style>
