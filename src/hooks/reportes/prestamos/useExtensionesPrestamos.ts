import { useState, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import Swal from 'sweetalert2'
import { AppDispatch } from '@/store'
import {
  DescargarReporteExcelPrestamos,
  ExtensionesPrestamos,
} from '@/Service/rco/Prestamos'
import { descargarReporteDesdeApi, extraerRutaExcel } from '@/utils/downloadUtils'
import { usePermissions } from '@/hooks/auth/usePermissions'
import {
  setReporteActivo,
  ExtensionAnualItem,
  ExtensionesTotales,
  ExtensionesMetodologia,
} from '@/slices/reporteSlice'

export type { ExtensionAnualItem, ExtensionesTotales, ExtensionesMetodologia }

export const useExtensionesPrestamos = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [anioDesde, setAnioDesde] = useState<string>('')
  const [anioHasta, setAnioHasta] = useState<string>('')
  const [extensiones, setExtensiones] = useState<ExtensionAnualItem[]>([])
  const [totales, setTotales] = useState<ExtensionesTotales | null>(null)
  const [metodologia, setMetodologia] = useState<ExtensionesMetodologia | null>(null)
  const [excelLink, setExcelLink] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [haBuscado, setHaBuscado] = useState<boolean>(false)

  const { canDoAction, verificarAccionEnServidor } = usePermissions()
  const canGenerarExtensiones = canDoAction('btn_generar_extension_prestamo')
  const canDescargarExtensiones = canDoAction('btn_descargar_extension_prestamo')

  const handleGetExtensiones = useCallback(async () => {
    if (!canGenerarExtensiones) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para generar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    if (!anioDesde || !anioHasta) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos requeridos',
        text: 'Por favor, seleccione el año desde y el año hasta.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    if (Number(anioDesde) > Number(anioHasta)) {
      Swal.fire({
        icon: 'warning',
        title: 'Rango inválido',
        text: 'El año desde no puede ser mayor que el año hasta.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setIsLoading(true)

    const tienePermiso = await verificarAccionEnServidor('btn_generar_extension_prestamo')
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

    setExtensiones([])
    setTotales(null)
    setMetodologia(null)
    setExcelLink(null)

    try {
      const data = await ExtensionesPrestamos({ anioDesde, anioHasta })
      const rawList: ExtensionAnualItem[] = Array.isArray(data?.data) ? data.data : []

      const rutaExcel: string | null = extraerRutaExcel(data)

      setExtensiones(rawList)
      setTotales(data?.totales || null)
      setMetodologia(data?.metodologia || null)
      setExcelLink(rutaExcel)
      setHaBuscado(true)

      dispatch(
        setReporteActivo({
          tipoReporte: 'prestamos_extensiones',
          archivoDescarga: rutaExcel,
          total: rawList.length,
          filtros: { anioDesde, anioHasta },
        }),
      )

      if (rawList.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Sin registros encontrados',
          text: `No se encontraron datos de extensiones entre ${anioDesde} y ${anioHasta}.`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      }
    } catch (error: any) {
      setHaBuscado(true)
      console.error('Error al obtener reporte de extensiones de préstamos:', error)
      setExtensiones([])
      setTotales(null)
      setMetodologia(null)
      setExcelLink(null)

      const respData = error?.response?.data
      const errStr = typeof respData === 'string' ? respData : JSON.stringify(respData || '')
      const errorMsg = error?.response?.data?.message || error?.message || ''
      const isNotFound =
        error?.response?.status === 404 ||
        (error?.response?.status === 500 &&
          (errStr.includes('toArray() on null') || errStr.includes('PersonasExport'))) ||
        errorMsg.toLowerCase().includes('no existe') ||
        errorMsg.toLowerCase().includes('no se encontr') ||
        errorMsg.toLowerCase().includes('sin registros') ||
        errStr.toLowerCase().includes('no existe') ||
        errStr.toLowerCase().includes('no se encontr')

      if (isNotFound) {
        Swal.fire({
          icon: 'info',
          title: 'Sin registros encontrados',
          text: `No se encontraron datos de extensiones entre ${anioDesde} y ${anioHasta}.`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error al consultar',
          text: 'Hubo un problema al consultar el reporte de extensiones. Por favor, inténtelo de nuevo más tarde.',
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Entendido',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [anioDesde, anioHasta, canGenerarExtensiones, dispatch, verificarAccionEnServidor])

  const handleDescargarExcel = useCallback(async () => {
    if (!canDescargarExtensiones) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const tienePermiso = await verificarAccionEnServidor('btn_descargar_extension_prestamo')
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

    if (!excelLink) {
      Swal.fire({
        icon: 'warning',
        title: 'No disponible',
        text: 'Primero debes generar el reporte para poder descargarlo.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    await descargarReporteDesdeApi(DescargarReporteExcelPrestamos, excelLink)
  }, [canDescargarExtensiones, excelLink, verificarAccionEnServidor])

  const handleReset = useCallback(() => {
    setAnioDesde('')
    setAnioHasta('')
    setExtensiones([])
    setTotales(null)
    setMetodologia(null)
    setExcelLink(null)
    setHaBuscado(false)
  }, [])

  return {
    anioDesde,
    setAnioDesde,
    anioHasta,
    setAnioHasta,
    extensiones,
    totales,
    metodologia,
    excelLink,
    isLoading,
    haBuscado,
    handleGetExtensiones,
    handleDescargarExcel,
    handleReset,
    canGenerarExtensiones,
    canDescargarExtensiones,
  }
}

export default useExtensionesPrestamos
