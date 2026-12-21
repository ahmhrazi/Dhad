import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'start' | 'end';
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  hideOnMobileCard?: boolean;
}

interface DataTableProps<T> {
  rows: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string;
  searchPlaceholder?: string;
  searchText?: (row: T) => string;
  filterLabel?: string;
  filterOptions?: { value: string; label: string }[];
  filterValue?: (row: T) => string;
  pageSize?: number;
  emptyMessage?: string;
  mobileTitle?: (row: T) => ReactNode;
  toolbarEnd?: ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  searchPlaceholder = 'Search records…',
  searchText,
  filterLabel = 'Filter',
  filterOptions,
  filterValue,
  pageSize = 8,
  emptyMessage = 'No matching records found.',
  mobileTitle,
  toolbarEnd,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (selectedFilter !== 'all' && filterValue && filterValue(row) !== selectedFilter) {
        return false;
      }
      if (q && searchText) {
        return searchText(row).toLowerCase().includes(q);
      }
      return true;
    });
  }, [rows, query, selectedFilter, filterValue, searchText]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col || !col.sortValue) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const va = col.sortValue!(a);
      const vb = col.sortValue!(b);
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
    return copy;
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  return (
    <div className="bg-academy-surface border border-academy-border rounded-[16px] overflow-hidden">
      {/* Toolbar */}
      {(searchText || filterOptions || toolbarEnd) && (
        <div className="px-4 sm:px-5 py-3.5 border-b border-academy-border flex flex-wrap items-center justify-between gap-3 bg-academy-surface">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
            {searchText && (
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-academy-subtle absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full rounded-[10px] border border-academy-border bg-academy-canvas ps-9 pe-3 py-2 text-xs sm:text-sm text-academy-ink placeholder:text-academy-subtle/75 focus:bg-academy-surface focus:border-academy-emerald focus:outline-none focus:ring-2 focus:ring-academy-emerald/15"
                />
              </div>
            )}
            {filterOptions && filterValue && (
              <select
                value={selectedFilter}
                aria-label={filterLabel}
                onChange={(e) => {
                  setSelectedFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-[10px] border border-academy-border bg-academy-canvas px-3 py-2 text-xs sm:text-sm text-academy-navy cursor-pointer focus:border-academy-emerald focus:outline-none"
              >
                <option value="all">{filterLabel}: All</option>
                {filterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          </div>
          {toolbarEnd && <div className="shrink-0">{toolbarEnd}</div>}
        </div>
      )}

      {/* Empty State */}
      {pageRows.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-academy-subtle">{emptyMessage}</div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-academy-canvas border-b border-academy-border text-xs text-academy-subtle">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-5 py-3 font-medium whitespace-nowrap ${
                        col.align === 'end' ? 'text-end' : 'text-start'
                      }`}
                    >
                      {col.sortable && col.sortValue ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1 hover:text-academy-navy transition-colors cursor-pointer"
                        >
                          <span>{col.header}</span>
                          {sortKey === col.key ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="w-3 h-3 text-academy-emerald" />
                            ) : (
                              <ArrowDown className="w-3 h-3 text-academy-emerald" />
                            )
                          ) : null}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-academy-border">
                {pageRows.map((row) => (
                  <tr
                    key={rowKey(row)}
                    className="hover:bg-academy-canvas/70 transition-colors duration-100"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-5 py-3.5 align-middle ${
                          col.align === 'end' ? 'text-end' : 'text-start'
                        }`}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Card View */}
          <div className="md:hidden divide-y divide-academy-border">
            {pageRows.map((row) => (
              <div key={rowKey(row)} className="p-4 space-y-2.5">
                {mobileTitle && (
                  <div className="font-semibold text-sm text-academy-navy">{mobileTitle(row)}</div>
                )}
                <div className="space-y-1.5">
                  {columns
                    .filter((c) => !c.hideOnMobileCard)
                    .map((col) => (
                      <div key={col.key} className="flex items-start justify-between gap-3 text-xs">
                        <span className="text-academy-subtle shrink-0">{col.header}</span>
                        <div className="text-end min-w-0 break-words">{col.render(row)}</div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Pagination Footer */}
      {sorted.length > pageSize && (
        <div className="px-4 sm:px-5 py-3 border-t border-academy-border bg-academy-canvas/50 flex items-center justify-between gap-3 text-xs text-academy-subtle">
          <span className="font-mono tabular-nums">
            {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, sorted.length)} /{' '}
            {sorted.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-[8px] border border-academy-border bg-academy-surface text-academy-navy disabled:opacity-40 cursor-pointer hover:bg-academy-surface-muted"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <span className="px-2 font-mono tabular-nums text-academy-navy font-medium">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-[8px] border border-academy-border bg-academy-surface text-academy-navy disabled:opacity-40 cursor-pointer hover:bg-academy-surface-muted"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
