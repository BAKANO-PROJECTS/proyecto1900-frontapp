<script setup lang="ts">
import { computed } from 'vue'
import { site } from '@/config/site'
import { formatDrawDate } from '@/utils/format'
import { useCountdown } from '@/composables/useCountdown'

const props = defineProps<{ drawAt: string | null }>()
const { partes, ended, anuncio } = useCountdown(() => props.drawAt)

// Copy local (no está en site.ts): etiquetas de las unidades y aviso al terminar.
const UNIDADES = { days: 'Días', hours: 'Horas', minutes: 'Min', seconds: 'Seg' } as const
const EN_CURSO = 'El sorteo está en curso. Míralo en vivo más abajo.'

// formatDrawDate devuelve "sábado, 20 de…": solo se sube la primera letra.
const fecha = computed(() => {
  const f = props.drawAt ? formatDrawDate(props.drawAt) : ''
  return f.charAt(0).toUpperCase() + f.slice(1)
})

const celdas = computed(() =>
  (Object.keys(UNIDADES) as Array<keyof typeof UNIDADES>).map((k) => ({
    key: k,
    label: UNIDADES[k],
    value: String(partes.value[k]).padStart(2, '0'),
  })),
)
</script>

<template>
  <div class="countdown">
    <p v-if="!drawAt" class="countdown__nodate">
      <i class="fa-regular fa-calendar" aria-hidden="true"></i>
      {{ site.hero.noDate }}
    </p>

    <template v-else>
      <p class="countdown__label">{{ ended ? EN_CURSO : site.hero.countdownLabel }}</p>
      <div v-if="!ended" class="countdown__cells" aria-hidden="true">
        <div v-for="c in celdas" :key="c.key" class="countdown__cell">
          <span class="countdown__value">
            <Transition name="tick">
              <span :key="c.value" class="countdown__digits">{{ c.value }}</span>
            </Transition>
          </span>
          <span class="countdown__unit">{{ c.label }}</span>
        </div>
      </div>
      <p class="visually-hidden" aria-live="polite" aria-atomic="true">{{ anuncio }}</p>
      <p class="countdown__date">
        <i class="fa-regular fa-calendar" aria-hidden="true"></i>
        <span>{{ fecha }} <span class="countdown__tz">(hora de Ecuador)</span></span>
      </p>
    </template>
  </div>
</template>

<style scoped lang="scss">
.countdown {
  @include flex(column, stretch, flex-start, 0.9rem);

  &__label {
    @include eyebrow;
    color: $on-dark-soft;
  }

  &__cells {
    @include flex(row, stretch, space-between, 0.5rem);

    @include from('sm') {
      gap: 0.75rem;
    }
  }

  &__cell {
    @include flex(column, center, center, 0.35rem);
    flex: 1 1 0;
    min-width: 0;
    padding: 0.8rem 0.25rem 0.7rem;
    border-radius: $radius-sm;
    background: rgba($on-dark, 0.06);
    border: 1px solid rgba($on-dark, 0.1);
  }

  // Alto y ancho fijos: el número que entra y el que sale se superponen sin mover nada.
  &__value {
    position: relative;
    display: block;
    width: 100%;
    height: 1.1em;
    overflow: hidden;
    font-family: $font-display;
    font-size: clamp(2rem, 1.4rem + 2.6vw, 3.1rem);
    font-weight: 700;
    line-height: 1.1;
    color: $on-dark;
    text-align: center;
  }

  &__digits {
    position: absolute;
    inset: 0;
    font-variant-numeric: tabular-nums;
  }

  &__unit {
    font-size: $text-xs;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: $on-dark-soft;
  }

  &__date,
  &__nodate {
    @include flex(row, baseline, flex-start, 0.55rem);
    font-size: $text-sm;
    color: $on-dark-soft;

    i {
      color: $accent-bright;
    }
  }

  &__nodate {
    font-family: $font-display;
    font-size: $text-lg;
    font-weight: 600;
    color: $on-dark;
  }

  &__tz {
    white-space: nowrap;
  }
}

// Cambio de dígito: el viejo sube y el nuevo entra desde abajo.
.tick-enter-active,
.tick-leave-active {
  transition:
    transform 0.28s cubic-bezier(0.23, 1, 0.32, 1),
    opacity 0.28s ease;
}

.tick-enter-from {
  transform: translateY(60%);
  opacity: 0;
}

.tick-leave-to {
  transform: translateY(-60%);
  opacity: 0;
}

@include reduced-motion {
  .tick-enter-from,
  .tick-leave-to {
    transform: none;
  }
}
</style>
