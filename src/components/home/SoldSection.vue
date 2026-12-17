<script setup lang="ts">
import { computed, ref } from 'vue'
import { site } from '@/config/site'
import { useGsap, gsap } from '@/composables/useGsap'

const props = defineProps<{ sold: number; total: number }>()

// Con dos decimales: con miles de boletos el entero se queda quieto demasiado tiempo.
const porcentaje = computed(() => (props.total ? Math.min(100, (props.sold / props.total) * 100) : 0))
const texto = (v: number) => v.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const raiz = ref<HTMLElement | null>(null)
const mostrado = ref(porcentaje.value)

useGsap(raiz, () => {
  const c = { v: 0 }
  const st = { trigger: '.sold__track', start: 'top 85%', once: true }
  gsap.from('.sold__fill', { clipPath: 'inset(0 100% 0 0 round 999px)', duration: 1.6, ease: 'power3.out', scrollTrigger: st })
  gsap.to(c, {
    v: porcentaje.value,
    duration: 1.6,
    ease: 'power3.out',
    scrollTrigger: st,
    onStart: () => (mostrado.value = 0),
    onUpdate: () => (mostrado.value = c.v),
  })
})
</script>

<template>
  <section ref="raiz" class="sold">
    <div class="sold__inner">
      <h2 class="sold__title">
        <i class="fa-solid fa-fire" aria-hidden="true"></i> {{ site.sold.title }}
      </h2>
      <p class="sold__label">
        {{ site.sold.label }}: <strong>{{ texto(mostrado) }}%</strong>
      </p>
      <div
        class="sold__track"
        role="progressbar"
        :aria-label="site.sold.label"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="Number(porcentaje.toFixed(2))"
      >
        <!-- Mínimo visible: con 0,3 % la barra vacía parece rota. -->
        <span class="sold__fill" :style="{ clipPath: `inset(0 ${100 - Math.max(porcentaje, 2)}% 0 0 round 999px)` }"></span>
      </div>
      <p class="sold__text">{{ site.sold.text }}</p>
      <a href="#comprar" class="btn btn--primary">
        {{ site.sold.cta }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
      </a>
    </div>
  </section>
</template>

<style scoped lang="scss">
.sold {
  background: $paper;
  padding-block: 3rem;

  &__inner {
    @include container(720px);
    @include flex(column, center, flex-start, 1rem);
    text-align: center;
  }

  &__title {
    @include display($display-sm, 800);
    text-transform: uppercase;

    i {
      color: $gold;
    }
  }

  &__label {
    font-size: $text-lg;
    font-weight: 600;

    strong {
      font-family: $font-display;
      font-size: 1.6rem;
      color: $accent-deep;
      font-variant-numeric: tabular-nums;
    }
  }

  &__track {
    position: relative;
    width: 100%;
    height: 2.2rem;
    border-radius: $radius-pill;
    background: $sand;
    box-shadow: inset 0 2px 6px rgba($forest-950, 0.12);
    overflow: hidden;
  }

  // Franjas que avanzan, como la barra de la referencia, en los verdes de la marca.
  &__fill {
    position: absolute;
    inset: 0;
    // clip-path y no scaleX: escalar aplastaría las franjas.
    background: linear-gradient(-45deg, $accent 25%, $accent-bright 25% 50%, $accent 50% 75%, $accent-bright 75%);
    background-size: 40px 40px;
    animation: franjas 1s linear infinite;
  }

  &__text {
    max-width: 34rem;
    color: $ink-soft;
  }
}

@keyframes franjas {
  to {
    background-position: 40px 0;
  }
}

@include reduced-motion {
  .sold__fill {
    animation: none;
  }
}
</style>
