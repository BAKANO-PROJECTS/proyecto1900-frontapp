<script setup lang="ts">
// Venta en efectivo: la orden nace pagada y el API asigna los números al azar.
import { computed, reactive, ref, watch } from 'vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import AdminInput from '@/components/admin/AdminInput.vue'
import AdminSheet from '@/components/admin/AdminSheet.vue'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import { formatCents } from '@/utils/format'
import type { ApiError, BuyerInput, OrderAdmin, RaffleAdmin } from '@/types'

const props = defineProps<{ open: boolean; raffles: RaffleAdmin[] }>()
const emit = defineEmits<{ close: []; created: [order: OrderAdmin] }>()

const toast = useToastStore()
const activos = computed(() => props.raffles.filter((r) => r.status === 'active'))
const raffleId = ref<string | null>(null)
const cantidad = ref('1')
const buyer = reactive<BuyerInput>({ name: '', documentId: '', email: '', phone: '', city: '' })
const errors = ref<Record<string, string>>({})
const enviando = ref(false)
const resultado = ref<OrderAdmin | null>(null)

const sorteo = computed(() => activos.value.find((r) => r.id === raffleId.value))
const total = computed(() => (sorteo.value ? sorteo.value.ticketPrice * (Number(cantidad.value) || 0) : 0))

watch(
  () => props.open,
  (abierto) => {
    if (!abierto) return
    resultado.value = null
    errors.value = {}
    Object.assign(buyer, { name: '', documentId: '', email: '', phone: '', city: '' })
    cantidad.value = '1'
    raffleId.value = activos.value.length === 1 ? activos.value[0]!.id : null
  },
)

function validar() {
  const e: Record<string, string> = {}
  const n = Number(cantidad.value)
  if (!sorteo.value) e.raffleId = 'Elige el sorteo'
  else if (!Number.isInteger(n) || n < sorteo.value.minPerOrder || n > sorteo.value.maxPerOrder) {
    e.quantity = `Entre ${sorteo.value.minPerOrder} y ${sorteo.value.maxPerOrder} boletos`
  }
  if (buyer.name.trim().length < 3) e.name = 'Escribe el nombre completo'
  if (!/^[A-Za-z0-9]{5,20}$/.test(buyer.documentId.trim())) e.documentId = 'Cédula, RUC o pasaporte válido'
  if (!/^\S+@\S+\.\S+$/.test(buyer.email.trim())) e.email = 'Correo no válido'
  if (!/^(09\d{8}|\+593\d{9})$/.test(buyer.phone.replace(/\s/g, ''))) e.phone = 'Celular 09XXXXXXXX o +593…'
  if (buyer.city.trim().length < 2) e.city = 'Escribe la ciudad'
  return e
}

async function vender() {
  errors.value = validar()
  if (Object.keys(errors.value).length) return
  enviando.value = true
  try {
    const datos = Object.fromEntries(Object.entries(buyer).map(([k, v]) => [k, v.trim()])) as unknown as BuyerInput
    datos.phone = datos.phone.replace(/\s/g, '')
    resultado.value = await adminService.manualOrder(raffleId.value!, Number(cantidad.value), datos)
    emit('created', resultado.value)
    toast.success(`Venta registrada: orden ${resultado.value.code}`)
  } catch (e) {
    const err = e as ApiError
    const details = (err.data as { details?: Record<string, string> } | undefined)?.details ?? {}
    errors.value = Object.fromEntries(Object.entries(details).map(([k, v]) => [k.replace('buyer.', ''), v]))
    toast.error(err.message || 'No se pudo registrar la venta')
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <AdminSheet :open="open" title="Venta manual" subtitle="Pago en efectivo: la orden queda pagada al instante" @close="emit('close')">
    <div v-if="resultado" class="hecho">
      <span class="hecho__icon"><i class="fa-solid fa-circle-check" aria-hidden="true"></i></span>
      <p class="hecho__titulo">Orden {{ resultado.code }} pagada</p>
      <p class="hecho__texto">Números asignados a {{ resultado.buyer.name }}:</p>
      <ul class="hecho__nums">
        <li v-for="t in resultado.tickets" :key="t">{{ t }}</li>
      </ul>
    </div>

    <form v-else id="form-venta" class="venta" novalidate @submit.prevent="vender">
      <BaseSelect
        v-model="raffleId"
        :options="activos.map((r) => ({ value: r.id, label: r.title, hint: formatCents(r.ticketPrice) }))"
        label="Sorteo"
        placeholder="Elige un sorteo activo"
        :error="errors.raffleId"
      />
      <AdminInput v-model="cantidad" label="Cantidad de boletos" inputmode="numeric" :error="errors.quantity" />
      <p v-if="sorteo" class="venta__total">Total a cobrar: <strong>{{ formatCents(total) }}</strong></p>
      <AdminInput v-model="buyer.name" label="Nombre completo" autocomplete="off" :error="errors.name" />
      <AdminInput v-model="buyer.documentId" label="Cédula, RUC o pasaporte" inputmode="numeric" :error="errors.documentId" />
      <AdminInput v-model="buyer.email" label="Correo" type="email" inputmode="email" :error="errors.email" />
      <AdminInput v-model="buyer.phone" label="Celular" type="tel" inputmode="tel" placeholder="09XXXXXXXX" :error="errors.phone" />
      <AdminInput v-model="buyer.city" label="Ciudad" :error="errors.city" />
    </form>

    <template #footer>
      <button v-if="resultado" type="button" class="btn btn--primary" @click="emit('close')">Listo</button>
      <template v-else>
        <button type="button" class="btn btn--ghost" @click="emit('close')">Cancelar</button>
        <button type="submit" form="form-venta" class="btn btn--primary" :disabled="enviando">
          <i :class="enviando ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-money-bill-wave'" aria-hidden="true"></i>
          {{ enviando ? 'Registrando…' : 'Registrar venta' }}
        </button>
      </template>
    </template>
  </AdminSheet>
</template>

<style scoped lang="scss">
.venta {
  @include flex(column, stretch, flex-start, 0.9rem);

  &__total {
    font-size: $text-sm;
    color: $ink-soft;

    strong {
      @include display($text-lg, 600);
      color: $ink;
      font-variant-numeric: tabular-nums;
    }
  }
}

.hecho {
  @include flex(column, center, flex-start, 0.6rem);
  text-align: center;

  &__icon {
    font-size: 2.2rem;
    color: $accent;
  }

  &__titulo {
    @include display($text-xl, 600);
  }

  &__texto {
    font-size: $text-sm;
    color: $ink-soft;
  }

  &__nums {
    @include flex(row, center, center, 0.4rem);
    flex-wrap: wrap;
    list-style: none;
    padding: 0;

    li {
      padding: 0.35rem 0.75rem;
      border-radius: 8px;
      font-family: $font-display;
      font-size: $text-lg;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: $accent-deep;
      background: $accent-soft;
    }
  }
}
</style>
