<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { site } from '@/config/site'
import { formatCents } from '@/utils/format'
import { useGsap, gsap } from '@/composables/useGsap'
import type { Raffle } from '@/types'

const props = defineProps<{ raffle: Raffle }>()

// Copy local (no está en site.ts).
const COPY = {
  eyebrow: 'El premio',
  placeholder: 'Foto del premio por confirmar',
  price: 'Cada boleto cuesta',
  tickets: 'boletos en juego',
}

const imagenes = computed(() => props.raffle.prize.images)
const activa = ref(0)
// El polling del sorteo trae un arreglo nuevo cada 5 s: solo se reinicia si cambian las fotos.
watch(
  () => imagenes.value.join('|'),
  () => (activa.value = 0),
)

const raiz = ref<HTMLElement | null>(null)

// Segundo momento de scroll: galería e info entran suaves al llegar al premio.
useGsap(raiz, () => {
  gsap.from('.prize__gallery, .prize__info', {
    autoAlpha: 0,
    y: 32,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: { trigger: raiz.value, start: 'top 75%', once: true },
  })
})
</script>

<template>
  <section id="premio" ref="raiz" class="prize">
    <div class="prize__inner">
      <div class="prize__gallery">
        <div class="prize__main">
          <img
            v-if="imagenes.length"
            :key="imagenes[activa]"
            :src="imagenes[activa]"
            :alt="`${raffle.prize.name}, foto ${activa + 1} de ${imagenes.length}`"
            loading="lazy"
            decoding="async"
            class="prize__img"
          />
          <div v-else class="prize__placeholder">
            <i class="fa-solid fa-gift" aria-hidden="true"></i>
            <span>{{ COPY.placeholder }}</span>
          </div>
        </div>

        <div v-if="imagenes.length > 1" class="prize__thumbs">
          <button
            v-for="(src, i) in imagenes"
            :key="src"
            type="button"
            class="prize__thumb"
            :class="{ 'is-active': i === activa }"
            :aria-label="`Ver foto ${i + 1}`"
            :aria-pressed="i === activa"
            @click="activa = i"
          >
            <img :src="src" alt="" loading="lazy" decoding="async" />
          </button>
        </div>
      </div>

      <div class="prize__info">
        <p class="prize__eyebrow">{{ COPY.eyebrow }}</p>
        <h2 class="prize__name">{{ raffle.prize.name }}</h2>
        <p v-if="raffle.prize.description" class="prize__desc">{{ raffle.prize.description }}</p>
        <dl class="prize__facts">
          <div>
            <dt>{{ COPY.price }}</dt>
            <dd>{{ formatCents(raffle.ticketPrice) }}</dd>
          </div>
          <div>
            <dt>{{ COPY.tickets }}</dt>
            <dd>{{ raffle.totalTickets.toLocaleString('es-EC') }}</dd>
          </div>
        </dl>
        <a href="#comprar" class="btn btn--primary prize__cta">{{ site.hero.cta }}</a>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.prize {
  padding-block: $space-section;

  &__inner {
    @include container(1240px);
    @include flex(column, stretch, flex-start, 2.5rem);

    @include from('lg') {
      flex-direction: row;
      align-items: center;
      gap: 4.5rem;
    }
  }

  &__gallery {
    @include flex(column, stretch, flex-start, 0.75rem);
    min-width: 0;

    @include from('lg') {
      flex: 1 1 56%;
    }
  }

  &__main {
    position: relative;
    aspect-ratio: 4 / 3;
    border-radius: $radius-lg;
    overflow: hidden;
    background: $sand;
    box-shadow: $shadow-md;
  }

  &__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__placeholder {
    @include flex(column, center, center, 1rem);
    height: 100%;
    padding: 1.5rem;
    text-align: center;
    background:
      radial-gradient(circle at 30% 20%, rgba($accent-bright, 0.25), transparent 55%),
      linear-gradient(150deg, $forest-900, $forest-700);
    color: $on-dark-soft;
    font-weight: 600;

    i {
      font-size: 3rem;
      color: $gold;
    }
  }

  &__thumbs {
    @include flex(row, stretch, flex-start, 0.6rem);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    padding-bottom: 0.25rem;
  }

  &__thumb {
    flex: 0 0 5rem;
    aspect-ratio: 4 / 3;
    border-radius: $radius-sm;
    overflow: hidden;
    border: 2px solid transparent;
    opacity: 0.65;
    transition:
      opacity 0.2s ease,
      border-color 0.2s ease;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    &.is-active {
      opacity: 1;
      border-color: $accent;
    }

    @media (hover: hover) {
      &:hover {
        opacity: 1;
      }
    }
  }

  &__info {
    @include flex(column, flex-start, flex-start, 1rem);

    @include from('lg') {
      flex: 1 1 44%;
    }
  }

  &__eyebrow {
    @include eyebrow;
  }

  &__name {
    @include display($display-md, 700);
  }

  &__desc {
    color: $ink-soft;
    max-width: 52ch;
    white-space: pre-line;
  }

  &__facts {
    @include flex(row, stretch, flex-start, 2rem);
    flex-wrap: wrap;
    margin-block: 0.5rem;

    dt {
      font-size: $text-xs;
      color: $ink-muted;
      text-transform: uppercase;
      letter-spacing: 0.12em;
    }

    dd {
      @include display($display-sm, 800);
      color: $accent-deep;
      font-variant-numeric: tabular-nums;
    }
  }

  &__cta {
    min-height: 3rem;
  }
}
</style>
