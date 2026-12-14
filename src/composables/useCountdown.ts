import { computed, onMounted, onUnmounted, ref, toValue, type MaybeRefOrGetter } from 'vue'

/**
 * Cuenta regresiva hasta `target` (ISO). Se recalcula contra el reloj en cada
 * tic, así que no se desfasa si la pestaña estuvo dormida.
 */
export function useCountdown(target: MaybeRefOrGetter<string | null | undefined>) {
  const now = ref(Date.now())
  let timer: ReturnType<typeof setInterval> | null = null

  onMounted(() => {
    timer = setInterval(() => (now.value = Date.now()), 1000)
  })
  onUnmounted(() => {
    if (timer) clearInterval(timer)
  })

  const restante = computed(() => {
    const t = toValue(target)
    if (!t) return null
    return Math.max(0, new Date(t).getTime() - now.value)
  })

  const partes = computed(() => {
    const ms = restante.value ?? 0
    const s = Math.floor(ms / 1000)
    return {
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    }
  })

  const ended = computed(() => restante.value === 0)

  // Para lectores de pantalla: cambia una vez por minuto, no cada segundo.
  const anuncio = computed(() => {
    if (restante.value === null) return ''
    if (ended.value) return 'El sorteo ya empezó'
    const { days, hours, minutes } = partes.value
    return `Faltan ${days} días, ${hours} horas y ${minutes} minutos para el sorteo`
  })

  return { partes, ended, anuncio }
}
