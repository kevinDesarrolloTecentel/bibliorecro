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
import { cilDescription, cilPencil, cilPlus, cilSync, cilTrash } from '@coreui/icons'
import { useEditorial } from '@/hooks/rco-libros/useEditorial'
import ModalEditorial from '@/components/details_bk/editorial'

const Editorial: React.FC = () => {
  const editoHook = useEditorial()
  const {
    handleOpen,
    handleRecargar,
    setBusquedaEditorial,
    loadingEditorial,
    editorialPaginados,
    editorialSeleccionado,
    setEditorialSeleccionado,
    handleEliminarEditorial,
    paginaActual,
    totalPaginas,
    totalEditoriales,
    totalFiltrados,
    handlePageChange,
    canCrearEditorial,
    canEditarEditorial,
    canEliminarEditorial,
    canVerInfoEditorial,
  } = editoHook

  const [tableKey, setTableKey] = useState(0)

  const handleRefresh = () => {
    setTableKey((prev) => prev + 1)
    handleRecargar()
  }

  const handleToggleSelect = (editorial: any) => {
    if (!canVerInfoEditorial) return

    const currentId = String(
      editorialSeleccionado?.ID_EDITORIAL ?? editorialSeleccionado?.id ?? '',
    )
    const targetId = String(editorial?.ID_EDITORIAL ?? editorial?.id ?? '')
    if (currentId && currentId === targetId) {
      setEditorialSeleccionado(null)
    } else {
      setEditorialSeleccionado(editorial)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'NOMBRE_EDITORIAL',
        label: 'Nombre de la Editorial',
        _style: { width: '100%' },
      },
    ],
    [],
  )

  return (
    <div className="pb-4 mx-auto" style={{ maxWidth: '820px' }}>
      <ModalEditorial editorialState={editoHook} />
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h4 className="fw-bold mb-1 text-body d-flex align-items-center gap-2">
            <CIcon icon={cilDescription} size="lg" style={{ color: '#36BBA7' }} />
            <span>Gestión de Editoriales</span>
          </h4>
          <p className="text-muted small mb-0">
            Administra el catálogo de las editoriales.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <CButton
            color="secondary"
            variant="outline"
            size="sm"
            disabled={loadingEditorial}
            className="d-flex align-items-center gap-1 shadow-sm"
            onClick={handleRefresh}
            title="Refrescar lista y reiniciar filtros"
          >
            <CIcon icon={cilSync} className={`me-1 ${loadingEditorial ? 'rotate-animation' : ''}`} />
            <span>{loadingEditorial ? 'Refrescando...' : 'Refrescar'}</span>
          </CButton>
          {canCrearEditorial && (
            <CButton
              color="success"
              variant="outline"
              size="sm"
              className="d-flex align-items-center gap-2 shadow-sm hover:text-white"
              onClick={() => handleOpen()}
            >
              <CIcon icon={cilPlus} />
              <span>Nueva Editorial</span>
            </CButton>
          )}
        </div>
      </div>

      <CCard className="shadow-sm border-0">
        <CCardHeader className="bg-transparent py-3 d-flex justify-content-between align-items-center">
          <span className="fw-semibold text-uppercase small d-inline-flex align-items-center gap-2">
            <CIcon icon={cilDescription} style={{ color: '#36BBA7' }} />
            <span>Listado de Editoriales</span>
          </span>
          <span className="text-body-secondary small">
            Total editoriales: <strong>{totalEditoriales}</strong>
          </span>
        </CCardHeader>

        <CCardBody className="p-0">
          <CSmartTable
            key={tableKey}
            clickableRows={canVerInfoEditorial}
            columns={columns}
            columnSorter
            cleaner
            itemsPerPage={10}
            loading={loadingEditorial}
            items={editorialPaginados as any[]}
            tableFilter={{ external: true }}
            tableFilterLabel="Filter:"
            tableFilterPlaceholder="Buscar por nombre de editorial..."
            onTableFilterChange={(q) => setBusquedaEditorial(q || '')}
            onRowClick={(item: any) => {
              if (canVerInfoEditorial) handleToggleSelect(item)
            }}
            noItemsLabel={
              loadingEditorial
                ? 'Cargando editoriales...'
                : 'No se encontraron editoriales en el catálogo'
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
              NOMBRE_EDITORIAL: (item: any) => (
                <td>
                  <span className="text-body font-monospace">
                    {item.NOMBRE_EDITORIAL}
                  </span>
                </td>
              ),
              details: (item: any) => {
                if (!canVerInfoEditorial) return null
                const targetId = String(item?.ID_EDITORIAL ?? item?.id ?? '')
                const selectedId = String(
                  editorialSeleccionado?.ID_EDITORIAL ?? editorialSeleccionado?.id ?? '',
                )
                const isVisible = Boolean(targetId && selectedId === targetId)

                return (
                  <CCollapse visible={isVisible} className="user-details-collapse">
                    <div className="user-details-content px-3 py-2 bg-body-tertiary border-top border-bottom rounded-bottom d-flex flex-wrap justify-content-end gap-2">
                      {canEditarEditorial && (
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
                      {canEliminarEditorial && (
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          className="d-flex align-items-center gap-1 hover:text-white shadow-sm"
                          onClick={() => handleEliminarEditorial(item)}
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
            Mostrando {editorialPaginados.length} de {totalFiltrados} editoriales (Página{' '}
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

export default Editorial
