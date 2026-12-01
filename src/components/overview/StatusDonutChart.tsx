import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface StatusData {
  name: string;
  value: number;
}

interface StatusDonutChartProps {
  data: StatusData[];
  title: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#F59E0B',
  processing: 'var(--chart-color-2)',
  shipped: '#8B5CF6',
  delivered: '#10B981',
  cancelled: '#DC2626',
  refunded: '#6B7280',
};

function StatusDonutChart({ data, title }: StatusDonutChartProps) {
  const formatter = (value: number) => `${value} orders`;

  return (
    <div className="card p-4 md:p-6 bg-card border">
      <h2 className="font-semibold text-foreground mb-4">{title}</h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            nameKey="name"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] ?? '#94A3B8'} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => formatter(Number(value))}
            contentStyle={{
              backgroundColor: 'var(--color-card)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              boxShadow: 'var(--shadow-lg)',
            }}
          />
          <Legend
            formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default StatusDonutChart;