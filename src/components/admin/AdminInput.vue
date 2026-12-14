<script setup lang="ts">
// Campo de texto con la envoltura .field: label, control, ayuda y error.
import { useId } from 'vue'

withDefaults(
  defineProps<{
    label: string
    error?: string
    hint?: string
    placeholder?: string
    inputmode?: 'text' | 'numeric' | 'decimal' | 'email' | 'tel'
    type?: 'text' | 'email' | 'tel'
    autocomplete?: string
    prefijo?: string
    multilinea?: boolean
    filas?: number
    maxlength?: number
  }>(),
  { error: '', hint: '', placeholder: '', inputmode: 'text', type: 'text', autocomplete: 'off', prefijo: '', filas: 4, maxlength: undefined },
)
const model = defineModel<string>({ default: '' })
const id = useId()
</script>

<template>
  <div class="field" :class="{ 'field--error': error }">
    <label :for="id" class="field__label">{{ label }}</label>
    <textarea
      v-if="multilinea"
      :id="id"
      v-model="model"
      :rows="filas"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :aria-invalid="!!error"
      :aria-describedby="error || hint ? `${id}-ayuda` : undefined"
    ></textarea>
    <div v-else class="campo" :class="{ 'campo--prefijo': prefijo }">
      <span v-if="prefijo" class="campo__prefijo" aria-hidden="true">{{ prefijo }}</span>
      <input
        :id="id"
        v-model="model"
        :type="type"
        :inputmode="inputmode"
        :autocomplete="autocomplete"
        :placeholder="placeholder"
        :maxlength="maxlength"
        :aria-invalid="!!error"
        :aria-describedby="error || hint ? `${id}-ayuda` : undefined"
      />
    </div>
    <p v-if="error" :id="`${id}-ayuda`" class="field__error">
      <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {{ error }}
    </p>
    <p v-else-if="hint" :id="`${id}-ayuda`" class="campo__hint">{{ hint }}</p>
  </div>
</template>

<style scoped lang="scss">
.campo {
  position: relative;

  &__prefijo {
    position: absolute;
    left: 0.9rem;
    top: 50%;
    transform: translateY(-50%);
    color: $ink-muted;
    pointer-events: none;
  }

  &--prefijo input {
    padding-left: 1.8rem;
  }

  &__hint {
    font-size: $text-xs;
    color: $ink-muted;
  }

  input {
    font-variant-numeric: tabular-nums;
  }
}
</style>
