<script setup lang="ts">
// Cuentas para transferencias: se muestran al comprador que elige ese método.
import BaseSelect from '@/components/ui/BaseSelect.vue'
import AdminInput from '@/components/admin/AdminInput.vue'
import { nuevaCuenta, type FormErrors } from './raffleForm'
import type { BankAccount } from '@/types'

defineProps<{ errors: FormErrors }>()
const model = defineModel<BankAccount[]>({ required: true })

const tipos = [
  { value: 'Ahorros', label: 'Ahorros' },
  { value: 'Corriente', label: 'Corriente' },
]

const agregar = () => model.value.push(nuevaCuenta())
const quitar = (i: number) => model.value.splice(i, 1)
</script>

<template>
  <div class="cuentas">
    <TransitionGroup name="rise">
      <fieldset v-for="(c, i) in model" :key="i" class="cuenta">
        <legend class="cuenta__legend">
          Cuenta {{ i + 1 }}
          <button type="button" class="cuenta__quitar" :aria-label="`Quitar cuenta ${i + 1}`" @click="quitar(i)">
            <i class="fa-solid fa-trash" aria-hidden="true"></i>
          </button>
        </legend>
        <div class="cuenta__campos">
          <AdminInput v-model="c.bank" label="Banco" placeholder="Banco Pichincha" />
          <BaseSelect
            :model-value="c.type"
            :options="tipos"
            label="Tipo de cuenta"
            @update:model-value="(v) => (c.type = v ?? 'Ahorros')"
          />
          <AdminInput v-model="c.number" label="Número de cuenta" inputmode="numeric" />
          <AdminInput v-model="c.holder" label="Titular" />
          <AdminInput v-model="c.idNumber" label="Cédula o RUC del titular" inputmode="numeric" />
        </div>
        <p v-if="errors[`bank${i}`]" class="field__error">
          <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {{ errors[`bank${i}`] }}
        </p>
      </fieldset>
    </TransitionGroup>
    <p v-if="errors.bankAccounts" class="field__error">
      <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {{ errors.bankAccounts }}
    </p>
    <button type="button" class="btn btn--ghost cuentas__add" @click="agregar">
      <i class="fa-solid fa-plus" aria-hidden="true"></i> Agregar cuenta
    </button>
  </div>
</template>

<style scoped lang="scss">
.cuentas {
  @include flex(column, stretch, flex-start, 0.75rem);

  &__add {
    align-self: flex-start;
    min-height: 2.75rem;
  }
}

.cuenta {
  @include flex(column, stretch, flex-start, 0.75rem);
  margin: 0;
  padding: 0.75rem 1rem 1rem;
  border: 1px solid $line;
  border-radius: $radius-sm;
  background: $paper;

  &__legend {
    @include flex(row, center, flex-start, 0.25rem);
    padding: 0 0.25rem;
    font-size: $text-sm;
    font-weight: 600;
  }

  &__quitar {
    @include flex(row, center, center);
    width: 2.75rem;
    height: 2.75rem;
    border-radius: $radius-sm;
    color: $danger;

    &:active {
      background: $danger-bg;
    }
  }

  &__campos {
    @include flex-cards(200px, 0.75rem);
  }
}
</style>
