<script setup lang="ts">
// Panel con contenido libre (detalle de orden, venta manual): hoja inferior en
// móvil, ventana centrada desde md. BaseModal queda para confirmaciones cortas.
import { ref, toRef } from 'vue'
import { useBodyScroll } from '@/composables/useBodyScroll'
import { useFocusTrap } from '@/composables/useFocusTrap'

const props = defineProps<{ open: boolean; title: string; subtitle?: string }>()
const emit = defineEmits<{ close: [] }>()

const caja = ref<HTMLElement | null>(null)
const abierto = toRef(props, 'open')
useBodyScroll(abierto)
useFocusTrap(abierto, () => [caja.value], () => emit('close'))
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="sheet" @click.self="emit('close')">
        <div ref="caja" class="sheet__box" role="dialog" aria-modal="true" :aria-label="title">
          <header class="sheet__head">
            <div class="sheet__titles">
              <h2 class="sheet__title">{{ title }}</h2>
              <p v-if="subtitle" class="sheet__subtitle">{{ subtitle }}</p>
            </div>
            <button type="button" class="sheet__close" aria-label="Cerrar" @click="emit('close')">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </header>
          <div class="sheet__body"><slot /></div>
          <footer v-if="$slots.footer" class="sheet__foot"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.sheet {
  @include flex(column, stretch, flex-end);
  position: fixed;
  inset: 0;
  z-index: 200;
  background: $overlay;
  backdrop-filter: blur(3px);

  @include from('md') {
    align-items: center;
    justify-content: center;
    padding: 2rem;
  }

  &__box {
    @include flex(column, stretch, flex-start);
    width: 100%;
    max-height: 92dvh;
    background: $surface;
    border-radius: $radius-md $radius-md 0 0;
    box-shadow: $shadow-lg;

    @include from('md') {
      max-width: 560px;
      max-height: 88dvh;
      border-radius: $radius-md;
    }
  }

  &__head {
    @include flex(row, flex-start, space-between, 0.75rem);
    padding: 1.1rem 1rem 0.9rem 1.25rem;
    border-bottom: 1px solid $line;
  }

  &__titles {
    min-width: 0;
  }

  &__title {
    @include display($text-lg, 600);
  }

  &__subtitle {
    margin-top: 0.2rem;
    font-size: $text-sm;
    color: $ink-muted;
  }

  &__close {
    @include flex(row, center, center);
    flex-shrink: 0;
    width: 2.75rem;
    height: 2.75rem;
    margin: -0.4rem -0.25rem 0 0;
    border-radius: $radius-pill;
    font-size: 1.15rem;

    &:active {
      background: $sand;
    }

    @media (hover: hover) {
      &:hover {
        background: $sand;
      }
    }
  }

  &__body {
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 1.25rem;
  }

  &__foot {
    @include flex(row, center, flex-end, 0.6rem);
    flex-wrap: wrap;
    padding: 0.9rem 1.25rem calc(0.9rem + env(safe-area-inset-bottom));
    border-top: 1px solid $line;

    :deep(.btn) {
      min-height: 2.75rem;
      flex: 1 1 auto;

      @include from('md') {
        flex: 0 0 auto;
      }
    }
  }
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.25s ease;

  .sheet__box {
    transition: transform 0.35s $ease;
  }
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;

  .sheet__box {
    transform: translateY(100%);

    @include from('md') {
      transform: translateY(14px) scale(0.98);
    }
  }
}

@include reduced-motion {
  .sheet-enter-active .sheet__box,
  .sheet-leave-active .sheet__box {
    transition: none;
  }
}
</style>
