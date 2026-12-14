<script setup lang="ts">
withDefaults(defineProps<{ placeholder?: string; inputmode?: 'search' | 'numeric' }>(), {
  placeholder: 'Buscar…',
  inputmode: 'search',
})
const model = defineModel<string>({ default: '' })
</script>

<template>
  <div class="search">
    <i class="fa-solid fa-magnifying-glass search__icon" aria-hidden="true"></i>
    <input
      v-model="model"
      type="search"
      class="search__input"
      :inputmode="inputmode"
      :placeholder="placeholder"
      :aria-label="placeholder"
      enterkeyhint="search"
    />
    <button v-if="model" type="button" class="search__clear" aria-label="Borrar búsqueda" @click="model = ''">
      <i class="fa-solid fa-xmark" aria-hidden="true"></i>
    </button>
  </div>
</template>

<style scoped lang="scss">
.search {
  position: relative;
  flex: 1 1 260px;
  min-width: 0;

  &__icon {
    position: absolute;
    left: 0.95rem;
    top: 50%;
    transform: translateY(-50%);
    color: $ink-muted;
    pointer-events: none;
  }

  &__input {
    padding-inline: 2.6rem 2.8rem;

    &::-webkit-search-cancel-button {
      display: none;
    }
  }

  &__clear {
    @include flex(row, center, center);
    position: absolute;
    right: 0.15rem;
    top: 50%;
    transform: translateY(-50%);
    width: 2.75rem;
    height: 2.75rem;
    color: $ink-muted;
  }
}
</style>
