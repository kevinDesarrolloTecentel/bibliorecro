import { useMemo, useState } from 'react'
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
import {
  cilBookmark,
  cilPencil,
  cilPlus,
  cilSync,
  cilTrash,
} from '@coreui/icons'
import ModalCate from '@/components/details_bk/category'
import useCategoria from '@/hooks/rco-libros/useCategoria'
import { Categoria } from '@/models/rco/categoria.model'

const Category = () => {
  const categoriaHook = useCategoria()

  const {
    handleOpen,
    handleRecargar,
    categoriasPaginadas,
    loadingCategorias,
    setBusquedaCategoria,
    categoriaSeleccionada,
    setCategoriaSeleccionada,
    handleEliminarCategoria,
    paginaActual,
    totalPaginas,
    totalCategorias,
    totalFiltradas,
    handlePageChange,
    canCrearCategoria,
    canEditarCategoria,
    canEliminarCategoria,
    canVerInfoCategoria,
  } = categoriaHook

  const [tableKey, setTableKey] = useState(0)

  const handleRefresh = () => {
    setTableKey((prev) => prev + 1)
    handleRecargar()
  }

  const handleToggleSelect = (cat: Categoria) => {
    if (!canVerInfoCategoria) return

    const currentId = String(categoriaSeleccionada?.ID_CATEGORIA ?? categoriaSeleccionada?.id ?? '')
    const targetId = String(cat?.ID_CATEGORIA ?? cat?.id ?? '')
    if (currentId && currentId === targetId) {
      setCategoriaSeleccionada(null)
    } else {
      setCategoriaSeleccionada(cat)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'CODIGO_CATEGORIA',
        label: 'Código',
        _style: { width: '18%' },
      },
      {
        key: 'NOMBRE_CATEGORIA',
        label: 'Nombre de la Categoría',
        _style: { width: '82%' },
      },
    ],
    [],
  )

  return (
    <div className="pb-4 mx-auto" style={{ maxWidth: '820px' }}>
      <ModalCate categoriaState={categoriaHook} />
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <CIcon icon={cilBookmark} size="lg" style={{ color: '#D97706' }} />
            <span>Gestión de Categorías</span>
          </h4>
          <p className="text-muted small mb-0">
            Administra el catálogo de categorías.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <CButton
            color="secondary"
            variant="outline"
            size="sm"
            disabled={loadingCategorias}
            className="d-flex align-items-center gap-1 shadow-sm"
            onClick={handleRefresh}
            title="Refrescar lista y reiniciar filtros"
          >
            <CIcon icon={cilSync} className={`me-1 ${loadingCategorias ? 'rotate-animation' : ''}`} />
            <span>{loadingCategorias ? 'Refrescando...' : 'Refrescar'}</span>
          </CButton>
          {canCrearCategoria && (
            <CButton
              color="success"
              variant="outline"
              size="sm"
              className="d-flex align-items-center gap-2 shadow-sm hover:text-white"
              onClick={() => handleOpen()}
            >
              <CIcon icon={cilPlus} />
              <span>Nueva Categoría</span>
            </CButton>
          )}
        </div>
      </div>

      <CCard className="shadow-sm border-0">
        <CCardHeader className="bg-transparent py-3 d-flex justify-content-between align-items-center">
          <span className="fw-semibold text-uppercase small d-inline-flex align-items-center gap-2">
            <CIcon icon={cilBookmark} style={{ color: '#D97706' }} />
            <span>Listado de Categorías</span>
          </span>
          <span className="text-body-secondary small">
            Total categorías: <strong>{totalCategorias}</strong>
          </span>
        </CCardHeader>

        <CCardBody className="p-0">
          <CSmartTable
            key={tableKey}
            clickableRows={canVerInfoCategoria}
            columns={columns}
            columnSorter
            cleaner
            loading={loadingCategorias}
            items={categoriasPaginadas as any[]}
            itemsPerPage={10}
            tableFilter={{ external: true }}
            tableFilterLabel="Filter:"
            tableFilterPlaceholder="Buscar por nombre de categoría..."
            onTableFilterChange={(q) => setBusquedaCategoria(q || '')}
            onRowClick={(item: any) => {
              if (canVerInfoCategoria) handleToggleSelect(item)
            }}
            noItemsLabel={
              loadingCategorias
                ? 'Cargando categorías...'
                : 'No se encontraron categorías en el catálogo'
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
              CODIGO_CATEGORIA: (item: any) => (
                <td>
                  <span className="text-body font-monospace">
                    {item.CODIGO_CATEGORIA || '-'}
                  </span>
                </td>
              ),
              NOMBRE_CATEGORIA: (item: any) => (
                <td>
                  <span className="text-body font-monospace">
                    {item.NOMBRE_CATEGORIA}
                  </span>
                </td>
              ),
              details: (item: any) => {
                if (!canVerInfoCategoria) return null
                const targetId = String(item?.ID_CATEGORIA ?? item?.id ?? '')
                const selectedId = String(
                  categoriaSeleccionada?.ID_CATEGORIA ?? categoriaSeleccionada?.id ?? '',
                )
                const isVisible = Boolean(targetId && selectedId === targetId)

                return (
                  <CCollapse visible={isVisible} className="user-details-collapse">
                    <div className="user-details-content px-3 py-2 bg-body-tertiary border-top border-bottom rounded-bottom d-flex flex-wrap justify-content-end gap-2">
                      {canEditarCategoria && (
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
                      {canEliminarCategoria && (
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          className="d-flex align-items-center gap-1 hover:text-white shadow-sm"
                          onClick={() => handleEliminarCategoria(item)}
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
            Mostrando {categoriasPaginadas.length} de {totalFiltradas} categorías (Página{' '}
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

export default Category
