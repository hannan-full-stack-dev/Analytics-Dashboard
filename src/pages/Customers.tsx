import { formatTaka } from '@/utils/formatCurrency';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import { Search, ChevronDown, BarChart3, UserCircle } from 'lucide-react';
import { getCustomers, getCustomerGrowthChartData } from '@/api/index';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Customer } from '@/types/index';

const SEGMENT_STYLES: Record<Customer['segment'], string> = {
  whale: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  dolphin: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
  seal: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  bass: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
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

function Customers() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: customersData, isLoading: isLoadingCustomers } = useQuery({
    queryKey: ['customers', { page, pageSize, searchQuery }],
    queryFn: () => getCustomers(page, pageSize),
  });

  const { data: growthData, isLoading: isLoadingChart } = useQuery({
    queryKey: ['customer-growth'],
    queryFn: () => getCustomerGrowthChartData(30),
  });

  const columns = useQuery({
    queryKey: ['customer-columns'],
    queryFn: async (): Promise<ColumnDef<Customer>[]> => {
      return [
        {
          accessorKey: 'name',
          header: 'Name',
          cell: info => <span className="font-medium">{info.getValue<string>()}</span>,
        },
        {
          accessorKey: 'email',
          header: 'Email',
          cell: info => <span className="text-sm text-muted-foreground">{info.getValue<string>()}</span>,
        },
        {
          accessorKey: 'phone',
          header: 'Phone',
          cell: info => {
            const phone = info.getValue<string | undefined>();
            return phone ? <span className="text-sm">{phone}</span> : <span className="text-sm text-muted-foreground">-</span>;
          },
        },
        {
          accessorKey: 'totalSpent',
          header: 'Total Spent',
          cell: info => (
            <span className="font-semibold text-sm">{formatCurrency(info.getValue<number>())}</span>
          ),
        },
        {
          accessorKey: 'orderCount',
          header: 'Orders',
          cell: info => <span className="text-sm">{info.getValue<number>()}</span>,
        },
        {
          accessorKey: 'region',
          header: 'Region',
          cell: info => <span className="text-sm">{info.getValue<string>()}</span>,
        },
        {
          accessorKey: 'segment',
          header: 'Segment',
          cell: info => {
            const segment = info.getValue<Customer['segment']>();
            return (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${SEGMENT_STYLES[segment]}`}
              >
                {segment}
              </span>
            );
          },
        },
        {
          accessorKey: 'createdAt',
          header: 'Joined',
          cell: info => <span className="text-sm text-muted-foreground">{formatDate(info.getValue<Date>())}</span>,
        },
      ];
    },
    staleTime: Infinity,
  });

  const tableData = customersData?.data ?? [];

  const table = useReactTable({
    data: tableData,
    columns: columns.data ?? [],
    state: {
      pagination: { pageIndex: page - 1, pageSize },
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
    pageCount: customersData?.meta?.totalPages ?? 0,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Customers</h1>
          <p className="text-muted-foreground mt-1">
            {customersData?.meta?.total ?? 0} total customers
          </p>
        </div>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="text"
            placeholder="Search customers..."
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="pl-10 pr-4 py-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring w-64"
            aria-label="Search customers"
          />
        </div>
      </div>

      {/* Growth Chart */}
      <div className="card p-4 md:p-6 bg-card border">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={18} className="text-brand" aria-hidden="true" />
          <h2 className="font-semibold text-foreground">Customer Growth (Last 30 Days)</h2>
        </div>
        {isLoadingChart ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-pulse text-sm text-muted-foreground">Loading chart...</div>
          </div>
        ) : growthData ? (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={growthData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-color-1)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-color-1)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorReturning" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-color-3)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-color-3)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" opacity={0.5} />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => {
                  const d = new Date(value);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }}
                tick={{ fontSize: 11, fill: 'var(--chart-text)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--chart-text)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  boxShadow: 'var(--shadow-lg)',
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="newCustomers"
                stroke="var(--chart-color-1)"
                strokeWidth={2}
                fill="url(#colorNew)"
                name="New Customers"
              />
              <Area
                type="monotone"
                dataKey="returningCustomers"
                stroke="var(--chart-color-3)"
                strokeWidth={2}
                fill="url(#colorReturning)"
                name="Returning Customers"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 flex items-center justify-center">
            <div className="text-sm text-muted-foreground">No data available</div>
          </div>
        )}
      </div>

      {/* Customer Table */}
      <div className="card overflow-hidden bg-card border">
        <div className="overflow-x-auto">
          <table className="w-full" role="grid" aria-label="Customers table">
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
              {isLoadingCustomers ? (
                <tr>
                  <td colSpan={columns.data?.length ?? 0} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <UserCircle size={32} className="text-muted-foreground" aria-hidden="true" />
                      <p className="text-sm text-muted-foreground">Loading customers...</p>
                    </div>
                  </td>
                </tr>
              ) : !tableData.length ? (
                <tr>
                  <td colSpan={columns.data?.length ?? 0} className="px-4 py-12 text-center">
                    <p className="text-sm text-muted-foreground">No customers found</p>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                  <tr
                    key={row.id}
                    className="hover:bg-muted transition-colors"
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
            Page {page} of {customersData?.meta?.totalPages ?? 0}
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
              onClick={() => setPage(p => Math.min(customersData?.meta?.totalPages ?? 1, p + 1))}
              disabled={page >= (customersData?.meta?.totalPages ?? 1)}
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

export default Customers;