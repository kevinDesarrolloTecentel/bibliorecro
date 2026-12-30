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
import { cilPencil, cilPlus, cilSync, cilTrash, cilUser } from '@coreui/icons'
import useAutor from '@/hooks/rco-libros/useAutor'
import ModalAt from '@/components/details_bk/author'

const Author: React.FC = () => {
  const autorHook = useAutor()
  const {
    handleOpen,
    handleRecargar,
    autoresFiltrados,
    handleEliminarAutor,
    loadingAutores,
    setBusquedaAutor,
    autorSeleccionado,
    setAutorSeleccionado,
    paginaActual,
    totalPaginas,
    totalAutores,
    totalFiltrados,
    handlePageChange,
    canCrearAutor,
    canEditarAutor,
    canEliminarAutor,
    canVerInfoAutor,
  } = autorHook

  const [tableKey, setTableKey] = useState(0)

  const handleRefresh = () => {
    setTableKey((prev) => prev + 1)
    handleRecargar()
  }

  const handleToggleSelect = (autor: any) => {
    if (!canVerInfoAutor) return

    const currentId = String(autorSeleccionado?.ID_AUTOR ?? autorSeleccionado?.id ?? '')
    const targetId = String(autor?.ID_AUTOR ?? autor?.id ?? '')
    if (currentId && currentId === targetId) {
      setAutorSeleccionado(null)
    } else {
      setAutorSeleccionado(autor)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'NOMBRE_AUTOR',
        label: 'Nombre del Autor',
        _style: { width: '100%' },
      },
    ],
    [],
  )

  return (
    <div className="pb-4 mx-auto" style={{ maxWidth: '820px' }}>
      <ModalAt autorState={autorHook} />
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h4 className="fw-bold mb-1 text-body d-flex align-items-center gap-2">
            <CIcon icon={cilUser} size="lg" style={{ color: '#0a9b05ff' }} />
            <span>Gestión de Autores</span>
          </h4>
          <p className="text-muted small mb-0">
            Administra el catálogo de autores.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <CButton
            color="secondary"
            variant="outline"
            size="sm"
            disabled={loadingAutores}
            className="d-flex align-items-center gap-1 shadow-sm"
            onClick={handleRefresh}
            title="Refrescar lista y reiniciar filtros"
          >
            <CIcon icon={cilSync} className={`me-1 ${loadingAutores ? 'rotate-animation' : ''}`} />
            <span>{loadingAutores ? 'Refrescando...' : 'Refrescar'}</span>
          </CButton>
          {canCrearAutor && (
            <CButton
              color="success"
              variant="outline"
              size="sm"
              className="d-flex align-items-center gap-2 shadow-sm hover:text-white"
              onClick={() => handleOpen()}
            >
              <CIcon icon={cilPlus} />
              <span>Nuevo Autor</span>
            </CButton>
          )}
        </div>
      </div>

      <CCard className="shadow-sm border-0">
        <CCardHeader className="bg-transparent py-3 d-flex justify-content-between align-items-center">
          <span className="fw-semibold text-uppercase small d-inline-flex align-items-center gap-2">
            <CIcon icon={cilUser} style={{ color: '#0a9b05ff' }} />
            <span>Listado de Autores</span>
          </span>
          <span className="text-body-secondary small">
            Total autores: <strong>{totalAutores}</strong>
          </span>
        </CCardHeader>

        <CCardBody className="p-0">
          <CSmartTable
            key={tableKey}
            clickableRows={canVerInfoAutor}
            columns={columns}
            columnSorter
            cleaner
            loading={loadingAutores}
            items={autoresFiltrados as any[]}
            itemsPerPage={10}
            tableFilter={{ external: true }}
            tableFilterLabel="Filter:"
            tableFilterPlaceholder="Buscar por nombre de autor..."
            onTableFilterChange={(q) => setBusquedaAutor(q || '')}
            onRowClick={(item: any) => {
              if (canVerInfoAutor) handleToggleSelect(item)
            }}
            noItemsLabel={
              loadingAutores
                ? 'Cargando autores...'
                : 'No se encontraron autores en el catálogo'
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
              NOMBRE_AUTOR: (item: any) => (
                <td>
                  <span className="text-body font-monospace">
                    {item.NOMBRE_AUTOR}
                  </span>
                </td>
              ),
              details: (item: any) => {
                if (!canVerInfoAutor) return null
                const targetId = String(item?.ID_AUTOR ?? item?.id ?? '')
                const selectedId = String(
                  autorSeleccionado?.ID_AUTOR ?? autorSeleccionado?.id ?? '',
                )
                const isVisible = Boolean(targetId && selectedId === targetId)

                return (
                  <CCollapse visible={isVisible} className="user-details-collapse">
                    <div className="user-details-content px-3 py-2 bg-body-tertiary border-top border-bottom rounded-bottom d-flex flex-wrap justify-content-end gap-2">
                      {canEditarAutor && (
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
                      {canEliminarAutor && (
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          className="d-flex align-items-center gap-1 hover:text-white shadow-sm"
                          onClick={() => handleEliminarAutor(item)}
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
            Mostrando {autoresFiltrados.length} de {totalFiltrados} autores (Página{' '}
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

export default Author
