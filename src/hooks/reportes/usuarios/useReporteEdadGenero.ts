import { useState, useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Swal from 'sweetalert2'
import { RootState, AppDispatch } from '@/store'
import { ListarPersonaReport } from '@/Service/tab/Persona'
import { ListarGenero } from '@/Service/tab/Genero'
import { VITE_SERVER_URL_REPORT } from '@/utils/imageUtils'
import{descargarArchivo} from '@/utils/downloadUtils'
import { usePermissions } from '@/hooks/auth/usePermissions'
import {
  setReporteActivo,
  limpiarReporte,
  PersonaReporteItem,
  GeneroOption,
} from '@/slices/reporteSlice'

export { VITE_SERVER_URL_REPORT, descargarArchivo }
export type { PersonaReporteItem, GeneroOption }

export const useReporteUsuariosEdadGenero = () => {
  const dispatch = useDispatch<AppDispatch>()
  const reporteState = useSelector((state: RootState) => state.reportes)

  const [usuarios, setUsuarios] = useState<PersonaReporteItem[]>([])
  const [excelLink, setExcelLink] = useState<string | null>(null)
  const [generos, setGeneros] = useState<GeneroOption[]>([])
  const [generoId, setGeneroId] = useState<string>('')
  const [edadDesde, setEdadDesde] = useState<string>('1')
  const [edadHasta, setEdadHasta] = useState<string>('100')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [haBuscado, setHaBuscado] = useState<boolean>(false)

  const { canDoAction, verificarAccionEnServidor } = usePermissions()
  const canGenerarUsuariosInscritos = canDoAction('btn_generar_usuarios_inscritos')
  const canDescargarUsuariosInscritos = canDoAction('btn_descargar_usuarios_inscritos')

  useEffect(() => {
    ListarGenero()
      .then((data: any) => {
        const raw = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []
        const optionsData: GeneroOption[] = raw
          .filter((g: any) => g.ID_GENERO)
          .map((g: any) => ({
            label: g.NOMBRE_GENERO,
            value: g.ID_GENERO,
          }))
        setGeneros(optionsData)
      })
      .catch((error) => {
        console.error('Error al cargar géneros en reporte:', error)
      })
  }, [])

  const handleGet = useCallback(async () => {
    if (!canGenerarUsuariosInscritos) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para generar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    if (edadDesde === '' || edadHasta === '' || edadDesde === undefined || edadHasta === undefined) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos requeridos',
        text: 'Por favor, ingrese el rango de edad para consultar el reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    if (Number(edadDesde) > Number(edadHasta)) {
      Swal.fire({
        icon: 'warning',
        title: 'Rango de edad inválido',
        text: 'La edad mínima no puede ser mayor que la edad máxima.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setIsLoading(true)

    const tienePermiso = await verificarAccionEnServidor('btn_generar_usuarios_inscritos')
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
    dispatch(limpiarReporte())

    try {
      const params: Record<string, any> = {
        edadDesde,
        edadHasta,
      }
      if (generoId) {
        params.generoId = generoId
      }

      const data = await ListarPersonaReport(params)
      const rawList = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []
      const personasFiltradas: PersonaReporteItem[] = rawList
        .filter((item: PersonaReporteItem) => item.ESTADOINSCRIPCION_PERSONA !== 1)
        .sort((a: PersonaReporteItem, b: PersonaReporteItem) => (a.EDAD_PERSONA || 0) - (b.EDAD_PERSONA || 0))

      const rutaExcel: string | null = data?.excel?.nombre || data?.excel_path || null

      setUsuarios(personasFiltradas)
      setExcelLink(rutaExcel)
      setHaBuscado(true)

      dispatch(
        setReporteActivo({
          tipoReporte: 'usuarios_edad_genero',
          archivoDescarga: rutaExcel,
          total: personasFiltradas.length,
          filtros: { edadDesde, edadHasta, generoId },
        }),
      )

      if (personasFiltradas.length === 0) {
        const generoSeleccionado = generos.find((g) => String(g.value) === String(generoId))?.label
        const detalleFiltro = generoSeleccionado
          ? `con el rango de edad (${edadDesde} a ${edadHasta} años) y género "${generoSeleccionado}".`
          : `con el rango de edad (${edadDesde} a ${edadHasta} años).`

        Swal.fire({
          icon: 'info',
          title: 'Sin usuarios encontrados',
          text: `No se encontraron usuarios registrados ${detalleFiltro}`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      }
    } catch (error: any) {
      setHaBuscado(true)
      console.error('Error al obtener las personas por edad y género:', error)
      setUsuarios([])
      setExcelLink(null)
      dispatch(limpiarReporte())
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
        const generoSeleccionado = generos.find((g) => String(g.value) === String(generoId))?.label
        const detalleFiltro = generoSeleccionado
          ? `con el rango de edad (${edadDesde} a ${edadHasta} años) y género "${generoSeleccionado}".`
          : `con el rango de edad (${edadDesde} a ${edadHasta} años).`

        Swal.fire({
          icon: 'info',
          title: 'Sin usuarios encontrados',
          text: `No se encontraron usuarios registrados ${detalleFiltro}`,
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error al consultar',
          text: error?.response?.data?.message || 'Hubo un problema al obtener los usuarios.',
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Entendido',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [edadDesde, edadHasta, generoId, generos, canGenerarUsuariosInscritos, verificarAccionEnServidor, dispatch])

  const handleDescargarExcel = useCallback(async () => {
    if (!canDescargarUsuariosInscritos) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const tienePermiso = await verificarAccionEnServidor('btn_descargar_usuarios_inscritos')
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
      await descargarArchivo(`${VITE_SERVER_URL_REPORT}/personas/${downloadLink}`)
    }
  }, [canDescargarUsuariosInscritos, excelLink, reporteState.archivoDescarga, verificarAccionEnServidor])

  const handleReset = useCallback(() => {
    setEdadDesde('1')
    setEdadHasta('100')
    setGeneroId('')
    setUsuarios([])
    setExcelLink(null)
    setHaBuscado(false)
    dispatch(limpiarReporte())
  }, [dispatch])

  return {
    generos,
    generoId,
    setGeneroId,
    edadDesde,
    setEdadDesde,
    edadHasta,
    setEdadHasta,
    usuarios,
    isLoading,
    excelLink,
    haBuscado,
    handleGet,
    handleDescargarExcel,
    handleReset,
    canGenerarUsuariosInscritos,
    canDescargarUsuariosInscritos,
    verificarAccionEnServidor,
  }
}

export default useReporteUsuariosEdadGenero
