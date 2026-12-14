<script setup lang="ts">
defineProps<{ page: number; pages: number; total: number }>()
const emit = defineEmits<{ ir: [page: number] }>()
</script>

<template>
  <nav v-if="pages > 1 || total" class="pager" aria-label="Paginación">
    <p class="pager__info">
      {{ total }} {{ total === 1 ? 'resultado' : 'resultados' }}
      <template v-if="pages > 1"> · página {{ page }} de {{ pages }}</template>
    </p>
    <div v-if="pages > 1" class="pager__btns">
      <button type="button" class="pager__btn" aria-label="Página anterior" :disabled="page <= 1" @click="emit('ir', page - 1)">
        <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
      </button>
      <button type="button" class="pager__btn" aria-label="Página siguiente" :disabled="page >= pages" @click="emit('ir', page + 1)">
        <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </button>
    </div>
  </nav>
</template>

<style scoped lang="scss">
.pager {
  @include flex(row, center, space-between, 1rem);
  margin-top: 1rem;

  &__info {
    font-size: $text-sm;
    color: $ink-muted;
    font-variant-numeric: tabular-nums;
  }

  &__btns {
    @include flex(row, center, flex-end, 0.5rem);
  }

  &__btn {
    @include flex(row, center, center);
    width: 2.75rem;
    height: 2.75rem;
    border: 1px solid $line;
    border-radius: $radius-sm;
    background: $surface;
    transition: background 0.2s ease;

    &:active {
      background: $sand;
    }

    &:disabled {
      opacity: 0.4;
      pointer-events: none;
    }

    @media (hover: hover) {
      &:hover {
        background: $sand;
      }
    }
  }
}
</style>
