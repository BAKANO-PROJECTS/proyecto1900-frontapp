<script setup lang="ts">
// Promo que sale como ventana emergente en la web, con cuenta regresiva hasta su fin.
// Se oculta sola al vencer.
import BaseDatePicker from '@/components/ui/BaseDatePicker.vue'
import BaseSwitch from '@/components/ui/BaseSwitch.vue'
import BaseTimePicker from '@/components/ui/BaseTimePicker.vue'
import AdminInput from '@/components/admin/AdminInput.vue'
import type { FormErrors, RaffleForm } from './raffleForm'

defineProps<{ form: RaffleForm; errors: FormErrors }>()
</script>

<template>
  <div class="promo">
    <BaseSwitch v-model="form.promoActive">Mostrar la promo en la web</BaseSwitch>
    <template v-if="form.promoActive">
      <AdminInput v-model="form.promoTitle" label="Título" placeholder="¡Promo activa!" :maxlength="80" :error="errors.promoTitle" />
      <AdminInput
        v-model="form.promoText"
        label="Texto"
        placeholder="Compra 10 boletos o más y participa por un premio extra."
        multilinea
        :filas="3"
        :maxlength="500"
      />
      <div class="promo__row">
        <BaseDatePicker v-model="form.promoDate" label="Termina el" :error="errors.promoDate" />
        <BaseTimePicker v-model="form.promoTime" label="A las (Ecuador)" desde="00:00" hasta="23:45" :paso="15" />
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.promo {
  @include flex(column, stretch, flex-start, 1rem);

  &__row {
    @include flex-cards(160px, 0.75rem);
  }
}
</style>
