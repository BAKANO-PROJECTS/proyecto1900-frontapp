<script setup lang="ts">
// Confeti corto y sobrio: 18 papelitos, una sola caída. Sin animación si se pide reducir movimiento.
const colors = ['#0a8f3c', '#1fd062', '#f2c14e', '#076b2c']
const pieces = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${(i % 6) * 0.08}s`,
  color: colors[i % colors.length],
  turn: `${(i % 2 ? 1 : -1) * (200 + i * 20)}deg`,
}))
</script>

<template>
  <div class="confetti" aria-hidden="true">
    <span
      v-for="(p, i) in pieces"
      :key="i"
      :style="{ left: p.left, animationDelay: p.delay, background: p.color, '--turn': p.turn }"
    ></span>
  </div>
</template>

<style scoped lang="scss">
.confetti {
  position: absolute;
  inset: 0 0 auto;
  height: 16rem;
  overflow: hidden;
  pointer-events: none;

  span {
    position: absolute;
    top: -1rem;
    width: 0.5rem;
    height: 0.9rem;
    border-radius: 2px;
    opacity: 0;
    animation: caer 1.8s cubic-bezier(0.3, 0.6, 0.5, 1) forwards;
  }

  @include reduced-motion {
    display: none;
  }
}

@keyframes caer {
  0% {
    opacity: 1;
    transform: translateY(0) rotate(0);
  }
  100% {
    opacity: 0;
    transform: translateY(15rem) rotate(var(--turn));
  }
}
</style>
