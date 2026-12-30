import { useState, useCallback, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import Swal from 'sweetalert2'
import { AppDispatch } from '@/store'
import{descargarReporteDesdeApi, extraerRutaExcel} from '@/utils/downloadUtils'
import { DescargarReporteExcelPrestamos, listarPrestamosCedula } from '@/Service/rco/Prestamos'
import { listarTipoIdentificacion } from '@/Service/tab/TipoIdentificacion'
import { TabTipoIdentificacion } from '@/models/tab/tipoIdentificacion.model'
import { usePermissions } from '@/hooks/auth/usePermissions'
import {
  filterAlphanumeric,
  filterOnlyDigits,
  isTipoPasaporte,
  validatePersonaField,
} from '@/utils/validations'
import {
  setReporteActivo,
  PrestamoReporteItem,
} from '@/slices/reporteSlice'

export type { PrestamoReporteItem }

export const useReporteHistorialLibrosUsuario = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [tiposIdentificacion, setTiposIdentificacion] = useState<TabTipoIdentificacion[]>([])
  const [loadingCatalogos, setLoadingCatalogos] = useState<boolean>(false)
  const [tipoIdentificacion, setTipoIdentificacion] = useState<string>('')
  const [cedula, setCedula] = useState<string>('')
  const [libros, setLibros] = useState<PrestamoReporteItem[]>([])
  const [excelLink, setExcelLink] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [haBuscado, setHaBuscado] = useState<boolean>(false)

  useEffect(() => {
    setLoadingCatalogos(true)
    listarTipoIdentificacion()
      .then((res) => {
        const list = (res?.data || res) as TabTipoIdentificacion[]
        if (Array.isArray(list)) {
          setTiposIdentificacion(list)
        }
      })
      .catch((err) => {
        console.error('Error al cargar tipos de identificación en reporte:', err)
      })
      .finally(() => {
        setLoadingCatalogos(false)
      })
  }, [])

  const getDefaultTipoId = useCallback((): string => {
    if (!tiposIdentificacion || tiposIdentificacion.length === 0) return ''
    const cedulaTipo = tiposIdentificacion.find(
      (t) => !isTipoPasaporte(t.ID_TIPOIDENTIFICACION, tiposIdentificacion),
    )
    const chosen = cedulaTipo ?? tiposIdentificacion[0]
    return chosen?.ID_TIPOIDENTIFICACION !== undefined
      ? String(chosen.ID_TIPOIDENTIFICACION)
      : ''
  }, [tiposIdentificacion])

  useEffect(() => {
    if (!tipoIdentificacion && tiposIdentificacion.length > 0) {
      setTipoIdentificacion(getDefaultTipoId())
    }
  }, [tipoIdentificacion, tiposIdentificacion, getDefaultTipoId])

  const esPasaporte = isTipoPasaporte(tipoIdentificacion, tiposIdentificacion)
  const identValidationError = validatePersonaField('IDENTIFICACION_PERSONA', cedula, {
    esPasaporte,
  })
  const isIdentValid = Boolean(tipoIdentificacion) && !identValidationError

  const handleTipoIdentificacionChange = useCallback(
    (value: string) => {
      setTipoIdentificacion(value)
      const nextEsPasaporte = isTipoPasaporte(value, tiposIdentificacion)
      setCedula((prev) =>
        nextEsPasaporte ? filterAlphanumeric(prev, 13) : filterOnlyDigits(prev, 10),
      )
    },
    [tiposIdentificacion],
  )

  const handleIdentificacionChange = useCallback(
    (value: string) => {
      setCedula(esPasaporte ? filterAlphanumeric(value, 13) : filterOnlyDigits(value, 10))
    },
    [esPasaporte],
  )

  const { canDoAction, verificarAccionEnServidor } = usePermissions()
  const canGenerarLibrosUsuario = canDoAction('btn_generar_libros_usuario')
  const canDescargarLibrosUsuarios = canDoAction('btn_descargar_libros_usuarios')

  const handleGetPrestamos = useCallback(async () => {
    if (!canGenerarLibrosUsuario) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para generar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    if (!tipoIdentificacion) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'Debe seleccionar el tipo de identificación.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const cleanCedula = cedula.trim()
    const errorMsg = validatePersonaField('IDENTIFICACION_PERSONA', cleanCedula, {
      esPasaporte,
    })
    if (errorMsg) {
      Swal.fire({
        icon: 'warning',
        title: !cleanCedula
          ? 'Campo requerido'
          : esPasaporte
            ? 'Pasaporte inválido'
            : 'Cédula inválida',
        text: errorMsg,
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    setIsLoading(true)

    const tienePermiso = await verificarAccionEnServidor('btn_generar_libros_usuario')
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

    try {
      const params = {
        cedula: cleanCedula,
      }
      const data = await listarPrestamosCedula(params)

      const rawList: any[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.prestamos)
            ? data.prestamos
            : Array.isArray(data?.libros)
              ? data.libros
              : Array.isArray(data?.data?.prestamos)
                ? data.data.prestamos
                : Array.isArray(data?.data?.libros)
                  ? data.data.libros
                  : Array.isArray(data?.reporte)
                    ? data.reporte
                    : []

      const normalizados: PrestamoReporteItem[] = rawList
        .map((item: any) => {
          const persona = item.persona || item.PERSONA || {}
          const libro = item.libro || item.LIBRO || {}
          const autor = libro.autor || libro.AUTOR || {}

          return {
            ...item,
            ID_PRESTAMO: item.ID_PRESTAMO,
            NOMBRE_PERSONA: item.NOMBRE_PERSONA ?? persona.NOMBRE_PERSONA,
            APELLIDO_PERSONA: item.APELLIDO_PERSONA ?? persona.APELLIDO_PERSONA,
            IDENTIFICACION_PERSONA: item.IDENTIFICACION_PERSONA ?? persona.IDENTIFICACION_PERSONA,
            CORREO_PERSONA: item.CORREO_PERSONA ?? persona.CORREO_PERSONA,
            CELULAR_PERSONA: item.CELULAR_PERSONA ?? persona.CELULAR_PERSONA,
            TELEFONO_PERSONA: item.TELEFONO_PERSONA ?? persona.TELEFONO_PERSONA,
            EDAD_PERSONA: item.EDAD_PERSONA ?? persona.EDAD_PERSONA,
            DETALLE_PRESTAMO: item.DETALLE_PRESTAMO,
            ESTADO_PRESTAMO: item.ESTADO_PRESTAMO,
            FECHAINICIO_PRESTAMO_FORMATO: item.FECHAINICIO_PRESTAMO_FORMATO,
            FECHAFIN_PRESTAMO_FORMATO: item.FECHAFIN_PRESTAMO_FORMATO,
            FECHAENTREGA_PRESTAMO_FORMATO: item.FECHAENTREGA_PRESTAMO_FORMATO,
            ISBN_LIBROS: item.ISBN_LIBROS ?? libro.ISBN_LIBROS,
            TITULO_LIBROS: item.TITULO_LIBROS ?? libro.TITULO_LIBROS,
            NOMBRE_AUTOR: item.NOMBRE_AUTOR ?? libro.NOMBRE_AUTOR ?? autor.NOMBRE_AUTOR,
            PRECIO_LIBROS: item.PRECIO_LIBROS ?? libro.PRECIO_LIBROS,
          }
        })
        .sort(
          (a: PrestamoReporteItem, b: PrestamoReporteItem) =>
            Number(a.ID_PRESTAMO || 0) - Number(b.ID_PRESTAMO || 0),
        )

      const rutaExcel: string | null = extraerRutaExcel(data)

      setLibros(normalizados)
      setExcelLink(rutaExcel)
      setHaBuscado(true)

      dispatch(
        setReporteActivo({
          tipoReporte: 'usuarios_historial_libros',
          archivoDescarga: rutaExcel,
          total: normalizados.length,
          filtros: { cedula: cleanCedula },
        }),
      )

      if (normalizados.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Sin registros',
          text: 'No se encontraron préstamos registrados para la identificación ingresada.',
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      }
    } catch (error: any) {
      setHaBuscado(true)
      console.error('Error al obtener historial de libros', error)
      setLibros([])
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
          title: 'Sin préstamos encontrados',
          text: 'No se encontraron préstamos registrados para la identificación ingresada.',
          confirmButtonColor: '#044c8c',
          confirmButtonText: 'Entendido',
        })
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error al consultar',
          text: 'Hubo un problema al consultar el historial de préstamos. Por favor, inténtelo de nuevo más tarde.',
          confirmButtonColor: '#dc3545',
          confirmButtonText: 'Entendido',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [canGenerarLibrosUsuario, tipoIdentificacion, cedula, esPasaporte, verificarAccionEnServidor])

  const handleDescargarExcel = useCallback(async () => {
    if (!canDescargarLibrosUsuarios) {
      Swal.fire({
        icon: 'error',
        title: 'Acceso Denegado',
        text: 'No tienes permisos para descargar este reporte.',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendido',
      })
      return
    }

    const tienePermiso = await verificarAccionEnServidor('btn_descargar_libros_usuarios')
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
      await descargarReporteDesdeApi(DescargarReporteExcelPrestamos, excelLink)
    }
  }, [canDescargarLibrosUsuarios, excelLink, verificarAccionEnServidor])

  const handleReset = useCallback(() => {
    setTipoIdentificacion(getDefaultTipoId())
    setCedula('')
    setLibros([])
    setExcelLink(null)
    setHaBuscado(false)
  }, [getDefaultTipoId])

  return {
    tipoIdentificacion,
    tiposIdentificacion,
    loadingCatalogos,
    esPasaporte,
    isIdentValid,
    handleTipoIdentificacionChange,
    handleIdentificacionChange,
    cedula,
    setCedula,
    libros,
    isLoading,
    excelLink,
    haBuscado,
    handleGetPrestamos,
    handleDescargarExcel,
    handleReset,
    canGenerarLibrosUsuario,
    canDescargarLibrosUsuarios,
    verificarAccionEnServidor,
  }
}

export default useReporteHistorialLibrosUsuario
