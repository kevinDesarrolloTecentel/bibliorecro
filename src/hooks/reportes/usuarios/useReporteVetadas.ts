import { useState, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import Swal from 'sweetalert2'
import { AppDispatch } from '@/store'
import {
  DescargarReporteExcelPersonas,
  PersonasVetadasReport,
} from '@/Service/tab/Persona'
import { descargarReporteDesdeApi, extraerRutaExcel } from '@/utils/downloadUtils'
import { sanitizarHistorialSanciones } from '@/utils/sancionUtils'
import { usePermissions } from '@/hooks/auth/usePermissions'
import {
  setReporteActivo,
  PersonaReporteItem,
} from '@/slices/reporteSlice'

export type { PersonaReporteItem }

export const useReporteVetadas = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [usuarios, setUsuarios] = useState<PersonaReporteItem[]>([])
  const [excelLink, setExcelLink] = useState<string | null>(null)
  const [totalPersonas, setTotalPersonas] = useState<number>(0)
  const [totalVetos, setTotalVetos] = useState<number>(0)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [haBuscado, setHaBuscado] = useState<boolean>(false)

  const { canDoAction, verificarAccionEnServidor } = usePermissions()
  const canGenerarVetadas = canDoAction('btn_generar_usuarios_vetados')
  const canDescargarVetadas = canDoAction('btn_descargar_usuarios_vetados')
  const canVerDetalleVetadas = canDoAction('btn_ver_detalle_usuarios_vetados')

  const handleGetVetadas = useCallback(async () => {
    if (!canGenerarVetadas) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para generar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setIsLoading(true)

    const tienePermiso = await verificarAccionEnServidor('btn_generar_usuarios_vetados')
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

    setUsuarios([])
    setExcelLink(null)
    setTotalPersonas(0)
    setTotalVetos(0)

    try {
      const data = await PersonasVetadasReport()
      const rawList = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []

      const normalizados: PersonaReporteItem[] = rawList.map((item: any) => {
        const historial = sanitizarHistorialSanciones(
          Array.isArray(item.VETOS) ? item.VETOS : [],
        )
        return {
          ...item,
          NUM_VETOS: Number(item.NUM_VETOS ?? historial.length) || 0,
          VETOS_SANITIZADOS: historial,
        }
      })

      const tPersonas = Number(data?.total_personas ?? data?.total ?? normalizados.length) || 0
      const tVetos =
        Number(
          data?.total_vetos ??
            normalizados.reduce((acc, u) => acc + (Number(u.NUM_VETOS) || 0), 0),
        ) || 0

      const rutaExcel: string | null = extraerRutaExcel(data)

      setUsuarios(normalizados)
      setTotalPersonas(tPersonas)
      setTotalVetos(tVetos)
      setExcelLink(rutaExcel)
      setHaBuscado(true)

      dispatch(
        setReporteActivo({
          tipoReporte: 'usuarios_vetados',
          archivoDescarga: rutaExcel,
          total: normalizados.length,
          filtros: {},
        }),
      )

      if (normalizados.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Sin usuarios vetados',
          text: 'No se encontraron usuarios vetados de por vida registrados en el sistema.',
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      }
    } catch (error: any) {
      setHaBuscado(true)
      console.error('Error al obtener usuarios vetados:', error)
      setUsuarios([])
      setExcelLink(null)
      setTotalPersonas(0)
      setTotalVetos(0)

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
          title: 'Sin usuarios vetados',
          text: 'No se encontraron usuarios vetados de por vida registrados en el sistema.',
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error al consultar',
          text: 'Hubo un problema al consultar los usuarios vetados. Por favor, inténtelo de nuevo más tarde.',
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Entendido',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [canGenerarVetadas, dispatch, verificarAccionEnServidor])

  const handleDescargarExcel = useCallback(async () => {
    if (!canDescargarVetadas) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const tienePermiso = await verificarAccionEnServidor('btn_descargar_usuarios_vetados')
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

    await descargarReporteDesdeApi(DescargarReporteExcelPersonas, excelLink)
  }, [canDescargarVetadas, excelLink, verificarAccionEnServidor])

  const handleReset = useCallback(() => {
    setUsuarios([])
    setExcelLink(null)
    setTotalPersonas(0)
    setTotalVetos(0)
    setHaBuscado(false)
  }, [])

  return {
    usuarios,
    excelLink,
    totalPersonas,
    totalVetos,
    isLoading,
    haBuscado,
    handleGetVetadas,
    handleDescargarExcel,
    handleReset,
    canGenerarVetadas,
    canDescargarVetadas,
    canVerDetalleVetadas,
  }
}

export default useReporteVetadas
