import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  plannedValue?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  plannedValue,
  showLabel = true,
  size = 'md',
  color = 'primary',
  className,
}: ProgressBarProps) {
  const percentage = Math.min((value / max) * 100, 100);
  const plannedPercentage = plannedValue ? Math.min((plannedValue / max) * 100, 100) : undefined;

  const getColorClass = () => {
    switch (color) {
      case 'success':
        return 'bg-kpi-positive';
      case 'warning':
        return 'bg-kpi-warning';
      case 'danger':
        return 'bg-kpi-negative';
      default:
        return 'bg-primary';
    }
  };

  const getAutoColor = () => {
    if (plannedValue) {
      if (value >= plannedValue) return 'bg-kpi-positive';
      if (value >= plannedValue * 0.9) return 'bg-kpi-warning';
      return 'bg-kpi-negative';
    }
    return getColorClass();
  };

  return (
    <div className={cn('w-full', className)}>
      <div className={cn(
        'progress-bar',
        size === 'sm' && 'h-1.5',
        size === 'md' && 'h-2',
        size === 'lg' && 'h-3'
      )}>
        {plannedValue && (
          <div
            className="absolute h-full bg-muted-foreground/20 rounded-full"
            style={{ width: `${plannedPercentage}%` }}
          />
        )}
        <div
          className={cn('progress-fill relative', plannedValue ? getAutoColor() : getColorClass())}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
          <span>{value}%</span>
          {plannedValue && <span className="text-muted-foreground/60">Planned: {plannedValue}%</span>}
        </div>
      )}
    </div>
  );
}
