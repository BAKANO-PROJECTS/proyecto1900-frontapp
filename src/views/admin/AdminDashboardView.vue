<script setup lang="ts">
// Resumen del panel: cifras del día, avance del sorteo activo y ventas por día.
import { computed, onMounted, ref } from 'vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import AdminState from '@/components/admin/AdminState.vue'
import RaffleProgress from '@/components/admin/dashboard/RaffleProgress.vue'
import SalesChart from '@/components/admin/dashboard/SalesChart.vue'
import { adminService } from '@/services/admin.service'
import { formatCents } from '@/utils/format'
import type { AdminStats, ApiError } from '@/types'

interface Metrica {
  label: string
  valor: string
  icono: string
  to?: string
  alerta?: boolean
}

const cargando = ref(true)
const error = ref('')
const stats = ref<AdminStats | null>(null)

const n = (v: number) => v.toLocaleString('es-EC')

const metricas = computed<Metrica[]>(() => {
  const s = stats.value
  if (!s) return []
  return [
    {
      label: 'Boletos vendidos',
      valor: s.raffle ? `${n(s.soldTickets)} / ${n(s.raffle.totalTickets)}` : n(s.soldTickets),
      icono: 'fa-solid fa-ticket',
    },
    { label: 'Recaudado', valor: formatCents(s.revenue), icono: 'fa-solid fa-sack-dollar' },
    {
      label: 'Comprobantes por revisar',
      valor: n(s.pendingReview),
      icono: 'fa-solid fa-file-invoice',
      to: '/admin/ordenes?status=review',
      alerta: s.pendingReview > 0,
    },
    {
      label: 'Pendientes de pago',
      valor: n(s.pendingPayment),
      icono: 'fa-solid fa-hourglass-half',
      to: '/admin/ordenes?status=pending',
    },
    { label: 'Compradores', valor: n(s.buyers), icono: 'fa-solid fa-users', to: '/admin/compradores' },
    { label: 'Órdenes de hoy', valor: n(s.ordersToday), icono: 'fa-solid fa-receipt', to: '/admin/ordenes' },
  ]
})

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    stats.value = await adminService.stats()
  } catch (e) {
    error.value = (e as ApiError).message || 'No se pudo cargar el resumen'
  } finally {
    cargando.value = false
  }
}

onMounted(cargar)
</script>

<template>
  <section class="dash">
    <AdminState v-if="error" error titulo="No se pudo cargar el resumen" :texto="error" accion="Reintentar" @accion="cargar" />

    <template v-else-if="cargando">
      <BaseSkeleton height="9.5rem" />
      <div class="dash__stats">
        <article v-for="i in 6" :key="i" class="stat">
          <BaseSkeleton variant="circle" width="2.75rem" />
          <BaseSkeleton width="60%" height="0.8rem" />
          <BaseSkeleton width="40%" height="1.6rem" />
        </article>
      </div>
      <BaseSkeleton height="16.5rem" />
    </template>

    <template v-else-if="stats">
      <RaffleProgress v-if="stats.raffle" :raffle="stats.raffle" />
      <AdminState
        v-else
        icono="fa-solid fa-ticket"
        titulo="No hay un sorteo activo"
        texto="Crea un sorteo y ponlo en estado Activo para empezar a vender."
      >
        <RouterLink to="/admin/sorteos/nuevo" class="btn btn--primary dash__cta">
          <i class="fa-solid fa-plus" aria-hidden="true"></i> Crear sorteo
        </RouterLink>
      </AdminState>

      <div class="dash__stats">
        <component
          :is="m.to ? 'RouterLink' : 'article'"
          v-for="m in metricas"
          :key="m.label"
          :to="m.to"
          class="stat"
          :class="{ 'stat--link': m.to, 'stat--alerta': m.alerta }"
        >
          <span class="stat__icon"><i :class="m.icono" aria-hidden="true"></i></span>
          <p class="stat__label">{{ m.label }}</p>
          <p class="stat__valor">{{ m.valor }}</p>
          <i v-if="m.to" class="fa-solid fa-arrow-right stat__go" aria-hidden="true"></i>
        </component>
      </div>

      <SalesChart :dias="stats.salesByDay" />
    </template>
  </section>
</template>

<style scoped lang="scss">
.dash {
  @include flex(column, stretch, flex-start, 1rem);

  @include from('md') {
    gap: 1.5rem;
  }

  &__stats {
    @include flex-cards(150px, 0.75rem);

    @include from('md') {
      @include flex-cards(220px, 1rem);
    }
  }

  &__cta {
    min-height: 2.75rem;
    margin-top: 0.5rem;
  }
}

.stat {
  @include card;
  @include flex(column, flex-start, flex-start, 0.45rem);
  position: relative;
  min-height: 8.5rem;
  padding: 1rem;
  transition:
    border-color 0.2s ease,
    transform 0.2s ease;

  &__icon {
    @include flex(row, center, center);
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 50%;
    background: $accent-soft;
    color: $accent-deep;
  }

  &__label {
    font-size: $text-sm;
    color: $ink-soft;
  }

  &__valor {
    @include display($text-xl, 600);
    font-variant-numeric: tabular-nums;
  }

  &__go {
    position: absolute;
    top: 1.1rem;
    right: 1rem;
    color: $ink-muted;
    font-size: 0.85rem;
  }

  &--alerta {
    border-color: $info;

    .stat__icon {
      color: $surface;
      background: $info;
    }
  }

  &--link:active {
    transform: scale(0.98);
  }

  @media (hover: hover) {
    &--link:hover {
      border-color: $accent;
    }
  }
}
</style>
