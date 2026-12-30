import { useState, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import Swal from 'sweetalert2'
import { AppDispatch } from '@/store'
import {
  DescargarReporteExcelPersonas,
  PersonasSancionadasReport,
} from '@/Service/tab/Persona'
import { descargarReporteDesdeApi, extraerRutaExcel } from '@/utils/downloadUtils'
import { sanitizarHistorialSanciones } from '@/utils/sancionUtils'
import { usePermissions } from '@/hooks/auth/usePermissions'
import {
  setReporteActivo,
  PersonaReporteItem,
} from '@/slices/reporteSlice'

export type { PersonaReporteItem }

export const useReporteSancionadas = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [usuarios, setUsuarios] = useState<PersonaReporteItem[]>([])
  const [excelLink, setExcelLink] = useState<string | null>(null)
  const [anoRegistro, setAnoRegistro] = useState<string>('')
  const [totalPersonas, setTotalPersonas] = useState<number>(0)
  const [totalSanciones, setTotalSanciones] = useState<number>(0)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [haBuscado, setHaBuscado] = useState<boolean>(false)

  const { canDoAction, verificarAccionEnServidor } = usePermissions()
  const canGenerarSancionadas = canDoAction('btn_generar_usuarios_sancionados')
  const canDescargarSancionadas = canDoAction('btn_descargar_usuarios_sancionados')
  const canVerHistorialSancionadas = canDoAction('btn_ver_historial_usuarios_sancionados')

  const handleGetSancionadas = useCallback(async () => {
    if (!canGenerarSancionadas) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para generar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const anio = (anoRegistro || '').trim()
    if (!anio) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'Por favor, seleccione el año para consultar el reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setIsLoading(true)

    const tienePermiso = await verificarAccionEnServidor('btn_generar_usuarios_sancionados')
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
    setTotalSanciones(0)

    try {
      const data = await PersonasSancionadasReport({ anoRegistro: anio })
      const rawList = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []

      const normalizados: PersonaReporteItem[] = rawList
        .map((item: any) => {
          const historial = sanitizarHistorialSanciones(
            Array.isArray(item.SANCIONES) ? item.SANCIONES : [],
          )
          return {
            ...item,
            NUM_SANCIONES: Number(item.NUM_SANCIONES ?? historial.length) || 0,
            SANCIONES_SANITIZADAS: historial,
          }
        })
        .sort(
          (a: PersonaReporteItem, b: PersonaReporteItem) =>
            (Number(b.NUM_SANCIONES) || 0) - (Number(a.NUM_SANCIONES) || 0),
        )

      const tPersonas = Number(data?.total_personas ?? data?.total ?? normalizados.length) || 0
      const tSanciones =
        Number(
          data?.total_sanciones ??
            normalizados.reduce((acc, u) => acc + (Number(u.NUM_SANCIONES) || 0), 0),
        ) || 0

      const rutaExcel: string | null = extraerRutaExcel(data)

      setUsuarios(normalizados)
      setTotalPersonas(tPersonas)
      setTotalSanciones(tSanciones)
      setExcelLink(rutaExcel)
      setHaBuscado(true)

      dispatch(
        setReporteActivo({
          tipoReporte: 'usuarios_sancionados',
          archivoDescarga: rutaExcel,
          total: normalizados.length,
          filtros: { anoRegistro: anio },
        }),
      )

      if (normalizados.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Sin usuarios sancionados',
          text: `No se encontraron usuarios sancionados registrados en el año ${anio}.`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      }
    } catch (error: any) {
      setHaBuscado(true)
      console.error('Error al obtener usuarios sancionados:', error)
      setUsuarios([])
      setExcelLink(null)
      setTotalPersonas(0)
      setTotalSanciones(0)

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
          title: 'Sin usuarios sancionados',
          text: `No se encontraron usuarios sancionados registrados en el año ${anio}.`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error al consultar',
          text: 'Hubo un problema al consultar los usuarios sancionados. Por favor, inténtelo de nuevo más tarde.',
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Entendido',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [anoRegistro, canGenerarSancionadas, dispatch, verificarAccionEnServidor])

  const handleDescargarExcel = useCallback(async () => {
    if (!canDescargarSancionadas) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const tienePermiso = await verificarAccionEnServidor('btn_descargar_usuarios_sancionados')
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
  }, [canDescargarSancionadas, excelLink, verificarAccionEnServidor])

  const handleReset = useCallback(() => {
    setAnoRegistro('')
    setUsuarios([])
    setExcelLink(null)
    setTotalPersonas(0)
    setTotalSanciones(0)
    setHaBuscado(false)
  }, [])

  return {
    anoRegistro,
    setAnoRegistro,
    usuarios,
    excelLink,
    totalPersonas,
    totalSanciones,
    isLoading,
    haBuscado,
    handleGetSancionadas,
    handleDescargarExcel,
    handleReset,
    canGenerarSancionadas,
    canDescargarSancionadas,
    canVerHistorialSancionadas,
  }
}

export default useReporteSancionadas
