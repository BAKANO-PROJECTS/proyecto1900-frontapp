<script setup lang="ts">
import { formatCents } from '@/utils/format'
import BaseCheckbox from '@/components/ui/BaseCheckbox.vue'

defineProps<{
  title: string
  quantity: number
  price: number
  loading: boolean
  payphone: boolean
  termsError?: string
}>()
const terms = defineModel<boolean>('terms', { required: true })
</script>

<template>
  <aside class="summary" aria-label="Resumen de tu compra">
    <p class="summary__eyebrow">Tu compra</p>
    <p class="summary__raffle">{{ title }}</p>
    <dl class="summary__lines">
      <div>
        <dt>
          {{ quantity }} {{ quantity === 1 ? 'boleto' : 'boletos' }} × {{ formatCents(price) }}
        </dt>
        <dd>{{ formatCents(price * quantity) }}</dd>
      </div>
      <div class="summary__total">
        <dt>Total a pagar</dt>
        <dd>{{ formatCents(price * quantity) }}</dd>
      </div>
    </dl>

    <div class="summary__terms" :class="{ 'summary__terms--error': termsError }">
      <BaseCheckbox v-model="terms">
        Acepto las
        <a href="/bases" target="_blank" rel="noopener" class="summary__link">bases del sorteo</a>
        <span class="visually-hidden">(se abre en una pestaña nueva)</span>
      </BaseCheckbox>
      <p v-if="termsError" class="field__error">
        <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
        {{ termsError }}
      </p>
    </div>

    <button
      type="submit"
      class="btn btn--primary summary__cta"
      :disabled="loading"
      :aria-busy="loading"
    >
      <i v-if="loading" class="fa-solid fa-circle-notch fa-spin" aria-hidden="true"></i>
      <i v-else class="fa-solid fa-ticket" aria-hidden="true"></i>
      {{ loading ? 'Reservando tus números…' : 'Reservar mis boletos' }}
    </button>

    <div class="summary__trust">
      <span><i class="fa-solid fa-lock" aria-hidden="true"></i> Tus datos viajan cifrados</span>
      <span v-if="payphone" class="summary__cards">
        <i class="fa-brands fa-cc-visa" aria-hidden="true"></i>
        <i class="fa-brands fa-cc-mastercard" aria-hidden="true"></i>
        <span class="visually-hidden">Aceptamos Visa y Mastercard</span>
      </span>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.summary {
  @include flex(column, stretch, flex-start, 0.9rem);
  padding: 1.3rem;
  border-radius: $radius-md;
  background: $paper;
  border: 1px solid $line;

  &__eyebrow {
    @include eyebrow;
  }

  &__raffle {
    @include display($text-lg, 600);
  }

  &__lines {
    margin: 0;

    div {
      @include flex(row, baseline, space-between, 1rem);
      padding-block: 0.45rem;
      color: $ink-soft;
      font-size: $text-sm;
      font-variant-numeric: tabular-nums;
    }

    dd {
      margin: 0;
    }
  }

  &__total {
    border-top: 1px solid $line;
    color: $ink !important;

    dt {
      font-weight: 600;
    }

    dd {
      font-family: $font-display;
      font-size: $display-sm;
      font-weight: 600;
      line-height: 1;
    }
  }

  &__terms {
    padding: 0.1rem 0.6rem;
    border-radius: $radius-sm;
    background: $surface;
    border: 1px solid $line;

    &--error {
      border-color: $danger;
    }

    .field__error {
      padding-bottom: 0.5rem;
    }
  }

  &__link {
    color: $accent-deep;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  &__cta {
    width: 100%;
    min-height: 3.4rem;
    font-size: 1rem;
    letter-spacing: 0.02em;
    touch-action: manipulation;
    user-select: none;

    &:disabled {
      opacity: 0.75;
    }
  }

  &__trust {
    @include flex(row, center, center, 0.6rem 1rem);
    flex-wrap: wrap;
    font-size: $text-xs;
    color: $ink-muted;

    > span {
      @include flex(row, center, center, 0.4rem);
    }
  }

  &__cards {
    font-size: 1.6rem;
    color: $ink-soft;
  }
}
</style>
