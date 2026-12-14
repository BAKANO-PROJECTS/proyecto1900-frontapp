<script setup lang="ts">
// Órdenes: filtros y búsqueda en la URL, detalle con revisión de comprobantes y venta manual.
import { computed, onMounted, ref } from 'vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import AdminBadge from '@/components/admin/AdminBadge.vue'
import AdminPager from '@/components/admin/AdminPager.vue'
import AdminSearch from '@/components/admin/AdminSearch.vue'
import AdminState from '@/components/admin/AdminState.vue'
import ManualSaleSheet from '@/components/admin/orders/ManualSaleSheet.vue'
import OrderDetail from '@/components/admin/orders/OrderDetail.vue'
import { estadoOrden, metodoPago, opciones } from '@/components/admin/etiquetas'
import { useAdminList } from '@/composables/useAdminList'
import { adminService } from '@/services/admin.service'
import { formatCents, formatDate } from '@/utils/format'
import type { OrderAdmin, RaffleAdmin } from '@/types'

const { filtros, q, page, data, cargando, error, cargar, irA } = useAdminList(
  (p) => adminService.orders(p),
  ['raffle', 'status', 'method'],
)

const raffles = ref<RaffleAdmin[]>([])
onMounted(async () => (raffles.value = await adminService.raffles().catch(() => [])))

const todos = { value: '', label: 'Todos' }
const opSorteo = computed(() => [{ value: '', label: 'Todos los sorteos' }, ...raffles.value.map((r) => ({ value: r.id, label: r.title }))])
const opEstado = [todos, ...opciones(estadoOrden)]
const opMetodo = [todos, ...opciones(metodoPago)]
const hayFiltros = computed(() => !!(q.value || filtros.raffle || filtros.status || filtros.method))

const detalle = ref<OrderAdmin | null>(null)
const venta = ref(false)

function actualizada(o: OrderAdmin) {
  detalle.value = o
  if (data.value) data.value.items = data.value.items.map((x) => (x.id === o.id ? o : x))
}

function limpiar() {
  q.value = ''
  Object.assign(filtros, { raffle: '', status: '', method: '' })
}

</script>

<template>
  <section class="orders">
    <Teleport defer to="#admin-acciones">
      <button type="button" class="btn btn--primary orders__venta" @click="venta = true">
        <i class="fa-solid fa-money-bill-wave" aria-hidden="true"></i><span>Venta manual</span>
      </button>
    </Teleport>

    <div class="filtros">
      <AdminSearch v-model="q" placeholder="Código, nombre, cédula o correo" />
      <BaseSelect :model-value="filtros.raffle" :options="opSorteo" placeholder="Sorteo" @update:model-value="(v) => (filtros.raffle = v ?? '')" />
      <BaseSelect :model-value="filtros.status" :options="opEstado" placeholder="Estado" @update:model-value="(v) => (filtros.status = v ?? '')" />
      <BaseSelect :model-value="filtros.method" :options="opMetodo" placeholder="Método" @update:model-value="(v) => (filtros.method = v ?? '')" />
    </div>

    <AdminState v-if="error" error titulo="No se pudieron cargar las órdenes" :texto="error" accion="Reintentar" @accion="cargar" />
    <AdminState
      v-else-if="!cargando && !data?.items.length"
      icono="fa-solid fa-receipt"
      :titulo="hayFiltros ? 'Ninguna orden coincide' : 'Aún no hay órdenes'"
      :texto="hayFiltros ? 'Prueba con otra búsqueda o quita los filtros.' : 'Las compras de la web y las ventas manuales aparecerán aquí.'"
      :accion="hayFiltros ? 'Quitar filtros' : undefined"
      @accion="limpiar"
    />

    <template v-else>
      <ul class="lista">
        <li class="lista__head" aria-hidden="true">
          <span class="c c--code">Orden</span><span class="c c--main">Comprador</span><span class="c">Boletos</span>
          <span class="c">Total</span><span class="c c--estado">Estado</span>
        </li>
        <template v-if="cargando">
          <li v-for="i in 8" :key="i" class="fila">
            <span class="c c--code"><BaseSkeleton width="6.5rem" /><BaseSkeleton width="4.5rem" height="0.75rem" /></span>
            <span class="c c--main"><BaseSkeleton width="70%" /><BaseSkeleton width="45%" height="0.75rem" /></span>
            <span class="c"><BaseSkeleton width="2.5rem" /></span>
            <span class="c"><BaseSkeleton width="4rem" /></span>
            <span class="c c--estado"><BaseSkeleton width="7rem" height="1.3rem" radius="99px" /></span>
          </li>
        </template>
        <li v-for="o in data?.items" v-else :key="o.id">
          <button type="button" class="fila fila--btn" :aria-label="`Ver orden ${o.code}`" @click="detalle = o">
            <span class="c c--code">
              <strong>{{ o.code }}</strong>
              <small>{{ formatDate(o.createdAt) }} · <i :class="metodoPago[o.method].icono" aria-hidden="true"></i> {{ metodoPago[o.method].label }}</small>
            </span>
            <span class="c c--main">
              <strong>{{ o.buyer.name }}</strong>
              <small>{{ o.raffle.title }}</small>
            </span>
            <span class="c c--num">{{ o.quantity }} <small>bol.</small></span>
            <span class="c c--num">{{ formatCents(o.total) }}</span>
            <span class="c c--estado"><AdminBadge v-bind="estadoOrden[o.status]" /></span>
          </button>
        </li>
      </ul>
      <AdminPager v-if="data" :page="page" :pages="data.pages" :total="data.total" @ir="irA" />
    </template>

    <OrderDetail :order="detalle" @close="detalle = null" @updated="actualizada" />
    <ManualSaleSheet :open="venta" :raffles="raffles" @close="venta = false" @created="cargar" />
  </section>
</template>

<style scoped lang="scss">
.orders {
  @include flex(column, stretch, flex-start, 1rem);

  &__venta {
    min-height: 2.75rem;
    padding-inline: 1rem;

    span {
      display: none;

      @include from('sm') {
        display: inline;
      }
    }
  }
}

.filtros {
  @include flex-cards(150px, 0.6rem);

  > :first-child {
    flex-basis: 100%;

    @include from('md') {
      flex-basis: 260px;
      flex-grow: 2;
    }
  }
}

.lista {
  @include card;
  list-style: none;
  padding: 0;
  overflow: hidden;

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

  > li + li {
    border-top: 1px solid $line;
  }

  > li:nth-child(2) {
    @include until('md') {
      border-top: 0;
    }
  }
}

.fila {
  @include flex(row, center, flex-start, 0.4rem 0.75rem);
  flex-wrap: wrap;
  width: 100%;
  padding: 0.85rem 1rem;
  text-align: left;

  @include from('md') {
    flex-wrap: nowrap;
    gap: 1rem;
    padding: 0.7rem 1.25rem;
  }

  &--btn {
    transition: background 0.15s ease;

    &:active {
      background: $sand;
    }

    @media (hover: hover) {
      &:hover {
        background: $paper;
      }
    }
  }
}

.c {
  @include flex(column, flex-start, center, 0.1rem);
  min-width: 0;
  font-size: $text-sm;

  small {
    font-size: $text-xs;
    color: $ink-muted;
  }

  @include from('md') {
    flex: 0 0 6rem;
  }

  &--code {
    flex: 1 1 auto;
    font-variant-numeric: tabular-nums;

    @include from('md') {
      flex: 0 0 11rem;
    }
  }

  &--main {
    flex: 1 1 100%;
    order: 3;

    @include from('md') {
      flex: 1 1 auto;
      order: 0;
    }

    strong,
    small {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  &--num {
    display: block;
    order: 4;
    font-variant-numeric: tabular-nums;

    @include from('md') {
      order: 0;
    }
  }

  &--estado {
    @include from('md') {
      flex: 0 0 13rem;
    }
  }
}
</style>
