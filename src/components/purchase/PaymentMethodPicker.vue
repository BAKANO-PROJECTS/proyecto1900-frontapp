<script setup lang="ts">
import { computed } from 'vue'

type Method = 'payphone' | 'transfer'

const props = defineProps<{ enabled: { payphone: boolean; transfer: boolean }; error?: string }>()
const method = defineModel<Method | ''>({ required: true })

const all: Array<{ value: Method; title: string; text: string; icon: string }> = [
  {
    value: 'payphone',
    title: 'Tarjeta (Payphone)',
    text: 'Débito o crédito. Tus números se confirman al instante.',
    icon: 'fa-solid fa-credit-card',
  },
  {
    value: 'transfer',
    title: 'Transferencia bancaria',
    text: 'Transfiere y sube la foto del comprobante. Lo revisamos y confirmamos.',
    icon: 'fa-solid fa-building-columns',
  },
]
const options = computed(() => all.filter((o) => props.enabled[o.value]))
</script>

<template>
  <fieldset class="methods" :aria-describedby="error ? 'method-error' : undefined">
    <legend class="visually-hidden">Método de pago</legend>
    <label
      v-for="o in options"
      :key="o.value"
      class="methods__card"
      :class="{ 'methods__card--on': method === o.value, 'methods__card--error': error }"
    >
      <input
        v-model="method"
        class="visually-hidden"
        type="radio"
        name="method"
        :value="o.value"
        :aria-invalid="error ? 'true' : undefined"
      />
      <span class="methods__radio" aria-hidden="true"></span>
      <span class="methods__icon"><i :class="o.icon" aria-hidden="true"></i></span>
      <span class="methods__body">
        <strong>{{ o.title }}</strong>
        <span>{{ o.text }}</span>
      </span>
    </label>
    <p v-if="error" id="method-error" class="field__error">
      <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
      {{ error }}
    </p>
  </fieldset>
</template>

<style scoped lang="scss">
.methods {
  @include flex(column, stretch, flex-start, 0.6rem);
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;

  @include from('md') {
    flex-direction: row;
    flex-wrap: wrap;

    .methods__card {
      flex: 1 1 240px;
    }

    .field__error {
      flex-basis: 100%;
    }
  }

  &__card {
    position: relative;
    @include flex(row, flex-start, flex-start, 0.8rem);
    min-height: 4.5rem;
    margin: 0;
    padding: 1rem;
    border: 1.5px solid $line;
    border-radius: $radius-md;
    background: $surface;
    color: $ink;
    cursor: pointer;
    user-select: none;
    touch-action: manipulation;
    transition:
      border-color 0.15s ease,
      background 0.15s ease,
      transform 0.12s ease;

    &:active {
      transform: scale(0.99);
    }

    &:has(input:focus-visible) {
      outline: 2px solid $accent;
      outline-offset: 2px;
    }

    &--on {
      border-color: $accent;
      background: $accent-soft;
      box-shadow: 0 0 0 1px $accent;
    }

    &--error {
      border-color: $danger;
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover:not(.methods__card--on) {
        border-color: rgba($accent, 0.5);
      }
    }
  }

  &__radio {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
    margin-top: 0.15rem;
    border: 1.5px solid $ink-muted;
    border-radius: 50%;
    background: $surface;
    transition: border 0.15s ease;

    .methods__card--on & {
      border: 6px solid $accent;
    }
  }

  &__icon {
    @include flex(row, center, center);
    flex-shrink: 0;
    width: 2.4rem;
    height: 2.4rem;
    border-radius: $radius-sm;
    background: $sand;
    color: $accent-deep;
  }

  &__body {
    @include flex(column, flex-start, flex-start, 0.15rem);
    min-width: 0;
    font-size: $text-sm;
    color: $ink-soft;

    strong {
      font-size: $text-base;
      color: $ink;
    }
  }
}
</style>
