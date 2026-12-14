<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { ApiError, OrderPublic } from '@/types'
import { orderService } from '@/services/order.service'
import { whatsappLink } from '@/config/site'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import OrderCard from '@/components/order/OrderCard.vue'
import OrderCelebration from '@/components/order/OrderCelebration.vue'

const route = useRoute()
const id = String(route.query.id || '')
const clientTransactionId = String(route.query.clientTransactionId || '')

const state = ref<'loading' | 'approved' | 'failed' | 'error'>('loading')
const order = ref<OrderPublic | null>(null)
const message = ref('')

const orderLink = computed(() => (order.value ? orderService.orderLink(order.value.code) : ''))
const support = computed(() =>
  whatsappLink(
    `Hola, tuve un problema con mi pago en Proyecto 1900 (transacción ${clientTransactionId || id})`,
  ),
)

// Payphone reversa el cobro si no se confirma en 5 minutos: se llama apenas carga, sin esperar clic.
// El backend es idempotente, así que recargar la página no cobra ni registra dos veces.
async function confirm() {
  state.value = 'loading'
  if (!id || !clientTransactionId) {
    message.value = 'Este enlace de pago está incompleto.'
    state.value = 'failed'
    return
  }
  try {
    order.value = await orderService.confirm(id, clientTransactionId)
    if (order.value.status === 'paid' || order.value.status === 'review') {
      state.value = 'approved'
    } else {
      message.value =
        'El pago fue cancelado o rechazado. No se hizo ningún cobro y tus números se liberaron.'
      state.value = 'failed'
    }
  } catch (e) {
    const err = e as ApiError
    message.value = err.message
    // 4xx = Payphone respondió que no se aprobó; 5xx o sin conexión = vale la pena reintentar.
    state.value =
      err.status >= 400 && err.status < 500 && err.status !== 408 && err.status !== 429
        ? 'failed'
        : 'error'
  }
}

onMounted(confirm)
</script>

<template>
  <section class="pay">
    <div class="pay__inner">
      <div v-if="state === 'loading'" class="pay__block" aria-busy="true">
        <BaseSkeleton variant="circle" width="4.5rem" />
        <p class="pay__title" role="status">Confirmando tu pago…</p>
        <p class="pay__text">No cierres esta página, tarda unos segundos.</p>
        <BaseSkeleton height="15rem" radius="18px" />
      </div>

      <div v-else-if="state === 'approved' && order" class="pay__block">
        <OrderCelebration />
        <span class="pay__icon pay__icon--ok"
          ><i class="fa-solid fa-check" aria-hidden="true"></i
        ></span>
        <h1 class="pay__title">¡Pago aprobado!</h1>
        <p class="pay__text">Estos son tus números. También te los enviamos al correo.</p>
        <OrderCard :order="order" />
        <RouterLink :to="orderLink" class="btn btn--primary pay__cta">Ver mi orden</RouterLink>
      </div>

      <div v-else-if="state === 'failed'" class="pay__block">
        <span class="pay__icon pay__icon--bad"
          ><i class="fa-solid fa-xmark" aria-hidden="true"></i
        ></span>
        <h1 class="pay__title">El pago no se completó</h1>
        <p class="pay__text">
          {{ message || 'El pago fue cancelado o rechazado. No se hizo ningún cobro.' }}
        </p>
        <RouterLink to="/#comprar" class="btn btn--primary pay__cta">Intentar de nuevo</RouterLink>
        <a :href="support" target="_blank" rel="noopener" class="pay__support">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
          ¿Se te cobró? Escríbenos
        </a>
      </div>

      <div v-else class="pay__block" role="alert">
        <span class="pay__icon pay__icon--bad"
          ><i class="fa-solid fa-wifi" aria-hidden="true"></i
        ></span>
        <h1 class="pay__title">No pudimos confirmar tu pago</h1>
        <p class="pay__text">
          {{ message || 'Revisa tu conexión.' }} Vuelve a intentarlo ahora: si ya pagaste, no se
          cobra dos veces.
        </p>
        <button type="button" class="btn btn--primary pay__cta" @click="confirm">Reintentar</button>
        <a :href="support" target="_blank" rel="noopener" class="pay__support">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
          Escríbenos por WhatsApp
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.pay {
  flex: 1;
  background: $paper;
  padding-block: calc(#{$space-xl} + 3rem) $space-section;

  &__inner {
    @include container(680px);
  }

  &__block {
    position: relative;
    @include flex(column, center, flex-start, 1rem);
    text-align: center;

    > :deep(.ocard),
    > .skeleton {
      align-self: stretch;
      text-align: left;
    }
  }

  &__icon {
    @include flex(row, center, center);
    width: 4.5rem;
    height: 4.5rem;
    border-radius: 50%;
    font-size: 1.8rem;
    color: $surface;

    &--ok {
      background: $accent;
    }

    &--bad {
      background: $danger;
    }
  }

  &__title {
    @include display($display-sm, 600);
    color: $ink;
  }

  &__text {
    max-width: 32rem;
    color: $ink-soft;
    text-wrap: pretty;
  }

  &__cta {
    min-height: 3.25rem;
    min-width: 14rem;
  }

  &__support {
    @include flex(row, center, center, 0.5rem);
    min-height: 2.75rem;
    padding-inline: 1rem;
    border-radius: $radius-pill;
    color: $accent-deep;
    font-weight: 600;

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
