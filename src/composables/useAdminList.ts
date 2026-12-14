import { onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { ApiError, Paginated } from '@/types'

/**
 * Lista paginada del panel con búsqueda (con debounce) y filtros, todo
 * sincronizado con la query de la URL: se puede compartir el enlace, recargar
 * o volver atrás sin perder el filtro.
 *
 *   const lista = useAdminList((p) => adminService.orders(p), ['raffle', 'status', 'method'])
 */
export function useAdminList<T>(
  fetcher: (params: Record<string, string>) => Promise<Paginated<T>>,
  claves: string[] = [],
) {
  const route = useRoute()
  const router = useRouter()
  // Durante la transición de salida la ruta ya cambió: no hay que tocar la query ajena.
  const nombre = route.name
  const aqui = () => route.name === nombre
  const leer = (k: string) => (typeof route.query[k] === 'string' ? (route.query[k] as string) : '')

  const filtros = reactive<Record<string, string>>(Object.fromEntries(claves.map((k) => [k, leer(k)])))
  const q = ref(leer('q'))
  const page = ref(Number(leer('page')) || 1)
  const data = ref<Paginated<T> | null>(null)
  const cargando = ref(true)
  const error = ref('')

  // Solo la última petición pinta: evita que una respuesta lenta pise a la nueva.
  let ultima = 0
  async function cargar() {
    const id = ++ultima
    cargando.value = true
    error.value = ''
    try {
      const r = await fetcher(query())
      if (id === ultima) data.value = r
    } catch (e) {
      if (id === ultima) error.value = (e as ApiError).message || 'No se pudo cargar la lista'
    } finally {
      if (id === ultima) cargando.value = false
    }
  }

  function query(): Record<string, string> {
    const todo: Record<string, string> = { ...filtros, q: q.value.trim(), page: page.value > 1 ? String(page.value) : '' }
    return Object.fromEntries(Object.entries(todo).filter(([, v]) => v))
  }

  function sincronizar() {
    if (!aqui()) return
    router.replace({ query: query() })
    cargar()
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(q, () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      page.value = 1
      sincronizar()
    }, 350)
  })

  watch(
    () => ({ ...filtros }),
    () => {
      page.value = 1
      sincronizar()
    },
  )

  // Si la URL cambia desde fuera (sidebar, enlace del resumen), la lista la sigue.
  watch(
    () => route.query,
    () => {
      if (!aqui()) return
      const actual = JSON.stringify(query())
      claves.forEach((k) => filtros[k] !== leer(k) && (filtros[k] = leer(k)))
      if (q.value !== leer('q')) q.value = leer('q')
      page.value = Number(leer('page')) || 1
      if (JSON.stringify(query()) !== actual) cargar()
    },
  )

  function irA(p: number) {
    page.value = p
    sincronizar()
  }

  onMounted(cargar)
  onUnmounted(() => clearTimeout(timer))

  return { filtros, q, page, data, cargando, error, cargar, irA }
}
