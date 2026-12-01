import React, { LazyExoticComponent, FC, ReactNode, ComponentType } from 'react'
import { normalizePath } from '@/hooks/auth/usePermissions'

export type Route = {
  element?: LazyExoticComponent<FC> | ComponentType<any>
  exact?: boolean
  name?: ReactNode
  path?: string
  auth?: boolean
  permission?: string
  roles?: string[]
  routes?: Route[]
}

//Dashboard
const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))

//Perfil
const Profile = React.lazy(() => import('./views/pages/profile/Profile'))

// Admin
const User = React.lazy(() => import('./views/pages/users/User'))
const PermisosRoles = React.lazy(() => import('./views/pages/roles/Roles'))

// Clientes
const Cliente = React.lazy(() => import('./views/pages/clients/ClienteDs'))
const Renovate = React.lazy(() => import('./views/pages/clients/Renovate'))

// Libros
const Inventary = React.lazy(() => import('./views/pages/books/Inventary_bk'))
const Loands = React.lazy(() => import('./views/pages/books/Loands_bk'))
const BooksRT = React.lazy(() => import('./views/pages/books/Sanctioned_bk'))
const Category = React.lazy(() => import('./views/pages/books/Category_bk'))
const Editorial = React.lazy(() => import('./views/pages/books/Editorial_bk'))
const Supplier = React.lazy(() => import('./views/pages/books/Supplier_bk'))
const Author = React.lazy(() => import('./views/pages/books/Author_bk'))
const Genre = React.lazy(() => import('./views/pages/books/Genre_bk'))

// Reportes
const RP_usu = React.lazy(() => import('./views/pages/reports/Reports_usu'))
const RP_prest = React.lazy(() => import('./views/pages/reports/Reports_loands'))
const RP_in = React.lazy(() => import('./views/pages/reports/Reports_Inventary'))
const RP_tej = React.lazy(() => import('./views/pages/reports/Reports_teju'))


// Exportar Rutas
export const PATHS = {
DASHBOARD_PATH :'/dashboard',
ADMINISTRACION_USUARIOS_PATH : '/administracion/usuarios',
ADMINISTRACION_PERMISOS_ROLES_PATH : '/administracion/permisosyroles',
PERFIL_PATH : '/perfil',
USUARIOS_REGISTRADOS_PATH : '/usuarios/registrados',
USUARIOS_RENOVACIONES_PATH : '/usuarios/renovaciones',
BIBLIOTECA_INVENTARIO_PATH : '/biblioteca/inventario' ,
BIBLIOTECA_PRESTAMOS_PATH : '/biblioteca/prestamos',
BIBLIOTECA_SANCIONADOS_PATH : '/biblioteca/sancionados',
LIBRO_CATEGORIAS_PATH : '/libro/categorias',
LIBRO_EDITORIALES_PATH : '/libro/editoriales',
LIBRO_PROVEEDORES_PATH : '/libro/proveedores',
LIBRO_AUTORES_PATH : '/libro/autores',
LIBRO_GENEROS_PATH : '/libro/generos',
REPORTE_USUARIOS_PATH : '/reportes/usuarios',
REPORTE_PRESTAMOS_PATH : '/reportes/prestamos',
REPORTE_INVENTARIO_PATH : '/reportes/inventario',
REPORTE_TEJUELOS_PATH : '/reportes/tejuelos'

} as const



const routes: Route[] = [
  { path: '/', exact: true, name: 'Inicio' },
  {
    path: PATHS.DASHBOARD_PATH,
    name: 'Dashboard',
    element: Dashboard,
  },

  {
    path: PATHS.ADMINISTRACION_USUARIOS_PATH,
    name: 'Usuarios',
    element: User,
  },
  {
    path: PATHS.ADMINISTRACION_PERMISOS_ROLES_PATH,
    name: 'Permisos y Roles',
    element: PermisosRoles,
  },
  {
    path: PATHS.PERFIL_PATH,
    name: 'Perfil de Usuario',
    element: Profile,
  },

  {
    path: PATHS.USUARIOS_REGISTRADOS_PATH,
    name: 'Registrados',
    element: Cliente,
  },
  {
    path: PATHS.USUARIOS_RENOVACIONES_PATH,
    name: 'Renovaciones y Nuevos',
    element: Renovate,
  },

  {
    path: PATHS.BIBLIOTECA_INVENTARIO_PATH,
    name: 'Inventario',
    element: Inventary,
  },
  {
    path: PATHS.BIBLIOTECA_PRESTAMOS_PATH,
    name: 'Préstamos y Devoluciones',
    element: Loands,
  },
  {
    path: PATHS.BIBLIOTECA_SANCIONADOS_PATH,
    name: 'Sancionados',
    element: BooksRT,
  },
  {
    path: PATHS.LIBRO_CATEGORIAS_PATH,
    name: 'Categorias',
    element: Category,
  },
  {
    path: PATHS.LIBRO_EDITORIALES_PATH,
    name: 'Editoriales',
    element: Editorial,
  },
  {
    path: PATHS.LIBRO_PROVEEDORES_PATH,
    name: 'Proveedores',
    element: Supplier,
  },
  {
    path: PATHS.LIBRO_AUTORES_PATH,
    name: 'Autores',
    element: Author,
  },
  {
    path: PATHS.LIBRO_GENEROS_PATH,
    name: 'Géneros',
    element: Genre,
  },

  {
    path: PATHS.REPORTE_USUARIOS_PATH,
    name: 'Reporte de Usuarios',
    element: RP_usu,
  },
  {
    path: PATHS.REPORTE_PRESTAMOS_PATH,
    name: 'Reporte de Préstamos',
    element: RP_prest,
  },
  {
    path: PATHS.REPORTE_INVENTARIO_PATH,
    name: 'Reporte de Inventario',
    element: RP_in,
  },
  {
    path: PATHS.REPORTE_TEJUELOS_PATH,
    name: 'Reporte de Tejuelos',
    element: RP_tej,
  },
]

export const existingPaths: Set<string> = new Set(
  routes
    .map((r) => (r.path ? normalizePath(r.path) : ''))
    .filter(Boolean),
)

export default routes
