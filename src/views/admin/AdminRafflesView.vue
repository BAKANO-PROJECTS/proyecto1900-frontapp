<script setup lang="ts">
// Lista de sorteos: tarjetas en móvil, filas de tabla desde md.
import { onMounted, ref } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import AdminBadge from '@/components/admin/AdminBadge.vue'
import AdminState from '@/components/admin/AdminState.vue'
import { estadoSorteo } from '@/components/admin/etiquetas'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import { formatCents, formatDate } from '@/utils/format'
import type { ApiError, RaffleAdmin } from '@/types'

const toast = useToastStore()
const cargando = ref(true)
const error = ref('')
const sorteos = ref<RaffleAdmin[]>([])
const borrar = ref<RaffleAdmin | null>(null)
const borrando = ref(false)

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    sorteos.value = await adminService.raffles()
  } catch (e) {
    error.value = (e as ApiError).message || 'No se pudieron cargar los sorteos'
  } finally {
    cargando.value = false
  }
}

async function confirmarBorrado() {
  const r = borrar.value
  if (!r || borrando.value) return
  borrando.value = true
  try {
    await adminService.deleteRaffle(r.id)
    sorteos.value = sorteos.value.filter((s) => s.id !== r.id)
    toast.success(`Sorteo "${r.title}" eliminado`)
  } catch (e) {
    toast.error((e as ApiError).message || 'No se pudo eliminar el sorteo')
  } finally {
    borrando.value = false
    borrar.value = null
  }
}

onMounted(cargar)
</script>

<template>
  <section class="raffles">
    <Teleport defer to="#admin-acciones">
      <RouterLink to="/admin/sorteos/nuevo" class="btn btn--primary raffles__nuevo">
        <i class="fa-solid fa-plus" aria-hidden="true"></i><span>Nuevo sorteo</span>
      </RouterLink>
    </Teleport>

    <AdminState v-if="error" error titulo="No se pudieron cargar los sorteos" :texto="error" accion="Reintentar" @accion="cargar" />
    <AdminState
      v-else-if="!cargando && !sorteos.length"
      icono="fa-solid fa-ticket"
      titulo="Aún no hay sorteos"
      texto="Crea el primero con su premio, precio y cantidad de boletos."
    >
      <RouterLink to="/admin/sorteos/nuevo" class="btn btn--primary raffles__cta">
        <i class="fa-solid fa-plus" aria-hidden="true"></i> Crear sorteo
      </RouterLink>
    </AdminState>

    <ul v-else class="lista">
      <li class="lista__head" aria-hidden="true">
        <span class="col col--main">Sorteo</span><span class="col">Precio</span><span class="col">Vendidos</span>
        <span class="col">Fecha</span><span class="col col--acciones"></span>
      </li>
      <template v-if="cargando">
        <li v-for="i in 4" :key="i" class="fila">
          <span class="col col--main"><BaseSkeleton width="70%" height="1.1rem" /><BaseSkeleton width="5rem" height="1.3rem" radius="99px" /></span>
          <span class="col"><BaseSkeleton width="4rem" /></span>
          <span class="col"><BaseSkeleton width="6rem" /></span>
          <span class="col"><BaseSkeleton width="6rem" /></span>
          <span class="col col--acciones"><BaseSkeleton width="9rem" height="2.75rem" /></span>
        </li>
      </template>
      <li v-for="r in sorteos" v-else :key="r.id" class="fila">
        <span class="col col--main">
          <RouterLink :to="`/admin/sorteos/${r.id}`" class="fila__titulo">{{ r.title }}</RouterLink>
          <AdminBadge v-bind="estadoSorteo[r.status]" />
        </span>
        <span class="col" data-label="Precio">{{ formatCents(r.ticketPrice) }}</span>
        <span class="col" data-label="Vendidos">
          {{ r.soldTickets.toLocaleString('es-EC') }} / {{ r.totalTickets.toLocaleString('es-EC') }}
          <small>({{ r.soldPercent }}%)</small>
        </span>
        <span class="col" data-label="Fecha">{{ r.drawAt ? formatDate(r.drawAt) : 'Sin fecha' }}</span>
        <span class="col col--acciones">
          <RouterLink :to="`/admin/sorteos/${r.id}`" class="icon-btn" :aria-label="`Editar ${r.title}`">
            <i class="fa-solid fa-pen" aria-hidden="true"></i>
          </RouterLink>
          <RouterLink :to="`/admin/sorteos/${r.id}/boletos`" class="icon-btn" :aria-label="`Ver boletos de ${r.title}`">
            <i class="fa-solid fa-list-ol" aria-hidden="true"></i>
          </RouterLink>
          <button type="button" class="icon-btn icon-btn--danger" :aria-label="`Eliminar ${r.title}`" @click="borrar = r">
            <i class="fa-solid fa-trash" aria-hidden="true"></i>
          </button>
        </span>
      </li>
    </ul>

    <BaseModal
      :open="!!borrar"
      danger
      title="¿Eliminar este sorteo?"
      :message="`Se eliminará «${borrar?.title ?? ''}». Solo se puede si todavía no tiene boletos vendidos ni reservados.`"
      :confirm-label="borrando ? 'Eliminando…' : 'Eliminar'"
      @confirm="confirmarBorrado"
      @cancel="borrar = null"
    />
  </section>
</template>

<style scoped lang="scss">
.raffles {
  &__nuevo {
    min-height: 2.75rem;
    padding-inline: 1rem;

    span {
      display: none;

      @include from('sm') {
        display: inline;
      }
    }
  }

  &__cta {
    min-height: 2.75rem;
    margin-top: 0.5rem;
  }
}

.lista {
  @include flex(column, stretch, flex-start, 0.75rem);
  list-style: none;
  padding: 0;

  @include from('md') {
    @include card;
    gap: 0;
    overflow: hidden;
  }

  &__head {
    display: none;

    @include from('md') {
      @include flex(row, center, flex-start, 1rem);
      padding: 0.75rem 1.25rem;
      font-size: $text-xs;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: $ink-muted;
      background: $sand;
    }
  }
}

.fila {
  @include card;
  @include flex(row, center, space-between, 0.5rem 1rem);
  flex-wrap: wrap;
  padding: 1rem;

  @include from('md') {
    flex-wrap: nowrap;
    border: 0;
    border-top: 1px solid $line;
    border-radius: 0;
    padding: 0.6rem 1.25rem;
  }

  &__titulo {
    @include display($text-base, 600);

    @media (hover: hover) {
      &:hover {
        color: $accent-deep;
      }
    }
  }
}

.col {
  font-size: $text-sm;
  font-variant-numeric: tabular-nums;

  &[data-label]::before {
    content: attr(data-label) ': ';
    color: $ink-muted;

    @include from('md') {
      content: none;
    }
  }

  small {
    color: $ink-muted;
  }

  @include from('md') {
    flex: 0 0 8rem;
  }

  &--main {
    @include flex(row, center, space-between, 0.5rem);
    flex: 1 1 100%;

    @include from('md') {
      flex: 1 1 auto;
      justify-content: flex-start;
      min-width: 0;
    }
  }

  &--acciones {
    @include flex(row, center, flex-end, 0.25rem);
    flex: 1 1 100%;
    padding-top: 0.25rem;
    border-top: 1px solid $line;

    @include from('md') {
      flex: 0 0 9rem;
      padding-top: 0;
      border-top: 0;
    }
  }
}

.icon-btn {
  @include flex(row, center, center);
  width: 2.75rem;
  height: 2.75rem;
  border-radius: $radius-sm;
  color: $ink-soft;
  transition: background 0.2s ease;

  &:active {
    background: $sand;
  }

  &--danger {
    color: $danger;
  }

  @media (hover: hover) {
    &:hover {
      background: $sand;
    }
  }
}
</style>
