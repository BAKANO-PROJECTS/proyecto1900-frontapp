/**
 * Navegación del panel de administración. Cada módulo nuevo se agrega aquí y en
 * las rutas hijas de /admin en el router.
 */
export interface AdminNavItem {
  label: string
  to: string
  icon: string
}

export const adminNav: Array<{ grupo: string; items: AdminNavItem[] }> = [
  {
    grupo: 'General',
    items: [{ label: 'Resumen', to: '/admin', icon: 'fa-solid fa-chart-simple' }],
  },
  {
    grupo: 'Ventas',
    items: [
      { label: 'Órdenes', to: '/admin/ordenes', icon: 'fa-solid fa-receipt' },
      { label: 'Compradores', to: '/admin/compradores', icon: 'fa-solid fa-users' },
    ],
  },
  {
    grupo: 'Sorteos',
    items: [
      { label: 'Sorteos', to: '/admin/sorteos', icon: 'fa-solid fa-ticket' },
      { label: 'Sortear', to: '/admin/sortear', icon: 'fa-solid fa-dice' },
    ],
  },
]
