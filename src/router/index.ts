import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { site } from '@/config/site'

const admin = (path: string, name: string, file: string, title: string): RouteRecordRaw => ({
  path,
  name,
  component: () => import(`@/views/admin/${file}.vue`),
  meta: { title },
})

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: site.name },
  },
  {
    path: '/bases',
    name: 'Rules',
    component: () => import('@/views/RulesView.vue'),
    meta: { title: 'Bases del sorteo' },
  },
  {
    path: '/orden/:code',
    name: 'Order',
    component: () => import('@/views/OrderView.vue'),
    meta: { title: 'Tu orden' },
  },
  {
    path: '/pago/respuesta',
    name: 'PaymentResponse',
    component: () => import('@/views/PaymentResponseView.vue'),
    meta: { title: 'Confirmando tu pago' },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: 'Ingresar', guestOnly: true },
  },
  // Panel de administración: todo vive dentro de AdminLayout (sidebar + barra superior).
  {
    path: '/admin',
    component: () => import('@/layout/admin/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true, layout: 'admin' },
    children: [
      admin('', 'AdminDashboard', 'AdminDashboardView', 'Resumen'),
      admin('sorteos', 'AdminRaffles', 'AdminRafflesView', 'Sorteos'),
      admin('sorteos/nuevo', 'AdminRaffleNew', 'AdminRaffleEditView', 'Nuevo sorteo'),
      admin('sorteos/:id', 'AdminRaffleEdit', 'AdminRaffleEditView', 'Editar sorteo'),
      admin('sorteos/:id/boletos', 'AdminTickets', 'AdminTicketsView', 'Boletos'),
      admin('ordenes', 'AdminOrders', 'AdminOrdersView', 'Órdenes'),
      admin('compradores', 'AdminBuyers', 'AdminBuyersView', 'Compradores'),
      admin('sortear', 'AdminDraw', 'AdminDrawView', 'Sortear'),
    ],
  },
  // Muestrario de componentes: solo en desarrollo, no llega al build de producción.
  ...(import.meta.env.DEV
    ? [{ path: '/ui', name: 'UiKit', component: () => import('@/views/UiKitView.vue'), meta: { title: 'Componentes' } }]
    : []),
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Página no encontrada' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Con "atrás" el navegador devuelve la posición guardada; con un hash se
  // baja a la sección (dejando sitio al header fijo); si no, arriba.
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 72 }
    return { left: 0, top: 0 }
  },
})
})

router.beforeEach(async (to) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth || to.meta.requiresAdmin || to.meta.guestOnly) {
    // La sesión se verifica contra el API una sola vez por carga.
    await userStore.restore()
  }

  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    return { name: 'Login', query: { next: to.fullPath }, replace: true }
  }

  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    return { name: 'Home', replace: true }
  }

  if (to.meta.guestOnly && userStore.isAuthenticated) {
    return { name: 'AdminDashboard', replace: true }
  }
})

router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title && title !== site.name ? `${title} — ${site.name}` : site.name
})

export default router
