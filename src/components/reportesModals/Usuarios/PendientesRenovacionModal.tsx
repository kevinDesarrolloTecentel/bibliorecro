import React, { useState, useMemo } from 'react'
import {
  useReportePendientesRenovacion,
  PersonaReporteItem,
} from '@/hooks/reportes/usuarios/useReportePendientesRenovacion'
import { formatFecha, renderCurrentYearCell } from '@/utils/dateUtils'
import {
  cilCloudDownload,
  cilExitToApp,
  cilSave,
  cilSync,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import {
  CButton,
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

export interface PendientesRenovacionModalProps {
  visible: boolean
  setVisible: (visible: boolean) => void
}

const formatFechaDisplay = (fecha?: string | null): string => {
  if (!fecha) return '-'
  const res = formatFecha(fecha)
  return res === 'No registrada' ? '-' : res
}

const PendientesRenovacionModal: React.FC<PendientesRenovacionModalProps> = ({
  visible,
  setVisible,
}) => {
  const [tableKey, setTableKey] = useState<number>(0)

  const itemsPorPagina = 10
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalFiltrados, setTotalFiltrados] = useState<number | null>(null)

  const {
    anoRegistro,
    setAnoRegistro,
    usuarios,
    excelLink,
    totalPersonas,
    isLoading,
    haBuscado,
    handleGetPendientesRenovacion,
    handleDescargarExcel,
    handleReset,
    canGenerarPendientesRenovacion,
    canDescargarPendientesRenovacion,
  } = useReportePendientesRenovacion()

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

  const tableItems = useMemo(() => {
    return usuarios.map((item: PersonaReporteItem) => {
      const nombres = item.NOMBRE_PERSONA?.trim() || ''
      const apellidos = item.APELLIDO_PERSONA?.trim() || ''
      const identificacion = item.IDENTIFICACION_PERSONA?.trim() || ''
      const correo = item.CORREO_PERSONA?.trim() || ''
      const edad =
        item.EDAD_PERSONA !== undefined && item.EDAD_PERSONA !== null
          ? String(item.EDAD_PERSONA)
          : ''
      const genero = item.NOMBRE_GENERO?.trim() || ''
      const fechaVencimiento = formatFechaDisplay(item.FECHA_VENCIMIENTO)
      const diasVencidos =
        item.DIAS_VENCIDOS !== undefined && item.DIAS_VENCIDOS !== null
          ? Number(item.DIAS_VENCIDOS)
          : 0
      const estadoRenovacion =
        item.ESTADO_RENOVACION?.trim() || 'PENDIENTE DE RENOVACION'

      return {
        ...item,
        nombres,
        apellidos,
        identificacion,
        correo,
        edad,
        genero,
        fechaVencimiento,
        diasVencidos,
        estadoRenovacion,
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
      _style: { minWidth: '180px' },
    },
    {
      key: 'edad',
      label: 'Edad',
      _style: { minWidth: '75px' },
    },
    {
      key: 'genero',
      label: 'Género',
      _style: { minWidth: '110px' },
    },
    {
      key: 'fechaVencimiento',
      label: 'Fecha de Vencimiento',
      _style: { minWidth: '202px' },
    },
    {
      key: 'diasVencidos',
      label: 'Días Vencidos',
      _style: { minWidth: '142px' },
    },
    {
      key: 'estadoRenovacion',
      label: 'Estado de Renovación',
      _style: { minWidth: '205px' },
    },
  ]

  return (
    <CModal
      size="xl"
      scrollable
      visible={visible}
      onClose={() => {
        if (!isLoading) handleClose()
      }}
      backdrop="static"
    >
      <CModalHeader closeButton={!isLoading}>
        <CModalTitle className="d-flex align-items-center gap-2">
          <span>Reporte de Usuarios Pendientes de Renovación</span>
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
                <CFormLabel className="small fw-semibold mb-1">Año de Registro</CFormLabel>
                <CDatePicker
                  key={tableKey}
                  size="sm"
                  locale="es-ES"
                  selectionType="year"
                  maxDate={new Date()}
                  renderYearCell={renderCurrentYearCell}
                  placeholder="Seleccione el año"
                  cleaner
                  inputReadOnly
                  inputDateFormat={(date: Date) => {
                    if (!date || isNaN(date.getTime())) return ''
                    const year = date.getHours() >= 18 ? date.getUTCFullYear() : date.getFullYear()
                    return String(year)
                  }}
                  inputDateParse={(val: string | Date) => {
                    if (val instanceof Date) return val
                    const num = Number(val)
                    return !isNaN(num) && num > 1900 ? new Date(num, 0, 1, 12, 0, 0) : new Date(val)
                  }}
                  date={anoRegistro ? new Date(Number(anoRegistro), 0, 1, 12, 0, 0) : null}
                  onDateChange={(val: any, formatted?: string) => {
                    if (!val) {
                      setAnoRegistro('')
                      return
                    }
                    if (typeof val === 'string') {
                      const match = val.match(/\b(19\d{2}|20\d{2})\b/) || val.match(/^(\d{4})/)
                      if (match) {
                        setAnoRegistro(match[1])
                        return
                      }
                    }
                    if (val instanceof Date && !isNaN(val.getTime())) {
                      const year = val.getHours() >= 18 ? val.getUTCFullYear() : val.getFullYear()
                      setAnoRegistro(String(year))
                      return
                    }
                    if (formatted) {
                      const match = formatted.match(/\b(19\d{2}|20\d{2})\b/) || formatted.match(/^(\d{4})/)
                      if (match) {
                        setAnoRegistro(match[1])
                      }
                    }
                  }}
                />
              </CCol>

              <CCol xs={12} sm={4} md={6} className="d-flex gap-2">
                {canGenerarPendientesRenovacion && (
                  <CButton
                    color="primary"
                    variant="outline"
                    size="sm"
                    className="w-100 d-flex align-items-center justify-content-center"
                    onClick={() => {
                      setTableKey((prev) => prev + 1)
                      handleGetPendientesRenovacion()
                    }}
                    disabled={isLoading || !anoRegistro}
                  >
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
          <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2 bg-transparent py-2">
            <span className="fw-semibold small text-uppercase">
              Usuarios Pendientes de Renovación
            </span>
            <div className="d-flex align-items-center gap-3 text-body-secondary small">
              <span>
                Total registrados: <strong>{totalPersonas}</strong>
              </span>
            </div>
          </CCardHeader>
          <CCardBody className="p-3">
            <CSmartTable
              key={tableKey}
              activePage={paginaActual}
              itemsPerPage={itemsPorPagina}
              onActivePageChange={(page) => setPaginaActual(page)}
              onFilteredItemsChange={(items) => setTotalFiltrados(items.length)}
              columns={columns}
              columnSorter
              items={tableItems}
              loading={isLoading}
              pagination
              paginationProps={{ align: 'end', className: 'mt-3 mb-4' } as any}
              tableFilter={haBuscado && !isLoading && usuarios.length > 0}
              tableFilterLabel="Filter:"
              tableFilterPlaceholder="Buscar en la tabla..."
              cleaner
              noItemsLabel={
                isLoading
                  ? 'Cargando usuarios pendientes de renovación...'
                  : haBuscado
                    ? `No se encontraron usuarios pendientes de renovación para el año ${anoRegistro || ''}`
                    : 'Seleccione un año para generar el reporte'
              }
              scopedColumns={{
                nombres: (item: any) => (
                  <td>
                    <span className="font-monospace small">{item.nombres || '-'}</span>
                  </td>
                ),
                apellidos: (item: any) => (
                  <td>
                    <span className="font-monospace small">{item.apellidos || '-'}</span>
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
                    <span className="font-monospace small">{item.genero || '-'}</span>
                  </td>
                ),
                fechaVencimiento: (item: any) => (
                  <td>
                    <span className="font-monospace small badge bg-body border text-info">
                      {item.fechaVencimiento || '-'}
                    </span>
                  </td>
                ),
                diasVencidos: (item: any) => (
                  <td>
                    <span className="badge bg-body border text-danger font-monospace">
                      {item.diasVencidos} días
                    </span>
                  </td>
                ),
                estadoRenovacion: (item: any) => (
                  <td>
                    <span className="font-monospace small">
                      {item.estadoRenovacion}
                    </span>
                  </td>
                ),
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
          <CButton
            color="danger"
            size="sm"
            variant="outline"
            className="hover:text-white shadow-sm"
            onClick={handleClose}
            disabled={isLoading}
          >
            <CIcon icon={cilExitToApp} className="me-1" />
            Cerrar
          </CButton>

          {canDescargarPendientesRenovacion && (
            <CButton
              color="success"
              size="sm"
              variant="outline"
              className="hover:text-white shadow-sm"
              onClick={handleDescargarExcel}
              disabled={isLoading || !haBuscado || usuarios.length === 0 || !excelLink}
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

export default PendientesRenovacionModal
