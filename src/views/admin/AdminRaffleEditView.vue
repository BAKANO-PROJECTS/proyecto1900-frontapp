<script setup lang="ts">
// Crear o editar un sorteo (misma vista: /admin/sorteos/nuevo y /admin/sorteos/:id).
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import AdminInput from '@/components/admin/AdminInput.vue'
import AdminState from '@/components/admin/AdminState.vue'
import BankAccountsEditor from '@/components/admin/raffle/BankAccountsEditor.vue'
import RaffleImages from '@/components/admin/raffle/RaffleImages.vue'
import RaffleSaleFields from '@/components/admin/raffle/RaffleSaleFields.vue'
import RafflePromoFields from '@/components/admin/raffle/RafflePromoFields.vue'
import { useRaffleEditor } from '@/components/admin/raffle/useRaffleEditor'

const { id, form, imagenes, errors, cargando, error, guardando, sucio, cargar, guardar, salidaPendiente, salirSinGuardar } =
  useRaffleEditor()
</script>

<template>
  <section class="edit">
    <Teleport defer to="#admin-acciones">
      <button type="submit" form="form-sorteo" class="btn btn--primary edit__guardar" :disabled="guardando || cargando || !!error">
        <i :class="guardando ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'" aria-hidden="true"></i>
        <span>{{ guardando ? 'Guardando…' : 'Guardar' }}</span>
      </button>
    </Teleport>

    <RouterLink to="/admin/sorteos" class="edit__volver">
      <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Sorteos
    </RouterLink>

    <AdminState v-if="error" error titulo="No se pudo abrir el sorteo" :texto="error" accion="Reintentar" @accion="cargar" />

    <div v-else-if="cargando" class="edit__cols">
      <div v-for="c in 2" :key="c" class="edit__col">
        <div v-for="b in 2" :key="b" class="bloque">
          <BaseSkeleton width="40%" height="1.3rem" />
          <BaseSkeleton v-for="i in 3" :key="i" height="3rem" radius="10px" />
        </div>
      </div>
    </div>

    <form v-else id="form-sorteo" class="edit__cols" novalidate @submit.prevent="guardar">
      <div class="edit__col">
        <fieldset class="bloque">
          <legend class="bloque__titulo">Sorteo y premio</legend>
          <AdminInput v-model="form.title" label="Título" placeholder="Gran sorteo de diciembre" :maxlength="120" :error="errors.title" />
          <AdminInput v-model="form.subtitle" label="Subtítulo" placeholder="Una frase corta que acompaña al título" :maxlength="200" />
          <AdminInput v-model="form.prizeName" label="Premio" placeholder="Toyota Hilux 2025" :error="errors.prizeName" />
          <AdminInput v-model="form.prizeDescription" label="Descripción del premio" multilinea :filas="3" />
        </fieldset>

        <fieldset class="bloque">
          <legend class="bloque__titulo">Fotos del premio</legend>
          <RaffleImages v-model="imagenes" :raffle-id="id" />
        </fieldset>

        <fieldset class="bloque">
          <legend class="bloque__titulo">Bases del sorteo</legend>
          <AdminInput
            v-model="form.rules"
            label="Texto de las bases"
            hint="Se muestra tal cual en la página de bases; los saltos de línea se respetan."
            multilinea
            :filas="12"
          />
        </fieldset>
      </div>

      <div class="edit__col">
        <fieldset class="bloque">
          <legend class="bloque__titulo">Venta y fecha</legend>
          <RaffleSaleFields :form="form" :errors="errors" />
        </fieldset>

        <fieldset class="bloque">
          <legend class="bloque__titulo">Promo con contador</legend>
          <RafflePromoFields :form="form" :errors="errors" />
        </fieldset>

        <Transition name="rise">
          <fieldset v-if="form.transfer" class="bloque">
            <legend class="bloque__titulo">Cuentas para transferencia</legend>
            <BankAccountsEditor v-model="form.bankAccounts" :errors="errors" />
          </fieldset>
        </Transition>
      </div>

      <div class="edit__barra">
        <p class="edit__estado" :class="{ 'edit__estado--sucio': sucio }">
          <i :class="sucio ? 'fa-solid fa-circle' : 'fa-solid fa-check'" aria-hidden="true"></i>
          {{ sucio ? 'Cambios sin guardar' : 'Todo guardado' }}
        </p>
        <button type="submit" class="btn btn--primary" :disabled="guardando">
          <i :class="guardando ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-floppy-disk'" aria-hidden="true"></i>
          {{ guardando ? 'Guardando…' : id ? 'Guardar cambios' : 'Crear sorteo' }}
        </button>
      </div>
    </form>

    <BaseModal
      :open="!!salidaPendiente"
      danger
      title="Tienes cambios sin guardar"
      message="Si sales ahora se perderán. ¿Quieres salir de todos modos?"
      confirm-label="Salir sin guardar"
      cancel-label="Seguir editando"
      @confirm="salirSinGuardar"
      @cancel="salidaPendiente = null"
    />
  </section>
</template>

<style scoped lang="scss">
.edit {
  @include flex(column, stretch, flex-start, 1rem);
  padding-bottom: 5rem;

  &__guardar {
    min-height: 2.75rem;
    padding-inline: 1rem;

    span {
      display: none;

      @include from('sm') {
        display: inline;
      }
    }
  }

  &__volver {
    @include flex(row, center, flex-start, 0.5rem);
    align-self: flex-start;
    min-height: 2.75rem;
    font-size: $text-sm;
    font-weight: 600;
    color: $ink-soft;

    @media (hover: hover) {
      &:hover {
        color: $accent-deep;
      }
    }
  }

  &__cols {
    @include flex(column, stretch, flex-start, 1rem);

    @include from('lg') {
      flex-flow: row wrap;
      align-items: flex-start;
    }
  }

  &__col {
    @include flex(column, stretch, flex-start, 1rem);
    min-width: 0;

    @include from('lg') {
      flex: 1 1 0;
    }
  }

  &__barra {
    @include flex(row, center, space-between, 0.75rem);
    position: fixed;
    inset: auto 0 0 0;
    z-index: 30;
    padding: 0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom));
    border-top: 1px solid $line;
    background: rgba($surface, 0.94);
    backdrop-filter: blur(10px);

    @include from('lg') {
      position: sticky;
      bottom: 1rem;
      flex: 1 1 100%;
      border: 1px solid $line;
      border-radius: 14px;
      box-shadow: $shadow-md;
    }

    .btn {
      min-height: 2.75rem;
    }
  }

  &__estado {
    @include flex(row, center, flex-start, 0.4rem);
    font-size: $text-sm;
    color: $accent-deep;

    i {
      font-size: 0.7rem;
    }

    &--sucio {
      color: $warning;
    }
  }
}

.bloque {
  @include card;
  @include flex(column, stretch, flex-start, 1rem);
  margin: 0;
  padding: 1.25rem;
  min-width: 0;

  &__titulo {
    @include display($text-lg, 600);
    float: left;
    width: 100%;
    padding: 0;
  }
}
</style>
