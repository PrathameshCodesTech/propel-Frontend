import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const getStatusClass = () => {
    switch (status.toLowerCase()) {
      case 'on-track':
      case 'completed':
      case 'compliant':
      case 'resolved':
      case 'delivered':
      case 'booked':
      case 'possession':
        return 'status-green';
      case 'at-risk':
      case 'in-progress':
      case 'pending':
      case 'applied':
      case 'ready':
        return 'status-amber';
      case 'delayed':
      case 'non-compliant':
      case 'escalated':
      case 'cancelled':
      case 'critical':
      case 'high':
        return 'status-red';
      case 'open':
      case 'walk-in':
      case 'upcoming':
      case 'active':
        return 'status-blue';
      default:
        return 'status-blue';
    }
  };

  return (
    <span className={cn(
      'status-pill',
      getStatusClass(),
      size === 'sm' && 'text-xs px-2 py-0.5'
    )}>
      {status}
    </span>
  );
}
