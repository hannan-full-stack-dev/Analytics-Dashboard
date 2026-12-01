import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DollarSign, ShoppingCart, Users, Percent } from 'lucide-react';
import { getDashboardStats } from '@/api/index';
import KPICard from '@/components/overview/KPICard';
import RevenueChart from '@/components/overview/RevenueChart';
import CategoryChart from '@/components/overview/CategoryChart';
import StatusDonutChart from '@/components/overview/StatusDonutChart';
import DivisionChart from '@/components/overview/DivisionChart';
import DateRangePicker from '@/components/overview/DateRangePicker';
import type { DateRange } from '@/types/index';
import { subDays } from 'date-fns';

function Overview() {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard-stats', dateRange],
    queryFn: () => getDashboardStats(dateRange),
  });

  if (error) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600 font-medium">Failed to load dashboard data</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-1">
            {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(dateRange.from)}
            {' - '}
            {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(dateRange.to)}
          </p>
        </div>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          // Skeleton loading states
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-4 md:p-6 animate-pulse">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="h-4 w-24 bg-muted rounded" />
                  <div className="h-8 w-32 bg-muted rounded" />
                  <div className="h-3 w-20 bg-muted rounded" />
                </div>
                <div className="w-12 h-12 bg-muted rounded-lg" />
              </div>
            </div>
          ))
        ) : data ? (
          <>
            <KPICard
              title="Total Revenue"
              value={data.revenue.value}
              change={data.revenue.change}
              icon={<DollarSign size={24} aria-hidden="true" />}
              trend="up"
            />
            <KPICard
              title="Total Orders"
              value={data.orders.value}
              change={data.orders.change}
              icon={<ShoppingCart size={24} aria-hidden="true" />}
              trend="up"
            />
            <KPICard
              title="Active Customers"
              value={data.customers.value}
              change={data.customers.change}
              icon={<Users size={24} aria-hidden="true" />}
              trend="up"
            />
            <KPICard
              title="Conversion Rate"
              value={`${data.conversionRate.value}%`}
              change={data.conversionRate.change}
              icon={<Percent size={24} aria-hidden="true" />}
              trend="up"
            />
          </>
        ) : null}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart
          data={data?.charts.dailyRevenue ?? []}
          title="Revenue Trend"
        />
        <CategoryChart
          data={data?.charts.categoryBreakdown ?? []}
          title="Sales by Category"
        />
        <StatusDonutChart
          data={data?.charts.orderStatusDistribution ?? []}
          title="Order Status Distribution"
        />
        <DivisionChart
          data={data?.charts.divisionBreakdown ?? []}
          title="Orders by Division"
        />
      </div>
    </div>
  );
}

export default Overview;