<script setup lang="ts">
import { ref } from 'vue'
import { useGsap, gsap } from '@/composables/useGsap'
import { useDepth } from '@/composables/useDepth'
import camioneta from '@/assets/premios/camioneta.webp'

defineProps<{ alt: string }>()

const raiz = ref<HTMLElement | null>(null)

// Entra manejando desde la derecha y al hacer scroll sigue de largo hacia la izquierda.
useGsap(raiz, () => {
  gsap.from('.hero-truck__drive', { xPercent: 85, duration: 1.5, delay: 0.25, ease: 'power3.out' })
  gsap.to('.hero-truck__scroll', {
    xPercent: -16,
    ease: 'none',
    scrollTrigger: { trigger: raiz.value, start: 'center 45%', end: 'bottom top', scrub: 0.6 },
  })
})
useDepth(raiz)
</script>

<template>
  <div ref="raiz" class="hero-truck">
    <span class="hero-truck__glow" aria-hidden="true"></span>
    <div class="hero-truck__scroll">
      <div class="hero-truck__drive">
        <div data-depth="12">
          <span class="hero-truck__shadow" aria-hidden="true"></span>
          <img :src="camioneta" :alt="alt" width="1193" height="536" fetchpriority="high" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.hero-truck {
  position: relative;

  img {
    position: relative;
    width: 100%;
    height: auto;
  }

  &__glow {
    position: absolute;
    inset: -25% -10% -20%;
    background: radial-gradient(
      closest-side,
      rgba($accent-bright, 0.5),
      rgba($accent, 0.2) 55%,
      transparent
    );
  }

  &__shadow {
    position: absolute;
    inset: 80% 0 -6%;
    background: radial-gradient(ellipse at 48% 50%, rgba(#000, 0.85) 35%, transparent 70%);
  }
}
</style>
