<script setup lang="ts">
// Datos de una orden en bloques de lectura: comprador, números y pago.
import { metodoPago, whatsapp } from '@/components/admin/etiquetas'
import { formatCents } from '@/utils/format'
import type { OrderAdmin } from '@/types'

defineProps<{ order: OrderAdmin }>()

const fechaHora = new Intl.DateTimeFormat('es-EC', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Guayaquil',
})
const fh = (iso: string) => fechaHora.format(new Date(iso))
</script>

<template>
  <div class="info">
    <p v-if="order.rejectReason" class="info__rechazo">
      <i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Rechazada: {{ order.rejectReason }}
    </p>

    <section class="info__bloque">
      <h3 class="info__titulo">Comprador</h3>
      <dl class="info__dl">
        <div><dt>Nombre</dt><dd>{{ order.buyer.name }}</dd></div>
        <div><dt>Cédula</dt><dd>{{ order.buyer.documentId }}</dd></div>
        <div><dt>Correo</dt><dd><a :href="`mailto:${order.buyer.email}`">{{ order.buyer.email }}</a></dd></div>
        <div>
          <dt>Celular</dt>
          <dd>
            <a :href="whatsapp(order.buyer.phone)" target="_blank" rel="noopener" class="info__wa">
              <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> {{ order.buyer.phone }}
            </a>
          </dd>
        </div>
        <div><dt>Ciudad</dt><dd>{{ order.buyer.city }}</dd></div>
      </dl>
    </section>

    <section class="info__bloque">
      <h3 class="info__titulo">{{ order.quantity }} {{ order.quantity === 1 ? 'número' : 'números' }}</h3>
      <ul v-if="order.tickets.length" class="info__nums">
        <li v-for="t in order.tickets" :key="t">{{ t }}</li>
      </ul>
      <p v-else class="info__nota">Los números se liberaron.</p>
    </section>

    <section class="info__bloque">
      <h3 class="info__titulo">Pago</h3>
      <dl class="info__dl">
        <div><dt>Total</dt><dd class="info__total">{{ formatCents(order.total) }}</dd></div>
        <div>
          <dt>Método</dt>
          <dd><i :class="metodoPago[order.method].icono" aria-hidden="true"></i> {{ metodoPago[order.method].label }}</dd>
        </div>
        <div><dt>Creada</dt><dd>{{ fh(order.createdAt) }}</dd></div>
        <div v-if="order.expiresAt && order.status === 'pending'"><dt>Vence</dt><dd>{{ fh(order.expiresAt) }}</dd></div>
        <div v-if="order.reviewedAt"><dt>Revisada</dt><dd>{{ fh(order.reviewedAt) }}</dd></div>
        <template v-if="order.payphone">
          <div><dt>Transacción</dt><dd>{{ order.payphone.transactionId }}</dd></div>
          <div><dt>Autorización</dt><dd>{{ order.payphone.authorizationCode }}</dd></div>
          <div><dt>Tarjeta</dt><dd>{{ order.payphone.cardBrand }} ···· {{ order.payphone.lastDigits }}</dd></div>
        </template>
        <div v-if="order.method === 'transfer'">
          <dt>Comprobante</dt>
          <dd>{{ order.receiptUploaded ? 'Subido' : 'Aún no lo sube' }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<style scoped lang="scss">
.info {
  @include flex(column, stretch, flex-start, 1.25rem);
  margin-top: 1rem;

  &__rechazo {
    @include flex(row, flex-start, flex-start, 0.5rem);
    padding: 0.75rem 1rem;
    border-radius: $radius-sm;
    font-size: $text-sm;
    color: $danger;
    background: $danger-bg;

    i {
      margin-top: 0.2rem;
    }
  }

  &__titulo {
    margin-bottom: 0.5rem;
    font-size: $text-xs;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: $ink-muted;
  }

  &__dl {
    @include flex(column, stretch, flex-start);
    margin: 0;

    div {
      @include flex(row, baseline, space-between, 1rem);
      padding: 0.45rem 0;
      border-bottom: 1px dashed $line;
    }

    dt {
      flex-shrink: 0;
      font-size: $text-sm;
      color: $ink-muted;
    }

    dd {
      margin: 0;
      min-width: 0;
      text-align: right;
      overflow-wrap: anywhere;
      font-variant-numeric: tabular-nums;
    }

    a {
      color: $accent-deep;
      font-weight: 600;
    }
  }

  &__wa {
    @include flex(row, center, flex-end, 0.35rem);
    min-height: 2.75rem;
  }

  &__total {
    @include display($text-lg, 600);
  }

  &__nums {
    @include flex(row, center, flex-start, 0.4rem);
    flex-wrap: wrap;
    list-style: none;
    padding: 0;

    li {
      padding: 0.3rem 0.65rem;
      border-radius: 8px;
      font-family: $font-display;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: $accent-deep;
      background: $accent-soft;
    }
  }

  &__nota {
    font-size: $text-sm;
    color: $ink-muted;
  }
}
</style>
