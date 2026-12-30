import PrestamoAModal from "@/components/reportesModals/Prestamo/Anuales"
import CantidadModal from "@/components/reportesModals/Prestamo/Cantidad"
import PrestamoMModal from "@/components/reportesModals/Prestamo/Mensuales"
import NoDevueltosDanados from "@/components/reportesModals/Prestamo/NDevueltosDanados"
import PendientesModal from "@/components/reportesModals/Prestamo/PendientesDevo"
import ExtensionesModal from "@/components/reportesModals/Prestamo/ExtensionesModal"
import {
  cilArrowRight,
  cilCalendar,
  cilCloudDownload,
  cilFilter,
  cilLockLocked,
  cilNoteAdd,
  cilReload,
  cilWarning,
  cilCalendarCheck,
  cilChartLine
} from "@coreui/icons"
import CIcon from "@coreui/icons-react"
import { CButton, CCard, CCardBody, CCol, CRow } from "@coreui/react-pro"
import { useState } from "react"
import { usePermissions } from "@/hooks/auth/usePermissions"

const Rep_prestamos = () => {
  const [visiblePendientes, setVisiblePendientes] = useState(false)
  const [visibleNoDevueltos, setVisibleNoDevueltos] = useState(false)
  const [visibleCantidad, setVisibleCantidad] = useState(false)
  const [visibleMensual, setVisibleMensual] = useState(false)
  const [visibleAnuales, setVisibleAnuales] = useState(false)
  const [visibleExtensiones, setVisibleExtensiones] = useState(false)
  const { canDoAction } = usePermissions()

  const loanReports = [
    {
      id: "pendientes",
      title: "Libros Pendientes Por Devolver",
      filtroInfo: "Filtro por rango de Fechas",
      action: "btn_libros_pendientes",
      icon: cilReload,
      color: "#0d6efd",
      bgLight: "rgba(13, 110, 253, 0.12)",
      description:
        "Personaliza tu análisis seleccionando un rango de fechas para consultar los libros con préstamos pendientes de devolución.",
      onOpen: () => setVisiblePendientes(true),
    },

    {
      id: "extensiones",
      title: "Extensiones de Préstamos",
      filtroInfo: "Filtro por Rango de Años",
      action: "btn_extension_prestamo",
      icon: cilCalendarCheck,
      color: "#6366f1",
      bgLight: "rgba(99, 102, 241, 0.12)",
      description:
        "Personaliza tu análisis seleccionando el año desde y año hasta para consultar el resumen anual de préstamos extendidos.",
      onOpen: () => setVisibleExtensiones(true),
    },

    {
      id: "cantidad",
      title: "Cantidad de Préstamos",
      filtroInfo: "Filtro por Mes y Día",
      action: "btn_cantidad_prestamos",
      icon: cilNoteAdd,
      color: "#10b981",
      bgLight: "rgba(16, 185, 129, 0.12)",
      description:
        "Personaliza tu análisis seleccionando una fecha específica para consultar los préstamos realizados en ese día.",
      onOpen: () => setVisibleCantidad(true),
    },
    {
      id: "mensual",
      title: "Préstamos Mensuales",
      filtroInfo: "Filtro por Mes y Año",
      action: "btn_prestamos_mensuales",
      icon: cilCalendar,
      color: "#3b82f6",
      bgLight: "rgba(59, 130, 246, 0.12)",
      description:
        "Personaliza tu análisis seleccionando el mes y año para consultar los préstamos registrados en ese período.",
      onOpen: () => setVisibleMensual(true),
    },
    {
      id: "anual",
      title: "Préstamos Anuales",
      filtroInfo: "Filtro por Año",
      action: "btn_prestamos_anuales",
      icon: cilCalendar,
      color: "#8b5cf6",
      bgLight: "rgba(139, 92, 246, 0.12)",
      description:
        "Personaliza tu análisis ingresando el año para consultar el listado de préstamos registrados durante todo el año.",
      onOpen: () => setVisibleAnuales(true),
    },

    {
      id: "no_devueltos",
      title: "Libros No Devueltos y Dañados",
      filtroInfo: "Filtro por rango de Fechas",
      action: "btn_libros_no_devueltos",
      icon: cilWarning,
      color: "#dc3545",
      bgLight: "rgba(220, 53, 69, 0.12)",
      description:
        "Personaliza tu análisis seleccionando un rango de fechas para consultar los libros no devueltos o reportados como dañados.",
      onOpen: () => setVisibleNoDevueltos(true),
    },
  ]

  return (
    <div className="pb-4">

      {/* Encabezado del Módulo */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <div>
          <h3 className="fw-bold mb-1 text-body d-flex align-items-center gap-2">
            <CIcon icon={cilChartLine} size="lg" style={{ color: '#12358dff' }} />
            <span>Reportes de Préstamos</span>

          </h3>
          <p className="text-body-secondary mb-0 small">
            Gestión de los préstamos de los libros del sistema.
          </p>
        </div>
      </div>

      {/* Grid de Tarjetas */}
      <CRow className="g-4">
        {loanReports.map((report) => {
          const hasPermission = canDoAction(report.action)

          return (
            <CCol key={report.id} xs={12} md={6} lg={4}>
              <CCard className="h-100 report-card-premium shadow-sm">
                {/* Barra superior de acento de color */}
                <div
                  className="report-accent-bar"
                  style={{
                    backgroundColor: report.color,
                  }}
                />

                <CCardBody className="d-flex flex-column p-4">
                  {/* Fila superior: Ícono en caja */}
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div
                      className="report-icon-container"
                      style={{
                        backgroundColor: report.bgLight,
                        border: `1px solid ${report.color}25`,
                      }}
                    >
                      <CIcon
                        icon={report.icon}
                        size="xl"
                        style={{ color: report.color }}
                      />
                    </div>
                  </div>

                  {/* Título del Reporte */}
                  <h5 className="fw-bold mb-2 text-body" style={{ minHeight: "2.6rem", lineHeight: 1.35 }}>
                    {report.title}
                  </h5>

                  {/* Descripción */}
                  <p className="text-body-secondary small flex-grow-1 mb-3" style={{ lineHeight: 1.55 }}>
                    {report.description}
                  </p>

                  {/* Chip de Filtro / Parámetros */}
                  <div className="mb-3 pt-2 border-top border-light-subtle">
                    <div className="d-flex align-items-center gap-1.5 text-body-tertiary small">
                      <CIcon icon={cilFilter} size="sm" style={{ color: report.color }} />
                      <span className="fw-medium text-secondary" style={{ fontSize: "0.78rem" }}>
                        {report.filtroInfo}
                      </span>
                    </div>
                  </div>

                  {/* Botón de Acción */}
                  <div className="mt-auto">
                    {hasPermission ? (
                      <CButton
                        color="primary"
                        variant="outline"
                        size="sm"
                        className="w-100 d-flex align-items-center justify-content-between px-3 py-2 report-btn-action shadow-none"
                        onClick={report.onOpen}
                      >
                        <span className="d-flex align-items-center gap-2">
                          <CIcon icon={cilCloudDownload} />
                          <span>Configurar Reporte</span>
                        </span>
                        <CIcon icon={cilArrowRight} className="report-arrow-icon" />
                      </CButton>
                    ) : (
                      <div className="d-flex align-items-center justify-content-center gap-2 py-2 px-3 rounded-2 text-muted bg-body-tertiary border small fw-medium">
                        <CIcon icon={cilLockLocked} size="sm" />
                        <span>Sin permiso de acceso</span>
                      </div>
                    )}
                  </div>
                </CCardBody>
              </CCard>
            </CCol>
          )
        })}
      </CRow>

      {/* Modales correspondientes a cada reporte */}
      <PendientesModal
        visible={visiblePendientes}
        setVisible={setVisiblePendientes}
      />
      <NoDevueltosDanados
        visible={visibleNoDevueltos}
        setVisible={setVisibleNoDevueltos}
      />
      <CantidadModal
        visible={visibleCantidad}
        setVisible={setVisibleCantidad}
      />
      <PrestamoMModal
        visible={visibleMensual}
        setVisible={setVisibleMensual}
      />
      <PrestamoAModal
        visible={visibleAnuales}
        setVisible={setVisibleAnuales}
      />
      <ExtensionesModal
        visible={visibleExtensiones}
        setVisible={setVisibleExtensiones}
      />
    </div>
  )
}

export default Rep_prestamos