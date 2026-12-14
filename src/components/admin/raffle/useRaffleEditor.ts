// Carga, guardado y "cambios sin guardar" del formulario de sorteo.
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import { desdeApi, formVacio, haciaApi, validar, type FormErrors, type RaffleForm } from './raffleForm'
import type { ApiError } from '@/types'

export function useRaffleEditor() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToastStore()

  const id = ref<string | null>(null)
  const form = ref<RaffleForm>(formVacio())
  const imagenes = ref<string[]>([])
  const errors = ref<FormErrors>({})
  const cargando = ref(false)
  const error = ref('')
  const guardando = ref(false)
  const guardado = ref(JSON.stringify(form.value))
  const sucio = computed(() => JSON.stringify(form.value) !== guardado.value)

  async function cargar() {
    const pedido = typeof route.params.id === 'string' ? route.params.id : null
    id.value = pedido
    if (!pedido) return
    cargando.value = true
    error.value = ''
    try {
      // El API no tiene GET por id: se busca en la lista (son pocos sorteos).
      const r = (await adminService.raffles()).find((s) => s.id === pedido)
      if (!r) throw { message: 'Este sorteo no existe o fue eliminado' }
      form.value = desdeApi(r)
      imagenes.value = [...r.prize.images]
      guardado.value = JSON.stringify(form.value)
    } catch (e) {
      error.value = (e as ApiError).message || 'No se pudo cargar el sorteo'
    } finally {
      cargando.value = false
    }
  }

  async function guardar() {
    errors.value = validar(form.value)
    if (Object.keys(errors.value).length) {
      toast.error('Revisa los campos marcados')
      return
    }
    guardando.value = true
    try {
      const datos = haciaApi(form.value)
      const r = id.value ? await adminService.updateRaffle(id.value, datos) : await adminService.createRaffle(datos)
      form.value = desdeApi(r)
      imagenes.value = [...r.prize.images]
      guardado.value = JSON.stringify(form.value)
      toast.success(id.value ? 'Cambios guardados' : 'Sorteo creado. Ya puedes subir las fotos del premio.')
      if (!id.value) {
        id.value = r.id
        router.replace(`/admin/sorteos/${r.id}`)
      }
    } catch (e) {
      const err = e as ApiError
      const details = (err.data as { details?: Record<string, string> } | undefined)?.details ?? {}
      const campos: Record<string, keyof RaffleForm> = { ticketPrice: 'price', drawAt: 'date', 'prize.name': 'prizeName' }
      errors.value = Object.fromEntries(Object.entries(details).map(([k, v]) => [campos[k] ?? k, v]))
      toast.error(err.message || 'No se pudo guardar')
    } finally {
      guardando.value = false
    }
  }

  // Al salir con cambios pendientes se pregunta con un modal propio, no con confirm().
  const salidaPendiente = ref<RouteLocationRaw | null>(null)
  let forzar = false
  onBeforeRouteLeave((to) => {
    if (forzar || !sucio.value) return true
    salidaPendiente.value = to.fullPath
    return false
  })
  function salirSinGuardar() {
    const destino = salidaPendiente.value
    salidaPendiente.value = null
    forzar = true
    if (destino) router.push(destino)
  }

  const antesDeCerrar = (e: BeforeUnloadEvent) => {
    if (sucio.value) e.preventDefault()
  }
  onMounted(() => window.addEventListener('beforeunload', antesDeCerrar))
  onUnmounted(() => window.removeEventListener('beforeunload', antesDeCerrar))

  // La misma vista sirve para "nuevo" y "editar": si cambia el id desde fuera, se recarga.
  watch(
    () => route.params.id,
    (nuevo) => {
      if (route.name !== 'AdminRaffleEdit' && route.name !== 'AdminRaffleNew') return
      if ((nuevo ?? null) === id.value) return
      form.value = formVacio()
      imagenes.value = []
      errors.value = {}
      guardado.value = JSON.stringify(form.value)
      cargar()
    },
  )
  onMounted(cargar)

  // Al corregir un campo, su error se va sin esperar a guardar otra vez.
  watch(
    form,
    (f) => {
      if (Object.keys(errors.value).length) errors.value = validar(f)
    },
    { deep: true },
  )

  return { id, form, imagenes, errors, cargando, error, guardando, sucio, cargar, guardar, salidaPendiente, salirSinGuardar }
}
