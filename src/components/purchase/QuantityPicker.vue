<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatCents } from '@/utils/format'

const props = defineProps<{ packs: number[]; min: number; max: number; price: number }>()
const quantity = defineModel<number>({ required: true })

const options = computed(() =>
  [...new Set(props.packs)].filter((n) => n >= props.min && n <= props.max).sort((a, b) => a - b),
)
// El del medio se marca como "Recomendado" (ancla de precio; no es un dato de ventas).
const featured = computed(() => options.value[Math.floor(options.value.length / 2)])

function set(value: number) {
  const next = Math.min(props.max, Math.max(props.min, Math.round(value) || props.min))
  quantity.value = next
  return next
}

// Si escriben algo fuera de rango, el campo vuelve al valor permitido aunque el modelo no cambie.
const adjusted = ref(false)
function onTyped(event: Event) {
  const input = event.target as HTMLInputElement
  const typed = Number(input.value)
  const next = set(typed)
  adjusted.value = typed !== next
  input.value = String(next)
}
</script>

<template>
  <div class="qty">
    <div
      v-if="options.length"
      class="qty__packs"
      role="radiogroup"
      aria-label="Paquetes de boletos"
    >
      <button
        v-for="n in options"
        :key="n"
        type="button"
        role="radio"
        class="qty__pack"
        :class="{ 'qty__pack--on': quantity === n }"
        :aria-checked="quantity === n"
        @click="set(n)"
      >
        <span v-if="n === featured && options.length > 2" class="qty__flag">Recomendado</span>
        <strong>{{ n }}</strong>
        <span>{{ n === 1 ? 'boleto' : 'boletos' }}</span>
        <small>{{ formatCents(price * n) }}</small>
      </button>
    </div>

    <div class="qty__row">
      <div class="qty__stepper">
        <button
          type="button"
          class="qty__step"
          aria-label="Quitar un boleto"
          :disabled="quantity <= min"
          @click="set(quantity - 1)"
        >
          <i class="fa-solid fa-minus" aria-hidden="true"></i>
        </button>
        <label class="visually-hidden" for="qty-input">Cantidad de boletos</label>
        <input
          id="qty-input"
          class="qty__input"
          type="text"
          inputmode="numeric"
          pattern="[0-9]*"
          :value="quantity"
          @change="onTyped"
        />
        <button
          type="button"
          class="qty__step"
          aria-label="Agregar un boleto"
          :disabled="quantity >= max"
          @click="set(quantity + 1)"
        >
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
        </button>
      </div>
      <p class="qty__total" aria-live="polite">
        <span>Total</span>
        <strong>{{ formatCents(price * quantity) }}</strong>
      </p>
    </div>
    <p class="qty__note" :class="{ 'qty__note--warn': adjusted }" aria-live="polite">
      {{ formatCents(price) }} por boleto · de {{ min }} a {{ max }} por compra
      <template v-if="adjusted">. Ajustamos la cantidad a {{ quantity }}.</template>
    </p>
  </div>
</template>

<style scoped lang="scss">
.qty {
  @include flex(column, stretch, flex-start, 1rem);

  &__packs {
    @include flex-cards(54px, 0.45rem);
    padding-top: 0.6rem;
    isolation: isolate;
  }

  // Cada paquete es una bola de bingo: esfera de color con el número en un círculo blanco.
  &__pack {
    --ball: #{$forest-700};
    position: relative;
    @include flex(column, center, center, 0.2rem);
    min-height: 6.2rem;
    padding: 0.75rem 0.3rem 0.6rem;
    border: 1.5px solid $line;
    border-radius: $radius-sm;
    background: $surface;
    color: $ink-soft;
    font-size: $text-xs;
    touch-action: manipulation;
    user-select: none;
    transition:
      border-color 0.15s ease,
      background 0.15s ease,
      transform 0.12s ease;

    strong {
      @include flex(row, center, center);
      width: 2.9rem;
      height: 2.9rem;
      margin-bottom: 0.15rem;
      border-radius: 50%;
      background:
        radial-gradient(circle, #fff 0 47%, transparent 49%),
        radial-gradient(circle at 32% 26%, rgba(#fff, 0.55) 0 12%, var(--ball) 46%);
      box-shadow:
        inset 0 -4px 8px rgba($forest-950, 0.35),
        0 4px 10px rgba($forest-950, 0.18);
      font-family: $font-display;
      font-size: 1.05rem;
      line-height: 1;
      color: $ink;
      font-variant-numeric: tabular-nums;
      // Sobrepaso leve al elegir: la bola "salta" del bombo.
      transition:
        transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
        background 0.2s ease;
    }

    small {
      font-size: 0.8rem;
      font-weight: 600;
      color: $accent-deep;
      font-variant-numeric: tabular-nums;
    }

    &:active {
      transform: scale(0.97);
    }

    &--on {
      --ball: #{$gold};
      border-color: $accent;
      background: $accent-soft;
      box-shadow: 0 0 0 1px $accent;

      strong {
        transform: scale(1.14) rotate(-8deg);
      }
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover:not(.qty__pack--on) {
        border-color: rgba($accent, 0.5);
      }
    }
  }

  &__flag {
    position: absolute;
    // Es más ancha que su tarjeta: sin esto, el paquete siguiente la tapa.
    z-index: 1;
    top: -0.65rem;
    left: 50%;
    transform: translateX(-50%);
    padding: 0.12rem 0.5rem;
    border-radius: $radius-pill;
    background: $accent-deep;
    color: $surface;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    white-space: nowrap;
  }

  &__row {
    @include flex(row, center, space-between, 1rem);
    flex-wrap: wrap;
  }

  &__stepper {
    @include flex(row, center, flex-start);
    border: 1.5px solid $line;
    border-radius: $radius-pill;
    background: $surface;
    overflow: hidden;
  }

  &__step {
    @include flex(row, center, center);
    width: 3rem;
    height: 3rem;
    color: $accent-deep;
    touch-action: manipulation;
    user-select: none;

    &:active:not(:disabled) {
      background: $accent-soft;
    }

    &:disabled {
      color: $ink-muted;
      opacity: 0.45;
      cursor: not-allowed;
    }
  }

  &__input {
    width: 3.6rem;
    min-height: 3rem;
    padding: 0;
    border: 0;
    border-radius: 0;
    text-align: center;
    font-family: $font-display;
    font-size: 1.25rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;

    &:focus {
      box-shadow: inset 0 0 0 2px rgba($accent, 0.35);
    }
  }

  &__total {
    @include flex(column, flex-end, center);
    margin: 0;
    text-align: right;

    span {
      font-size: $text-xs;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: $ink-muted;
    }

    strong {
      font-family: $font-display;
      font-size: $display-sm;
      line-height: 1;
      color: $ink;
      font-variant-numeric: tabular-nums;
    }
  }

  &__note {
    font-size: $text-sm;
    color: $ink-muted;

    &--warn {
      color: $accent-deep;
      font-weight: 600;
    }
  }
}
</style>
