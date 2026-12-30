import React, { useState, useMemo } from 'react'
import {
  useReporteRenovaciones,
  PersonaReporteItem,
} from '@/hooks/reportes/usuarios/useReporteRenovaciones'
import { formatFecha, renderCurrentMonthCell, renderCurrentYearCell } from '@/utils/dateUtils'
import {
  cilCloudDownload,
  cilExitToApp,
  cilSave,
  cilSync,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import {
  CButton,
  CButtonGroup,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CDatePicker,
  CFormLabel,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSmartTable,
  CSpinner,
} from '@coreui/react-pro'

export interface UsuMDAModalProps {
  visible: boolean
  setVisible: (visible: boolean) => void
}

const formatFechaDisplay = (fecha?: string | null): string => {
  if (!fecha) return '-'
  const res = formatFecha(fecha)
  return res === 'No registrada' ? '-' : res
}

const MDAModal: React.FC<UsuMDAModalProps> = ({ visible, setVisible }) => {
  const [tableKey, setTableKey] = useState<number>(0)

  const itemsPorPagina = 10
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalFiltrados, setTotalFiltrados] = useState<number | null>(null)

  const {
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
  } = useReporteRenovaciones()

  const totalRegistros = totalFiltrados ?? usuarios.length
  const totalPaginas = Math.max(1, Math.ceil(totalRegistros / itemsPorPagina))
  const mostrando =
    totalRegistros === 0
      ? 0
      : Math.min(itemsPorPagina, Math.max(0, totalRegistros - (paginaActual - 1) * itemsPorPagina))

  const handleFullReset = () => {
    handleReset()
    setPaginaActual(1)
    setTotalFiltrados(null)
    setTableKey((prev: number) => prev + 1)
  }

  const handleClose = () => {
    handleFullReset()
    setVisible(false)
  }

  const currentDate = useMemo(() => {
    if (anoRegistro && mesRegistro) {
      const y = Number(anoRegistro)
      const m = Number(mesRegistro) - 1
      const d = modoFecha === 'day' ? Number(diaRegistro) : 1
      if (!isNaN(y) && !isNaN(m) && (modoFecha === 'month' || (!isNaN(d) && d > 0))) {
        return new Date(y, m, d, 12, 0, 0)
      }
    }
    return null
  }, [anoRegistro, mesRegistro, diaRegistro, modoFecha])

  const tableItems = useMemo(() => {
    return usuarios.map((item: PersonaReporteItem) => {
      const persona = item.PERSONA || {}
      const primeraRenov = Array.isArray(item.RENOVACIONES) && item.RENOVACIONES.length > 0 ? item.RENOVACIONES[0] : {}

      const nombres = item.NOMBRE_PERSONA?.trim() || persona.NOMBRE_PERSONA?.trim() || ''
      const apellidos = item.APELLIDO_PERSONA?.trim() || persona.APELLIDO_PERSONA?.trim() || ''
      const identificacion = item.IDENTIFICACION_PERSONA?.trim() || persona.IDENTIFICACION_PERSONA?.trim() || ''
      const correo = item.CORREO_PERSONA?.trim() || persona.CORREO_PERSONA?.trim() || ''
      const edadVal = item.EDAD_PERSONA ?? persona.EDAD_PERSONA
      const edad = edadVal !== undefined && edadVal !== null ? String(edadVal) : ''
      const genero = item.NOMBRE_GENERO?.trim() || persona.NOMBRE_GENERO?.trim() || ''
      const fechaNacimiento = formatFechaDisplay(item.FECHA_PERSONA || persona.FECHA_PERSONA)

      const inicioInscripcion = formatFechaDisplay(
        primeraRenov.FECHAINICIO_RENOVACIONES ||
        item.FECHAINICIO_RENOVACIONES ||
        item.FECHAINICIO_INSCRIPCION
      )
      const finInscripcion = formatFechaDisplay(
        primeraRenov.FECHAFIN_RENOVACIONES ||
        item.FECHAFIN_RENOVACIONES ||
        item.FECHAFIN_INSCRIPCION
      )

      // Costo de inscripción (tomado de COSTO_RENOVACIONES o COSTO_INSCRIPCION)
      const costoVal = primeraRenov.COSTO_RENOVACIONES ?? item.COSTO_RENOVACIONES ?? item.COSTO_INSCRIPCION
      const costoNum = Number(costoVal)
      const costoInscripcion = !isNaN(costoNum)
        ? `$${costoNum.toFixed(2)}`
        : costoVal
          ? `$${costoVal}`
          : '$0.00'

      // Estado de inscripción (tomado de ESTADO_RENOVACIONES o ESTADO_INSCRIPCION)
      const estadoVal = primeraRenov.ESTADO_RENOVACIONES ?? item.ESTADO_RENOVACIONES ?? item.ESTADO_INSCRIPCION
      let estadoInscripcion = 'Inactiva'
      const estStr = String(estadoVal ?? '').trim().toLowerCase()
      if (estStr === '1' || estStr === 'true' || estStr === 'activa' || estStr === 'activo') {
        estadoInscripcion = 'Activa'
      }

      return {
        ...item,
        nombres,
        apellidos,
        identificacion,
        correo,
        edad,
        genero,
        fechaNacimiento,
        inicioInscripcion,
        finInscripcion,
        costoInscripcion,
        estadoInscripcion,
      }
    })
  }, [usuarios])

  const columns = [
    {
      key: 'nombres',
      label: 'Nombres',
      _style: { minWidth: '150px' },
    },
    {
      key: 'apellidos',
      label: 'Apellidos',
      _style: { minWidth: '150px' },
    },
    {
      key: 'identificacion',
      label: 'Identificación',
      _style: { minWidth: '150px' },
    },
    {
      key: 'correo',
      label: 'Correo electrónico',
      _style: { minWidth: '150px' },
    },
    {
      key: 'edad',
      label: 'Edad',
      _style: { minWidth: '80px' },
    },
    {
      key: 'genero',
      label: 'Género',
      _style: { minWidth: '110px' },
    },
    {
      key: 'fechaNacimiento',
      label: 'Fecha de nacimiento',
      _style: { minWidth: '130px' },
    },
    {
      key: 'inicioInscripcion',
      label: 'Inicio de inscripción',
      _style: { minWidth: '135px' },
    },
    {
      key: 'finInscripcion',
      label: 'Fin de inscripción',
      _style: { minWidth: '135px' },
    },
    {
      key: 'costoInscripcion',
      label: 'Costo de inscripción',
      _style: { minWidth: '125px' },
    },
    {
      key: 'estadoInscripcion',
      label: 'Estado de inscripción',
      _style: { minWidth: '135px' },
    },
  ]

  return (
    <CModal
      size="xl"
      scrollable
      visible={visible}
      onClose={() => {
        if (!isLoading) handleClose()
      }} backdrop="static"
    >
      <CModalHeader closeButton={!isLoading}>
        <CModalTitle className="d-flex align-items-center gap-2">
          <span>Renovaciones de Usuarios por Día, Mes y Año</span>
        </CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CCard className="mb-3 border-0 bg-body shadow-sm">
          <CCardBody className="p-3">
            <div className="fw-semibold text-body mb-2 small text-uppercase">
              Filtros de Búsqueda
            </div>
            <CRow className="g-3 align-items-end">
              <CCol xs={12} sm={8} md={6}>
                <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
                  <CFormLabel className="small fw-semibold mb-0">Fecha de Renovación</CFormLabel>
                  <CButtonGroup size="sm" role="group" aria-label="Modo de selección de fecha">
                    <CButton
                      type="button"
                      color={modoFecha === 'month' ? 'primary' : 'secondary'}
                      variant={modoFecha === 'month' ? undefined : 'outline'}
                      className="py-0 px-2"
                      style={{ fontSize: '0.75rem' }}
                      onClick={() => {
                        handleCambiarModoFecha('month')
                        setTableKey((prev) => prev + 1)
                      }}
                      disabled={isLoading}
                    >
                      Filtrar por mes
                    </CButton>
                    <CButton
                      type="button"
                      color={modoFecha === 'day' ? 'primary' : 'secondary'}
                      variant={modoFecha === 'day' ? undefined : 'outline'}
                      className="py-0 px-2"
                      style={{ fontSize: '0.75rem' }}
                      onClick={() => {
                        handleCambiarModoFecha('day')
                        setTableKey((prev) => prev + 1)
                      }}
                      disabled={isLoading}
                    >
                      Filtrar por día
                    </CButton>
                  </CButtonGroup>
                </div>
                <CDatePicker
                  key={`${tableKey}-${modoFecha}`}
                  size="sm"
                  locale="es-ES"
                  selectionType={modoFecha}
                  maxDate={new Date()}
                  renderMonthCell={renderCurrentMonthCell}
                  renderYearCell={renderCurrentYearCell}
                  placeholder={modoFecha === 'month' ? 'Seleccione mes y año' : 'Seleccione la fecha'}
                  cleaner
                  inputReadOnly
                  inputDateFormat={(date: Date) => {
                    if (!date || isNaN(date.getTime())) return ''
                    const d = date.getHours() >= 18 ? new Date(date.getTime() + 6 * 3600 * 1000) : date
                    const day = String(d.getDate()).padStart(2, '0')
                    const month = String(d.getMonth() + 1).padStart(2, '0')
                    const year = d.getFullYear()
                    return modoFecha === 'month' ? `${month}/${year}` : `${day}/${month}/${year}`
                  }}
                  inputDateParse={(val: string | Date) => {
                    if (val instanceof Date) return val
                    if (typeof val === 'string') {
                      if (modoFecha === 'month') {
                        const matchM = val.match(/^(\d{1,2})[/-](\d{4})/)
                        if (matchM) {
                          return new Date(Number(matchM[2]), Number(matchM[1]) - 1, 1, 12, 0, 0)
                        }
                      }
                      const match = val.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/)
                      if (match) {
                        return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]), 12, 0, 0)
                      }
                    }
                    return new Date(val)
                  }}
                  date={currentDate}
                  onDateChange={(val: any, formatted?: string) => {
                    if (!val) {
                      setDiaRegistro('')
                      setMesRegistro('')
                      setAnoRegistro('')
                      return
                    }
                    if (typeof val === 'string') {
                      const match = val.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/)
                      if (match) {
                        setAnoRegistro(String(Number(match[1])))
                        setMesRegistro(String(Number(match[2])))
                        setDiaRegistro(modoFecha === 'day' && match[3] ? String(Number(match[3])) : '')
                        return
                      }
                    }
                    if (val instanceof Date && !isNaN(val.getTime())) {
                      const d = val.getHours() >= 18 ? new Date(val.getTime() + 6 * 3600 * 1000) : val
                      setAnoRegistro(String(d.getFullYear()))
                      setMesRegistro(String(d.getMonth() + 1))
                      setDiaRegistro(modoFecha === 'day' ? String(d.getDate()) : '')
                      return
                    }
                    if (formatted) {
                      if (modoFecha === 'month') {
                        const matchM = formatted.match(/^(\d{1,2})[/-](\d{4})/)
                        if (matchM) {
                          setMesRegistro(String(Number(matchM[1])))
                          setAnoRegistro(matchM[2])
                          setDiaRegistro('')
                          return
                        }
                      }
                      const match = formatted.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/)
                      if (match) {
                        setDiaRegistro(modoFecha === 'day' ? String(Number(match[1])) : '')
                        setMesRegistro(String(Number(match[2])))
                        setAnoRegistro(match[3])
                      }
                    }
                  }}
                />
              </CCol>

              <CCol xs={12} sm={4} md={6} className="d-flex gap-2">
                {canGenerarRenovacionesUsuario && (
                  <CButton
                    color="primary"
                    variant="outline"
                    size="sm"
                    className="w-100 d-flex align-items-center justify-content-center"
                    onClick={() => {
                      setTableKey((prev) => prev + 1)
                      handleGetRenovaciones()
                    }}
                    disabled={
                      isLoading ||
                      !mesRegistro ||
                      !anoRegistro ||
                      (modoFecha === 'day' && !diaRegistro)
                    }                  >
                    {isLoading ? (
                      <>
                        <CSpinner size="sm" className="me-1" />
                        <span>Cargando...</span>
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilSave} className="me-1" />
                        <span>Generar</span>
                      </>
                    )}
                  </CButton>
                )}
                <CButton
                  color="secondary"
                  variant="outline"
                  size="sm"
                  title="Limpiar filtros"
                  onClick={handleFullReset}
                  disabled={isLoading}
                >
                  <CIcon icon={cilSync} />
                </CButton>
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        <CCard className="border shadow-sm">
          <CCardHeader className="d-flex justify-content-between align-items-center bg-transparent py-2">
            <span className="fw-semibold small text-uppercase">
              Renovaciones Registradas
            </span>
            <span className="text-body-secondary small">
              Total registrados: <strong>{usuarios.length}</strong>
            </span>
          </CCardHeader>
          <CCardBody className="p-0">
            <CSmartTable
              key={tableKey}
              activePage={paginaActual}
              itemsPerPage={itemsPorPagina}
              onActivePageChange={(page) => setPaginaActual(page)}
              onFilteredItemsChange={(items) => setTotalFiltrados(items.length)}
              columns={columns}
              columnSorter
              tableFilter={haBuscado && !isLoading && usuarios.length > 0}
              tableFilterLabel="Filter:"
              tableFilterPlaceholder="Buscar en la tabla..."
              loading={isLoading}
              cleaner
              items={tableItems}
              pagination
              paginationProps={{ align: 'end', className: 'mt-3 mb-4' } as any}
              noItemsLabel={
                isLoading
                  ? 'Cargando renovaciones...'
                  : haBuscado
                    ? 'No se encontraron renovaciones para la fecha seleccionada'
                    : 'Seleccione una fecha y haga clic en Generar para ver el reporte'
              }
              scopedColumns={{
                nombres: (item: any) => (
                  <td>
                    <span className="font-monospace small">
                      {item.nombres || '-'}
                    </span>
                  </td>
                ),
                apellidos: (item: any) => (
                  <td>
                    <span className="font-monospace small">
                      {item.apellidos || '-'}
                    </span>
                  </td>
                ),
                identificacion: (item: any) => (
                  <td>
                    <span className="font-monospace small text-muted badge bg-body border">
                      {item.identificacion || '-'}
                    </span>
                  </td>
                ),
                correo: (item: any) => (
                  <td>
                    <span className="font-monospace small badge bg-body border text-muted">
                      {item.correo || '-'}
                    </span>
                  </td>
                ),
                edad: (item: any) => (
                  <td>
                    <span className="badge bg-body border text-primary font-monospace">
                      {item.edad !== undefined && item.edad !== '' ? item.edad : '-'}
                    </span>
                  </td>
                ),
                genero: (item: any) => (
                  <td>
                    <span className="font-monospace small">
                      {item.genero || '-'}
                    </span>
                  </td>
                ),
                fechaNacimiento: (item: any) => (
                  <td>
                    <span className="font-monospace small badge bg-body border text-primary">
                      {item.fechaNacimiento || '-'}
                    </span>
                  </td>
                ),
                inicioInscripcion: (item: any) => (
                  <td>
                    <span className="font-monospace small badge bg-body border text-info">
                      {item.inicioInscripcion || '-'}
                    </span>
                  </td>
                ),
                finInscripcion: (item: any) => (
                  <td>
                    <span className="font-monospace small badge bg-body border text-info">
                      {item.finInscripcion || '-'}
                    </span>
                  </td>
                ),
                costoInscripcion: (item: any) => (
                  <td>
                    <span className="font-monospace small text-success fw-semibold">
                      {item.costoInscripcion}
                    </span>
                  </td>
                ),
                estadoInscripcion: (item: any) => {
                  const esActiva = item.estadoInscripcion === 'Activa'
                  return (
                    <td>
                      <span
                        className={`badge font-monospace ${esActiva
                          ? 'bg-success-subtle text-success border border-success-subtle'
                          : 'bg-danger-subtle text-danger border border-danger-subtle'
                          }`}
                      >
                        {item.estadoInscripcion}
                      </span>
                    </td>
                  )
                },
              }}
              tableProps={{
                responsive: true,
                striped: true,
                hover: true,
                className: 'mb-0',
              }}
              tableBodyProps={{
                className: 'align-middle',
              }}
            />
          </CCardBody>
        </CCard>
      </CModalBody>
      <CModalFooter className="d-flex justify-content-between align-items-center">
        <div className="text-body-secondary small">
          Mostrando {mostrando} de {totalRegistros} registro(s) (Página{' '}
          {paginaActual} de {totalPaginas})
        </div>
        <div className="d-flex gap-2">
          <CButton size="sm" color="danger" variant="outline" className="hover:text-white shadow-sm" onClick={handleClose} disabled={isLoading}>
            <CIcon icon={cilExitToApp} className="me-1" />
            Cerrar
          </CButton>

          {canDescargarRenovacionesUsuario && (
            <CButton
              color="success"
              size="sm"
              variant="outline"
              className="hover:text-white shadow-sm"
              onClick={handleDescargarExcel}
              disabled={
                isLoading ||
                !haBuscado ||
                usuarios.length === 0 ||
                !excelLink
              }
            >
              <CIcon icon={cilCloudDownload} className="me-1" />
              Descargar Excel
            </CButton>
          )}

        </div>
      </CModalFooter>
    </CModal>
  )
}

export default MDAModal