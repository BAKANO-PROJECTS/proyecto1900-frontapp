<script setup lang="ts">
// Fondo decorativo del hero: destellos tipo bokeh y confeti verde/blanco.
// Solo CSS (transform/opacity en el compositor); el confeti vive en los bordes
// para no cruzar nunca el texto. Con "reducir movimiento" queda quieto.

// Posiciones fijas (no aleatorias) para que el render sea estable y sin saltos.
const confeti = [
  { x: 4, y: 14, r: 18, c: 'v', d: 0 },
  { x: 11, y: 78, r: -32, c: 'b', d: 1.2 },
  { x: 18, y: 6, r: 50, c: 'b', d: 2.1 },
  { x: 2, y: 52, r: 12, c: 'v', d: 0.6 },
  { x: 28, y: 92, r: -12, c: 'v', d: 1.8, m: true },
  { x: 62, y: 4, r: 28, c: 'v', d: 0.4, m: true },
  { x: 74, y: 12, r: -40, c: 'b', d: 2.6 },
  { x: 88, y: 8, r: 64, c: 'v', d: 1 },
  { x: 95, y: 30, r: -20, c: 'b', d: 0.2 },
  { x: 92, y: 64, r: 35, c: 'v', d: 2.3 },
  { x: 97, y: 86, r: -55, c: 'b', d: 1.5 },
  { x: 80, y: 95, r: 15, c: 'v', d: 0.8 },
  { x: 54, y: 96, r: -28, c: 'b', d: 2.8, m: true },
  { x: 42, y: 3, r: 70, c: 'b', d: 1.4, m: true },
]

// Destellos de cuatro puntas que titilan en los bordes.
const chispas = [
  { x: 8, y: 30, s: 14, d: 0 },
  { x: 90, y: 22, s: 18, d: 0.9 },
  { x: 86, y: 74, s: 12, d: 1.7 },
  { x: 14, y: 68, s: 16, d: 2.4 },
  { x: 50, y: 8, s: 10, d: 1.2, m: true },
  { x: 66, y: 90, s: 14, d: 0.5, m: true },
]

const destellos = [
  { x: 12, y: 22, s: 260, o: 0.35 },
  { x: 82, y: 18, s: 340, o: 0.3 },
  { x: 70, y: 78, s: 420, o: 0.22 },
  { x: 20, y: 85, s: 220, o: 0.25 },
  { x: 48, y: 40, s: 520, o: 0.12 },
]
</script>

<template>
  <div class="backdrop" aria-hidden="true">
    <span
      v-for="(b, i) in destellos"
      :key="`b${i}`"
      class="backdrop__bokeh"
      :style="{
        left: `${b.x}%`,
        top: `${b.y}%`,
        width: `${b.s}px`,
        height: `${b.s}px`,
        opacity: b.o,
      }"
    ></span>
    <span
      v-for="(p, i) in confeti"
      :key="`c${i}`"
      class="backdrop__piece"
      :class="[`backdrop__piece--${p.c}`, { 'backdrop__piece--md': 'm' in p }]"
      :style="{ left: `${p.x}%`, top: `${p.y}%`, '--r': `${p.r}deg`, animationDelay: `-${p.d}s` }"
    ></span>
    <span
      v-for="(s, i) in chispas"
      :key="`s${i}`"
      class="backdrop__spark"
      :class="{ 'backdrop__piece--md': 'm' in s }"
      :style="{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.s}px`, height: `${s.s}px`, animationDelay: `-${s.d}s` }"
    ></span>
  </div>
</template>

<style scoped lang="scss">
.backdrop {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;

  &__bokeh {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(circle, rgba($accent-bright, 0.55) 0%, rgba($accent-bright, 0) 68%);
    transform: translate(-50%, -50%);
    animation: respirar 9s ease-in-out infinite alternate;

    &:nth-child(2n) {
      animation-duration: 12s;
    }
  }

  &__spark {
    position: absolute;
    background: $gold;
    clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
    animation: titilar 2.8s ease-in-out infinite;
  }

  &__piece {
    position: absolute;
    width: 7px;
    height: 14px;
    border-radius: 2px;
    transform: rotate(var(--r));
    animation: flotar 7s ease-in-out infinite alternate;

    &--v {
      background: $accent-bright;
    }

    &--b {
      background: rgba($on-dark, 0.85);
      width: 5px;
      height: 10px;
    }

    // En móvil el texto ocupa casi todo el ancho: se ocultan los del centro.
    &--md {
      display: none;

      @include from('md') {
        display: block;
      }
    }
  }
}

@keyframes respirar {
  from {
    transform: translate(-50%, -50%) scale(0.9);
  }
  to {
    transform: translate(-50%, -50%) scale(1.08);
  }
}

@keyframes flotar {
  from {
    transform: translateY(0) rotate(var(--r));
  }
  to {
    transform: translateY(42px) rotate(calc(var(--r) + 160deg));
  }
}

@keyframes titilar {
  0%,
  100% {
    opacity: 0.15;
    transform: scale(0.4) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1) rotate(45deg);
  }
}

@include reduced-motion {
  .backdrop__spark,
  .backdrop__bokeh,
  .backdrop__piece {
    animation: none;
  }
}
</style>
