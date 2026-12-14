<script setup lang="ts">
// Compradores con sus datos de contacto y cuánto han comprado.
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import AdminPager from '@/components/admin/AdminPager.vue'
import AdminSearch from '@/components/admin/AdminSearch.vue'
import AdminState from '@/components/admin/AdminState.vue'
import { whatsapp } from '@/components/admin/etiquetas'
import { useAdminList } from '@/composables/useAdminList'
import { adminService } from '@/services/admin.service'

const { q, page, data, cargando, error, cargar, irA } = useAdminList((p) => adminService.buyers(p))
</script>

<template>
  <section class="buyers">
    <AdminSearch v-model="q" placeholder="Nombre, cédula, correo o celular" />

    <AdminState v-if="error" error titulo="No se pudieron cargar los compradores" :texto="error" accion="Reintentar" @accion="cargar" />
    <AdminState
      v-else-if="!cargando && !data?.items.length"
      icono="fa-solid fa-users"
      :titulo="q ? `Nadie coincide con «${q}»` : 'Aún no hay compradores'"
      :texto="q ? 'Revisa lo que escribiste o borra la búsqueda.' : 'Cada persona que compre un boleto aparecerá aquí.'"
      :accion="q ? 'Borrar búsqueda' : undefined"
      @accion="q = ''"
    />

    <template v-else>
      <ul class="lista">
        <li class="lista__head" aria-hidden="true">
          <span class="c c--main">Comprador</span><span class="c c--contacto">Contacto</span><span class="c">Ciudad</span>
          <span class="c c--num">Órdenes</span><span class="c c--num">Boletos</span><span class="c c--wa"></span>
        </li>
        <template v-if="cargando">
          <li v-for="i in 8" :key="i" class="fila">
            <span class="c c--main"><BaseSkeleton width="70%" /><BaseSkeleton width="40%" height="0.75rem" /></span>
            <span class="c c--contacto"><BaseSkeleton width="80%" /><BaseSkeleton width="50%" height="0.75rem" /></span>
            <span class="c"><BaseSkeleton width="5rem" /></span>
            <span class="c c--num"><BaseSkeleton width="2rem" /></span>
            <span class="c c--num"><BaseSkeleton width="2rem" /></span>
            <span class="c c--wa"><BaseSkeleton width="2.75rem" height="2.75rem" radius="99px" /></span>
          </li>
        </template>
        <li v-for="b in data?.items" v-else :key="b.id" class="fila">
          <span class="c c--main">
            <strong>{{ b.name }}</strong>
            <small>{{ b.documentId }}</small>
          </span>
          <span class="c c--contacto">
            <a :href="`mailto:${b.email}`">{{ b.email }}</a>
            <small>{{ b.phone }}</small>
          </span>
          <span class="c c--ciudad">{{ b.city }}</span>
          <span class="c c--num"><small class="c__mov">Órdenes </small>{{ b.orders }}</span>
          <span class="c c--num"><small class="c__mov">Boletos </small>{{ b.tickets }}</span>
          <span class="c c--wa">
            <a :href="whatsapp(b.phone)" target="_blank" rel="noopener" class="wa" :aria-label="`Escribir a ${b.name} por WhatsApp`">
              <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
            </a>
          </span>
        </li>
      </ul>
      <AdminPager v-if="data" :page="page" :pages="data.pages" :total="data.total" @ir="irA" />
    </template>
  </section>
</template>

<style scoped lang="scss">
.buyers {
  @include flex(column, stretch, flex-start, 1rem);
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
  @include flex(row, center, flex-start, 0.4rem 1rem);
  flex-wrap: wrap;
  padding: 0.85rem 1rem;
  border-top: 1px solid $line;

  @include from('md') {
    flex-wrap: nowrap;
    padding: 0.6rem 1.25rem;
  }

  .lista__head + & {
    @include until('md') {
      border-top: 0;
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

  a {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    color: $accent-deep;
  }

  @include from('md') {
    flex: 0 0 7rem;
  }

  &--main {
    flex: 1 1 calc(100% - 4rem);

    @include from('md') {
      flex: 1 1 12rem;
    }
  }

  &--contacto {
    flex: 1 1 100%;
    order: 2;

    @include from('md') {
      flex: 1 1 14rem;
      order: 0;
    }
  }

  &--num {
    display: block;
    order: 4;
    font-variant-numeric: tabular-nums;

    @include from('md') {
      flex-basis: 5rem;
      order: 0;
      text-align: right;
    }
  }

  &--ciudad {
    order: 3;

    @include from('md') {
      order: 0;
    }
  }

  &__mov {
    @include from('md') {
      display: none;
    }
  }

  &--wa {
    flex: 0 0 auto;
    order: 1;

    @include from('md') {
      flex-basis: 2.75rem;
      order: 0;
    }
  }
}

.wa {
  @include flex(row, center, center);
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  font-size: 1.3rem;
  color: $surface !important;
  background: #25d366;

  &:active {
    transform: scale(0.95);
  }
}
</style>
