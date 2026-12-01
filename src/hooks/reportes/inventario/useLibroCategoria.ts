import { useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Swal from 'sweetalert2'
import { RootState, AppDispatch } from '@/store'
import { librosPorCategoria } from '@/Service/rco/Libros'
import { CatLibros } from '@/Service/rco/CatLib'
import { usePaginatedCatalogo } from '@/hooks/rco-libros/usePaginatedCatalogo'
import { VITE_SERVER_URL_REPORT } from '@/utils/imageUtils'
import{descargarArchivo} from '@/utils/downloadUtils'
import { usePermissions } from '@/hooks/auth/usePermissions'
import {
  setReporteActivo,
  limpiarReporte,
  LibroInventarioItem,
  CategoriaOption,
} from '@/slices/reporteSlice'

export { VITE_SERVER_URL_REPORT, descargarArchivo }
export type { LibroInventarioItem, CategoriaOption }

const mapCategoriaOption = (cat: any): CategoriaOption => ({
  label: cat.NOMBRE_CATEGORIA,
  value: cat.ID_CATEGORIA,
})

export const useReporteLibrosCategoria = () => {
  const dispatch = useDispatch<AppDispatch>()
  const reporteState = useSelector((state: RootState) => state.reportes)

  const {
    options: categorias,
    loading: categoriasLoading,
    pagination: categoriasPagination,
  } = usePaginatedCatalogo(CatLibros, mapCategoriaOption, true)
  const [selectedValue, setSelectedValue] = useState<CategoriaOption | null>(null)
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [libros, setLibros] = useState<LibroInventarioItem[]>([])
  const [excelLink, setExcelLink] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [haBuscado, setHaBuscado] = useState<boolean>(false)

  const { canDoAction, verificarAccionEnServidor } = usePermissions()
  const canGenerarLibrosCategoria = canDoAction('btn_generar_libros_categoria')
  const canDescargarLibrosCategoria = canDoAction('btn_descargar_libros_categoria')

  const handleGetLibrosCategoria = useCallback(async () => {
    if (!canGenerarLibrosCategoria) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para generar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    if (!selectedValue || !selectedValue.value) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'Por favor, seleccione una categoría.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setIsLoading(true)

    const tienePermiso = await verificarAccionEnServidor('btn_generar_libros_categoria')
    if (!tienePermiso) {
      setIsLoading(false)
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para generar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setLibros([])
    setExcelLink(null)
    dispatch(limpiarReporte())

    try {
      const params = {
        generoId: selectedValue.value,
      }
      const data = await librosPorCategoria(params)
      const rawData: LibroInventarioItem[] = Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.libros)
          ? data.libros
          : Array.isArray(data)
            ? data
            : []
      const ordenados = rawData
        .map((item: any) => ({
          ...item,
          ID_LIBROS: item.ID_LIBROS,
          ISBN_LIBROS: item.ISBN_LIBROS,
          TITULO_LIBROS: item.TITULO_LIBROS,
          CODIGODEBARRAS_LIBROS: item.CODIGODEBARRAS_LIBROS,
          TITULOTEJUELO_LIBROS: item.TITULOTEJUELO_LIBROS,
          AUTORTEJUELO_LIBROS: item.AUTORTEJUELO_LIBROS,
          NOMBRE_AUTOR: item.NOMBRE_AUTOR,
          NOMBRE_CATEGORIA: item.NOMBRE_CATEGORIA,
          NOMBRE_EDITORIAL: item.NOMBRE_EDITORIAL,
          PRECIO_LIBROS: item.PRECIO_LIBROS,
        }))
        .sort((a, b) => Number(a.ID_LIBROS || 0) - Number(b.ID_LIBROS || 0))

      const rutaExcel: string | null = data?.excel?.nombre || data?.excel_path || null

      setLibros(ordenados)
      setExcelLink(rutaExcel)
      setHaBuscado(true)

      dispatch(
        setReporteActivo({
          tipoReporte: 'libros_categoria',
          archivoDescarga: rutaExcel,
          total: ordenados.length,
          filtros: { categoriaId: selectedValue.value, categoriaNombre: selectedValue.label },
        }),
      )

      if (ordenados.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Sin libros encontrados',
          text: `No se encontraron libros para la categoría "${selectedValue.label || ''}".`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      }
    } catch (error: any) {
      setHaBuscado(true)
      console.error('Error al obtener libros por categoría:', error)
      setLibros([])
      setExcelLink(null)
      dispatch(limpiarReporte())
      const respData = error?.response?.data
      const errStr = typeof respData === 'string' ? respData : JSON.stringify(respData || '')
      const errorMsg = error?.response?.data?.message || error?.message || ''
      const isNotFound =
        error?.response?.status === 404 ||
        (error?.response?.status === 500 && (errStr.includes('toArray() on null') || errStr.includes('PersonasExport'))) ||
        errorMsg.toLowerCase().includes('no existe') ||
        errorMsg.toLowerCase().includes('no se encontr') ||
        errorMsg.toLowerCase().includes('sin registros') ||
        errStr.toLowerCase().includes('no existe') ||
        errStr.toLowerCase().includes('no se encontr')

      if (isNotFound) {
        Swal.fire({
          icon: 'info',
          title: 'Sin libros encontrados',
          text: `No se encontraron libros para la categoría "${selectedValue.label || ''}".`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error al consultar',
          text: 'No se pudieron obtener los libros de la categoría seleccionada. Por favor, inténtelo de nuevo más tarde.',
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Entendido',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [canGenerarLibrosCategoria, selectedValue, verificarAccionEnServidor, dispatch])

  const handleDescargarExcel = useCallback(async () => {
    if (!canDescargarLibrosCategoria) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const tienePermiso = await verificarAccionEnServidor('btn_descargar_libros_categoria')
    if (!tienePermiso) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const downloadLink = excelLink || reporteState.archivoDescarga
    if (downloadLink) {
      await descargarArchivo(`${VITE_SERVER_URL_REPORT}/libros/${downloadLink}`)
    }
  }, [canDescargarLibrosCategoria, excelLink, reporteState.archivoDescarga, verificarAccionEnServidor])

  const handleReset = useCallback(() => {
    setSelectedValue(null)
    setSearchTerm('')
    setLibros([])
    setExcelLink(null)
    setHaBuscado(false)
    dispatch(limpiarReporte())
  }, [dispatch])

  return {
    categorias,
    categoriasLoading,
    categoriasPagination,
    selectedValue,
    setSelectedValue,
    searchTerm,
    setSearchTerm,
    libros,
    isLoading,
    excelLink,
    haBuscado,
    handleGetLibrosCategoria,
    handleDescargarExcel,
    handleReset,
    canGenerarLibrosCategoria,
    canDescargarLibrosCategoria,
    verificarAccionEnServidor,
  }
}

export default useReporteLibrosCategoria
