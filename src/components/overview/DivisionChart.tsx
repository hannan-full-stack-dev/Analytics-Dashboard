import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DivisionData {
  name: string;
  value: number;
}

interface DivisionChartProps {
  data: DivisionData[];
  title: string;
}

const DIVISION_COLORS = [
  'var(--chart-color-1)',
  'var(--chart-color-2)',
  'var(--chart-color-3)',
  'var(--chart-color-4)',
  'var(--chart-color-5)',
  'var(--chart-color-6)',
  '#06B6D4',
];

function DivisionChart({ data, title }: DivisionChartProps) {
  const formatter = (value: number) => `${value}`;

  return (
    <div className="card p-4 md:p-6 bg-card border">
      <h2 className="font-semibold text-foreground mb-4">{title}</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={data}
          margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" opacity={0.5} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: 'var(--chart-text)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatter}
            tick={{ fontSize: 12, fill: 'var(--chart-text)' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => formatter(Number(value))}
            contentStyle={{
              backgroundColor: 'var(--color-card)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              boxShadow: 'var(--shadow-lg)',
            }}
          />
          <Bar
            dataKey="value"
            name="Orders"
            radius={[4, 4, 0, 0]}
            barSize={40}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={DIVISION_COLORS[index % DIVISION_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default DivisionChart;