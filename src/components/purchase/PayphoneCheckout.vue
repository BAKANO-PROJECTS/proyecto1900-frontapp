<script setup lang="ts">
import { nextTick, onMounted } from 'vue'
import type { OrderPublic, PayphoneBox } from '@/types'
import { usePayphone } from '@/composables/usePayphone'
import { formatCents } from '@/utils/format'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import TicketChips from '@/components/order/TicketChips.vue'
import ReserveTimer from '@/components/order/ReserveTimer.vue'

const props = defineProps<{ order: OrderPublic; payphone: PayphoneBox }>()
const emit = defineEmits<{ expired: [] }>()

const { status, render } = usePayphone()

async function mount() {
  await nextTick()
  render(props.payphone)
}
onMounted(mount)
</script>

<template>
  <div class="checkout">
    <div class="checkout__recap">
      <p class="checkout__eyebrow">Paso final · Pago con tarjeta</p>
      <dl class="checkout__lines">
        <div>
          <dt>Sorteo</dt>
          <dd>{{ order.raffle.title }}</dd>
        </div>
        <div>
          <dt>Boletos</dt>
          <dd>{{ order.quantity }}</dd>
        </div>
        <div class="checkout__total">
          <dt>Total</dt>
          <dd>{{ formatCents(order.total) }}</dd>
        </div>
      </dl>
      <p class="checkout__label">Tus números reservados</p>
      <TicketChips :tickets="order.tickets" size="sm" />
      <ReserveTimer
        v-if="order.expiresAt"
        :expires-at="order.expiresAt"
        @expired="emit('expired')"
      />
      <p class="checkout__code">
        Orden <strong>{{ order.code }}</strong>
      </p>
    </div>

    <div class="checkout__box">
      <div v-if="status === 'loading'" class="checkout__skeleton" aria-hidden="true">
        <BaseSkeleton height="3rem" />
        <BaseSkeleton height="3rem" />
        <div class="checkout__skeleton-row">
          <BaseSkeleton height="3rem" />
          <BaseSkeleton height="3rem" />
        </div>
        <BaseSkeleton height="3.2rem" radius="999px" />
      </div>
      <div v-else-if="status === 'error'" class="checkout__error" role="alert">
        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
        <p>No pudimos cargar el formulario de pago. Revisa tu conexión e inténtalo otra vez.</p>
        <button type="button" class="btn btn--primary" @click="mount">Reintentar</button>
      </div>
      <!-- Payphone pinta aquí su formulario: el div tiene que existir antes de render(). -->
      <div v-show="status === 'ready'" id="pp-button"></div>
      <p class="checkout__secure">
        <i class="fa-solid fa-lock" aria-hidden="true"></i>
        Pago procesado por Payphone. No guardamos los datos de tu tarjeta.
      </p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.checkout {
  @include flex(column, stretch, flex-start, 1.25rem);

  @include from('lg') {
    flex-direction: row;
    align-items: flex-start;

    &__recap {
      flex: 0 0 340px;
    }

    &__box {
      flex: 1;
    }
  }

  &__recap {
    @include flex(column, stretch, flex-start, 0.8rem);
    padding: 1.2rem;
    border-radius: $radius-md;
    background: $paper;
  }

  &__eyebrow {
    @include eyebrow;
  }

  &__lines {
    margin: 0;

    div {
      @include flex(row, baseline, space-between, 1rem);
      padding-block: 0.35rem;
      border-bottom: 1px solid $line;
    }

    dt {
      color: $ink-muted;
      font-size: $text-sm;
    }

    dd {
      margin: 0;
      font-weight: 600;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
  }

  &__total dd {
    font-family: $font-display;
    font-size: $text-xl;
  }

  &__label {
    font-size: $text-sm;
    font-weight: 600;
    color: $ink-soft;
  }

  &__code {
    font-size: $text-sm;
    color: $ink-muted;

    strong {
      color: $ink;
      font-variant-numeric: tabular-nums;
      user-select: all;
    }
  }

  &__box {
    @include flex(column, stretch, flex-start, 1rem);
    min-width: 0;
  }

  &__skeleton {
    @include flex(column, stretch, flex-start, 0.8rem);
    min-height: 22rem;
  }

  &__skeleton-row {
    @include flex(row, stretch, flex-start, 0.8rem);
  }

  &__error {
    @include flex(column, center, center, 0.8rem);
    min-height: 16rem;
    padding: 1.5rem;
    text-align: center;
    border-radius: $radius-md;
    background: $danger-bg;
    color: $ink;

    i {
      font-size: 1.6rem;
      color: $danger;
    }
  }

  &__secure {
    @include flex(row, center, center, 0.45rem);
    font-size: $text-xs;
    color: $ink-muted;
    text-align: center;
  }
}

#pp-button {
  width: 100%;
  min-height: 22rem;
}
</style>
