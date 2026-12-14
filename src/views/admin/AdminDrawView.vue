<script setup lang="ts">
// Sortear: elegir el sorteo, nombrar el premio y dejar que el servidor elija el número.
import { computed, onMounted, ref } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import AdminInput from '@/components/admin/AdminInput.vue'
import AdminState from '@/components/admin/AdminState.vue'
import DrawReveal from '@/components/admin/draw/DrawReveal.vue'
import { estadoSorteo } from '@/components/admin/etiquetas'
import { adminService, type DrawResult } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import { formatDrawDate } from '@/utils/format'
import type { ApiError, RaffleAdmin } from '@/types'

const toast = useToastStore()
const cargando = ref(true)
const error = ref('')
const raffles = ref<RaffleAdmin[]>([])
const raffleId = ref<string | null>(null)
const premio = ref('Premio mayor')
const premioError = ref('')
const confirmar = ref(false)
const sorteando = ref(false)
const resultado = ref<DrawResult | null>(null)

// Los borradores no venden boletos: no hay nada que sortear ahí.
const elegibles = computed(() => raffles.value.filter((r) => r.status !== 'draft'))
const sorteo = computed(() => elegibles.value.find((r) => r.id === raffleId.value))
const opciones = computed(() =>
  elegibles.value.map((r) => ({ value: r.id, label: r.title, hint: `${estadoSorteo[r.status].label} · ${r.soldTickets} vendidos` })),
)

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    raffles.value = await adminService.raffles()
    raffleId.value = (elegibles.value.find((r) => r.status === 'active') ?? elegibles.value[0])?.id ?? null
  } catch (e) {
    error.value = (e as ApiError).message || 'No se pudieron cargar los sorteos'
  } finally {
    cargando.value = false
  }
}

function pedirConfirmacion() {
  premioError.value = premio.value.trim() ? '' : 'Escribe qué premio se sortea'
  if (!premioError.value && sorteo.value) confirmar.value = true
}

async function sortear() {
  confirmar.value = false
  if (!sorteo.value) return
  sorteando.value = true
  try {
    const r = await adminService.draw(sorteo.value.id, premio.value.trim())
    resultado.value = r
    sorteo.value.winners = [...sorteo.value.winners, r.winner]
  } catch (e) {
    toast.error((e as ApiError).message || 'No se pudo hacer el sorteo')
  } finally {
    sorteando.value = false
  }
}

function otro() {
  resultado.value = null
  premio.value = ''
}

onMounted(cargar)
</script>

<template>
  <section class="draw">
    <AdminState v-if="error" error titulo="No se pudieron cargar los sorteos" :texto="error" accion="Reintentar" @accion="cargar" />

    <div v-else-if="cargando" class="panel">
      <BaseSkeleton height="3rem" radius="10px" />
      <BaseSkeleton height="3rem" radius="10px" />
      <BaseSkeleton height="3.6rem" radius="99px" />
    </div>

    <AdminState
      v-else-if="!elegibles.length"
      icono="fa-solid fa-dice"
      titulo="No hay sorteos para sortear"
      texto="Activa un sorteo y vende boletos para poder elegir un ganador."
    >
      <RouterLink to="/admin/sorteos" class="btn btn--primary draw__cta">Ir a sorteos</RouterLink>
    </AdminState>

    <DrawReveal v-else-if="resultado" :result="resultado" @otro="otro" />

    <div v-else class="panel">
      <BaseSelect v-model="raffleId" :options="opciones" label="Sorteo" />
      <p v-if="sorteo?.drawAt" class="panel__fecha">
        <i class="fa-regular fa-calendar" aria-hidden="true"></i> Programado para el {{ formatDrawDate(sorteo.drawAt) }}
      </p>
      <AdminInput v-model="premio" label="Premio que se sortea" placeholder="Ej. Premio mayor" :error="premioError" />
      <button type="button" class="draw__go" :disabled="!sorteo || sorteando" @click="pedirConfirmacion">
        <i :class="sorteando ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-dice'" aria-hidden="true"></i>
        {{ sorteando ? 'Sorteando…' : 'Sortear ahora' }}
      </button>
      <p class="panel__nota">
        El ganador se elige al azar en el servidor entre los boletos pagados. En cuanto sale, el número aparece en
        vivo en la web pública.
      </p>
    </div>

    <section v-if="sorteo?.winners.length" class="ganadores">
      <h2 class="ganadores__titulo">Premios ya sorteados</h2>
      <ul class="ganadores__lista">
        <li v-for="w in sorteo.winners" :key="w.ticket + w.prize" class="ganador">
          <span class="ganador__num">{{ w.ticket }}</span>
          <span class="ganador__info">
            <strong>{{ w.prize }}</strong>
            <small>{{ w.buyerName }} · {{ w.city }}</small>
          </span>
        </li>
      </ul>
    </section>

    <BaseModal
      :open="confirmar"
      title="¿Sortear ahora?"
      message="Esto elegirá un ganador al azar entre los boletos pagados. No se puede deshacer."
      confirm-label="Sí, sortear"
      @confirm="sortear"
      @cancel="confirmar = false"
    />
  </section>
</template>

<style scoped lang="scss">
.draw {
  @include flex(column, stretch, flex-start, 1.25rem);
  max-width: 40rem;
  margin-inline: auto;

  &__cta {
    min-height: 2.75rem;
    margin-top: 0.5rem;
  }

  &__go {
    @include flex(row, center, center, 0.6rem);
    min-height: 3.6rem;
    border-radius: $radius-pill;
    font-family: $font-display;
    font-size: $text-lg;
    font-weight: 600;
    color: $surface;
    background: $accent;
    box-shadow: 0 10px 30px rgba($accent, 0.35);
    transition:
      transform 0.2s ease,
      background 0.2s ease;

    &:active {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.45;
      box-shadow: none;
    }

    @media (hover: hover) {
      &:hover:not(:disabled) {
        background: $accent-deep;
      }
    }
  }
}

.panel {
  @include card;
  @include flex(column, stretch, flex-start, 1rem);
  padding: 1.25rem;

  &__fecha,
  &__nota {
    font-size: $text-sm;
    color: $ink-muted;
  }

  &__fecha {
    margin-top: -0.5rem;
  }
}

.ganadores {
  &__titulo {
    @include display($text-lg, 600);
    margin-bottom: 0.75rem;
  }

  &__lista {
    @include flex(column, stretch, flex-start, 0.5rem);
    list-style: none;
    padding: 0;
  }
}

.ganador {
  @include card;
  @include flex(row, center, flex-start, 0.9rem);
  padding: 0.75rem 1rem;
  border-color: rgba($gold, 0.6);

  &__num {
    @include display($text-xl, 700);
    padding: 0.2rem 0.65rem;
    border-radius: 8px;
    font-variant-numeric: tabular-nums;
    color: $forest-950;
    background: $gold;
  }

  &__info {
    @include flex(column, flex-start, center, 0.1rem);
    min-width: 0;

    small {
      font-size: $text-xs;
      color: $ink-muted;
    }
  }
}
</style>
