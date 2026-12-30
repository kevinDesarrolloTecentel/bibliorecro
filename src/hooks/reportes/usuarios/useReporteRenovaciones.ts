import { useState, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import Swal from 'sweetalert2'
import { AppDispatch } from '@/store'
import { DescargarReporteExcelPersonas, PersonasRenovacionesReport } from '@/Service/tab/Persona'
import{descargarReporteDesdeApi, extraerRutaExcel} from '@/utils/downloadUtils'
import { usePermissions } from '@/hooks/auth/usePermissions'
import {
  setReporteActivo,
  PersonaReporteItem,
} from '@/slices/reporteSlice'

export type { PersonaReporteItem }

export const normalizarRenovacion = (item: any): PersonaReporteItem => {
  if (!item) return {}
  const persona = item.PERSONA || {}
  const renovacion = item.RENOVACIONES?.[0] || {}

  return {
    ...persona,
    ...item,
    FECHAINICIO_RENOVACIONES: renovacion.FECHAINICIO_RENOVACIONES,
    FECHAFIN_RENOVACIONES: renovacion.FECHAFIN_RENOVACIONES,
    COSTO_RENOVACIONES: renovacion.COSTO_RENOVACIONES,
    ESTADO_RENOVACIONES: renovacion.ESTADO_RENOVACIONES,
    FECHAINICIO_INSCRIPCION: renovacion.FECHAINICIO_RENOVACIONES,
    FECHAFIN_INSCRIPCION: renovacion.FECHAFIN_RENOVACIONES,
    COSTO_INSCRIPCION: renovacion.COSTO_RENOVACIONES,
    ESTADO_INSCRIPCION: renovacion.ESTADO_RENOVACIONES,
  }
}

export const useReporteRenovaciones = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [usuarios, setUsuarios] = useState<PersonaReporteItem[]>([])
  const [excelLink, setExcelLink] = useState<string | null>(null)
  const [modoFecha, setModoFecha] = useState<'day' | 'month'>('day')
  const [diaRegistro, setDiaRegistro] = useState<string>('')
  const [mesRegistro, setMesRegistro] = useState<string>('')
  const [anoRegistro, setAnoRegistro] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [haBuscado, setHaBuscado] = useState<boolean>(false)

  const handleCambiarModoFecha = useCallback(
    (nuevoModo: 'day' | 'month') => {
      setModoFecha(nuevoModo)
      if (nuevoModo === 'month') {
        setDiaRegistro('')
      }
      setUsuarios([])
      setExcelLink(null)
      setHaBuscado(false)
    },
    [],
  )

  const { canDoAction, verificarAccionEnServidor } = usePermissions()
  const canGenerarRenovacionesUsuario = canDoAction('btn_generar_renovaciones_usuario')
  const canDescargarRenovacionesUsuario = canDoAction('btn_descargar_renovaciones_usuario')

  const handleGetRenovaciones = useCallback(async () => {
    if (!canGenerarRenovacionesUsuario) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para generar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    if (!mesRegistro || !anoRegistro || (modoFecha === 'day' && !diaRegistro)) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos requeridos',
        text:
          modoFecha === 'month'
            ? 'Por favor, seleccione un mes y año para consultar el reporte.'
            : 'Por favor, ingrese el día, mes y año para consultar el reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setIsLoading(true)

    const tienePermiso = await verificarAccionEnServidor('btn_generar_renovaciones_usuario')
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

    try {
      const params: Record<string, any> = {
        mesRegistro,
        anoRegistro,
        ...(modoFecha === 'day' && diaRegistro ? { diaRegistro } : {}),
      }

      const data = await PersonasRenovacionesReport(params)
      const rawList = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []

      const normalizados = rawList.map(normalizarRenovacion)

      const personasFiltradas = normalizados
        .filter((item: PersonaReporteItem) => item.ESTADO_RENOVACIONES === undefined || item.ESTADO_RENOVACIONES === 1 || item.tipo_usuario === 'Renovacion')
        .sort((a: PersonaReporteItem, b: PersonaReporteItem) => (Number(a.EDAD_PERSONA) || 0) - (Number(b.EDAD_PERSONA) || 0))

      const rutaExcel: string | null = extraerRutaExcel(data)

      setUsuarios(personasFiltradas)
      setExcelLink(rutaExcel)
      setHaBuscado(true)

      dispatch(
        setReporteActivo({
          tipoReporte: 'usuarios_renovaciones',
          archivoDescarga: rutaExcel,
          total: personasFiltradas.length,
          filtros: {
            mesRegistro,
            anoRegistro,
            ...(modoFecha === 'day' && diaRegistro ? { diaRegistro } : {}),
          },
        }),
      )

      if (personasFiltradas.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Sin renovaciones encontradas',
          text: `No se encontraron renovaciones de usuarios registradas en la fecha seleccionada.`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      }
    } catch (error: any) {
      setHaBuscado(true)
      console.error('Error al obtener renovaciones de usuarios:', error)
      setUsuarios([])
      setExcelLink(null)
      const respData = error?.response?.data
      const errStr = typeof respData === 'string' ? respData : JSON.stringify(respData || '')
      const errorMsg = error?.response?.data?.message || error?.message || ''

      const isZeroResultsError =
        error?.response?.status === 404 ||
        (error?.response?.status === 500 &&
          ((typeof respData === 'string' && (respData.includes('PersonasExport') || respData.includes('toArray() on null'))) ||
            (errorMsg && errorMsg.includes('toArray() on null')))) ||
        errorMsg.toLowerCase().includes('no existe') ||
        errorMsg.toLowerCase().includes('no se encontr') ||
        errorMsg.toLowerCase().includes('sin registros') ||
        errStr.toLowerCase().includes('no existe') ||
        errStr.toLowerCase().includes('no se encontr')

      if (isZeroResultsError) {
        Swal.fire({
          icon: 'info',
          title: 'Sin renovaciones encontradas',
          text: `No se encontraron renovaciones de usuarios registradas en la fecha seleccionada.`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error al consultar',
          text: error?.response?.data?.message || 'Hubo un problema al obtener las renovaciones de usuarios.',
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Entendido',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [diaRegistro, mesRegistro, anoRegistro, canGenerarRenovacionesUsuario, verificarAccionEnServidor])

  const handleDescargarExcel = useCallback(async () => {
    if (!canDescargarRenovacionesUsuario) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const tienePermiso = await verificarAccionEnServidor('btn_descargar_renovaciones_usuario')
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

    if (excelLink){
      await descargarReporteDesdeApi(DescargarReporteExcelPersonas, excelLink)
    }


  }, [canDescargarRenovacionesUsuario, excelLink, verificarAccionEnServidor])

  const handleReset = useCallback(() => {
    setDiaRegistro('')
    setMesRegistro('')
    setAnoRegistro('')
    setUsuarios([])
    setExcelLink(null)
    setHaBuscado(false)
  }, [])

  return {
    modoFecha,
    handleCambiarModoFecha,
    diaRegistro,
    setDiaRegistro,
    mesRegistro,
    setMesRegistro,
    anoRegistro,
    setAnoRegistro,
    usuarios,
    isLoading,
    excelLink,
    haBuscado,
    handleGetRenovaciones,
    handleDescargarExcel,
    handleReset,
    canGenerarRenovacionesUsuario,
    canDescargarRenovacionesUsuario,
    verificarAccionEnServidor,
  }
}

export default useReporteRenovaciones
