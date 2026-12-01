import { ElementType, JSX } from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBook,
  cilLibraryBuilding,
  cilPencil,
  cilPeople,
  cilPuzzle,
  cilSpeedometer,
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react-pro'
import { PATHS} from '@/routes'

export type Badge = {
  color: string
  text: string
}

export type NavItem = {
  badge?: Badge
  component: string | ElementType
  href?: string
  icon?: string | JSX.Element
  items?: NavItem[]
  name: string | JSX.Element
  to?: string
  permission?: string
  roles?: string[]
}



export const MENU_PATHS = {
ADMINISTRACION_MENU_PATH :'/administracion',
USUARIOS_MENU_PATH : '/usuarios',
BILBIOTECA_MENU_PATH : '/biblioteca',
LIBRO_MENU_PATH : '/libro',
REPORTE_MENU_PATH : '/reportes',
} as const


const _nav: NavItem[] = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: PATHS.DASHBOARD_PATH,
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" style={{ color: 'white' }} />,
  },
  {
    component: CNavTitle,
    name: 'ADMINISTRACIÓN',
  },
  {
    component: CNavGroup,
    name: 'Administración',
    to: MENU_PATHS.ADMINISTRACION_MENU_PATH,
    icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" style={{color:'white'
    }}/>,
    items: [
      {
        component: CNavItem,
        name: 'Usuarios',
        to: PATHS.ADMINISTRACION_USUARIOS_PATH,
      },
      {
        component: CNavItem,
        name: 'Permisos y Roles',
        to: PATHS.ADMINISTRACION_PERMISOS_ROLES_PATH,
      },
    ],
  },
  {
    component: CNavTitle,
    name: 'ADMINISTRACION USUARIOS',
  },
  {
    component: CNavGroup,
    name: 'Gestion de Usuarios',
    to: MENU_PATHS.USUARIOS_MENU_PATH,
    icon: <CIcon icon={cilPeople} customClassName="nav-icon" style={{color:'white'}}/>,
    items: [
      {
        component: CNavItem,
        name: 'Registrados',
        to: PATHS.USUARIOS_REGISTRADOS_PATH,
      },
      {
        component: CNavItem,
        name: 'Renovaciones y Nuevos',
        to: PATHS.USUARIOS_RENOVACIONES_PATH,
      },
    ],
  },
  {
    component: CNavTitle,
    name: 'BIBLIOTECA',
  },
  {
    component: CNavGroup,
    name: 'Biblioteca',
    to: MENU_PATHS.BILBIOTECA_MENU_PATH,
    icon: <CIcon icon={cilLibraryBuilding} customClassName="nav-icon" style={{color:"white"}}/>,
    items: [
      {
        component: CNavItem,
        name: 'Inventario',
        to: PATHS.BIBLIOTECA_INVENTARIO_PATH,
      },
      {
        component: CNavItem,
        name: 'Préstamos y Devolucion',
        to: PATHS.BIBLIOTECA_PRESTAMOS_PATH,
      },
      {
        component: CNavItem,
        name: 'Sancionados',
        to: PATHS.BIBLIOTECA_SANCIONADOS_PATH,
      },
      {
        component: CNavGroup,
        name: 'Detalles de Libros',
        to: MENU_PATHS.LIBRO_MENU_PATH,
        icon: <CIcon icon={cilBook} customClassName="nav-icon" style={{color:'white'}}/>,
        items: [
          {
            component: CNavItem,
            name: 'Categorías',
            to: PATHS.LIBRO_CATEGORIAS_PATH,
          },
          {
            component: CNavItem,
            name: 'Editoriales',
            to: PATHS.LIBRO_EDITORIALES_PATH,
          },
          {
            component: CNavItem,
            name: 'Proveedores',
            to: PATHS.LIBRO_PROVEEDORES_PATH,
          },
          {
            component: CNavItem,
            name: 'Autores',
            to: PATHS.LIBRO_AUTORES_PATH,
          },
          {
            component: CNavItem,
            name: 'Géneros',
            to: PATHS.LIBRO_GENEROS_PATH,
          },
        ],
      },
    ],
  },
  {
    component: CNavTitle,
    name: 'REPORTES',
  },
  {
    component: CNavGroup,
    name: 'Reportes',
    to: MENU_PATHS.REPORTE_MENU_PATH,
    icon: <CIcon icon={cilPencil} customClassName="nav-icon" style={{color:'white'}}/>,
    items: [
      {
        component: CNavItem,
        name: 'Reporte de Usuarios',
        to: PATHS.REPORTE_USUARIOS_PATH,
      },
      {
        component: CNavItem,
        name: 'Reporte de Préstamos',
        to: PATHS.REPORTE_PRESTAMOS_PATH,
      },
      {
        component: CNavItem,
        name: 'Reporte de Inventario',
        to: PATHS.REPORTE_INVENTARIO_PATH,
      },
      {
        component: CNavItem,
        name: 'Reporte de Tejuelos',
        to: PATHS.REPORTE_TEJUELOS_PATH,
      },
    ],
  },
]

export default _nav
