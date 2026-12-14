<script setup lang="ts">
const emit = defineEmits<{ restart: [] }>()
</script>

<template>
  <div class="expired">
    <i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>
    <h3 data-step-title tabindex="-1">Tu reserva venció</h3>
    <p>
      Pasaron los 10 minutos y tus números se liberaron. Tus datos siguen aquí: vuelve a reservar en
      un clic.
    </p>
    <button type="button" class="btn btn--primary" @click="emit('restart')">
      Reservar de nuevo
    </button>
  </div>
</template>

<style scoped lang="scss">
.expired {
  @include flex(column, center, center, 0.8rem);
  padding: $space-lg 0.5rem;
  text-align: center;

  i {
    font-size: 2rem;
    color: $warning;
  }

  h3 {
    @include display($text-xl, 600);
    outline: none;
  }

  p {
    max-width: 30rem;
    color: $ink-soft;
  }
}
</style>
