import { type ReactNode } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number | string;
  change?: {
    value: number;
    percentage: number;
  };
  icon: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

function KPICard({ title, value, change, icon, trend = 'neutral' }: KPICardProps) {
  const formatValue = (val: number | string) => {
    if (typeof val === 'string') return val;
    return val.toLocaleString('en-US', { maximumFractionDigits: 0 });
  };

  const formatChange = (pct: number) => {
    const prefix = pct >= 0 ? '+' : '';
    return `${prefix}${pct.toFixed(1)}%`;
  };

  const getTrendColor = () => {
    if (trend === 'up') return 'text-green-600 dark:text-green-400';
    if (trend === 'down') return 'text-red-600 dark:text-red-400';
    return 'text-muted-foreground';
  };

  const getTrendIcon = () => {
    if (trend === 'up') return <ArrowUpRight size={14} className="inline" />;
    if (trend === 'down') return <ArrowDownRight size={14} className="inline" />;
    return null;
  };

  return (
    <div
      className="card p-4 md:p-6 bg-card border animate-in"
      role="region"
      aria-label={`${title}: ${value}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl md:text-3xl font-bold font-mono tracking-tight">{formatValue(value)}</p>
          {change && (
            <div className="flex items-center gap-1 text-xs font-medium">
              <span className={getTrendColor()}>{getTrendIcon()}</span>
              <span className={getTrendColor()}>
                {formatChange(change.percentage)} vs prev period
              </span>
            </div>
          )}
        </div>
        <div className="p-3 rounded-lg bg-brand-soft text-brand">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default KPICard;