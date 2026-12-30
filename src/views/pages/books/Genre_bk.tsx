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
import { cilNewspaper, cilPencil, cilPlus, cilSync, cilTrash } from '@coreui/icons'
import { useGenero } from '@/hooks/rco-libros/useGenero'
import ModalGen from '@/components/details_bk/genero'

const Genre: React.FC = () => {
  const generoHook = useGenero()
  const {
    handleOpen,
    handleRecargar,
    setBusquedaGenero,
    loadingGeneros,
    generoPaginados,
    generoSeleccionado,
    setGeneroSeleccionado,
    handleEliminarGenero,
    paginaActual,
    totalPaginas,
    totalGeneros,
    totalFiltrados,
    handlePageChange,
    canCrearGenero,
    canEditarGenero,
    canEliminarGenero,
    canVerInfoGenero,
  } = generoHook

  const [tableKey, setTableKey] = useState(0)

  const handleRefresh = () => {
    setTableKey((prev) => prev + 1)
    handleRecargar()
  }

  const handleToggleSelect = (genero: any) => {
    if (!canVerInfoGenero) return

    const currentId = String(
      generoSeleccionado?.ID_RCOGENERO ?? generoSeleccionado?.id ?? '',
    )
    const targetId = String(genero?.ID_RCOGENERO ?? genero?.id ?? '')
    if (currentId && currentId === targetId) {
      setGeneroSeleccionado(null)
    } else {
      setGeneroSeleccionado(genero)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'NOMBRE_RCOGENERO',
        label: 'Nombre del Género',
        _style: { width: '100%' },
      },
    ],
    [],
  )

  return (
    <div className="pb-4 mx-auto" style={{ maxWidth: '820px' }}>
      <ModalGen generoState={generoHook} />
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h4 className="fw-bold mb-1 text-body d-flex align-items-center gap-2">
            <CIcon icon={cilNewspaper} size="lg" style={{ color: '#1C69A8' }} />
            <span>Gestión de Géneros</span>
          </h4>
          <p className="text-muted small mb-0">
            Administra el catálogo de los géneros.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <CButton
            color="secondary"
            variant="outline"
            size="sm"
            disabled={loadingGeneros}
            className="d-flex align-items-center gap-1 shadow-sm"
            onClick={handleRefresh}
            title="Refrescar lista y reiniciar filtros"
          >
            <CIcon icon={cilSync} className={`me-1 ${loadingGeneros ? 'rotate-animation' : ''}`} />
            <span>{loadingGeneros ? 'Refrescando...' : 'Refrescar'}</span>
          </CButton>
          {canCrearGenero && (
            <CButton
              color="success"
              variant="outline"
              size="sm"
              className="d-flex align-items-center gap-2 shadow-sm hover:text-white"
              onClick={() => handleOpen()}
            >
              <CIcon icon={cilPlus} />
              <span>Nuevo Género</span>
            </CButton>
          )}
        </div>
      </div>

      <CCard className="shadow-sm border-0">
        <CCardHeader className="bg-transparent py-3 d-flex justify-content-between align-items-center">
          <span className="fw-semibold text-uppercase small d-inline-flex align-items-center gap-2">
            <CIcon icon={cilNewspaper} style={{ color: '#1C69A8' }} />
            <span>Listado de Géneros</span>
          </span>
          <span className="text-body-secondary small">
            Total géneros: <strong>{totalGeneros}</strong>
          </span>
        </CCardHeader>

        <CCardBody className="p-0">
          <CSmartTable
            key={tableKey}
            clickableRows={canVerInfoGenero}
            columns={columns}
            columnSorter
            cleaner
            itemsPerPage={10}
            loading={loadingGeneros}
            items={generoPaginados as any[]}
            tableFilter={{ external: true }}
            tableFilterLabel="Filter:"
            tableFilterPlaceholder="Buscar por nombre de género..."
            onTableFilterChange={(q) => setBusquedaGenero(q || '')}
            onRowClick={(item: any) => {
              if (canVerInfoGenero) handleToggleSelect(item)
            }}
            noItemsLabel={
              loadingGeneros
                ? 'Cargando géneros...'
                : 'No se encontraron géneros en el catálogo'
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
              NOMBRE_RCOGENERO: (item: any) => (
                <td>
                  <span className="text-body font-monospace">
                    {item.NOMBRE_RCOGENERO}
                  </span>
                </td>
              ),
              details: (item: any) => {
                if (!canVerInfoGenero) return null
                const targetId = String(item?.ID_RCOGENERO ?? item?.id ?? '')
                const selectedId = String(
                  generoSeleccionado?.ID_RCOGENERO ?? generoSeleccionado?.id ?? '',
                )
                const isVisible = Boolean(targetId && selectedId === targetId)

                return (
                  <CCollapse visible={isVisible} className="user-details-collapse">
                    <div className="user-details-content px-3 py-2 bg-body-tertiary border-top border-bottom rounded-bottom d-flex flex-wrap justify-content-end gap-2">
                      {canEditarGenero && (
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
                      {canEliminarGenero && (
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          className="d-flex align-items-center gap-1 hover:text-white shadow-sm"
                          onClick={() => handleEliminarGenero(item)}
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
            Mostrando {generoPaginados.length} de {totalFiltrados} géneros (Página{' '}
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

export default Genre
