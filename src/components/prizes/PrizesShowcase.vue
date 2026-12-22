<script setup lang="ts">
import type { PrizeShowcase } from '@/config/prizes'
import { site } from '@/config/site'
import PrizeTruck from './PrizeTruck.vue'
import PrizeMotos from './PrizeMotos.vue'
import PrizePhones from './PrizePhones.vue'
import PrizeCash from './PrizeCash.vue'
import ShareStrip from './ShareStrip.vue'

defineProps<{ showcase: PrizeShowcase }>()
</script>

<template>
  <section id="premio" class="showcase">
    <div class="showcase__inner">
      <div class="showcase__intro">
        <h2 class="showcase__title">{{ showcase.title }}</h2>
        <p class="showcase__lead">{{ showcase.lead }}</p>
      </div>

      <PrizeTruck :prize="showcase.truck" />

      <div class="showcase__row">
        <PrizeMotos class="showcase__wide" :prize="showcase.motos" />
        <PrizePhones class="showcase__narrow" :prize="showcase.phones" />
      </div>
      <PrizeCash :prize="showcase.cash" />

      <ShareStrip class="showcase__share" :copy="showcase.social" />

      <a href="#comprar" class="btn btn--bright showcase__cta">
        <i class="fa-solid fa-ticket" aria-hidden="true"></i> {{ site.hero.cta }}
      </a>
    </div>
  </section>
</template>

<style scoped lang="scss">
.showcase {
  overflow: hidden;
  padding-block: $space-section;
  background: linear-gradient(180deg, $forest-950, $forest-900 45%, $forest-950);

  &__inner {
    @include container(1240px);
    @include flex(column, stretch, flex-start, 1.25rem);
  }

  &__intro {
    @include flex(column, flex-start, flex-start, 0.75rem);
    margin-bottom: 2rem;
    color: $on-dark;
  }

  &__title {
    @include display($display-md, 800);
    max-width: 18ch;
  }

  &__lead {
    font-size: $text-lg;
    color: $on-dark-soft;
  }

  &__row {
    @include flex(column, stretch, flex-start, 1.25rem);
    margin-top: 2.5rem;

    @include from('lg') {
      flex-direction: row;
    }
  }

  @include from('lg') {
    &__wide {
      flex: 1 1 56%;
      min-width: 0;
    }

    &__narrow {
      flex: 1 1 44%;
      min-width: 0;
    }
  }

  &__share {
    margin-top: 2rem;
  }

  &__cta {
    align-self: center;
    min-height: 3.25rem;
    margin-top: 1.5rem;
  }
}
</style>
