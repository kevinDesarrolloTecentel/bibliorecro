import React, { useState, useMemo } from 'react'
import { createPortal } from 'react-dom'
import CIcon from '@coreui/icons-react'
import {
  cilCloudDownload,
  cilFilterX,
  cilPrint,
  cilSave,
  cilSync,
  cilWarning,
} from '@coreui/icons'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CDateRangePicker,
  CForm,
  CFormInput,
  CFormLabel,
  CRow,
  CSpinner,
} from '@coreui/react-pro'
import useReportTej from '@/hooks/reportes/tejuelo/useTejuelo'
import { aFechaLocal, parseDatePickerValue, formatFecha } from '@/utils/dateUtils'

const borderBoxStyle: React.CSSProperties = {
  padding: '0.6rem 0.4rem',
  borderRadius: '1px',
  background: '#ffffff',
  width: '100px',
  height: '110px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  textAlign: 'center',
  boxSizing: 'border-box',
  pageBreakInside: 'avoid',
}

const ImpresionTej: React.FC = () => {
  const [calendarKey, setCalendarKey] = useState<number>(0)
  const [filtroTexto, setFiltroTexto] = useState<string>('')

  const {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    pdfPath,
    totalTejuelos,
    totalPaginas,
    libros,
    isLoading,
    activeTab,
    handleGeneratePdf,
    handleReset,
    handleDescargarPdf,
    canGenerarReporteTejuelos,
    canDescargarPdfTejuelos,
  } = useReportTej()

  const handleFullReset = () => {
    handleReset()
    setCalendarKey((prev) => prev + 1)
    setFiltroTexto('')
  }

  const tejuelosFiltrados = useMemo(() => {
    const q = filtroTexto.trim().toLowerCase()
    if (!q) return libros
    return libros.filter((libro) => {
      const codigo = String(libro.CODIGO_CATEGORIA || '').toLowerCase()
      const autor = String(libro.AUTORTEJUELO_LIBROS || '').toLowerCase()
      const titulo = String(libro.TITULOTEJUELO_LIBROS || '').toLowerCase()
      return codigo.includes(q) || autor.includes(q) || titulo.includes(q)
    })
  }, [libros, filtroTexto])

  const isRangoInvalido = Boolean(
    startDate && endDate && new Date(endDate) < new Date(startDate)
  )

  const diasDiferencia = useMemo(() => {
    if (!startDate || !endDate || isRangoInvalido) return 0
    const d1 = new Date(startDate)
    const d2 = new Date(endDate)
    const diffTime = d2.getTime() - d1.getTime()
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24))
    return diffDays >= 0 ? diffDays : 0
  }, [startDate, endDate, isRangoInvalido])

  return (
    <div className="reporte-tejuelos-wrapper">
      {isLoading &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="tejuelos-loading-overlay position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center no-print"
            style={{
              zIndex: 9999,
              backgroundColor: 'rgba(0, 0, 0, 0.55)',
              backdropFilter: 'blur(2px)',
              cursor: 'wait',
            }}
            aria-modal="true"
            role="dialog"
          >
            <CSpinner variant="grow" color="primary" />
          </div>,
          document.body,
        )}
      <CCard className="mb-3 border-0 bg-body shadow-sm no-print">
        <CCardBody className="p-3">
          <div className="fw-semibold text-body mb-2 small text-uppercase">
            Filtros de Búsqueda
          </div>
          <CForm onSubmit={(e) => e.preventDefault()}>
            <CFormLabel className="small fw-semibold mb-1">
              Rango de Fechas (Desde - Hasta)
            </CFormLabel>
            <CRow className="g-3 align-items-center">
              <CCol xs={12} md={8}>
                <CDateRangePicker
                  key={`daterange-${calendarKey}`}
                  size="sm"
                  locale="es-ES"
                  maxDate={new Date()}
                  disabled={isLoading}
                  cleaner
                  inputReadOnly
                  calendars={2}
                  startDate={aFechaLocal(startDate)}
                  endDate={aFechaLocal(endDate)}
                  invalid={isRangoInvalido}
                  feedbackInvalid="La Fecha (Hasta) no puede ser anterior a la Fecha (Desde)."
                  placeholder={['Fecha desde', 'Fecha hasta']}
                  cancelButton="Cancelar"
                  confirmButton="Aceptar"
                  onStartDateChange={(val) => {
                    const parsed = parseDatePickerValue(val ?? null)
                    setStartDate(parsed)
                    if (parsed && endDate && parsed > endDate) {
                      setEndDate(parsed)
                    }
                  }}
                  onEndDateChange={(val) => {
                    const parsed = parseDatePickerValue(val ?? null)
                    if (parsed && startDate && parsed < startDate) {
                      setEndDate(startDate)
                    } else {
                      setEndDate(parsed)
                    }
                  }}
                />
              </CCol>

              <CCol xs={12} md={4} className="d-flex gap-2 align-items-center">
                {canGenerarReporteTejuelos || canDescargarPdfTejuelos ? (
                  <>
                    {canGenerarReporteTejuelos && (
                      <CButton
                        color="primary"
                        variant="outline"
                        size="sm"
                        className="w-100 d-flex align-items-center justify-content-center"
                        onClick={() => {
                          setFiltroTexto('')
                          handleGeneratePdf()
                        }}
                        disabled={
                          isLoading ||
                          !startDate ||
                          !endDate ||
                          isRangoInvalido
                        }
                      >
                        <CIcon icon={cilSave} className="me-1" />
                        <span>Generar</span>
                      </CButton>
                    )}

                    {canDescargarPdfTejuelos && (
                      <CButton
                        color="success"
                        variant="outline"
                        size="sm"
                        className="hover:text-white d-flex align-items-center justify-content-center gap-1 shadow-sm flex-shrink-0"
                        onClick={handleDescargarPdf}
                        title="Abrir o Descargar PDF"
                        disabled={isLoading || !pdfPath}
                      >
                        <CIcon icon={cilCloudDownload} className="me-1" />
                        <span>PDF</span>
                      </CButton>
                    )}
                  </>
                ) : (
                  <span className="text-danger small fw-semibold flex-grow-1">
                    No tienes acceso a las acciones de tejuelos
                  </span>
                )}

                <CButton
                  color="secondary"
                  variant="outline"
                  size="sm"
                  onClick={handleFullReset}
                  title="Limpiar filtros"
                  disabled={isLoading}
                >
                  <CIcon icon={cilSync} />
                </CButton>
              </CCol>
            </CRow>

            {isRangoInvalido ? (
              <div className="alert alert-danger py-2 px-3 mt-2 small d-flex align-items-center gap-2 mb-0">
                <CIcon icon={cilWarning} className="text-danger flex-shrink-0" />
                <span>
                  <strong>Rango inválido:</strong> La Fecha (Desde) no puede ser posterior a la Fecha (Hasta).
                </span>
              </div>
            ) : (
              startDate &&
              endDate && (
                <div className="d-flex align-items-center gap-2 mt-2 text-muted small">
                  <span>
                    Periodo: <strong>{formatFecha(startDate)}</strong> al <strong>{formatFecha(endDate)}</strong>
                  </span>
                  {diasDiferencia >= 0 && (
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
                      {diasDiferencia} día{diasDiferencia !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              )
            )}
          </CForm>
        </CCardBody>
      </CCard>

      <CCard className="border shadow-sm">
        <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2 bg-transparent py-2 no-print">
          <span className="fw-semibold small text-uppercase">
            Tejuelos Generados
          </span>
          <span className="text-body-secondary small">
            Total registrados: <strong>{libros.length}</strong>
            {filtroTexto.trim() && (
              <>
              </>
            )}
          </span>
        </CCardHeader>
        <CCardBody className="p-3">
          {libros.length > 0 && (
            <div className="row my-2 mx-0 mb-3 no-print">
              <div className="col-sm-6 col-md-auto p-0">
                <div className="row g-2 align-items-center">
                  <label className="col-form-label col-form-label-sm col-sm-auto">
                    Filter:
                  </label>
                  <div className="col-sm-auto d-flex align-items-center gap-2">
                    <CFormInput
                      size="sm"
                      type="text"
                      placeholder="Buscar en tejuelos..."
                      value={filtroTexto}
                      onChange={(e) => setFiltroTexto(e.target.value)}
                    />
                    <CButton
                      type="button"
                      color="transparent"
                      size="sm"
                      className="border-0 p-1 text-secondary shadow-none"
                      onClick={() => setFiltroTexto('')}
                      disabled={!filtroTexto}
                      title="Limpiar filtro"
                    >
                      <CIcon icon={cilFilterX} />
                    </CButton>
                  </div>
                </div>
              </div>
            </div>
          )}

          {libros.length > 0 ? (
            activeTab === 'etiquetas' && (
              <div className="tejuelos-print-zone">
                {tejuelosFiltrados.length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    <p className="mb-2 fw-semibold">
                      No se encontraron tejuelos que coincidan con &quot;{filtroTexto}&quot;
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      justifyContent: 'flex-start',
                    }}
                  >
                    {tejuelosFiltrados.map((libro, index) => {
                      const codigo = libro.CODIGO_CATEGORIA || '-'
                      const autor = libro.AUTORTEJUELO_LIBROS || '-'
                      const titulo = libro.TITULOTEJUELO_LIBROS || '-'

                      return (
                        <div
                          key={index}
                          style={borderBoxStyle}
                          className="tejuelo-card bg-body border"
                        >
                          <p className="font-monospace fw-bold text-body mb-1">
                            {codigo}
                          </p>
                          <p className="font-monospace mb-1 text-body fw-semibold">
                            {autor}
                          </p>
                          <p className="text-muted font-monospace small mb-0">
                            {titulo}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          ) : pdfPath ? (
            <div className="text-center py-5 no-print">
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: '64px', height: '64px', backgroundColor: '#e0f2fe', color: '#0369a1' }}
              >
                <CIcon icon={cilPrint} size="xxl" />
              </div>
              <h5 className="fw-bold text-body mb-2">PDF de Tejuelos Listo</h5>
              <p className="text-secondary mb-3">
                Se han procesado <strong>{totalTejuelos || 0}</strong> tejuelos correspondientes al periodo seleccionado
                {totalPaginas ? ` (${totalPaginas} páginas generadas)` : ''}.
              </p>
              {canDescargarPdfTejuelos && (
                <CButton
                  color="primary"
                  size="sm"
                  className="d-inline-flex align-items-center gap-2 shadow-sm px-3 py-2"
                  onClick={handleDescargarPdf}
                >
                  <CIcon icon={cilCloudDownload} />
                  <span>Abrir / Descargar PDF</span>
                </CButton>
              )}
            </div>
          ) : (
            <div className="text-center py-5 text-muted no-print">
              <CIcon icon={cilPrint} size="3xl" className="mb-3 text-secondary opacity-50" />
              <h6 className="fw-bold">No se han generado tejuelos todavía</h6>
              <p className="small mb-0">Seleccione un rango de fechas y presione Generar.</p>
            </div>
          )}
        </CCardBody>
      </CCard>
    </div>
  )
}

export { ImpresionTej, ImpresionTej as TejModal, ImpresionTej as ReportesT }
export default ImpresionTej