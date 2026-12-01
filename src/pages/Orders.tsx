import { formatTaka } from '@/utils/formatCurrency';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { Download, Loader2, Search, X, ChevronDown } from 'lucide-react';
import { getOrders } from '@/api/index';
import type { OrderStatus } from '@/types/index';

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  processing: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
  shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  refunded: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
};

function formatCurrency(amount: number): string {
  return formatTaka(amount);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

type OrderTableColumn = {
  orderNumber: string;
  customer: string;
  email: string;
  items: number;
  total: number;
  status: OrderStatus;
  division: string;
  date: string;
};

function Orders() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(50);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    email: false,
    division: true,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['orders', { page, pageSize, statusFilter, searchQuery }],
    queryFn: () =>
      getOrders(
        { status: statusFilter, search: searchQuery },
        page,
        pageSize
      ),
  });

  const columns = useMemo<ColumnDef<OrderTableColumn>[]>(
    () => [
      {
        accessorKey: 'orderNumber',
        header: 'Order #',
        cell: info => (
          <span className="font-mono text-sm text-brand">{String(info.getValue())}</span>
        ),
      },
      {
        accessorKey: 'customer',
        header: 'Customer',
        cell: info => (
          <div>
            <p className="font-medium text-sm">{info.getValue<string>()}</p>
            {columnVisibility.email && (
              <p className="text-xs text-muted-foreground">{(info.row.original as { email: string }).email}</p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        meta: { label: 'Customer Email' },
        cell: info => <span className="text-sm text-muted-foreground">{info.getValue<string>()}</span>,
      },
      {
        accessorKey: 'items',
        header: 'Items',
        cell: info => <span className="text-sm">{info.getValue<number>()}</span>,
      },
      {
        accessorKey: 'total',
        header: 'Total',
        cell: info => (
          <span className="font-semibold text-sm">{formatCurrency(info.getValue<number>())}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: info => {
          const status = info.getValue<OrderStatus>();
          return (
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          );
        },
      },
      {
        accessorKey: 'division',
        header: 'Division',
        cell: info => <span className="text-sm">{info.getValue<string>()}</span>,
      },
      {
        accessorKey: 'date',
        header: 'Date',
        cell: info => <span className="text-sm text-muted-foreground">{formatDate(info.getValue<Date>())}</span>,
      },
    ],
    [columnVisibility]
  );

  const tableData = useMemo(() => {
    if (!data?.data) return [];
    return data.data.map(order => ({
      orderNumber: order.orderNumber,
      customer: order.customer.name,
      email: order.customer.email,
      items: order.items.length,
      total: order.total,
      status: order.status,
      division: order.division,
      date: order.createdAt,
    }));
  }, [data]);

  const table = useReactTable({
    data: tableData,
    columns: columns as ColumnDef<(typeof tableData)[number]>[],
    state: {
      sorting,
      columnVisibility,
      pagination: { pageIndex: page - 1, pageSize },
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
    pageCount: data?.meta?.totalPages ?? 0,
  });

  const handleExportCSV = () => {
    if (!data?.data) return;
    const headers = ['Order #', 'Customer', 'Email', 'Items', 'Total', 'Status', 'Division', 'Date'];
    const rows = tableData.map(row => [
      row.orderNumber,
      row.customer,
      row.email,
      row.items,
      row.total,
      row.status,
      row.division,
      formatDate(row.date),
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `orders_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setStatusFilter(undefined);
    setSearchQuery('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">
            {data?.meta?.total ?? 0} total orders
          </p>
        </div>
        <div className="flex items-center gap-2">
          {searchQuery || statusFilter ? (
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-1.5 text-sm border border-border rounded-md hover:bg-muted transition-colors cursor-pointer"
            >
              <X size={14} /> Clear filters
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={!data?.data?.length}
            className="btn btn-outline text-sm"
            aria-label="Export orders to CSV"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Search orders"
          />
        </div>

        <div className="relative">
          <ChevronDown
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            aria-hidden="true"
          />
          <select
            value={statusFilter ?? ''}
            onChange={e => {
              const val = e.target.value;
              setStatusFilter(val === '' ? undefined : (val as OrderStatus));
              setPage(1);
            }}
            className="appearance-none pl-4 pr-10 py-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {STATUSES.map(status => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden bg-card border">
        <div className="overflow-x-auto">
          <table className="w-full" role="grid" aria-label="Orders table">
            <thead className="border-b border-border bg-muted">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer select-none hover:text-foreground transition-colors"
                      onClick={header.column.getToggleSortingHandler?.()}
                      scope="col"
                      aria-sort={
                        header.column.getIsSorted() === 'asc'
                          ? 'ascending'
                          : header.column.getIsSorted() === 'desc'
                          ? 'descending'
                          : 'none'
                      }
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{
                          asc: '↑',
                          desc: '↓',
                        }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center">
                    <Loader2 size={24} className="mx-auto mb-2 animate-spin text-brand" aria-hidden="true" />
                    <p className="text-sm text-muted-foreground">Loading orders...</p>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center">
                    <p className="text-sm text-red-600">Failed to load orders</p>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="mt-2 px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-primary/90 transition-colors cursor-pointer"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : tableData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center">
                    <p className="text-sm text-muted-foreground">No orders found</p>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                  <tr
                    key={row.id}
                    className="hover:bg-muted transition-colors cursor-pointer"
                    tabIndex={0}
                    role="row"
                  >
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="px-4 py-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
          <p className="text-sm text-muted-foreground">
            Page {page} of {data?.meta?.totalPages ?? 0}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 text-sm border border-border rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              aria-label="Previous page"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage(p => Math.min(data?.meta?.totalPages ?? 1, p + 1))}
              disabled={page >= (data?.meta?.totalPages ?? 1)}
              className="px-3 py-1.5 text-sm border border-border rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              aria-label="Next page"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Orders;