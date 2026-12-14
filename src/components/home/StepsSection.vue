<script setup lang="ts">
import { computed, ref } from 'vue'
import { site } from '@/config/site'
import { useGsap, gsap } from '@/composables/useGsap'

// "Cómo participar" como un cartón de bingo: cada paso es una casilla que se marca
// con un sello. Al hacer scroll se marcan solas en orden; también se marcan al tocarlas.
// Con las cuatro marcadas aparece "¡Bingo!".
const LETRAS = ['B', 'I', 'N', 'G', 'O']
const raiz = ref<HTMLElement | null>(null)
const marcadas = ref<boolean[]>(site.steps.map(() => false))
const bingo = computed(() => marcadas.value.every(Boolean))

function marcar(i: number) {
  marcadas.value[i] = !marcadas.value[i]
}

useGsap(raiz, () => {
  const tl = gsap.timeline({
    scrollTrigger: { trigger: '.card__cells', start: 'top 75%', once: true },
  })
  tl.from('.cell', { autoAlpha: 0, y: 30, duration: 0.6, stagger: 0.08, ease: 'power3.out' })
  site.steps.forEach((_, i) => {
    tl.call(() => (marcadas.value[i] = true), [], i === 0 ? '+=0.15' : '+=0.32')
  })
})
</script>

<template>
  <section id="como-participar" ref="raiz" class="steps">
    <div class="steps__inner">
      <div class="card">
        <header class="card__head">
          <span v-for="l in LETRAS" :key="l" class="card__letter" aria-hidden="true">{{ l }}</span>
        </header>

        <div class="card__intro">
          <h2 class="card__title">{{ site.stepsCard.title }}</h2>
          <p class="card__lead">{{ site.stepsCard.lead }}</p>
        </div>

        <ol class="card__cells">
          <li v-for="(step, i) in site.steps" :key="step.title" class="cell">
            <button
              type="button"
              class="cell__btn"
              :class="{ 'is-marked': marcadas[i] }"
              :aria-pressed="marcadas[i]"
              @click="marcar(i)"
            >
              <span class="cell__num" aria-hidden="true">{{ i + 1 }}</span>
              <span class="cell__icon"><i :class="step.icon" aria-hidden="true"></i></span>
              <span class="cell__title">{{ step.title }}</span>
              <span class="cell__text">{{ step.text }}</span>
              <span class="cell__daub" aria-hidden="true"></span>
            </button>
          </li>
        </ol>

        <Transition name="bingo">
          <div v-if="bingo" class="card__bingo" role="status">
            <strong>{{ site.stepsCard.bingo }}</strong>
            <a href="#comprar" class="btn btn--primary">
              {{ site.stepsCard.cta }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </a>
          </div>
        </Transition>
      </div>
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
}

.card {
  overflow: hidden;
  border-radius: $radius-lg;
  background: $surface;
  box-shadow: $shadow-md;

  &__head {
    @include flex(row, center, space-around);
    padding: 0.9rem 1rem;
    background: $forest-900;
  }

  &__letter {
    font-family: $font-display;
    font-size: clamp(1.6rem, 6vw, 2.6rem);
    font-weight: 800;
    color: $on-dark;

    &:nth-child(odd) {
      color: $accent-bright;
    }
  }

  &__intro {
    @include flex(column, flex-start, flex-start, 0.5rem);
    padding: 1.6rem 1.25rem 0.5rem;

    @include from('md') {
      padding: 2rem 2rem 0.5rem;
    }
  }

  &__title {
    @include display($display-md, 700);
  }

  &__lead {
    color: $ink-soft;
  }

  &__cells {
    @include flex-cards(220px, 0.75rem);
    list-style: none;
    padding: 1rem 1.25rem 1.5rem;

    @include from('md') {
      padding: 1.25rem 2rem 2rem;
    }
  }

  &__bingo {
    @include flex(column, center, center, 0.9rem);
    padding: 1.4rem 1.25rem 1.8rem;
    border-top: 2px dashed $line;
    text-align: center;

    strong {
      @include display($display-sm, 800);
      color: $accent-deep;
    }

    @include from('md') {
      flex-direction: row;
      justify-content: space-between;
      padding-inline: 2rem;
    }
  }
}

.cell__btn {
  position: relative;
  @include flex(column, flex-start, flex-start, 0.45rem);
  width: 100%;
  height: 100%;
  padding: 1.2rem 1.1rem 1.3rem;
  border: 2px solid $line;
  border-radius: $radius-md;
  background: $paper;
  text-align: left;
  color: inherit;
  overflow: hidden;
  touch-action: manipulation;
  transition:
    border-color 0.2s ease,
    transform 0.12s ease;

  &:active {
    transform: scale(0.98);
  }

  &.is-marked {
    border-color: $accent;
  }
}

.cell {
  &__num {
    position: absolute;
    top: 0.6rem;
    right: 0.9rem;
    font-family: $font-display;
    font-size: 2.4rem;
    font-weight: 800;
    line-height: 1;
    color: $forest-700;
  }

  &__icon {
    @include flex(row, center, center);
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 50%;
    background: $accent-soft;
    color: $accent-deep;
  }

  &__title {
    @include display($text-lg, 700);
  }

  &__text {
    font-size: $text-sm;
    color: $ink-soft;
  }

  // El sello de marcador sobre el número, como en el cartón de papel.
  &__daub {
    position: absolute;
    top: -0.4rem;
    right: -0.2rem;
    width: 4.6rem;
    height: 4.6rem;
    border-radius: 50%;
    background: radial-gradient(circle, rgba($gold, 0.7) 0 55%, rgba($gold, 0.45) 70%, transparent 72%);
    mix-blend-mode: multiply;
    opacity: 0;
    transform: scale(1.7) rotate(-20deg);
    transition:
      opacity 0.18s ease-out,
      transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1);
    pointer-events: none;
  }
}

.is-marked .cell__daub {
  opacity: 1;
  transform: scale(1) rotate(0deg);
}

.bingo-enter-active {
  transition:
    opacity 0.3s ease-out,
    transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.bingo-leave-active {
  transition: opacity 0.15s ease;
}
.bingo-enter-from {
  opacity: 0;
  transform: scale(0.9);
}
.bingo-leave-to {
  opacity: 0;
}
</style>
