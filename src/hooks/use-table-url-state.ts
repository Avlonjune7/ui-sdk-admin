import { useMemo, useState } from 'react'
import type {
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  SortingState,
} from '@tanstack/react-table'

type SearchRecord = Record<string, unknown>

export type NavigateFn = (opts: {
  search:
    | true
    | SearchRecord
    | ((prev: SearchRecord) => Partial<SearchRecord> | SearchRecord)
  replace?: boolean
}) => void

type UseTableUrlStateParams = {
  search: SearchRecord
  navigate: NavigateFn
  pagination?: {
    pageKey?: string
    pageSizeKey?: string
    defaultPageSize?: number
  }
  globalFilter?: {
    enabled?: boolean
    key?: string
    trim?: boolean
  }
  sorting?: {
    sortByKey?: string
    sortOrderKey?: string
  }
  columnFilters?: ColumnFilterConfig[]
}

type ColumnFilterConfig = {
  columnId: string
  searchKey: string
  type: 'array' | 'string'
  serialize?: (value: unknown) => unknown
  deserialize?: (value: unknown) => unknown
}

function singleSort(id: unknown, desc: boolean): SortingState {
  return typeof id === 'string' && id.trim() ? [{ id: id.trim(), desc }] : []
}

function filterValue(cfg: ColumnFilterConfig, value: unknown) {
  if (cfg.type === 'string') {
    return typeof value === 'string' && value.trim() !== '' ? value : undefined
  }
  return Array.isArray(value) && value.length > 0 ? value : undefined
}

function filterUrlValue(cfg: ColumnFilterConfig, filters: ColumnFiltersState) {
  return filterValue(cfg, filters.find((f) => f.id === cfg.columnId)?.value)
}

// Local state that follows the URL when it changes from outside (Back,
// Forward, a link), but not when the URL is only catching up to our own writes.
function useUrlBackedState<T>(urlValue: T, toUrlKey: (value: T) => string) {
  const urlKey = toUrlKey(urlValue)
  const [value, setValue] = useState(urlValue)
  const [seen, setSeen] = useState({ urlKey, pending: [] as string[] })

  if (seen.urlKey !== urlKey) {
    const ownWrite = seen.pending.indexOf(urlKey)
    if (ownWrite === -1) {
      setValue(urlValue)
      setSeen({ urlKey, pending: [] })
    } else {
      setSeen({ urlKey, pending: seen.pending.slice(ownWrite + 1) })
    }
  }

  const setLocal = (next: T) => {
    const nextKey = toUrlKey(next)
    setValue(next)
    setSeen((s) =>
      (s.pending[s.pending.length - 1] ?? s.urlKey) === nextKey
        ? s
        : { ...s, pending: [...s.pending, nextKey] }
    )
  }

  return [value, setLocal] as const
}

type UseTableUrlStateReturn = {
  // Global filter
  globalFilter?: string
  onGlobalFilterChange?: OnChangeFn<string>
  // Column filters
  columnFilters: ColumnFiltersState
  onColumnFiltersChange: OnChangeFn<ColumnFiltersState>
  // Pagination
  pagination: PaginationState
  onPaginationChange: OnChangeFn<PaginationState>
  // Sorting
  sorting: SortingState
  onSortingChange: OnChangeFn<SortingState>
  // Helpers
  resetFilters: () => void
  ensurePageInRange: (
    pageCount: number,
    opts?: { resetTo?: 'first' | 'last' }
  ) => void
}

export function useTableUrlState(
  params: UseTableUrlStateParams
): UseTableUrlStateReturn {
  const {
    search,
    navigate,
    pagination: paginationCfg,
    globalFilter: globalFilterCfg,
    sorting: sortingCfg,
    columnFilters: columnFiltersCfg = [],
  } = params

  const pageKey = paginationCfg?.pageKey ?? 'page'
  const pageSizeKey = paginationCfg?.pageSizeKey ?? 'pageSize'
  const defaultPageSize = paginationCfg?.defaultPageSize ?? 10

  const sortByKey = sortingCfg?.sortByKey ?? 'sortBy'
  const sortOrderKey = sortingCfg?.sortOrderKey ?? 'sortOrder'

  const globalFilterKey = globalFilterCfg?.key ?? 'filter'
  const globalFilterEnabled = globalFilterCfg?.enabled ?? true
  const trimGlobal = globalFilterCfg?.trim ?? true

  // Column filters as the URL holds them
  const urlColumnFilters: ColumnFiltersState = useMemo(() => {
    const collected: ColumnFiltersState = []
    for (const cfg of columnFiltersCfg) {
      const raw = search[cfg.searchKey]
      const value = filterValue(
        cfg,
        cfg.deserialize ? cfg.deserialize(raw) : raw
      )
      if (value !== undefined) collected.push({ id: cfg.columnId, value })
    }
    return collected
  }, [columnFiltersCfg, search])

  // The column filters the URL ends up with once `filters` are written to it
  const toColumnFiltersUrlKey = (filters: ColumnFiltersState) =>
    JSON.stringify(columnFiltersCfg.map((cfg) => filterUrlValue(cfg, filters)))

  const [columnFilters, setColumnFilters] = useUrlBackedState(
    urlColumnFilters,
    toColumnFiltersUrlKey
  )

  const pagination: PaginationState = useMemo(() => {
    const rawPage = search[pageKey]
    const rawPageSize = search[pageSizeKey]
    const pageNum = typeof rawPage === 'number' ? rawPage : 1
    const pageSizeNum =
      typeof rawPageSize === 'number' ? rawPageSize : defaultPageSize
    return { pageIndex: Math.max(0, pageNum - 1), pageSize: pageSizeNum }
  }, [search, pageKey, pageSizeKey, defaultPageSize])

  const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater
    const nextPage = next.pageIndex + 1
    const nextPageSize = next.pageSize
    navigate({
      search: (prev) => ({
        ...prev,
        [pageKey]: nextPage <= 1 ? undefined : nextPage,
        [pageSizeKey]:
          nextPageSize === defaultPageSize ? undefined : nextPageSize,
      }),
    })
  }

  const rawGlobalFilter = search[globalFilterKey]
  const toGlobalFilterUrlKey = (value: string) =>
    trimGlobal ? value.trim() : value
  const [globalFilter, setGlobalFilter] = useUrlBackedState(
    typeof rawGlobalFilter === 'string' ? rawGlobalFilter : '',
    toGlobalFilterUrlKey
  )

  const onGlobalFilterChange: OnChangeFn<string> | undefined =
    globalFilterEnabled
      ? (updater) => {
          const next =
            typeof updater === 'function' ? updater(globalFilter) : updater
          const value = toGlobalFilterUrlKey(next)
          setGlobalFilter(next)
          // Only spaces changed: the URL and the rows stay, so does the page
          if (value === toGlobalFilterUrlKey(globalFilter)) return
          navigate({
            // Typing replaces the history entry, so one Back leaves the search
            replace: toGlobalFilterUrlKey(globalFilter) !== '',
            search: (prev) => ({
              ...prev,
              [pageKey]: undefined,
              [globalFilterKey]: value ? value : undefined,
            }),
          })
        }
      : undefined

  const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (updater) => {
    const next =
      typeof updater === 'function' ? updater(columnFilters) : updater
    setColumnFilters(next)

    const patch: Record<string, unknown> = {}
    for (const cfg of columnFiltersCfg) {
      const value = filterUrlValue(cfg, next)
      const serialize = cfg.serialize ?? ((v: unknown) => v)
      patch[cfg.searchKey] = value === undefined ? undefined : serialize(value)
    }

    // Typing in a text filter that already has a value replaces the history
    // entry; a facet or a new text filter pushes one
    const changed = columnFiltersCfg.filter(
      (cfg) =>
        JSON.stringify(filterUrlValue(cfg, next)) !==
        JSON.stringify(filterUrlValue(cfg, columnFilters))
    )
    if (changed.length === 0) return
    const replace = changed.every(
      (cfg) =>
        cfg.type === 'string' &&
        filterUrlValue(cfg, columnFilters) !== undefined
    )
    // A text filter that only gained or lost spaces keeps the page: it matches
    // the same rows when the column's filterFn trims (as `username`'s does)
    const trimmed = (cfg: ColumnFilterConfig, filters: ColumnFiltersState) =>
      String(filterUrlValue(cfg, filters) ?? '').trim()
    const resetPage = changed.some(
      (cfg) =>
        cfg.type !== 'string' ||
        trimmed(cfg, next) !== trimmed(cfg, columnFilters)
    )

    navigate({
      replace,
      search: (prev) => ({
        ...prev,
        ...(resetPage ? { [pageKey]: undefined } : {}),
        ...patch,
      }),
    })
  }

  // Clear text and facets in one navigation so Back restores the whole filter.
  const resetFilters = () => {
    const patch: SearchRecord = { [pageKey]: undefined }
    if (globalFilterEnabled) {
      setGlobalFilter('')
      patch[globalFilterKey] = undefined
    }
    setColumnFilters([])
    for (const { searchKey } of columnFiltersCfg) patch[searchKey] = undefined
    navigate({ search: (prev) => ({ ...prev, ...patch }) })
  }

  const ensurePageInRange = (
    pageCount: number,
    opts: { resetTo?: 'first' | 'last' } = { resetTo: 'first' }
  ) => {
    const currentPage = search[pageKey]
    // An empty result has no last page. A negative count means "unknown".
    if (
      pageCount >= 0 &&
      typeof currentPage === 'number' &&
      currentPage > pageCount
    ) {
      navigate({
        replace: true,
        search: (prev) => ({
          ...prev,
          [pageKey]:
            opts.resetTo === 'last' && pageCount > 0 ? pageCount : undefined,
        }),
      })
    }
  }

  const urlSorting = useMemo(
    () => singleSort(search[sortByKey], search[sortOrderKey] === 'desc'),
    [search, sortByKey, sortOrderKey]
  )

  const toSortingUrlKey = (state: SortingState) =>
    state[0] ? `${state[0].id}:${state[0].desc ? 'desc' : 'asc'}` : ''

  const [sorting, setSorting] = useUrlBackedState(urlSorting, toSortingUrlKey)

  const onSortingChange: OnChangeFn<SortingState> = (updater) => {
    // The URL can represent one column. Keep local ordering identical on reload.
    const [first] = typeof updater === 'function' ? updater(sorting) : updater
    const next = singleSort(first?.id, first?.desc)
    if (toSortingUrlKey(next) === toSortingUrlKey(sorting)) return
    setSorting(next)

    const [sort] = next
    navigate({
      search: (prev) => ({
        ...prev,
        [pageKey]: undefined,
        [sortByKey]: sort?.id,
        [sortOrderKey]: sort ? (sort.desc ? 'desc' : 'asc') : undefined,
      }),
    })
  }

  return {
    globalFilter: globalFilterEnabled ? globalFilter : undefined,
    onGlobalFilterChange,
    columnFilters,
    onColumnFiltersChange,
    pagination,
    onPaginationChange,
    sorting,
    onSortingChange,
    resetFilters,
    ensurePageInRange,
  }
}
