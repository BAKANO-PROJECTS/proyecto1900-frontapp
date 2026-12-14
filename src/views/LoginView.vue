<script setup lang="ts">
// Acceso al panel. No hay registro: las cuentas de administración se crean en el backend.
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { site } from '@/config/site'
import { useUserStore } from '@/stores/user'
import { useToastStore } from '@/stores/toast'
import type { ApiError } from '@/types'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const toast = useToastStore()

const email = ref('')
const password = ref('')
const ver = ref(false)
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const user = await userStore.login(email.value.trim(), password.value)
    toast.success(`Hola, ${user.name || user.email}`)
    const next = typeof route.query.next === 'string' && route.query.next.startsWith('/') ? route.query.next : '/admin'
    router.replace(next)
  } catch (e) {
    error.value = (e as ApiError).message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="login">
    <form class="login__card" @submit.prevent="submit">
      <img src="/logo-mark.svg" alt="" class="login__logo" width="56" height="63" />
      <p class="login__eyebrow">Acceso privado</p>
      <h1 class="login__title">Panel de {{ site.name }}</h1>

      <div class="field">
        <label for="email" class="field__label">Correo</label>
        <input id="email" v-model="email" type="email" inputmode="email" autocomplete="username" required />
      </div>

      <div class="field">
        <label for="password" class="field__label">Contraseña</label>
        <div class="login__pass">
          <input id="password" v-model="password" :type="ver ? 'text' : 'password'" autocomplete="current-password" required />
          <button type="button" class="login__ver" :aria-label="ver ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="ver = !ver">
            <i :class="ver ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <Transition name="rise">
        <p v-if="error" class="login__error" role="alert">
          <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {{ error }}
        </p>
      </Transition>

      <button class="btn btn--primary login__submit" type="submit" :disabled="loading">
        <i v-if="loading" class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
        {{ loading ? 'Ingresando…' : 'Ingresar' }}
      </button>
    </form>
  </section>
</template>

<style scoped lang="scss">
.login {
  @include container(460px);
  @include flex(column, stretch, center);
  flex: 1;
  padding-block: $space-xl;

  &__card {
    @include card;
    @include flex(column, stretch, flex-start, 1rem);
    padding: 2rem 1.5rem;
    box-shadow: $shadow-md;

    @include from('sm') {
      padding: 2.4rem 2.2rem;
    }
  }

  &__logo {
    align-self: flex-start;
    width: 3.5rem;
    height: auto;
  }

  &__eyebrow {
    @include eyebrow;
  }

  &__title {
    @include display($display-sm, 600);
    margin: -0.6rem 0 0.4rem;
  }

  &__pass {
    position: relative;

    input {
      padding-right: 3.2rem;
    }
  }

  &__ver {
    @include flex(row, center, center);
    position: absolute;
    top: 50%;
    right: 0.15rem;
    width: 2.75rem;
    height: 2.75rem;
    transform: translateY(-50%);
    color: $ink-muted;
  }

  &__error {
    @include flex(row, center, flex-start, 0.5rem);
    font-size: $text-sm;
    color: $danger;
    background: $danger-bg;
    padding: 0.7rem 0.9rem;
    border-radius: $radius-sm;
  }

  &__submit {
    min-height: 3rem;
    margin-top: 0.4rem;
  }
}
</style>
