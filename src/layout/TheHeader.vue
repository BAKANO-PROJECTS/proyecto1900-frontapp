<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { site } from '@/config/site'
import { useUserStore } from '@/stores/user'
import { useBodyScroll } from '@/composables/useBodyScroll'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { useEnlaceActivo } from '@/composables/useEnlaceActivo'
import TheMenu from '@/layout/TheMenu.vue'

const route = useRoute()
const { esActivo } = useEnlaceActivo()
const userStore = useUserStore()
const menuOpen = ref(false)
const burger = ref<HTMLButtonElement | null>(null)

// Copy local (no está en site.ts).
const CTA = 'Comprar'

// En la portada el header flota sobre el hero oscuro (transparente, texto blanco)
// y pasa a sólido claro apenas se hace scroll.
const scrolled = ref(false)
const esHome = computed(() => route.name === 'Home')
const sobreHero = computed(() => esHome.value && !scrolled.value)
const alScroll = () => (scrolled.value = window.scrollY > 24)
onMounted(() => {
  alScroll()
  window.addEventListener('scroll', alScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', alScroll))

function cerrar() {
  menuOpen.value = false
}

useBodyScroll(menuOpen)
useFocusTrap(menuOpen, () => [document.getElementById('menu-principal'), burger.value], cerrar)
watch(() => route.fullPath, cerrar)
</script>

<template>
  <header
    class="header"
    :class="{ 'header--menu': menuOpen, 'header--fixed': esHome, 'header--overlay': sobreHero }"
  >
    <div class="header__inner">
      <RouterLink to="/" class="header__logo" @click="cerrar">
        <img src="/logo-mark.svg" alt="" width="32" height="36" />
        <span>{{ site.name }}</span>
      </RouterLink>

      <nav class="header__nav" aria-label="Principal">
        <RouterLink
          v-for="link in site.nav"
          :key="link.to"
          :to="link.to"
          class="header__link"
          :class="{ 'is-active': esActivo(link.to) }"
          active-class=""
          exact-active-class=""
          :aria-current="esActivo(link.to) ? 'page' : undefined"
        >
          {{ link.label }}
        </RouterLink>
        <RouterLink v-if="userStore.isAuthenticated" to="/admin" class="header__link"
          >Panel</RouterLink
        >
      </nav>

      <div class="header__actions">
        <RouterLink to="/#comprar" class="btn btn--bright header__cta">
          <i class="fa-solid fa-ticket" aria-hidden="true"></i> {{ CTA }}
        </RouterLink>

        <button
          ref="burger"
          class="header__burger"
          :class="{ 'header__burger--open': menuOpen }"
          :aria-label="menuOpen ? 'Cerrar menú' : 'Abrir menú'"
          :aria-expanded="menuOpen"
          aria-controls="menu-principal"
          @click="menuOpen = !menuOpen"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </div>
  </header>

  <TheMenu :open="menuOpen" @close="cerrar" />
</template>

<style scoped lang="scss">
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  padding-top: env(safe-area-inset-top, 0px);
  color: $ink;
  background: rgba($paper, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid $line;
  transition:
    background-color 0.35s ease,
    border-color 0.35s ease,
    color 0.35s ease;

  &--fixed {
    position: fixed;
    left: 0;
    right: 0;
  }

  &--overlay,
  &--menu {
    color: $on-dark;
    background: transparent;
    border-color: transparent;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  &--menu {
    z-index: 200;

    .header__cta {
      visibility: hidden;
    }
  }

  &__inner {
    @include container(1240px);
    @include flex(row, center, space-between, 1rem);
    min-height: 4rem;

    @include from('md') {
      min-height: 4.5rem;
    }
  }

  &__logo {
    @include flex(row, center, flex-start, 0.6rem);
    @include display($text-lg, 700);
    color: inherit;
    letter-spacing: -0.01em;
    min-height: 2.75rem;
    white-space: nowrap;

    img {
      width: 2rem;
      height: auto;
    }
  }

  &__nav {
    display: none;

    @include from('xl') {
      @include flex(row, center, center, 1.75rem);
    }
  }

  &__link {
    @include eyebrow;
    position: relative;
    color: inherit;
    opacity: 0.78;
    padding-block: 0.75rem;
    transition: opacity 0.2s ease;

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0.45rem;
      height: 1.5px;
      background: currentColor;
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1);
    }

    &.is-active {
      opacity: 1;

      &::after {
        transform: scaleX(1);
      }
    }

    @media (hover: hover) {
      &:hover {
        opacity: 1;

        &::after {
          transform: scaleX(1);
        }
      }
    }
  }

  &__actions {
    @include flex(row, center, flex-end, 0.5rem);
  }

  &__cta {
    display: none;
    padding: 0.65rem 1.3rem;
    min-height: 2.75rem;
    font-size: $text-xs;

    @include from('md') {
      display: inline-flex;
    }
  }

  // Hamburguesa: tres líneas que se cruzan en X.
  &__burger {
    position: relative;
    width: 2.75rem;
    height: 2.75rem;
    margin-right: -0.5rem;
    color: inherit;
    touch-action: manipulation;

    @include from('xl') {
      display: none;
    }

    span {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 1.4rem;
      height: 2px;
      border-radius: 2px;
      background: currentColor;
      transition:
        transform 0.45s $ease,
        opacity 0.25s ease;

      &:nth-child(1) {
        transform: translate(-50%, calc(-50% - 7px));
      }

      &:nth-child(2) {
        transform: translate(-50%, -50%);
      }

      &:nth-child(3) {
        transform: translate(-50%, calc(-50% + 7px));
      }
    }

    &--open {
      span:nth-child(1) {
        transform: translate(-50%, -50%) rotate(45deg);
      }

      span:nth-child(2) {
        opacity: 0;
        transform: translate(-50%, -50%) scaleX(0.3);
      }

      span:nth-child(3) {
        transform: translate(-50%, -50%) rotate(-45deg);
      }
    }
  }
}
</style>
