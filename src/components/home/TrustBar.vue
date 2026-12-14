<script setup lang="ts">
import { site } from '@/config/site'

// Cinta que corre sin parar, como el tablero de un salón de bingo. La lista real va
// una sola vez para lectores de pantalla; las copias que completan el bucle se ocultan.
const COPIAS = 4
</script>

<template>
  <section class="trust" aria-label="Garantías">
    <ul class="visually-hidden">
      <li v-for="item in site.trust" :key="item.text">{{ item.text }}</li>
    </ul>
    <div class="trust__track" aria-hidden="true">
      <template v-for="n in COPIAS" :key="n">
        <span
          v-for="(item, i) in site.trust"
          :key="`${n}-${item.text}`"
          class="trust__item"
          :class="{ 'trust__item--dup': n > 1 }"
        >
          <i :class="item.icon" aria-hidden="true"></i>
          {{ item.text }}
          <span class="trust__ball">{{ i * 19 + 7 }}</span>
        </span>
      </template>
    </div>
  </section>
</template>

<style scoped lang="scss">
.trust {
  overflow: hidden;
  background: $forest-900;
  border-block: 1px solid rgba($accent-bright, 0.18);
  color: $on-dark;

  &__track {
    @include flex(row, center, flex-start);
    width: max-content;
    padding-block: 1rem;
    // La mitad de la pista es un ciclo completo: al llegar a -50% vuelve al inicio sin salto.
    animation: cinta 26s linear infinite;
  }

  &__item {
    @include flex(row, center, flex-start, 0.7rem);
    flex-shrink: 0;
    // Margen y no gap: así la mitad de la pista mide exacto un ciclo.
    margin-right: 2rem;
    font-size: $text-sm;
    font-weight: 600;
    white-space: nowrap;

    i {
      @include flex(row, center, center);
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
      background: rgba($accent-bright, 0.14);
      color: $accent-bright;
      font-size: 0.95rem;
    }
  }

  // Bolita de bingo como separador entre mensajes.
  &__ball {
    @include flex(row, center, center);
    width: 1.75rem;
    height: 1.75rem;
    margin-left: 1.3rem;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, lighten($gold, 20%), $gold 60%);
    color: $forest-950;
    font-size: 0.7rem;
    font-weight: 800;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover .trust__track {
      animation-play-state: paused;
    }
  }
}

@keyframes cinta {
  to {
    transform: translateX(-50%);
  }
}

@include reduced-motion {
  .trust__track {
    animation: none;
    flex-wrap: wrap;
    width: auto;
    justify-content: center;
  }
  .trust__item--dup {
    display: none;
  }
}
</style>
