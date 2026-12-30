import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { CatalogoOption } from '@/models/rco/libros.model'
import { SelectPaginationProps } from '@/components/details_bk/SearchableSelect'
import { CatLibros } from '@/Service/rco/CatLib'
import { ListarGeneroLib } from '@/Service/rco/GenLib'
import { ListarEditLib } from '@/Service/rco/EditLib'
import { ListarProveedorLib } from '@/Service/rco/ProveedorLib'

export interface PaginatedCatalogoParams {
  page?: number
  nombre?: string
  per_page?: number
}

export interface PaginatedCatalogoResult {
  options: CatalogoOption[]
  loading: boolean
  pagination: SelectPaginationProps
  reset: () => void
}

interface Page1CacheEntry {
  options: CatalogoOption[]
  page: number
  lastPage: number
  total: number
}

const page1Cache = new Map<Function, Page1CacheEntry>()
const pendingPage1Promises = new Map<Function, Promise<Page1CacheEntry | null>>()

export const clearPaginatedCatalogoCache = (fetcher?: Function) => {
  if (fetcher) {
    page1Cache.delete(fetcher)
    pendingPage1Promises.delete(fetcher)
  } else {
    page1Cache.clear()
    pendingPage1Promises.clear()
  }
}

const mapCategoria = (c: any): CatalogoOption => ({
  value: c.ID_CATEGORIA,
  label: c.NOMBRE_CATEGORIA,
})

const mapGenero = (g: any): CatalogoOption => ({
  value: g.ID_RCOGENERO,
  label: g.NOMBRE_RCOGENERO,
})

const mapEditorial = (e: any): CatalogoOption => ({
  value: e.ID_EDITORIAL,
  label: e.NOMBRE_EDITORIAL,
})

const mapProveedor = (p: any): CatalogoOption => ({
  value: p.ID_PROVEEDOR,
  label: p.NOMBRE_PROVEEDOR,
})

export const usePaginatedCatalogo = (
  fetcher: (params?: PaginatedCatalogoParams) => Promise<any>,
  mapItem: (item: any) => CatalogoOption,
  enabled: boolean = true,
): PaginatedCatalogoResult => {
  const [options, setOptions] = useState<CatalogoOption[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [nombre, setNombre] = useState('')
  const requestIdRef = useRef(0)

  const fetchPage = useCallback(
    async (targetPage: number, targetSearch: string) => {
      const currentReqId = ++requestIdRef.current
      const isDefaultPage1 = targetPage === 1 && !targetSearch.trim()

      if (isDefaultPage1) {
        const cached = page1Cache.get(fetcher)
        if (cached) {
          setOptions(cached.options)
          setPage(cached.page)
          setLastPage(cached.lastPage)
          setTotal(cached.total)
          setLoading(false)
          return
        }

        let inFlight = pendingPage1Promises.get(fetcher)
        if (!inFlight) {
          inFlight = (async (): Promise<Page1CacheEntry | null> => {
            try {
              const res = await fetcher({ page: 1, per_page: 10 })
              const rawList: any[] = Array.isArray(res?.data)
                ? res.data
                : Array.isArray(res)
                  ? res
                  : []
              const mapped = rawList
                .map(mapItem)
                .filter((item) => item.value !== undefined && item.value !== null && item.label)
              const entry: Page1CacheEntry = {
                options: mapped,
                page: Number(res?.current_page) || 1,
                lastPage: Number(res?.last_page) || 1,
                total: Number(res?.total) || mapped.length,
              }
              page1Cache.set(fetcher, entry)
              return entry
            } catch (error) {
              console.error('Error cargando catálogo paginado:', error)
              return null
            } finally {
              pendingPage1Promises.delete(fetcher)
            }
          })()
          pendingPage1Promises.set(fetcher, inFlight)
        }

        setLoading(true)
        const entry = await inFlight
        if (currentReqId !== requestIdRef.current) return
        if (entry) {
          setOptions(entry.options)
          setPage(entry.page)
          setLastPage(entry.lastPage)
          setTotal(entry.total)
        }
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        const res = await fetcher({
          page: targetPage,
          nombre: targetSearch || undefined,
          per_page: 10,
        })
        if (currentReqId !== requestIdRef.current) return

        const rawList: any[] = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : []

        const mapped = rawList
          .map(mapItem)
          .filter((item) => item.value !== undefined && item.value !== null && item.label)

        setOptions(mapped)
        setPage(Number(res?.current_page) || targetPage)
        setLastPage(Number(res?.last_page) || 1)
        setTotal(Number(res?.total) || mapped.length)
      } catch (error) {
        if (currentReqId !== requestIdRef.current) return
        console.error('Error cargando catálogo paginado:', error)
      } finally {
        if (currentReqId === requestIdRef.current) {
          setLoading(false)
        }
      }
    },
    [fetcher, mapItem],
  )

  useEffect(() => {
    if (!enabled) return
    fetchPage(page, nombre)
  }, [enabled, page, nombre, fetchPage])

  const handlePageChange = useCallback((nextPage: number) => {
    setPage((prev) => (nextPage >= 1 ? nextPage : prev))
  }, [])

  const handleSearchChange = useCallback((nextSearch: string) => {
    setNombre(nextSearch)
    setPage(1)
  }, [])

  const reset = useCallback(() => {
    setNombre('')
    setPage(1)
  }, [])

  const pagination = useMemo<SelectPaginationProps>(
    () => ({
      page,
      lastPage,
      total,
      loading,
      onPageChange: handlePageChange,
      onSearchChange: handleSearchChange,
    }),
    [page, lastPage, total, loading, handlePageChange, handleSearchChange],
  )

  return { options, loading, pagination, reset }
}

export const useBookPaginatedCatalogos = (enabled: boolean) => {
  const categorias = usePaginatedCatalogo(CatLibros, mapCategoria, enabled)
  const generos = usePaginatedCatalogo(ListarGeneroLib, mapGenero, enabled)
  const editoriales = usePaginatedCatalogo(ListarEditLib, mapEditorial, enabled)
  const proveedores = usePaginatedCatalogo(ListarProveedorLib, mapProveedor, enabled)

  return {
    categorias,
    generos,
    editoriales,
    proveedores,
  }
}

/**
 * Pagina y filtra localmente un catálogo ya cargado por completo en memoria
 * (por ejemplo, Autores desde /autors), con el mismo formato de paginación.
 */
export const useLocalPaginatedOptions = (
  allOptions: CatalogoOption[],
  pageSize: number = 10,
  loading: boolean = false,
): PaginatedCatalogoResult => {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return allOptions
    return allOptions.filter((opt) => opt.label.toLowerCase().includes(q))
  }, [allOptions, search])

  const lastPage = Math.max(1, Math.ceil(filteredOptions.length / pageSize))
  const safePage = Math.min(page, lastPage)

  const options = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredOptions.slice(start, start + pageSize)
  }, [filteredOptions, safePage, pageSize])

  const handlePageChange = useCallback((nextPage: number) => {
    setPage((prev) => (nextPage >= 1 ? nextPage : prev))
  }, [])

  const handleSearchChange = useCallback((nextSearch: string) => {
    setSearch(nextSearch)
    setPage(1)
  }, [])

  const reset = useCallback(() => {
    setSearch('')
    setPage(1)
  }, [])

  const pagination = useMemo<SelectPaginationProps>(
    () => ({
      page: safePage,
      lastPage,
      total: filteredOptions.length,
      loading,
      onPageChange: handlePageChange,
      onSearchChange: handleSearchChange,
    }),
    [safePage, lastPage, filteredOptions.length, loading, handlePageChange, handleSearchChange],
  )

  return { options, loading, pagination, reset }
}
