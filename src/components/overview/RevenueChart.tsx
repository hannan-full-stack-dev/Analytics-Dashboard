import { formatTaka } from '@/utils/formatCurrency';
import { useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, parseISO } from 'date-fns';

interface RevenueData {
  date: string;
  revenue: number;
}

interface RevenueChartProps {
  data: RevenueData[];
  title: string;
}

type TimeRange = 'daily' | 'weekly';

function RevenueChart({ data, title }: RevenueChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('daily');

  // Aggregate data based on time range
  const chartData = useMemo(() => {
    if (timeRange === 'daily') {
      return data.map(d => ({
        ...d,
        dateFormatted: format(parseISO(d.date), 'MMM dd'),
      }));
    }

    // Weekly aggregation
    const weeks = new Map<string, number>();
    data.forEach(d => {
      const date = parseISO(d.date);
      const weekStart = subDays(date, date.getDay());
      const weekKey = format(weekStart, 'MMM dd');
      weeks.set(weekKey, (weeks.get(weekKey) || 0) + d.revenue);
    });

    return Array.from(weeks.entries()).map(([dateFormatted, revenue]) => ({ dateFormatted, revenue }));
  }, [data, timeRange]);

  // Format currency for tooltip
  const formatter = (value: number) => {
    return formatTaka(value);
  };

  return (
    <div className="card p-4 md:p-6 bg-card border">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-foreground">{title}</h2>
        <div className="flex gap-1 p-1 rounded-md bg-muted">
          <button
            type="button"
            onClick={() => setTimeRange('daily')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              timeRange === 'daily'
                ? 'bg-primary text-white'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            aria-pressed={timeRange === 'daily'}
          >
            Daily
          </button>
          <button
            type="button"
            onClick={() => setTimeRange('weekly')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              timeRange === 'weekly'
                ? 'bg-primary text-white'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            aria-pressed={timeRange === 'weekly'}
          >
            Weekly
          </button>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--chart-color-1)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--chart-color-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" opacity={0.5} />
          <XAxis
            dataKey="dateFormatted"
            tick={{ fontSize: 12, fill: 'var(--chart-text)' }}
            axisLine={false}
            tickLine={false}
            minTickGap={30}
          />
          <YAxis
            tickFormatter={formatter}
            tick={{ fontSize: 12, fill: 'var(--chart-text)' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-card border border-border rounded-lg shadow-lg p-3">
                    <p className="text-sm font-medium text-foreground">{label}</p>
                    <p className="text-sm font-semibold text-brand">
                      {formatter(Number(payload[0].value))}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="var(--chart-color-1)"
            strokeWidth={2}
            fill="url(#colorRevenue)"
            name="Revenue"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RevenueChart;