<script setup lang="ts">
// Estado vacío o de error de una vista del panel: ícono, texto y una acción.
defineProps<{ icono?: string; titulo: string; texto?: string; accion?: string; error?: boolean }>()
const emit = defineEmits<{ accion: [] }>()
</script>

<template>
  <div class="state" :class="{ 'state--error': error }" :role="error ? 'alert' : undefined">
    <span class="state__icon">
      <i :class="error ? 'fa-solid fa-triangle-exclamation' : icono" aria-hidden="true"></i>
    </span>
    <p class="state__titulo">{{ titulo }}</p>
    <p v-if="texto" class="state__texto">{{ texto }}</p>
    <slot>
      <button v-if="accion" type="button" class="btn" :class="error ? 'btn--ghost' : 'btn--primary'" @click="emit('accion')">
        <i v-if="error" class="fa-solid fa-rotate-right" aria-hidden="true"></i>
        {{ accion }}
      </button>
    </slot>
  </div>
</template>

<style scoped lang="scss">
.state {
  @include card;
  @include flex(column, center, center, 0.6rem);
  padding: 2.5rem 1.5rem;
  text-align: center;

  &__icon {
    @include flex(row, center, center);
    width: 3.25rem;
    height: 3.25rem;
    margin-bottom: 0.25rem;
    border-radius: 50%;
    font-size: 1.3rem;
    color: $accent-deep;
    background: $accent-soft;
  }

  &--error &__icon {
    color: $danger;
    background: $danger-bg;
  }

  &__titulo {
    @include display($text-lg, 600);
  }

  &__texto {
    max-width: 36ch;
    font-size: $text-sm;
    color: $ink-soft;
  }

  .btn {
    margin-top: 0.5rem;
    min-height: 2.75rem;
  }
}
</style>
