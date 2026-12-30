import { useState, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import Swal from 'sweetalert2'
import { AppDispatch } from '@/store'
import { DescargarReporteExcelPersonas, PersonasActivasMesReport } from '@/Service/tab/Persona'
import{descargarReporteDesdeApi, extraerRutaExcel} from '@/utils/downloadUtils'
import { usePermissions } from '@/hooks/auth/usePermissions'
import {
  setReporteActivo,
  PersonaReporteItem,
} from '@/slices/reporteSlice'

export type { PersonaReporteItem }

export const useReportActivosMesDia = () => {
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
  const canGenerarUsuariosActivosMesDia = canDoAction('btn_generar_usuarios_activos_mes_dia')
  const canDescargarUsuariosActivosMesDia = canDoAction('btn_descargar_usuarios_activos_mes_dia')

  const handleGetActivasMes = useCallback(async () => {
    if (!canGenerarUsuariosActivosMesDia) {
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
        title: 'Campo requerido',
        text:
          modoFecha === 'month'
            ? 'Por favor, seleccione un mes y año para consultar el reporte.'
            : 'Por favor, seleccione una fecha para consultar el reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setIsLoading(true)

    const tienePermiso = await verificarAccionEnServidor('btn_generar_usuarios_activos_mes_dia')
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

      const data = await PersonasActivasMesReport(params)
      const rawList = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []
      const personasFiltradas = rawList
        .filter((item: PersonaReporteItem) => item.ESTADOINSCRIPCION_PERSONA !== 1)
        .sort((a: PersonaReporteItem, b: PersonaReporteItem) => (a.EDAD_PERSONA || 0) - (b.EDAD_PERSONA || 0))

      const rutaExcel: string | null = extraerRutaExcel(data)

      setUsuarios(personasFiltradas)
      setExcelLink(rutaExcel)
      setHaBuscado(true)

      dispatch(
        setReporteActivo({
          tipoReporte: 'usuarios_activos_mes_dia',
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
          title: 'Sin usuarios activos',
          text: 'No se encontraron usuarios activos registrados en la fecha seleccionada.',
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      }
    } catch (error: any) {
      setHaBuscado(true)
      console.error('Error al obtener los usuarios activos por mes y día:', error)
      setUsuarios([])
      setExcelLink(null)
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
          title: 'Sin usuarios activos',
          text: 'No se encontraron usuarios activos registrados en la fecha seleccionada.',
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error al consultar',
          text: 'Hubo un problema al consultar los usuarios activos. Por favor, inténtelo de nuevo más tarde.',
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Entendido',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [diaRegistro, mesRegistro, anoRegistro, canGenerarUsuariosActivosMesDia, verificarAccionEnServidor])

  const handleDescargarExcel = useCallback(async () => {
    if (!canDescargarUsuariosActivosMesDia) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const tienePermiso = await verificarAccionEnServidor('btn_descargar_usuarios_activos_mes_dia')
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

    if (excelLink) {
      await descargarReporteDesdeApi(DescargarReporteExcelPersonas, excelLink)
    }

  }, [canDescargarUsuariosActivosMesDia, excelLink, verificarAccionEnServidor])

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
    handleGetActivasMes,
    handleDescargarExcel,
    handleReset,
    canGenerarUsuariosActivosMesDia,
    canDescargarUsuariosActivosMesDia,
    verificarAccionEnServidor,
  }
}

export default useReportActivosMesDia
export const useReporteUsuariosActivosMesDia = useReportActivosMesDia
