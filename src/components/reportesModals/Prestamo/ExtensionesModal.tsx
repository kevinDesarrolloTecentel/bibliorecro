import React, { useState, useMemo } from 'react'
import { useExtensionesPrestamos } from '@/hooks/reportes/prestamos/useExtensionesPrestamos'
import { renderCurrentYearCell } from '@/utils/dateUtils'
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
  CDateRangePicker,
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

export interface ExtensionesModalProps {
  visible: boolean
  setVisible: (visible: boolean) => void
}

const extractYearFromPicker = (val: any, formatted?: string): string => {
  if (!val) return ''
  if (typeof val === 'string') {
    const match = val.match(/\b(19\d{2}|20\d{2})\b/) || val.match(/^(\d{4})/)
    if (match) return match[1]
  }
  if (val instanceof Date && !isNaN(val.getTime())) {
    const year = val.getHours() >= 18 ? val.getUTCFullYear() : val.getFullYear()
    return String(year)
  }
  if (formatted) {
    const match = formatted.match(/\b(19\d{2}|20\d{2})\b/) || formatted.match(/^(\d{4})/)
    if (match) return match[1]
  }
  return ''
}

const ExtensionesModal: React.FC<ExtensionesModalProps> = ({ visible, setVisible }) => {
  const [tableKey, setTableKey] = useState<number>(0)
  const itemsPorPagina = 10
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalFiltrados, setTotalFiltrados] = useState<number | null>(null)

  const {
    anioDesde,
    setAnioDesde,
    anioHasta,
    setAnioHasta,
    extensiones,
    totales,
    excelLink,
    isLoading,
    haBuscado,
    handleGetExtensiones,
    handleDescargarExcel,
    handleReset,
    canGenerarExtensiones,
    canDescargarExtensiones,
  } = useExtensionesPrestamos()

  const totalRegistros = totalFiltrados ?? extensiones.length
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

  const columns = [
    {
      key: 'ANIO',
      label: 'Año',
      _style: { minWidth: '90px' },
    },
    {
      key: 'TOTAL_PRESTAMOS',
      label: 'Total Préstamos',
      _style: { minWidth: '140px' },
    },
    {
      key: 'PRESTAMOS_EXTENDIDOS',
      label: 'Préstamos Extendidos',
      _style: { minWidth: '165px' },
    },
    {
      key: 'PRESTAMOS_SIN_EXTENSION',
      label: 'Sin Extensión',
      _style: { minWidth: '135px' },
    },
    {
      key: 'TOTAL_EXTENSIONES_ESTIMADAS',
      label: 'Extensiones Estimadas',
      _style: { minWidth: '175px' },
    },
  ]

  const isRangoInvalido = Boolean(
    anioDesde && anioHasta && Number(anioDesde) > Number(anioHasta),
  )

  const tableItems = useMemo(() => {
    if (!extensiones || extensiones.length === 0) return []
    const list: any[] = extensiones.map((item) => ({ ...item, _isTotal: false }))
    if (totales) {
      list.push({
        ANIO: 'Total',
        TOTAL_PRESTAMOS: totales.TOTAL_PRESTAMOS,
        PRESTAMOS_EXTENDIDOS: totales.PRESTAMOS_EXTENDIDOS,
        PRESTAMOS_SIN_EXTENSION: totales.PRESTAMOS_SIN_EXTENSION,
        TOTAL_EXTENSIONES_ESTIMADAS: totales.TOTAL_EXTENSIONES_ESTIMADAS,
        _isTotal: true,
        _props: { className: 'table-active fw-bold' },
      })
    }
    return list
  }, [extensiones, totales])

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
          <span>Reporte Anual de Extensiones de Préstamos</span>
        </CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CCard className="mb-3 border-0 bg-body shadow-sm">
          <CCardBody className="p-3">
            <div className="fw-semibold text-body mb-2 small text-uppercase">
              Seleccione el Rango de Años Requerido
            </div>
            <CFormLabel className="small fw-semibold mb-1">
              Rango de Años (Desde - Hasta)
            </CFormLabel>
            <CRow className="g-3 align-items-center">
              <CCol xs={12} md={8}>
                <CDateRangePicker
                  key={`yearrange-${tableKey}`}
                  size="sm"
                  locale="es-ES"
                  selectionType="year"
                  maxDate={new Date()}
                  renderYearCell={renderCurrentYearCell}
                  cleaner
                  inputReadOnly
                  calendars={2}
                  startDate={anioDesde ? new Date(Number(anioDesde), 0, 1, 12, 0, 0) : null}
                  endDate={anioHasta ? new Date(Number(anioHasta), 0, 1, 12, 0, 0) : null}
                  invalid={isRangoInvalido}
                  feedbackInvalid="El Año (Hasta) no puede ser anterior al Año (Desde)."
                  placeholder={['Año desde', 'Año hasta']}
                  cancelButton="Cancelar"
                  confirmButton="Aceptar"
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
                  onStartDateChange={(val: any) => {
                    const y = extractYearFromPicker(val)
                    setAnioDesde(y)
                    if (y && anioHasta && Number(y) > Number(anioHasta)) {
                      setAnioHasta(y)
                    }
                  }}
                  onEndDateChange={(val: any) => {
                    const y = extractYearFromPicker(val)
                    if (y && anioDesde && Number(y) < Number(anioDesde)) {
                      setAnioHasta(anioDesde)
                    } else {
                      setAnioHasta(y)
                    }
                  }}
                />
              </CCol>

              <CCol xs={12} md={4} className="d-flex gap-2 align-items-center">
                {canGenerarExtensiones && (
                  <CButton
                    color="primary"
                    variant="outline"
                    size="sm"
                    className="w-100 d-flex align-items-center justify-content-center"
                    onClick={() => {
                      setTableKey((prev) => prev + 1)
                      handleGetExtensiones()
                    }}
                    disabled={isLoading || !anioDesde || !anioHasta || isRangoInvalido}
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
              Detalle Anual de Extensiones
            </span>
            <span className="text-body-secondary small">
              Total registrados: <strong>{extensiones.length}</strong>
            </span>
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
              tableFilter={haBuscado && !isLoading && extensiones.length > 0}
              tableFilterLabel="Filter:"
              tableFilterPlaceholder="Buscar en la tabla..."
              cleaner
              noItemsLabel={
                isLoading
                  ? 'Cargando reporte de extensiones...'
                  : haBuscado
                    ? `No se encontraron registros entre ${anioDesde || ''} y ${anioHasta || ''}`
                    : 'Seleccione Año Desde y Año Hasta para generar el reporte'
              }
              scopedColumns={{
                ANIO: (item: any) => (
                  <td>
                    {item._isTotal ? (
                      <span className="fw-bold text-body font-monospace small">
                        {item.ANIO}
                      </span>
                    ) : (
                      <span className="badge bg-body border text-primary font-monospace">
                        {item.ANIO}
                      </span>
                    )}
                  </td>
                ),
                TOTAL_PRESTAMOS: (item: any) => (
                  <td>
                    <span className={`font-monospace small ${item._isTotal ? 'fw-bold text-body' : 'fw-semibold'}`}>
                      {item.TOTAL_PRESTAMOS}
                    </span>
                  </td>
                ),
                PRESTAMOS_EXTENDIDOS: (item: any) => (
                  <td>
                    <span className={`font-monospace small ${item._isTotal ? 'fw-bold text-body' : 'fw-semibold'}`}>
                      {item.PRESTAMOS_EXTENDIDOS}
                    </span>
                  </td>
                ),
                PRESTAMOS_SIN_EXTENSION: (item: any) => (
                  <td>
                    <span className={`font-monospace small ${item._isTotal ? 'fw-bold text-body' : 'fw-semibold'}`}>
                      {item.PRESTAMOS_SIN_EXTENSION}
                    </span>
                  </td>
                ),
                TOTAL_EXTENSIONES_ESTIMADAS: (item: any) => (
                  <td>
                    <span className={`font-monospace small ${item._isTotal ? 'fw-bold text-body' : 'fw-semibold'}`}>
                      {item.TOTAL_EXTENSIONES_ESTIMADAS}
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

          {canDescargarExtensiones && (
            <CButton
              color="success"
              size="sm"
              variant="outline"
              className="hover:text-white shadow-sm"
              onClick={handleDescargarExcel}
              disabled={isLoading || !haBuscado || extensiones.length === 0 || !excelLink}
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

export default ExtensionesModal
