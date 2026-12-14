<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import type { ApiError, BankAccount, OrderPublic, OrderStatus } from '@/types'
import { orderService } from '@/services/order.service'
import { whatsappLink } from '@/config/site'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import OrderCard from '@/components/order/OrderCard.vue'
import BankAccounts from '@/components/order/BankAccounts.vue'
import ReceiptUpload from '@/components/order/ReceiptUpload.vue'
import ReserveTimer from '@/components/order/ReserveTimer.vue'
import OrderCelebration from '@/components/order/OrderCelebration.vue'

const route = useRoute()
const code = computed(() => String(route.params.code || ''))
const key = computed(() => String(route.query.key || '') || orderService.keyFor(code.value))

const state = ref<'loading' | 'ready' | 'notfound' | 'error'>('loading')
const order = ref<OrderPublic | null>(null)
const accounts = ref<BankAccount[]>([])
const errorMessage = ref('')

const awaitingTransfer = computed(
  () => order.value?.method === 'transfer' && order.value.status === 'pending',
)

const canBuyAgain = computed(() => {
  const o = order.value
  return (
    !!o &&
    (o.status === 'expired' ||
      o.status === 'rejected' ||
      (o.method === 'payphone' && o.status === 'pending'))
  )
})

const copy: Record<OrderStatus, { title: string; text: string }> = {
  pending: {
    title: 'Completa tu pago',
    text: 'Tus números están apartados mientras llega tu pago.',
  },
  review: {
    title: 'Estamos revisando tu pago',
    text: 'Recibimos tu comprobante. Te avisamos por correo apenas lo confirmemos.',
  },
  paid: {
    title: '¡Tus boletos están confirmados!',
    text: 'Te enviamos tus números al correo. ¡Mucha suerte en el sorteo!',
  },
  rejected: {
    title: 'No pudimos confirmar tu pago',
    text: 'Tus números se liberaron. Si crees que es un error, escríbenos por WhatsApp.',
  },
  expired: {
    title: 'Tu reserva venció',
    text: 'No recibimos el pago a tiempo y los números se liberaron. Puedes comprar de nuevo.',
  },
}
const headline = computed(() => {
  const o = order.value
  if (o?.status === 'pending' && o.method === 'payphone') {
    return {
      title: 'Tu pago está pendiente',
      text: 'Si ya pagaste con tarjeta se confirma en unos minutos. Si no, vuelve a comprar tus boletos.',
    }
  }
  return copy[o?.status ?? 'pending']
})
const support = computed(() =>
  whatsappLink(`Hola, necesito ayuda con mi orden ${code.value} de Proyecto 1900`),
)

async function load() {
  state.value = 'loading'
  if (!key.value) {
    state.value = 'notfound'
    return
  }
  try {
    order.value = await orderService.getOrder(code.value, key.value)
    orderService.remember(order.value.code, key.value)
    state.value = 'ready'
    if (awaitingTransfer.value) loadAccounts(order.value.raffle.slug)
  } catch (e) {
    const err = e as ApiError
    errorMessage.value = err.message
    state.value = [400, 401, 403, 404].includes(err.status) ? 'notfound' : 'error'
  }
}

async function loadAccounts(slug: string) {
  try {
    accounts.value = (await orderService.getRaffle(slug)).bankAccounts
  } catch {
    accounts.value = [] // BankAccounts muestra el aviso de pedirlas por WhatsApp
  }
}

function onExpired() {
  if (order.value) order.value = { ...order.value, status: 'expired' }
}

watch([code, key], load, { immediate: true })
</script>

<template>
  <section class="order">
    <div v-if="state === 'loading'" class="order__inner" aria-busy="true">
      <span class="visually-hidden" role="status">Cargando tu orden</span>
      <BaseSkeleton width="9rem" height="0.9rem" />
      <BaseSkeleton width="70%" height="2.4rem" />
      <BaseSkeleton variant="text" :lines="2" />
      <BaseSkeleton height="15rem" radius="18px" />
      <BaseSkeleton height="12rem" radius="18px" />
    </div>

    <div v-else-if="state === 'notfound'" class="order__inner order__empty">
      <span class="order__empty-icon"><i class="fa-solid fa-ticket" aria-hidden="true"></i></span>
      <h1 class="order__title">No encontramos esta orden</h1>
      <p class="order__text">
        Revisa que el enlace esté completo (con su llave de acceso). También puedes ver tus boletos
        con tu cédula y tu correo.
      </p>
      <RouterLink to="/#mis-boletos" class="btn btn--primary">Consultar mis boletos</RouterLink>
    </div>

    <div v-else-if="state === 'error'" class="order__inner order__empty" role="alert">
      <span class="order__empty-icon order__empty-icon--error">
        <i class="fa-solid fa-wifi" aria-hidden="true"></i>
      </span>
      <h1 class="order__title">No pudimos cargar tu orden</h1>
      <p class="order__text">{{ errorMessage || 'Revisa tu conexión e inténtalo otra vez.' }}</p>
      <button type="button" class="btn btn--primary" @click="load">Reintentar</button>
    </div>

    <div v-else-if="order" class="order__inner">
      <OrderCelebration v-if="order.status === 'paid'" />
      <header class="order__header">
        <h1 class="order__title">{{ headline.title }}</h1>
        <p class="order__text">{{ headline.text }}</p>
        <p v-if="order.status === 'rejected' && order.rejectReason" class="order__reason">
          <strong>Motivo:</strong> {{ order.rejectReason }}
        </p>
      </header>

      <OrderCard :order="order" />

      <div v-if="awaitingTransfer" class="order__pay">
        <ReserveTimer
          v-if="order.expiresAt"
          :expires-at="order.expiresAt"
          label="Tienes para pagar y subir el comprobante"
          @expired="onExpired"
        />
        <h2 class="order__subtitle">1. Transfiere a una de estas cuentas</h2>
        <BankAccounts :accounts="accounts" :amount="order.total" :reference="order.code" />
        <h2 class="order__subtitle">2. Sube tu comprobante</h2>
        <ReceiptUpload :code="order.code" :access-key="key" @uploaded="order = $event" />
      </div>

      <RouterLink v-if="canBuyAgain" to="/#comprar" class="btn btn--primary order__again">
        Comprar boletos
      </RouterLink>

      <a :href="support" target="_blank" rel="noopener" class="order__support">
        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
        ¿Dudas con tu orden? Escríbenos por WhatsApp
      </a>
    </div>
  </section>
</template>

<style scoped lang="scss">
.order {
  flex: 1;
  background: $paper;
  padding-block: calc(#{$space-xl} + 3rem) $space-section;

  &__inner {
    position: relative;
    @include container(760px);
    @include flex(column, stretch, flex-start, 1.4rem);
  }

  &__header {
    @include flex(column, flex-start, flex-start, 0.5rem);
  }

  &__title {
    @include display($display-sm, 600);
    color: $ink;
  }

  &__text {
    color: $ink-soft;
    text-wrap: pretty;
  }

  &__reason {
    padding: 0.7rem 0.9rem;
    border-radius: $radius-sm;
    background: $danger-bg;
    color: $ink;
  }

  &__empty {
    align-items: center;
    text-align: center;
    padding-block: $space-lg;
  }

  &__empty-icon {
    @include flex(row, center, center);
    width: 4.5rem;
    height: 4.5rem;
    border-radius: 50%;
    background: $sand;
    color: $accent-deep;
    font-size: 1.7rem;

    &--error {
      background: $danger-bg;
      color: $danger;
    }
  }

  &__pay {
    @include card;
    @include flex(column, stretch, flex-start, 1rem);
    padding: 1.25rem;
    border-radius: $radius-md;

    @include from('md') {
      padding: 1.6rem;
    }
  }

  &__subtitle {
    font-family: $font-display;
    font-size: $text-lg;
    font-weight: 600;
    margin-top: 0.4rem;
  }

  &__again {
    align-self: center;
    min-height: 3rem;
  }

  &__support {
    @include flex(row, center, center, 0.55rem);
    align-self: center;
    min-height: 2.75rem;
    padding-inline: 1rem;
    border-radius: $radius-pill;
    color: $accent-deep;
    font-weight: 600;
    touch-action: manipulation;

    i {
      font-size: 1.3rem;
    }

    &:active {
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
