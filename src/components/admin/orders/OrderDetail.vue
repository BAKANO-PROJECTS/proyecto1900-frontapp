<script setup lang="ts">
// Detalle de una orden: comprador, números, pago y, si hay comprobante, revisarlo.
import { computed, ref, watch } from 'vue'
import AdminBadge from '@/components/admin/AdminBadge.vue'
import AdminInput from '@/components/admin/AdminInput.vue'
import AdminSheet from '@/components/admin/AdminSheet.vue'
import OrderInfo from './OrderInfo.vue'
import { estadoOrden } from '@/components/admin/etiquetas'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import type { ApiError, OrderAdmin } from '@/types'

const props = defineProps<{ order: OrderAdmin | null }>()
const emit = defineEmits<{ close: []; updated: [order: OrderAdmin] }>()

const toast = useToastStore()
const rechazando = ref(false)
const motivo = ref('')
const motivoError = ref('')
const ocupado = ref<'' | 'receipt' | 'approve' | 'reject'>('')

const revisable = computed(() => props.order?.status === 'review')

watch(
  () => props.order?.id,
  () => {
    rechazando.value = false
    motivo.value = ''
    motivoError.value = ''
  },
)

async function verComprobante() {
  if (!props.order) return
  // La pestaña se abre antes del await: Safari bloquea window.open fuera del clic.
  const pestana = window.open('', '_blank')
  if (pestana) pestana.opener = null
  ocupado.value = 'receipt'
  try {
    const url = await adminService.receipt(props.order.id)
    if (pestana) pestana.location.href = url
    else window.location.assign(url)
  } catch (e) {
    pestana?.close()
    toast.error((e as ApiError).message || 'No se pudo abrir el comprobante')
  } finally {
    ocupado.value = ''
  }
}

async function aprobar() {
  if (!props.order) return
  ocupado.value = 'approve'
  try {
    emit('updated', await adminService.approve(props.order.id))
    toast.success('Pago aprobado. Los boletos quedaron confirmados.')
  } catch (e) {
    toast.error((e as ApiError).message || 'No se pudo aprobar')
  } finally {
    ocupado.value = ''
  }
}

async function rechazar() {
  if (!props.order) return
  if (motivo.value.trim().length < 5) {
    motivoError.value = 'Explica el motivo (lo verá el comprador)'
    return
  }
  ocupado.value = 'reject'
  try {
    emit('updated', await adminService.reject(props.order.id, motivo.value.trim()))
    toast.success('Orden rechazada. Los boletos quedaron libres.')
    rechazando.value = false
  } catch (e) {
    toast.error((e as ApiError).message || 'No se pudo rechazar')
  } finally {
    ocupado.value = ''
  }
}
</script>

<template>
  <AdminSheet :open="!!order" :title="order ? `Orden ${order.code}` : ''" :subtitle="order?.raffle.title" @close="emit('close')">
    <template v-if="order">
      <AdminBadge v-bind="estadoOrden[order.status]" />
      <OrderInfo :order="order" />

      <Transition name="rise">
        <AdminInput
          v-if="rechazando"
          v-model="motivo"
          class="detalle__motivo"
          label="Motivo del rechazo"
          placeholder="Ej. El monto del comprobante no coincide"
          multilinea
          :filas="3"
          :error="motivoError"
        />
      </Transition>
    </template>

    <template v-if="order && (order.receiptUploaded || revisable)" #footer>
      <button v-if="order.receiptUploaded" type="button" class="btn btn--ghost" :disabled="!!ocupado" @click="verComprobante">
        <i :class="ocupado === 'receipt' ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-file-image'" aria-hidden="true"></i>
        Ver comprobante
      </button>
      <template v-if="revisable && !rechazando">
        <button type="button" class="btn btn--danger" :disabled="!!ocupado" @click="rechazando = true">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i> Rechazar
        </button>
        <button type="button" class="btn btn--primary" :disabled="!!ocupado" @click="aprobar">
          <i :class="ocupado === 'approve' ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-check'" aria-hidden="true"></i>
          Aprobar pago
        </button>
      </template>
      <template v-else-if="rechazando">
        <button type="button" class="btn btn--ghost" :disabled="!!ocupado" @click="rechazando = false">Cancelar</button>
        <button type="button" class="btn btn--danger" :disabled="!!ocupado" @click="rechazar">
          <i :class="ocupado === 'reject' ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-xmark'" aria-hidden="true"></i>
          Confirmar rechazo
        </button>
      </template>
    </template>
  </AdminSheet>
</template>

<style scoped lang="scss">
.detalle__motivo {
  margin-top: 1rem;
}
</style>
