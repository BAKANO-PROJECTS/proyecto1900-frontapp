<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue'
import type { ApiError, OrderPublic } from '@/types'
import { orderService } from '@/services/order.service'
import { documentError } from '@/utils/cedula'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import OrderCard from '@/components/order/OrderCard.vue'

const form = reactive({ documentId: '', email: '' })
const errors = reactive({ documentId: '', email: '' })
const state = ref<'idle' | 'loading' | 'done' | 'error'>('idle')
const orders = ref<OrderPublic[]>([])
const errorMessage = ref('')
const formEl = ref<HTMLFormElement | null>(null)

const validators = {
  documentId: () => documentError(form.documentId),
  email: () =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())
      ? ''
      : 'Ingresa el correo con el que compraste',
}
function check(field: keyof typeof validators) {
  errors[field] = validators[field]()
}

async function search() {
  check('documentId')
  check('email')
  if (errors.documentId || errors.email) {
    await nextTick()
    formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  state.value = 'loading'
  try {
    orders.value = await orderService.lookup(
      form.documentId.trim().toUpperCase(),
      form.email.trim().toLowerCase(),
    )
    state.value = 'done'
  } catch (e) {
    const err = e as ApiError
    errorMessage.value =
      err.status === 429
        ? 'Demasiados intentos, espera un minuto y vuelve a probar.'
        : err.message || 'No pudimos consultar tus boletos.'
    state.value = 'error'
  }
}

// Solo enlazamos la orden si este dispositivo tiene su llave de acceso.
const linkFor = (code: string) => (orderService.keyFor(code) ? orderService.orderLink(code) : '')
</script>

<template>
  <section id="mis-boletos" class="lookup">
    <div class="lookup__inner">
      <header v-reveal class="lookup__header">
        <p class="lookup__eyebrow">Mis boletos</p>
        <h2 class="lookup__title">Consulta tus boletos</h2>
        <p class="lookup__lead">
          Escribe la cédula y el correo con los que compraste para ver tus números y el estado de tu
          pago.
        </p>
      </header>

      <form ref="formEl" class="lookup__form" novalidate @submit.prevent="search">
        <div class="field" :class="{ 'field--error': errors.documentId }">
          <label class="field__label" for="lookup-doc">Cédula, RUC o pasaporte</label>
          <input
            id="lookup-doc"
            v-model="form.documentId"
            type="text"
            inputmode="text"
            autocomplete="off"
            autocapitalize="none"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="next"
            placeholder="0102030405"
            :aria-invalid="errors.documentId ? 'true' : undefined"
            :aria-describedby="errors.documentId ? 'lookup-doc-error' : undefined"
            @blur="form.documentId && check('documentId')"
          />
          <p v-if="errors.documentId" id="lookup-doc-error" class="field__error">
            <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{{ errors.documentId }}
          </p>
        </div>
        <div class="field" :class="{ 'field--error': errors.email }">
          <label class="field__label" for="lookup-email">Correo electrónico</label>
          <input
            id="lookup-email"
            v-model="form.email"
            type="email"
            inputmode="email"
            autocomplete="email"
            autocapitalize="none"
            spellcheck="false"
            enterkeyhint="search"
            placeholder="tucorreo@ejemplo.com"
            :aria-invalid="errors.email ? 'true' : undefined"
            :aria-describedby="errors.email ? 'lookup-email-error' : undefined"
            @blur="form.email && check('email')"
          />
          <p v-if="errors.email" id="lookup-email-error" class="field__error">
            <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{{ errors.email }}
          </p>
        </div>
        <button
          type="submit"
          class="btn btn--primary lookup__submit"
          :disabled="state === 'loading'"
          :aria-busy="state === 'loading'"
        >
          <i
            :class="
              state === 'loading'
                ? 'fa-solid fa-circle-notch fa-spin'
                : 'fa-solid fa-magnifying-glass'
            "
            aria-hidden="true"
          ></i>
          {{ state === 'loading' ? 'Buscando…' : 'Ver mis boletos' }}
        </button>
      </form>

      <div class="lookup__results" aria-live="polite">
        <div v-if="state === 'loading'" class="lookup__list" aria-hidden="true">
          <BaseSkeleton v-for="n in 2" :key="n" height="13rem" radius="18px" />
        </div>
        <div
          v-else-if="state === 'error'"
          class="lookup__message lookup__message--error"
          role="alert"
        >
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          <p>{{ errorMessage }}</p>
          <button type="button" class="btn btn--ghost" @click="search">Reintentar</button>
        </div>
        <div v-else-if="state === 'done' && !orders.length" class="lookup__message">
          <i class="fa-solid fa-ticket" aria-hidden="true"></i>
          <p>
            No encontramos boletos con esos datos. Revisa que la cédula y el correo sean los mismos
            de tu compra.
          </p>
        </div>
        <div v-else-if="state === 'done'" class="lookup__list">
          <OrderCard v-for="o in orders" :key="o.code" :order="o" :link="linkFor(o.code)" compact />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.lookup {
  padding-block: $space-section;
  background: $surface;

  &__inner {
    @include container(860px);
    @include flex(column, stretch, flex-start, $space-md);
  }

  &__header {
    @include flex(column, center, flex-start, 0.6rem);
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
    max-width: 36rem;
    color: $ink-soft;
    text-wrap: pretty;
  }

  &__form {
    @include card;
    @include flex(column, stretch, flex-start, 1rem);
    padding: 1.25rem;
    border-radius: $radius-lg;
    background: $paper;

    @include from('md') {
      flex-direction: row;
      align-items: flex-start;
      padding: 1.5rem;

      .field {
        flex: 1;
      }
    }
  }

  &__submit {
    min-height: 3rem;
    touch-action: manipulation;

    @include from('md') {
      // Alinea el botón con los campos (debajo del label)
      margin-top: 1.55rem;
    }
  }

  &__list {
    @include flex(column, stretch, flex-start, 1rem);
  }

  &__message {
    @include flex(column, center, center, 0.7rem);
    padding: $space-lg 1rem;
    border-radius: $radius-md;
    background: $paper;
    color: $ink-soft;
    text-align: center;

    i {
      font-size: 1.8rem;
      color: $ink-muted;
    }

    &--error {
      background: $danger-bg;

      i {
        color: $danger;
      }
    }
  }
}
</style>
