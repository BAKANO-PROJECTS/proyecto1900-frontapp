<script setup lang="ts">
import type { BankAccount } from '@/types'
import { useToastStore } from '@/stores/toast'
import { formatCents } from '@/utils/format'

// amount (centavos) y reference: lo que el comprador debe poner en la transferencia.
const props = defineProps<{ accounts: BankAccount[]; amount?: number; reference?: string }>()

const toast = useToastStore()

async function copy(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`${label} copiado`)
  } catch {
    toast.error('No se pudo copiar, selecciónalo y cópialo a mano')
  }
}

const rows = (a: BankAccount) => [
  { label: 'Número de cuenta', value: a.number },
  { label: 'Titular', value: a.holder },
  { label: 'Cédula / RUC', value: a.idNumber },
]
</script>

<template>
  <dl v-if="props.amount && props.reference" class="banks__pay">
    <div class="banks__row">
      <dt>Monto exacto</dt>
      <dd>{{ formatCents(props.amount) }}</dd>
      <button
        type="button"
        class="banks__copy"
        aria-label="Copiar monto"
        @click="copy((props.amount / 100).toFixed(2), 'Monto')"
      >
        <i class="fa-regular fa-copy" aria-hidden="true"></i>
      </button>
    </div>
    <div class="banks__row">
      <dt>Pon en la descripción</dt>
      <dd>{{ props.reference }}</dd>
      <button
        type="button"
        class="banks__copy"
        aria-label="Copiar código de la orden"
        @click="copy(props.reference, 'Código')"
      >
        <i class="fa-regular fa-copy" aria-hidden="true"></i>
      </button>
    </div>
  </dl>
  <div class="banks">
    <p v-if="!accounts.length" class="banks__empty">
      Escríbenos por WhatsApp y te pasamos los datos para transferir.
    </p>
    <article v-for="account in accounts" :key="account.number" class="banks__card">
      <header class="banks__head">
        <i class="fa-solid fa-building-columns" aria-hidden="true"></i>
        <strong>{{ account.bank }}</strong>
        <span class="banks__type">{{ account.type }}</span>
      </header>
      <dl class="banks__rows">
        <div v-for="row in rows(account)" :key="row.label" class="banks__row">
          <dt>{{ row.label }}</dt>
          <dd>{{ row.value }}</dd>
          <button
            type="button"
            class="banks__copy"
            :aria-label="`Copiar ${row.label.toLowerCase()}`"
            @click="copy(row.value, row.label)"
          >
            <i class="fa-regular fa-copy" aria-hidden="true"></i>
          </button>
        </div>
      </dl>
    </article>
  </div>
</template>

<style scoped lang="scss">
.banks__pay {
  margin: 0 0 0.8rem;
  padding: 0.4rem 1rem;
  border: 1.5px solid $accent;
  border-radius: $radius-sm;
  background: $accent-soft;
}

.banks {
  @include flex-cards(260px, 0.8rem);

  &__empty {
    color: $ink-soft;
  }

  &__card {
    @include card;
    padding: 1rem 1rem 0.4rem;
  }

  &__head {
    @include flex(row, center, flex-start, 0.55rem);
    flex-wrap: wrap;
    margin-bottom: 0.4rem;
    color: $ink;

    i {
      color: $accent-deep;
    }
  }

  &__type {
    font-size: $text-xs;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: $ink-muted;
  }

  &__rows {
    margin: 0;
  }

  &__row {
    @include flex(row, center, space-between, 0.5rem);
    flex-wrap: wrap;
    padding-block: 0.25rem;
    border-top: 1px solid $line;

    dt {
      flex: 1 0 100%;
      font-size: $text-xs;
      color: $ink-muted;
    }

    dd {
      flex: 1;
      min-width: 0;
      margin: 0;
      font-weight: 600;
      overflow-wrap: anywhere;
      font-variant-numeric: tabular-nums;
    }
  }

  &__copy {
    @include flex(row, center, center);
    width: 2.75rem;
    height: 2.75rem;
    margin-top: -0.6rem;
    border-radius: $radius-sm;
    color: $accent-deep;
    touch-action: manipulation;
    user-select: none;
    transition:
      background 0.15s ease,
      transform 0.12s ease;

    &:active {
      transform: scale(0.92);
      background: $accent-soft;
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        background: $accent-soft;
      }
    }
  }
}
</style>
