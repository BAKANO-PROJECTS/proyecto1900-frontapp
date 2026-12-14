<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { ApiError, CreateOrderResponse, Raffle } from '@/types'
import { orderService } from '@/services/order.service'
import { useToastStore } from '@/stores/toast'
import { useBuyerForm, normalizeBuyer } from './useBuyerForm'
import QuantityPicker from './QuantityPicker.vue'
import BuyerForm from './BuyerForm.vue'
import PaymentMethodPicker from './PaymentMethodPicker.vue'
import PurchaseSummary from './PurchaseSummary.vue'
import PayphoneCheckout from './PayphoneCheckout.vue'
import TransferInfo from './TransferInfo.vue'
import PurchaseClosed from './PurchaseClosed.vue'
import PurchaseExpired from './PurchaseExpired.vue'

const props = defineProps<{ raffle: Raffle }>()
const toast = useToastStore()

const maxQty = computed(() =>
  Math.min(props.raffle.maxPerOrder, props.raffle.totalTickets - props.raffle.soldTickets),
)
const closed = computed(
  () => props.raffle.status !== 'active' || maxQty.value < props.raffle.minPerOrder,
)

const middlePack = props.raffle.packs[Math.floor(props.raffle.packs.length / 2)]
const QTY_KEY = 'p1900_qty'
const savedQty = Number(sessionStorage.getItem(QTY_KEY))
const quantity = ref(
  savedQty >= props.raffle.minPerOrder && savedQty <= maxQty.value
    ? savedQty
    : middlePack && middlePack >= props.raffle.minPerOrder && middlePack <= maxQty.value
      ? middlePack
      : props.raffle.minPerOrder,
)
watch(quantity, (q) => sessionStorage.setItem(QTY_KEY, String(q)))

const { buyer, errors, validateField, validateAll, setServerErrors } = useBuyerForm()
const pm = props.raffle.paymentMethods
const method = ref<'payphone' | 'transfer' | ''>(
  pm.payphone && !pm.transfer ? 'payphone' : !pm.payphone && pm.transfer ? 'transfer' : '',
)
const terms = ref(false)
const methodError = ref('')
const termsError = ref('')
const loading = ref(false)

const step = ref<'form' | 'payphone' | 'transfer' | 'expired'>('form')
const result = ref<CreateOrderResponse | null>(null)
const formEl = ref<HTMLFormElement | null>(null)
const cardEl = ref<HTMLElement | null>(null)

function focusFirstError() {
  nextTick(() => {
    formEl.value
      ?.querySelector<HTMLElement>('[aria-invalid="true"], .summary__terms--error input')
      ?.focus()
  })
}

async function showStep(next: typeof step.value) {
  step.value = next
  await nextTick()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  cardEl.value?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  cardEl.value?.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true })
}

async function submit() {
  const buyerOk = validateAll()
  methodError.value = method.value ? '' : 'Elige cómo quieres pagar'
  termsError.value = terms.value ? '' : 'Debes aceptar las bases para continuar'
  if (!buyerOk || methodError.value || termsError.value) return focusFirstError()

  loading.value = true
  try {
    result.value = await orderService.create({
      raffleId: props.raffle.id,
      quantity: quantity.value,
      method: method.value as 'payphone' | 'transfer',
      buyer: normalizeBuyer(buyer),
      acceptTerms: true,
    })
    await showStep(result.value.payphone ? 'payphone' : 'transfer')
  } catch (e) {
    const err = e as ApiError
    const details = (err.data as { details?: Record<string, string> } | undefined)?.details
    if (err.status === 400 && details && setServerErrors(details)) {
      toast.error('Revisa los datos marcados en rojo')
      focusFirstError()
    } else if (err.status === 429) {
      toast.error('Demasiados intentos, espera un minuto')
    } else {
      toast.error(err.message || 'No pudimos reservar tus boletos, inténtalo otra vez')
    }
  } finally {
    loading.value = false
  }
}

function restart() {
  result.value = null
  showStep('form')
}
</script>

<template>
  <section id="comprar" class="purchase">
    <div class="purchase__inner">
      <header v-reveal class="purchase__header">
        <p class="purchase__eyebrow">Boletos</p>
        <h2 class="purchase__title">Compra tus boletos</h2>
        <p class="purchase__lead">
          Elige cuántos quieres, llena tus datos y paga seguro. Tus números quedan apartados al instante.
        </p>
      </header>

      <div ref="cardEl" class="purchase__card">
        <PurchaseClosed v-if="closed" :raffle="raffle" />

        <form
          v-else-if="step === 'form'"
          ref="formEl"
          class="purchase__form"
          novalidate
          @submit.prevent="submit"
        >
          <div class="purchase__main">
            <div class="purchase__step">
              <h3 class="purchase__step-title" data-step-title tabindex="-1">
                <span>1</span> ¿Cuántos boletos quieres?
              </h3>
              <QuantityPicker
                v-model="quantity"
                :packs="raffle.packs"
                :min="raffle.minPerOrder"
                :max="maxQty"
                :price="raffle.ticketPrice"
              />
            </div>
            <div class="purchase__step">
              <h3 class="purchase__step-title"><span>2</span> Tus datos</h3>
              <BuyerForm :buyer="buyer" :errors="errors" @blur="validateField" />
            </div>
            <div class="purchase__step">
              <h3 class="purchase__step-title"><span>3</span> ¿Cómo quieres pagar?</h3>
              <PaymentMethodPicker
                v-model="method"
                :enabled="raffle.paymentMethods"
                :error="methodError"
                @update:model-value="methodError = ''"
              />
            </div>
          </div>
          <div class="purchase__aside">
            <PurchaseSummary
              v-model:terms="terms"
              :title="raffle.title"
              :quantity="quantity"
              :price="raffle.ticketPrice"
              :loading="loading"
              :payphone="raffle.paymentMethods.payphone"
              :terms-error="termsError"
              @update:terms="termsError = ''"
            />
          </div>
        </form>

        <PurchaseExpired v-else-if="step === 'expired'" @restart="restart" />

        <div v-else-if="result" class="purchase__result">
          <h3 class="visually-hidden" data-step-title tabindex="-1">
            {{ step === 'payphone' ? 'Paga con tarjeta' : 'Paga por transferencia' }}
          </h3>
          <PayphoneCheckout
            v-if="step === 'payphone' && result.payphone"
            :order="result.order"
            :payphone="result.payphone"
            @expired="showStep('expired')"
          />
          <TransferInfo
            v-else
            :order="result.order"
            :accounts="result.transfer?.bankAccounts ?? raffle.bankAccounts"
            :amount="result.transfer?.amount ?? result.order.total"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.purchase {
  padding-block: $space-section;
  background: $paper;

  &__inner {
    @include container;
  }

  &__header {
    @include flex(column, center, flex-start, 0.6rem);
    max-width: 40rem;
    margin: 0 auto $space-lg;
    text-align: center;
  }

  &__eyebrow {
    @include eyebrow;
  }

  &__title {
    @include display($display-md, 600);
    color: $ink;
  }

  &__lead {
    color: $ink-soft;
    text-wrap: pretty;
  }

  &__card {
    @include card;
    scroll-margin-top: 88px;
    padding: 1.25rem;
    border-radius: $radius-lg;
    box-shadow: $shadow-md;

    @include from('md') {
      padding: 2rem;
    }
  }

  &__form {
    @include flex(column, stretch, flex-start, 2rem);

    @include from('lg') {
      flex-direction: row;
      align-items: flex-start;
      gap: 2.5rem;
    }
  }

  &__main {
    @include flex(column, stretch, flex-start, 2rem);
    flex: 1;
    min-width: 0;
  }

  &__aside {
    @include from('lg') {
      flex: 0 0 340px;
      position: sticky;
      top: 96px;
    }
  }

  &__step {
    @include flex(column, stretch, flex-start, 1rem);

    & + & {
      padding-top: 2rem;
      border-top: 1px solid $line;
    }
  }

  &__step-title {
    @include flex(row, center, flex-start, 0.7rem);
    font-family: $font-display;
    font-size: $text-lg;
    font-weight: 600;
    color: $ink;
    outline: none;

    span {
      @include flex(row, center, center);
      flex-shrink: 0;
      width: 1.9rem;
      height: 1.9rem;
      border-radius: 50%;
      background: $accent;
      color: $surface;
      font-size: $text-sm;
    }
  }
}
</style>
