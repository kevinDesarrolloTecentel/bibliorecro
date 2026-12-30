import React, { useState, useMemo, useEffect } from 'react'
import {
    CBadge,
    CButton,
    CFormSelect,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
    CSpinner,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react-pro"
import CIcon from "@coreui/icons-react"
import { cilExitToApp, cilLockLocked, cilShieldAlt, cilUser } from "@coreui/icons"
import { MisPermisosModulo, MisPermisosPantalla } from "@/slices/authSlice"
import { AdminRol } from "@/models/adm/rol.model"

interface ModalVerPermisosProps {
    visible: boolean
    setVisible: (v: boolean) => void
    modulos: MisPermisosModulo[]
    roles?: AdminRol[]
    loading?: boolean
    userName?: string
}

interface PermisoTablaRow {
    id: number | string
    modulo: string
    nombrePantalla: string
    pathPantalla: string
}

const ModalVerPermisos: React.FC<ModalVerPermisosProps> = ({
    visible,
    setVisible,
    modulos = [],
    loading = false,
    userName = '',
}) => {
    const [selectedModulo, setSelectedModulo] = useState<string>('todos')

    useEffect(() => {
        if (visible) {
            setSelectedModulo('todos')
        }
    }, [visible])

    const modulosFiltrados = useMemo(() => {
        if (selectedModulo === 'todos') return modulos
        return modulos.filter((m) => m.MODULO === selectedModulo)
    }, [modulos, selectedModulo])

    const rows = useMemo<PermisoTablaRow[]>(() => {
        const list: PermisoTablaRow[] = []
        modulosFiltrados.forEach((modulo: MisPermisosModulo, mIdx: number) => {
            const pantallas = Array.isArray(modulo.PANTALLAS) ? modulo.PANTALLAS : []
            pantallas.forEach((pantalla: MisPermisosPantalla, pIdx: number) => {
                list.push({
                    id: pantalla.ID_PERMISO ?? `${mIdx}-${pIdx}`,
                    modulo: modulo.MODULO || '-',
                    nombrePantalla: pantalla.NOMBRE_PERMISO || '-',
                    pathPantalla: pantalla.PATH_PERMISO || '-',
                })
            })
        })
        return list
    }, [modulosFiltrados])

    return (
        <CModal
            visible={visible}
            onClose={() => setVisible(false)}
            size="lg"
            alignment="center"
            scrollable
            backdrop="static"
        >
            <CModalHeader className="border-bottom py-3 px-4 bg-body-tertiary">
                <CModalTitle className="d-flex align-items-center gap-2 fs-5 fw-bold text-body">
                    <CIcon icon={cilShieldAlt} size="lg" className="text-body" />
                    <span>Módulos y Pantallas Asignadas</span>
                </CModalTitle>
            </CModalHeader>

            <CModalBody className="p-4 bg-body">
                {/* Cabecera del usuario y filtro por módulo */}
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-3 border-bottom bg-body-tertiary p-3 rounded-3">
                    <div className="d-flex align-items-center gap-2">
                        <CIcon icon={cilUser} className="text-primary" />
                        <span className="text-body-secondary small">Usuario:</span>
                        <strong className="text-body">{userName || 'Usuario Actual'}</strong>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2">
                        <CFormSelect
                            size="sm"
                            value={selectedModulo}
                            onChange={(e) => setSelectedModulo(e.target.value)}
                            style={{ width: 'auto', minWidth: '185px' }}
                            aria-label="Filtrar por módulo"
                        >
                            <option value="todos">Todos los módulos</option>
                            {modulos.map((m, idx) => (
                                <option key={`${m.MODULO}-${idx}`} value={m.MODULO}>
                                    {m.MODULO}
                                </option>
                            ))}
                        </CFormSelect>

                        <CBadge color="primary" shape="rounded-pill" className="px-3 py-2">
                            {rows.length} {rows.length === 1 ? 'Pantalla' : 'Pantallas'}
                        </CBadge>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <CSpinner color="primary" />
                        <div className="text-body-secondary small mt-2">Cargando permisos...</div>
                    </div>
                ) : rows.length > 0 ? (
                    <div className="table-responsive">
                        <CTable hover striped bordered align="middle" className="mb-0 text-center">
                            <CTableHead className="bg-body-tertiary">
                                <CTableRow>
                                    <CTableHeaderCell style={{ width: '10%' }} className="text-body-secondary py-2">
                                        #
                                    </CTableHeaderCell>
                                    <CTableHeaderCell style={{ width: '30%' }} className="text-start text-body-secondary py-2">
                                        Módulo
                                    </CTableHeaderCell>
                                    <CTableHeaderCell style={{ width: '35%' }} className="text-start text-body-secondary py-2">
                                        Pantalla
                                    </CTableHeaderCell>
                                    <CTableHeaderCell style={{ width: '25%' }} className="text-start text-body-secondary py-2">
                                        Ruta
                                    </CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {rows.map((row, index) => (
                                    <CTableRow key={row.id}>
                                        <CTableDataCell className="fw-semibold text-body-secondary">
                                            {index + 1}
                                        </CTableDataCell>
                                        <CTableDataCell className="text-start">
                                            <span className="fw-bold text-body">
                                                {row.modulo}
                                            </span>
                                        </CTableDataCell>
                                        <CTableDataCell className="text-start">
                                            <span className="text-body">
                                                {row.nombrePantalla}
                                            </span>
                                        </CTableDataCell>
                                        <CTableDataCell className="text-start">
                                            <span className="font-monospace small text-body-secondary">
                                                {row.pathPantalla}
                                            </span>
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    </div>
                ) : (
                    <div className="text-center py-4 text-body-secondary">
                        <CIcon icon={cilLockLocked} size="xxl" className="mb-2 text-body-secondary opacity-50" />
                        <p className="mb-0 small">No tienes módulos ni pantallas asignadas.</p>
                    </div>
                )}
            </CModalBody>

            <CModalFooter className="border-top py-2 px-4 d-flex justify-content-end bg-body-tertiary">
                <CButton
                    color="secondary"
                    variant="outline"
                    size="sm"
                    className="d-flex align-items-center gap-1 shadow-sm"
                    onClick={() => setVisible(false)}
                >
                    <CIcon icon={cilExitToApp} className="me-1" />
                    <span>Cerrar</span>
                </CButton>
            </CModalFooter>
        </CModal>
    )
}

export default ModalVerPermisos
