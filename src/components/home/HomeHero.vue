<script setup lang="ts">
import { ref } from 'vue'
import { site } from '@/config/site'
import { formatCents } from '@/utils/format'
import { useGsap, gsap } from '@/composables/useGsap'
import type { Raffle } from '@/types'
import type { PrizeShowcase } from '@/config/prizes'
import { useMediaQuery } from '@/composables/useMediaQuery'
import HeroBackdrop from './HeroBackdrop.vue'
import HeroCountdown from './HeroCountdown.vue'
import HeroProgress from './HeroProgress.vue'
import HeroConfetti from './HeroConfetti.vue'
import HeroTruck from './HeroTruck.vue'

defineProps<{ raffle: Raffle; showcase: PrizeShowcase | null }>()

// En móvil la camioneta va entre el premio y el precio; en escritorio, sobre el contador.
const ancho = useMediaQuery('(min-width: 1024px)')

// Copy local (no está en site.ts).
const POR_BOLETO = 'por boleto'
const PREMIO = 'Premio'

const raiz = ref<HTMLElement | null>(null)

// Entrada escalonada: primero la marca y el título, después el panel.
useGsap(raiz, () => {
  gsap
    .timeline({ defaults: { ease: 'power3.out', duration: 0.8 } })
    .from('.hero__logo', {
      autoAlpha: 0,
      scale: 0.6,
      rotate: -25,
      duration: 0.7,
      ease: 'back.out(1.8)',
    })
    .from('.hero__reveal', { autoAlpha: 0, y: 44, stagger: 0.09, duration: 0.9 }, '-=0.35')
    .from('.hero__panel', { autoAlpha: 0, y: 60, scale: 0.94, duration: 1 }, '-=0.7')
})
</script>

<template>
  <section id="inicio" ref="raiz" class="hero">
    <HeroBackdrop />
    <HeroConfetti />

    <div class="hero__inner">
      <div class="hero__copy">
        <img class="hero__logo" src="/logo-mark.svg" alt="" width="72" height="81" />
        <p class="hero__eyebrow hero__reveal">{{ site.hero.eyebrow }} · {{ site.city }}</p>
        <h1 class="hero__title hero__reveal">{{ raffle.title }}</h1>
        <p v-if="raffle.subtitle && !showcase" class="hero__subtitle hero__reveal">
          {{ raffle.subtitle }}
        </p>

        <div class="hero__prize hero__reveal">
          <span class="hero__prize-label"
            ><i class="fa-solid fa-trophy" aria-hidden="true"></i> {{ PREMIO }}</span
          >
          <span class="hero__prize-name">{{ showcase?.hero.name ?? raffle.prize.name }}</span>
          <span v-if="showcase">{{ showcase.hero.detail }}</span>
        </div>

        <HeroTruck v-if="showcase && !ancho" class="hero__truck" :alt="showcase.hero.name" />

        <p v-if="showcase" class="hero__lead hero__reveal">{{ showcase.hero.lead }}</p>

        <p class="hero__price hero__reveal">
          <strong>{{ formatCents(raffle.ticketPrice) }}</strong> {{ POR_BOLETO }}
        </p>

        <div class="hero__actions hero__reveal">
          <a href="#comprar" class="btn btn--bright hero__cta shine">
            {{ site.hero.cta }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </a>
          <a href="#como-participar" class="btn btn--outline-light">{{ site.hero.ctaSecondary }}</a>
        </div>
      </div>

      <div class="hero__side">
        <HeroTruck v-if="showcase && ancho" class="hero__truck" :alt="showcase.hero.name" />
        <div class="hero__panel">
          <HeroCountdown :draw-at="raffle.drawAt" />
          <!-- Con menos del 10% vendido la barra resta confianza; recién ahí aparece. -->
          <HeroProgress v-if="raffle.soldPercent >= 10" :percent="raffle.soldPercent" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 100svh;
  @include flex(column, stretch, center);
  background: linear-gradient(150deg, $forest-950 0%, $forest-900 45%, $forest-800 100%);
  color: $on-dark;
  // Deja sitio al header fijo y al área segura del iPhone.
  padding-block: calc(5.5rem + env(safe-area-inset-top, 0px)) 3rem;

  &__inner {
    @include container(1240px);
    position: relative;
    z-index: 1;
    @include flex(column, stretch, center, 2.5rem);

    @include from('lg') {
      flex-direction: row;
      align-items: center;
      gap: 4rem;
    }
  }

  &__copy {
    @include flex(column, flex-start, flex-start, 1.1rem);
    min-width: 0;

    @include from('lg') {
      flex: 1 1 46%;
    }
  }

  &__side {
    @include flex(column, stretch, center, 2.5rem);
    min-width: 0;

    @include from('lg') {
      flex: 1 1 54%;
    }
  }

  // Más ancha que su columna: se sale un poco para que mande en la portada.
  &__truck {
    width: 108%;
    margin-inline: -4%;

    @include from('lg') {
      width: 114%;
      margin-inline: -7%;
    }
  }

  &__lead {
    color: $on-dark-soft;
    max-width: 42ch;
  }

  &__logo {
    width: 3.5rem;
    height: auto;
    filter: drop-shadow(0 6px 24px rgba($accent-bright, 0.45));

    @include from('md') {
      width: 4.5rem;
    }
  }

  &__eyebrow {
    @include eyebrow;
    color: $accent-bright;
  }

  &__title {
    @include display($display-lg, 800);
    color: $on-dark;
    max-width: 16ch;
    overflow-wrap: anywhere;
  }

  &__subtitle {
    font-size: $text-lg;
    color: $on-dark-soft;
    max-width: 46ch;
  }

  &__prize {
    @include flex(column, flex-start, flex-start, 0.2rem);
    padding-left: 1rem;
    border-left: 3px solid $gold;
  }

  &__prize-label {
    font-size: $text-xs;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: $gold;
  }

  &__prize-name {
    @include display($text-xl, 700);
    color: $on-dark;
  }

  &__price {
    color: $on-dark-soft;

    strong {
      font-family: $font-display;
      font-size: $display-sm;
      font-weight: 800;
      color: $on-dark;
      font-variant-numeric: tabular-nums;
      margin-right: 0.25rem;
    }
  }

  &__actions {
    @include flex(column, stretch, flex-start, 0.75rem);
    width: 100%;
    margin-top: 0.4rem;

    @include from('sm') {
      flex-direction: row;
      width: auto;
    }

    .btn {
      min-height: 3.25rem;
    }
  }

  &__panel {
    @include flex(column, stretch, flex-start, 1.75rem);
    padding: 1.5rem 1.25rem;
    border-radius: $radius-lg;
    background: rgba($forest-950, 0.45);
    border: 1px solid rgba($on-dark, 0.12);
    box-shadow: 0 30px 80px rgba(#000, 0.35);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);

    @include from('md') {
      padding: 2rem;
    }

    @include from('lg') {
      width: 100%;
      max-width: 30rem;
      align-self: center;
    }
  }
}
</style>
