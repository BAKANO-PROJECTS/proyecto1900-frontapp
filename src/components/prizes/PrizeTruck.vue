<script setup lang="ts">
import { ref } from 'vue'
import type { PrizeShowcase } from '@/config/prizes'
import { useGsap, gsap } from '@/composables/useGsap'
import { useDepth } from '@/composables/useDepth'
import PrizeHeading from './PrizeHeading.vue'
import camioneta from '@/assets/premios/camioneta.webp'

defineProps<{ prize: PrizeShowcase['truck'] }>()

const raiz = ref<HTMLElement | null>(null)
const luces = ref(true)

// Llega a oscuras, frena (la trompa cabecea) y recién ahí prende los faros.
useGsap(raiz, () => {
  luces.value = false
  gsap
    .timeline({
      scrollTrigger: { trigger: '.truck__stage', start: 'top 72%', once: true },
    })
    .from('.truck__drive', { xPercent: 75, duration: 1.5, ease: 'power3.out' })
    .fromTo(
      '.truck__body',
      { rotation: 0 },
      { rotation: -1.1, duration: 0.28, ease: 'power2.out', yoyo: true, repeat: 1 },
      0.85,
    )
    .call(() => (luces.value = true), undefined, 1.3)
})
useDepth(raiz)
</script>

<template>
  <article ref="raiz" class="truck" :class="{ 'is-dark': !luces }">
    <div class="truck__copy">
      <PrizeHeading :prize="prize" />
      <button type="button" class="btn btn--outline-light truck__switch" @click="luces = !luces">
        <i class="fa-solid fa-lightbulb" aria-hidden="true"></i>
        {{ luces ? prize.actionOff : prize.action }}
      </button>
    </div>

    <div class="truck__stage">
      <span class="truck__glow" data-depth="-18" aria-hidden="true"></span>
      <div class="truck__drive">
        <div data-depth="14">
          <span class="truck__shadow" aria-hidden="true"></span>
          <span class="truck__beam" aria-hidden="true"></span>
          <div class="truck__body">
            <img
              class="truck__img"
              :src="camioneta"
              :alt="prize.name"
              width="1193"
              height="536"
              loading="lazy"
              decoding="async"
            />
            <span class="truck__led truck__led--near" aria-hidden="true"></span>
            <span class="truck__led truck__led--far" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.truck {
  --place: #{$gold};
  position: relative;
  color: $on-dark;

  @include from('lg') {
    @include flex(row, flex-end, space-between, 0);
    min-height: 36rem;
  }

  &__copy {
    @include flex(column, flex-start, flex-start, 1.5rem);
    position: relative;
    z-index: 2;

    @include from('lg') {
      flex: 0 0 33%;
      padding-bottom: 3.5rem;
    }
  }

  &__switch {
    min-height: 3rem;

    i {
      transition: color 0.3s ease;
      color: $gold;
    }
  }

  &__stage {
    position: relative;
    margin-top: 1.5rem;

    @include from('lg') {
      flex: 1 1 67%;
      margin: 0 -4% 0 0;
    }
  }

  // El haz del escenario, como las luces del afiche.
  &__glow {
    position: absolute;
    inset: -25% -8% -12%;
    background: radial-gradient(
      closest-side,
      rgba($accent-bright, 0.5),
      rgba($accent, 0.2) 55%,
      transparent
    );
    transition: opacity 0.6s ease;
  }

  &__body {
    position: relative;
    // Cabecea sobre el eje trasero, no sobre el centro.
    transform-origin: 90% 88%;
  }

  &__img {
    width: 100%;
    height: auto;
    transition: filter 0.45s ease;
  }

  &__shadow {
    position: absolute;
    inset: 78% 0 -7%;
    background: radial-gradient(ellipse at 48% 50%, rgba(#000, 0.9) 35%, transparent 70%);
  }

  &__led {
    position: absolute;
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: radial-gradient(
      circle,
      #fff 0 6%,
      rgba(#eafff1, 0.75) 14%,
      rgba(#d8ffe6, 0.22) 38%,
      transparent 68%
    );
    mix-blend-mode: screen;
    transition: opacity 0.18s ease;

    &--near {
      left: 38.4%;
      top: 52%;
      width: 26%;
    }

    &--far {
      left: 2.6%;
      top: 51%;
      width: 15%;
    }
  }

  // Luz de los faros sobre el piso, hacia adelante.
  &__beam {
    position: absolute;
    left: -24%;
    top: 78%;
    width: 84%;
    height: 36%;
    background: radial-gradient(
      closest-side,
      rgba(#eafff1, 0.5),
      rgba(#d8ffe6, 0.14) 60%,
      transparent
    );
    mix-blend-mode: screen;
    transition: opacity 0.3s ease;
  }

  &.is-dark {
    .truck__img {
      filter: brightness(0.32);
    }

    .truck__glow {
      opacity: 0.35;
    }

    .truck__led,
    .truck__beam {
      opacity: 0;
    }

    .truck__switch i {
      color: inherit;
    }
  }
}
</style>
