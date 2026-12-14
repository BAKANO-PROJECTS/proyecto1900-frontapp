<script setup lang="ts">
import type { BuyerInput } from '@/types'
import type { BuyerField } from './useBuyerForm'

defineProps<{ buyer: BuyerInput; errors: Record<BuyerField, string> }>()
const emit = defineEmits<{ blur: [field: BuyerField] }>()

// Teclado y autocompletado correctos en el celular para cada dato.
const fields: Array<{
  key: BuyerField
  label: string
  type: string
  inputmode: 'text' | 'numeric' | 'email' | 'tel'
  autocomplete: string
  placeholder: string
  hint?: string
  wide?: boolean
}> = [
  {
    key: 'name',
    label: 'Nombre completo',
    type: 'text',
    inputmode: 'text',
    autocomplete: 'name',
    placeholder: 'Como aparece en tu cédula',
    wide: true,
  },
  {
    key: 'documentId',
    label: 'Cédula, RUC o pasaporte',
    type: 'text',
    inputmode: 'text',
    autocomplete: 'off',
    placeholder: '0102030405',
    hint: 'Con ella consultas tus boletos y cobras el premio',
  },
  {
    key: 'phone',
    label: 'Celular',
    type: 'tel',
    inputmode: 'tel',
    autocomplete: 'tel-national',
    placeholder: '09XXXXXXXX',
  },
  {
    key: 'email',
    label: 'Correo electrónico',
    type: 'email',
    inputmode: 'email',
    autocomplete: 'email',
    placeholder: 'tucorreo@ejemplo.com',
    hint: 'Aquí te llegan tus números',
  },
  {
    key: 'city',
    label: 'Ciudad',
    type: 'text',
    inputmode: 'text',
    autocomplete: 'address-level2',
    placeholder: 'Ej.: Cuenca',
  },
]
</script>

<template>
  <div class="buyer">
    <div
      v-for="f in fields"
      :key="f.key"
      class="field buyer__field"
      :class="{ 'field--error': errors[f.key], 'buyer__field--wide': f.wide }"
    >
      <label class="field__label" :for="`buyer-${f.key}`">{{ f.label }}</label>
      <input
        :id="`buyer-${f.key}`"
        v-model="buyer[f.key]"
        :name="f.key"
        :type="f.type"
        :inputmode="f.inputmode"
        :autocomplete="f.autocomplete"
        :placeholder="f.placeholder"
        :autocapitalize="f.key === 'name' || f.key === 'city' ? 'words' : 'none'"
        autocorrect="off"
        spellcheck="false"
        enterkeyhint="next"
        :aria-invalid="errors[f.key] ? 'true' : undefined"
        :aria-describedby="
          errors[f.key] ? `buyer-${f.key}-error` : f.hint ? `buyer-${f.key}-hint` : undefined
        "
        @blur="emit('blur', f.key)"
      />
      <p v-if="errors[f.key]" :id="`buyer-${f.key}-error`" class="field__error">
        <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
        {{ errors[f.key] }}
      </p>
      <p v-else-if="f.hint" :id="`buyer-${f.key}-hint`" class="buyer__hint">{{ f.hint }}</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.buyer {
  @include flex-cards(220px, 1rem 0.9rem);

  &__field--wide {
    flex-basis: 100% !important;
  }

  &__hint {
    font-size: $text-xs;
    color: $ink-muted;
  }

  input {
    font-size: max(16px, 1rem);
  }
}
</style>
