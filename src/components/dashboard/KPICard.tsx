import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;
  trendLabel?: string;
  icon?: LucideIcon;
  iconColor?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function KPICard({
  title,
  value,
  subtitle,
  trend,
  trendLabel,
  icon: Icon,
  iconColor = 'text-primary',
  className,
  size = 'md',
}: KPICardProps) {
  const getTrendIcon = () => {
    if (trend === undefined) return null;
    if (trend > 0) return <TrendingUp className="w-3.5 h-3.5" />;
    if (trend < 0) return <TrendingDown className="w-3.5 h-3.5" />;
    return <Minus className="w-3.5 h-3.5" />;
  };

  const getTrendClass = () => {
    if (trend === undefined) return '';
    if (trend > 0) return 'kpi-trend-positive';
    if (trend < 0) return 'kpi-trend-negative';
    return 'kpi-trend-neutral';
  };

  return (
    <div className={cn('kpi-card', className)}>
      <div className="flex items-start justify-between mb-3">
        <span className="kpi-label">{title}</span>
        {Icon && (
          <div className={cn('p-2 rounded-lg bg-muted', iconColor)}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className={cn(
        'font-bold tracking-tight text-foreground',
        size === 'sm' && 'text-2xl',
        size === 'md' && 'text-3xl',
        size === 'lg' && 'text-4xl'
      )}>
        {value}
      </div>
      <div className="flex items-center justify-between mt-2">
        {subtitle && (
          <span className="text-sm text-muted-foreground">{subtitle}</span>
        )}
        {trend !== undefined && (
          <div className={cn('flex items-center gap-1', getTrendClass())}>
            {getTrendIcon()}
            <span>{Math.abs(trend)}%</span>
            {trendLabel && <span className="text-muted-foreground ml-1">{trendLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
