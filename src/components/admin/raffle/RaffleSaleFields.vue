<script setup lang="ts">
// Venta y fecha del sorteo: precio, boletos, límites por compra, paquetes,
// fecha/hora (en hora de Ecuador), estado y métodos de pago.
import BaseDatePicker from '@/components/ui/BaseDatePicker.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSwitch from '@/components/ui/BaseSwitch.vue'
import BaseTimePicker from '@/components/ui/BaseTimePicker.vue'
import AdminInput from '@/components/admin/AdminInput.vue'
import PackChips from './PackChips.vue'
import { estadoSorteo, opciones } from '@/components/admin/etiquetas'
import type { FormErrors, RaffleForm } from './raffleForm'
import type { RaffleStatus } from '@/types'

defineProps<{ form: RaffleForm; errors: FormErrors }>()

const estados = opciones(estadoSorteo).map((o) => ({
  ...o,
  hint: {
    draft: 'No se ve en la web',
    active: 'Visible y vendiendo',
    closed: 'Visible, sin ventas',
    drawn: 'Muestra los ganadores',
  }[o.value],
}))
</script>

<template>
  <div class="sale">
    <div class="sale__row">
      <AdminInput v-model="form.price" label="Precio por boleto" prefijo="$" inputmode="decimal" placeholder="1.00" :error="errors.price" />
      <AdminInput v-model="form.totalTickets" label="Total de boletos" inputmode="numeric" :error="errors.totalTickets" />
    </div>
    <div class="sale__row">
      <AdminInput v-model="form.minPerOrder" label="Mínimo por compra" inputmode="numeric" :error="errors.minPerOrder" />
      <AdminInput v-model="form.maxPerOrder" label="Máximo por compra" inputmode="numeric" :error="errors.maxPerOrder" />
    </div>
    <PackChips v-model="form.packs" :error="errors.packs" />

    <div class="sale__row">
      <BaseDatePicker v-model="form.date" label="Fecha del sorteo" :error="errors.date" />
      <BaseTimePicker v-model="form.time" label="Hora (Ecuador)" desde="00:00" hasta="23:45" :paso="15" :error="errors.time" />
    </div>
    <BaseSelect
      :model-value="form.status"
      :options="estados"
      label="Estado"
      @update:model-value="(v) => v && (form.status = v as RaffleStatus)"
    />

    <div class="sale__pagos">
      <p class="sale__label">Métodos de pago</p>
      <BaseSwitch v-model="form.payphone">Payphone (tarjeta)</BaseSwitch>
      <BaseSwitch v-model="form.transfer">Transferencia bancaria</BaseSwitch>
      <p v-if="errors.payphone" class="field__error">
        <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {{ errors.payphone }}
      </p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.sale {
  @include flex(column, stretch, flex-start, 1rem);

  &__row {
    @include flex-cards(160px, 0.75rem);
  }

  &__pagos {
    @include flex(column, stretch, flex-start, 0.5rem);
  }

  &__label {
    font-size: 0.82rem;
    font-weight: 500;
    color: $ink-soft;
  }
}
</style>
