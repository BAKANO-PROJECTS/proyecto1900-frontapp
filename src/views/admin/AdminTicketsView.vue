<script setup lang="ts">
// Boletos de un sorteo: buscar un número y ver a quién pertenece.
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import AdminBadge from '@/components/admin/AdminBadge.vue'
import AdminPager from '@/components/admin/AdminPager.vue'
import AdminSearch from '@/components/admin/AdminSearch.vue'
import AdminState from '@/components/admin/AdminState.vue'
import { useAdminList } from '@/composables/useAdminList'
import { adminService } from '@/services/admin.service'

const route = useRoute()
const raffleId = String(route.params.id)
const titulo = ref('')

const { q, page, data, cargando, error, cargar, irA } = useAdminList((p) => adminService.tickets(raffleId, p))

const estado = {
  sold: { label: 'Vendido', tono: 'ok' as const },
  reserved: { label: 'Reservado', tono: 'warn' as const },
}

// Solo para el encabezado: si falla, la lista sigue sirviendo.
onMounted(async () => {
  titulo.value = (await adminService.raffles().catch(() => [])).find((r) => r.id === raffleId)?.title ?? ''
})
</script>

<template>
  <section class="tickets">
    <RouterLink to="/admin/sorteos" class="tickets__volver">
      <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Sorteos
    </RouterLink>
    <h2 class="tickets__titulo">{{ titulo || 'Boletos del sorteo' }}</h2>

    <AdminSearch v-model="q" placeholder="Buscar número de boleto" inputmode="numeric" />

    <AdminState v-if="error" error titulo="No se pudieron cargar los boletos" :texto="error" accion="Reintentar" @accion="cargar" />
    <AdminState
      v-else-if="!cargando && !data?.items.length"
      icono="fa-solid fa-ticket"
      :titulo="q ? `No hay boletos con «${q}»` : 'Aún no hay boletos vendidos ni reservados'"
      :texto="q ? 'Revisa el número o borra la búsqueda.' : 'Aparecerán aquí en cuanto alguien compre.'"
      :accion="q ? 'Borrar búsqueda' : undefined"
      @accion="q = ''"
    />

    <template v-else>
      <ul class="lista">
        <li class="lista__head" aria-hidden="true">
          <span class="c c--num">Número</span><span class="c">Estado</span><span class="c c--main">Comprador</span><span class="c">Orden</span>
        </li>
        <template v-if="cargando">
          <li v-for="i in 8" :key="i" class="fila">
            <span class="c c--num"><BaseSkeleton width="3.5rem" height="1.4rem" /></span>
            <span class="c"><BaseSkeleton width="5rem" height="1.3rem" radius="99px" /></span>
            <span class="c c--main"><BaseSkeleton width="60%" /></span>
            <span class="c"><BaseSkeleton width="6rem" /></span>
          </li>
        </template>
        <li v-for="t in data?.items" v-else :key="t.ticket" class="fila">
          <span class="c c--num">{{ t.ticket }}</span>
          <span class="c"><AdminBadge v-bind="estado[t.status]" /></span>
          <span class="c c--main">{{ t.buyerName }}</span>
          <RouterLink :to="{ path: '/admin/ordenes', query: { q: t.orderCode } }" class="c c--orden">
            {{ t.orderCode }}
          </RouterLink>
        </li>
      </ul>
      <AdminPager v-if="data" :page="page" :pages="data.pages" :total="data.total" @ir="irA" />
    </template>
  </section>
</template>

<style scoped lang="scss">
.tickets {
  @include flex(column, stretch, flex-start, 1rem);

  &__volver {
    @include flex(row, center, flex-start, 0.5rem);
    align-self: flex-start;
    min-height: 2.75rem;
    font-size: $text-sm;
    font-weight: 600;
    color: $ink-soft;
  }

  &__titulo {
    @include display($text-xl, 600);
    margin-top: -0.5rem;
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
}

.fila {
  @include flex(row, center, flex-start, 0.35rem 0.75rem);
  flex-wrap: wrap;
  padding: 0.75rem 1rem;
  border-top: 1px solid $line;

  .lista__head + & {
    @include until('md') {
      border-top: 0;
    }
  }

  @include from('md') {
    flex-wrap: nowrap;
    gap: 1rem;
    padding: 0.6rem 1.25rem;
  }
}

.c {
  font-size: $text-sm;

  @include from('md') {
    flex: 0 0 9rem;
  }

  &--num {
    @include display($text-lg, 600);
    font-variant-numeric: tabular-nums;
  }

  &--main {
    flex: 1 1 100%;
    order: 3;
    min-width: 0;

    @include from('md') {
      flex: 1 1 auto;
      order: 0;
    }
  }

  &--orden {
    @include flex(row, center, flex-start);
    min-height: 2.75rem;
    margin-left: auto;
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: $accent-deep;

    @include from('md') {
      margin-left: 0;
    }
  }
}
</style>
