<script setup lang="ts">
// Paquetes sugeridos (1, 5, 10…) como chips: se agregan con Enter y se quitan con la X.
import { ref } from 'vue'

defineProps<{ error?: string }>()
const model = defineModel<number[]>({ required: true })
const nuevo = ref('')

function agregar() {
  const n = Number(nuevo.value)
  if (Number.isInteger(n) && n > 0 && !model.value.includes(n)) {
    model.value = [...model.value, n].sort((a, b) => a - b)
  }
  nuevo.value = ''
}

const quitar = (n: number) => (model.value = model.value.filter((p) => p !== n))
</script>

<template>
  <div class="field" :class="{ 'field--error': error }">
    <label for="pack-nuevo" class="field__label">Paquetes sugeridos</label>
    <div class="chips">
      <TransitionGroup name="fade">
        <span v-for="p in model" :key="p" class="chip">
          {{ p }}
          <button type="button" class="chip__x" :aria-label="`Quitar paquete de ${p}`" @click="quitar(p)">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </span>
      </TransitionGroup>
      <span class="chips__add">
        <input
          id="pack-nuevo"
          v-model="nuevo"
          inputmode="numeric"
          placeholder="Ej. 25"
          @keydown.enter.prevent="agregar"
        />
        <button type="button" class="chips__btn" aria-label="Agregar paquete" :disabled="!nuevo" @click="agregar">
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
        </button>
      </span>
    </div>
    <p v-if="error" class="field__error"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {{ error }}</p>
    <p v-else class="chips__hint">Botones de compra rápida que verá el comprador.</p>
  </div>
</template>

<style scoped lang="scss">
.chips {
  @include flex(row, center, flex-start, 0.5rem);
  flex-wrap: wrap;

  &__add {
    @include flex(row, center, flex-start, 0.35rem);
    flex: 0 1 9rem;

    input {
      min-width: 0;
      font-variant-numeric: tabular-nums;
    }
  }

  &__btn {
    @include flex(row, center, center);
    flex-shrink: 0;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: $radius-sm;
    color: $surface;
    background: $accent;

    &:disabled {
      opacity: 0.4;
    }
  }

  &__hint {
    font-size: $text-xs;
    color: $ink-muted;
  }
}

.chip {
  @include flex(row, center, flex-start, 0.15rem);
  padding-left: 0.85rem;
  border-radius: $radius-pill;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: $accent-deep;
  background: $accent-soft;

  &__x {
    @include flex(row, center, center);
    width: 2.75rem;
    height: 2.75rem;
    border-radius: $radius-pill;
    font-size: 0.8rem;

    &:active {
      background: rgba($accent, 0.15);
    }
  }
}
</style>
