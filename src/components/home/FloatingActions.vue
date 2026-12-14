<script setup lang="ts">
// Botón flotante de WhatsApp y, en móvil, la barra "Comprar boletos" que aparece
// cuando el hero sale de vista y se esconde mientras #comprar está en pantalla.
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { whatsappLink } from '@/config/site'
import { formatCents } from '@/utils/format'

const props = defineProps<{ ticketPrice: number }>()

// Copy local (no está en site.ts).
const COPY = { buy: 'Comprar boletos', whatsapp: 'Escríbenos por WhatsApp' }

const heroVisible = ref(true)
const compraVisible = ref(false)
const mostrarBarra = computed(() => !heroVisible.value && !compraVisible.value)
let observer: IntersectionObserver | null = null

onMounted(() => {
  const hero = document.getElementById('inicio')
  const compra = document.getElementById('comprar')
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.target === hero) heroVisible.value = e.isIntersecting
      if (e.target === compra) compraVisible.value = e.isIntersecting
    }
  })
  if (hero) observer.observe(hero)
  if (compra) observer.observe(compra)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <a
    :href="whatsappLink()"
    class="fab"
    :class="{ 'fab--raised': mostrarBarra, 'fab--away': compraVisible }"
    target="_blank"
    rel="noopener"
    :aria-label="COPY.whatsapp"
  >
    <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
  </a>

  <Transition name="bar">
    <div v-if="mostrarBarra" class="buybar">
      <a href="#comprar" class="btn btn--bright buybar__btn">
        {{ COPY.buy }} · {{ formatCents(props.ticketPrice) }}
      </a>
    </div>
  </Transition>
</template>

<style scoped lang="scss">
$bar-h: 4.75rem;

.fab {
  position: fixed;
  right: calc(1rem + env(safe-area-inset-right, 0px));
  bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
  z-index: 90;
  @include flex(row, center, center);
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  background: #25d366;
  color: #fff;
  font-size: 1.75rem;
  box-shadow: 0 10px 30px rgba($forest-950, 0.3);
  touch-action: manipulation;
  transition:
    transform 0.3s cubic-bezier(0.23, 1, 0.32, 1),
    opacity 0.2s ease-out,
    scale 0.12s ease-out;

  &--raised {
    transform: translateY(-$bar-h);

    @include from('md') {
      transform: none;
    }
  }

  // En móvil no tapa el formulario de compra (total y campos).
  &--away {
    @include until('md') {
      opacity: 0;
      pointer-events: none;
      transform: translateY(1rem);
    }
  }

  &:active {
    scale: 0.95;
  }

  @media (hover: hover) {
    &:hover {
      box-shadow: 0 14px 36px rgba($forest-950, 0.4);
    }
  }
}

.buybar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 80;
  padding: 0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom, 0px));
  background: rgba($forest-950, 0.92);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-top: 1px solid rgba($on-dark, 0.1);

  @include from('md') {
    display: none;
  }

  &__btn {
    width: 100%;
    min-height: 3.25rem;
    font-size: $text-base;
  }
}

.bar-enter-active,
.bar-leave-active {
  transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1);
}

.bar-enter-from,
.bar-leave-to {
  transform: translateY(100%);
}
</style>
