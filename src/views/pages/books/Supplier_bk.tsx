import React, { useMemo, useState } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCollapse,
  CSmartPagination,
  CSmartTable,
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import { cilPencil, cilPlus, cilSync, cilTrash, cilTruck } from '@coreui/icons'
import useProveedor from '@/hooks/rco-libros/useProveedor'
import ModalPv from '@/components/details_bk/proveedor'

const Supplier: React.FC = () => {
  const proveedorHook = useProveedor()
  const {
    handleOpen,
    handleRecargar,
    proveedoresPaginados,
    loadingProveedor,
    setBusquedaProveedor,
    proveedorSeleccionado,
    setProveedorSeleccionado,
    handleEliminarProveedor,
    paginaActual,
    totalPaginas,
    totalProveedores,
    totalFiltrados,
    handlePageChange,
    canCrearProveedor,
    canEditarProveedor,
    canEliminarProveedor,
    canVerInfoProveedor,
  } = proveedorHook

  const [tableKey, setTableKey] = useState(0)

  const handleRefresh = () => {
    setTableKey((prev) => prev + 1)
    handleRecargar()
  }

  const handleToggleSelect = (proveedor: any) => {
    if (!canVerInfoProveedor) return

    const currentId = String(
      proveedorSeleccionado?.ID_PROVEEDOR ?? proveedorSeleccionado?.id ?? '',
    )
    const targetId = String(proveedor?.ID_PROVEEDOR ?? proveedor?.id ?? '')
    if (currentId && currentId === targetId) {
      setProveedorSeleccionado(null)
    } else {
      setProveedorSeleccionado(proveedor)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'NOMBRE_PROVEEDOR',
        label: 'Nombre del Proveedor',
        _style: { width: '100%' },
      },
    ],
    [],
  )

  return (
    <div className="pb-4 mx-auto" style={{ maxWidth: '820px' }}>
      <ModalPv proveedorState={proveedorHook} />
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h4 className="fw-bold mb-1 text-body d-flex align-items-center gap-2">
            <CIcon icon={cilTruck} size="lg" style={{ color: '#193CB8' }} />
            <span>Gestión de Proveedores</span>
          </h4>
          <p className="text-muted small mb-0">
            Administra el catálogo de proveedores.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <CButton
            color="secondary"
            variant="outline"
            size="sm"
            disabled={loadingProveedor}
            className="d-flex align-items-center gap-1 shadow-sm"
            onClick={handleRefresh}
            title="Refrescar lista y reiniciar filtros"
          >
            <CIcon icon={cilSync} className={`me-1 ${loadingProveedor ? 'rotate-animation' : ''}`} />
            <span>{loadingProveedor ? 'Refrescando...' : 'Refrescar'}</span>
          </CButton>
          {canCrearProveedor && (
            <CButton
              color="success"
              variant="outline"
              size="sm"
              className="d-flex align-items-center gap-2 shadow-sm hover:text-white"
              onClick={() => handleOpen()}
            >
              <CIcon icon={cilPlus} />
              <span>Nuevo Proveedor</span>
            </CButton>
          )}
        </div>
      </div>

      <CCard className="shadow-sm border-0">
        <CCardHeader className="bg-transparent py-3 d-flex justify-content-between align-items-center">
          <span className="fw-semibold text-uppercase small d-inline-flex align-items-center gap-2">
            <CIcon icon={cilTruck} style={{ color: '#193CB8' }} />
            <span>Listado de Proveedores</span>
          </span>
          <span className="text-body-secondary small">
            Total proveedores: <strong>{totalProveedores}</strong>
          </span>
        </CCardHeader>

        <CCardBody className="p-0">
          <CSmartTable
            key={tableKey}
            clickableRows={canVerInfoProveedor}
            columns={columns}
            columnSorter
            cleaner
            itemsPerPage={10}
            loading={loadingProveedor}
            items={proveedoresPaginados as any[]}
            tableFilter={{ external: true }}
            tableFilterLabel="Filter:"
            tableFilterPlaceholder="Buscar por nombre de proveedor..."
            onTableFilterChange={(q) => setBusquedaProveedor(q || '')}
            onRowClick={(item: any) => {
              if (canVerInfoProveedor) handleToggleSelect(item)
            }}
            noItemsLabel={
              loadingProveedor
                ? 'Cargando proveedores...'
                : 'No se encontraron proveedores en el catálogo'
            }
            tableProps={{
              responsive: true,
              striped: true,
              hover: true,
              className: 'mb-0',
            }}
            tableBodyProps={{
              className: 'align-middle',
            }}
            scopedColumns={{
              NOMBRE_PROVEEDOR: (item: any) => (
                <td>
                  <span className="text-body font-monospace">
                    {item.NOMBRE_PROVEEDOR}
                  </span>
                </td>
              ),
              details: (item: any) => {
                if (!canVerInfoProveedor) return null
                const targetId = String(item?.ID_PROVEEDOR ?? item?.id ?? '')
                const selectedId = String(
                  proveedorSeleccionado?.ID_PROVEEDOR ?? proveedorSeleccionado?.id ?? '',
                )
                const isVisible = Boolean(targetId && selectedId === targetId)

                return (
                  <CCollapse visible={isVisible} className="user-details-collapse">
                    <div className="user-details-content px-3 py-2 bg-body-tertiary border-top border-bottom rounded-bottom d-flex flex-wrap justify-content-end gap-2">
                      {canEditarProveedor && (
                        <CButton
                          color="success"
                          variant="outline"
                          size="sm"
                          className="d-flex align-items-center gap-1 hover:text-white shadow-sm"
                          onClick={() => handleOpen(item)}
                        >
                          <CIcon icon={cilPencil} size="sm" />
                          <span>Editar</span>
                        </CButton>
                      )}
                      {canEliminarProveedor && (
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          className="d-flex align-items-center gap-1 hover:text-white shadow-sm"
                          onClick={() => handleEliminarProveedor(item)}
                        >
                          <CIcon icon={cilTrash} size="sm" />
                          <span>Eliminar</span>
                        </CButton>
                      )}
                    </div>
                  </CCollapse>
                )
              },
            }}
          />
        </CCardBody>

        <CCardFooter className="bg-body py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="text-muted small">
            Mostrando {proveedoresPaginados.length} de {totalFiltrados} proveedores (Página{' '}
            {paginaActual} de {totalPaginas})
          </span>
          <CSmartPagination
            size="sm"
            activePage={paginaActual}
            pages={totalPaginas}
            onActivePageChange={handlePageChange}
          />
        </CCardFooter>
      </CCard>
    </div>
  )
}

export default Supplier
