import {
  cilArrowRight,
  cilCalendarCheck,
  cilCloudDownload,
  cilFilter,
  cilStar,
  cilBook,
  cilPlus,
  cilLockLocked,
  cilPeople,
  cilUserFollow,
  cilChartPie,
  cilWarning,
  cilReload,
  cilBan,
} from "@coreui/icons"
import CIcon from "@coreui/icons-react"
import { CButton, CCard, CCardBody, CCol, CRow } from "@coreui/react-pro"
import { useState } from "react"
import EGModal from "@/components/reportesModals/Usuarios/EdadGeneroModal"
import UsuActModal from "@/components/reportesModals/Usuarios/UsuariosActModal"
import MesDiaModal from "@/components/reportesModals/Usuarios/ActivosMesDia"
import MDAModal from "@/components/reportesModals/Usuarios/RenoDMA"
import MejoresUModal from "@/components/reportesModals/Usuarios/MejoresUsu"
import UsuNuevoModal from "@/components/reportesModals/Usuarios/UsuNuevos"
import LibroUModal from "@/components/reportesModals/Usuarios/LibrosUsu"
import SancionadasModal from "@/components/reportesModals/Usuarios/SancionadasModal"
import PendientesRenovacionModal from "@/components/reportesModals/Usuarios/PendientesRenovacionModal"
import VetadasModal from "@/components/reportesModals/Usuarios/VetadasModal"
import { usePermissions } from "@/hooks/auth/usePermissions"

const Report_usu = () => {
  const { canDoAction } = usePermissions()
  const [visibleEG, setVisibleEG] = useState(false)
  const [visibleAct, setVisibleAct] = useState(false)
  const [visibleMD, setVisibleMD] = useState(false)
  const [visibleAMD, setVisibleAMD] = useState(false)
  const [visibleMejores, setVisibleMejores] = useState(false)
  const [visibleHistLib, setVisibleHistLib] = useState(false)
  const [visibleNuevos, setVisibleNuevos] = useState(false)
  const [visibleSancionadas, setVisibleSancionadas] = useState(false)
  const [visiblePendientesRenovacion, setVisiblePendientesRenovacion] = useState(false)
  const [visibleVetadas, setVisibleVetadas] = useState(false)

  const userReports = [
    {
      id: "edad_genero",
      title: "Usuarios Inscritos por Edad y Género",
      filtroInfo: "Filtro por Rango de Edad y Género",
      action: "btn_usuarios_inscritos",
      icon: cilPeople,
      color: "#FE9A37",
      bgLight: "rgba(254, 154, 55, 0.12)",
      description:
        "Personaliza tu análisis seleccionando el rango de edad y género para consultar los usuarios inscritos y exportar su detalle.",
      onOpen: () => setVisibleEG(true),
    },
    {
      id: "activos",
      title: "Usuarios Activos",
      filtroInfo: "Filtro por Año",
      action: "btn_usuarios_activos",
      icon: cilUserFollow,
      color: "#10b981",
      bgLight: "rgba(16, 185, 129, 0.12)",
      description:
        "Personaliza tu análisis ingresando el año para consultar el listado de usuarios activos registrados en el sistema.",
      onOpen: () => setVisibleAct(true),
    },
    {
      id: "activos_mes_dia",
      title: "Usuarios Activos por Mes y Día",
      filtroInfo: "Filtro por Mes y Día",
      action: "btn_usuarios_activos_mes_dia",
      icon: cilCalendarCheck,
      color: "#3b82f6",
      bgLight: "rgba(59, 130, 246, 0.12)",
      description:
        "Personaliza tu análisis por mes o día exacto para consultar los usuarios activos registrados en esa fecha.",
      onOpen: () => setVisibleMD(true),
    },
    {
      id: "renovaciones",
      title: "Renovaciones de Usuarios",
      filtroInfo: "Filtro por Día, Mes y Año",
      action: "btn_renovaciones_usuario",
      icon: cilCalendarCheck,
      color: "#8b5cf6",
      bgLight: "rgba(139, 92, 246, 0.12)",
      description:
        "Personaliza tu análisis por mes o día exacto para consultar las renovaciones de inscripción registradas en ese período.",
      onOpen: () => setVisibleAMD(true),
    },
    {
      id: "mejores",
      title: "Ranking de los Mejores Usuarios",
      filtroInfo: "Filtro por Año",
      action: "btn_ranking_usuarios",
      icon: cilStar,
      color: "#f59e0b",
      bgLight: "rgba(245, 158, 11, 0.12)",
      description:
        "Personaliza tu análisis ingresando el año para consultar el ranking de usuarios según la cantidad de préstamos realizados.",
      onOpen: () => setVisibleMejores(true),
    },
    {
      id: "nuevos",
      title: "Nuevos Usuarios en el Sistema",
      filtroInfo: "Filtro por Día, Mes y Año",
      action: "btn_nuevos_usuarios",
      icon: cilPlus,
      color: "#6366f1",
      bgLight: "rgba(99, 102, 241, 0.12)",
      description:
        "Personaliza tu análisis por mes o día exacto para consultar los nuevos usuarios registrados en el sistema.",
      onOpen: () => setVisibleNuevos(true),
    },

    {
      id: "pendientes_renovacion",
      title: "Usuarios Pendientes de Renovación",
      filtroInfo: "Filtro por Año",
      action: "btn_usuarios_pendiente_renovacion",
      icon: cilReload,
      color: "#14b8a6",
      bgLight: "rgba(20, 184, 166, 0.12)",
      description:
        "Personaliza tu análisis ingresando el año para consultar los usuarios pendientes de renovación registrados en el sistema.",
      onOpen: () => setVisiblePendientesRenovacion(true),
    },

    {
      id: "historial_libros",
      title: "Historial de Libros por Usuario",
      filtroInfo: "Filtro por Cédula o Pasaporte",
      action: "btn_libros_usuario",
      icon: cilBook,
      color: "#06b6d4",
      bgLight: "rgba(6, 182, 212, 0.12)",
      description:
        "Personaliza tu análisis ingresando la cédula o pasaporte del usuario para consultar su historial de libros prestados y devueltos.",
      onOpen: () => setVisibleHistLib(true),
    },

    {
      id: "sancionados",
      title: "Usuarios Sancionados",
      filtroInfo: "Filtro por Año",
      action: "btn_usuarios_sancionados",
      icon: cilWarning,
      color: "#ef4444",
      bgLight: "rgba(239, 68, 68, 0.12)",
      description:
        "Personaliza tu análisis ingresando el año para consultar los usuarios sancionados y el detalle de sus sanciones registradas.",
      onOpen: () => setVisibleSancionadas(true),
    },
    {
      id: "vetados",
      title: "Usuarios Vetados de por Vida",
      filtroInfo: "Listado General",
      action: "btn_usuarios_vetados",
      icon: cilBan,
      color: "#b91c1c",
      bgLight: "rgba(185, 28, 28, 0.12)",
      description:
        "Consulta el listado completo de usuarios sancionados con veto permanente y el motivo registrado.",
      onOpen: () => setVisibleVetadas(true),
    },

  ]

  return (
    <div className="pb-4">

      {/* Encabezado del Módulo */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <div>
          <h3 className="fw-bold mb-1 text-body d-flex align-items-center gap-2">
            <CIcon icon={cilChartPie} size="lg" style={{ color: '#12358dff' }} />

            <span>Reportes de Usuarios</span>

          </h3>
          <p className="text-body-secondary mb-0 small">
            Gestión de reportes del usuario del sistema.
          </p>
        </div>
      </div>

      {/* Grid de Tarjetas */}
      <CRow className="g-4">
        {userReports.map((report) => {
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
                  {/* Fila superior: Ícono en caja y Badge de Categoría */}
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

                  <div className="mb-3 pt-2 border-top border-light-subtle">
                    <div className="d-flex align-items-center gap-1.5 text-body-tertiary small">
                      <CIcon icon={cilFilter} size="sm" style={{ color: report.color }} />
                      <span className="fw-medium text-secondary" style={{ fontSize: "0.78rem" }}>
                        {report.filtroInfo}
                      </span>
                    </div>
                  </div>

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
      <EGModal visible={visibleEG} setVisible={setVisibleEG} />
      <UsuActModal visible={visibleAct} setVisible={setVisibleAct} />
      <MesDiaModal visible={visibleMD} setVisible={setVisibleMD} />
      <MDAModal visible={visibleAMD} setVisible={setVisibleAMD} />
      <MejoresUModal visible={visibleMejores} setVisible={setVisibleMejores} />
      <LibroUModal visible={visibleHistLib} setVisible={setVisibleHistLib} />
      <UsuNuevoModal visible={visibleNuevos} setVisible={setVisibleNuevos} />
      <SancionadasModal visible={visibleSancionadas} setVisible={setVisibleSancionadas} />
      <PendientesRenovacionModal
        visible={visiblePendientesRenovacion}
        setVisible={setVisiblePendientesRenovacion}
      />
      <VetadasModal
        visible={visibleVetadas}
        setVisible={setVisibleVetadas}
      />
    </div>
  )
}

export default Report_usu
