<script setup lang="ts">
import { computed } from 'vue'
import type { BankAccount, OrderPublic } from '@/types'
import { formatCents, formatDrawDate } from '@/utils/format'
import { orderService } from '@/services/order.service'
import TicketChips from '@/components/order/TicketChips.vue'
import BankAccounts from '@/components/order/BankAccounts.vue'
import ReserveTimer from '@/components/order/ReserveTimer.vue'

const props = defineProps<{ order: OrderPublic; accounts: BankAccount[]; amount: number }>()

const orderLink = computed(() => orderService.orderLink(props.order.code))
</script>

<template>
  <div class="transfer">
    <div class="transfer__head">
      <span class="transfer__check"><i class="fa-solid fa-check" aria-hidden="true"></i></span>
      <div>
        <p class="transfer__eyebrow">Orden {{ order.code }}</p>
        <p class="transfer__title">¡Tus números están apartados!</p>
      </div>
    </div>

    <TicketChips :tickets="order.tickets" />

    <ol class="transfer__steps">
      <li>
        Transfiere exactamente <strong class="transfer__amount">{{ formatCents(amount) }}</strong> a
        una de estas cuentas.
      </li>
      <li>Sube la foto o el PDF del comprobante en la página de tu orden.</li>
      <li>Revisamos el pago y te enviamos la confirmación al correo.</li>
    </ol>

    <BankAccounts :accounts="accounts" :amount="amount" :reference="order.code" />

    <ReserveTimer
      v-if="order.expiresAt"
      :expires-at="order.expiresAt"
      label="Tienes para pagar y subir el comprobante"
    />
    <p v-if="order.expiresAt" class="transfer__deadline">
      Si el comprobante no llega hasta el {{ formatDrawDate(order.expiresAt) }}, los números se
      liberan.
    </p>

    <RouterLink :to="orderLink" class="btn btn--primary transfer__cta">
      <i class="fa-solid fa-upload" aria-hidden="true"></i>
      Subir mi comprobante
    </RouterLink>
    <p class="transfer__note">
      Guardamos el enlace de tu orden en este dispositivo para que puedas volver.
    </p>
  </div>
</template>

<style scoped lang="scss">
.transfer {
  @include flex(column, stretch, flex-start, 1.2rem);

  &__head {
    @include flex(row, center, flex-start, 0.9rem);
  }

  &__check {
    @include flex(row, center, center);
    flex-shrink: 0;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    background: $accent;
    color: $surface;
    font-size: 1.2rem;
  }

  &__eyebrow {
    @include eyebrow;
    font-variant-numeric: tabular-nums;
  }

  &__title {
    @include display($text-xl, 600);
  }

  &__steps {
    @include flex(column, stretch, flex-start, 0.5rem);
    margin: 0;
    padding-left: 1.2rem;
    color: $ink-soft;
  }

  &__amount {
    font-family: $font-display;
    font-size: $text-lg;
    color: $ink;
    font-variant-numeric: tabular-nums;
  }

  &__deadline,
  &__note {
    font-size: $text-sm;
    color: $ink-muted;
  }

  &__cta {
    align-self: stretch;
    min-height: 3.25rem;
    font-size: 0.95rem;

    @include from('md') {
      align-self: flex-start;
    }
  }
}
</style>
