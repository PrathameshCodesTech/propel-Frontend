import { AlertTriangle, IndianRupee, Clock, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/data/mockData';
import { StatusBadge } from './StatusBadge';
import type { DelayPenaltyData, DelayPenaltySummary } from '@/types/api';

interface DelayPenaltyCardProps {
  penalties: DelayPenaltyData[];
  summary: DelayPenaltySummary;
}

export function DelayPenaltyCard({ penalties, summary }: DelayPenaltyCardProps) {
  return (
    <div className="dashboard-section">
      <h3 className="section-title">
        <AlertTriangle className="w-5 h-5 text-kpi-negative" />
        Delay Penalty & Escalation Tracker
      </h3>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-lg bg-kpi-negative/10 border border-kpi-negative/20">
          <div className="flex items-center gap-2 mb-2">
            <IndianRupee className="w-4 h-4 text-kpi-negative" />
            <span className="text-sm text-muted-foreground">Total Penalties</span>
          </div>
          <p className="text-2xl font-bold text-kpi-negative">{formatCurrency(summary.total_penalties)}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-kpi-warning" />
            <span className="text-sm text-muted-foreground">Pending Recovery</span>
          </div>
          <p className="text-2xl font-bold text-kpi-warning">{formatCurrency(summary.pending_recovery)}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-negative/10 border border-kpi-negative/20">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-kpi-negative" />
            <span className="text-sm text-muted-foreground">Critical Escalations</span>
          </div>
          <p className="text-2xl font-bold text-kpi-negative">{summary.critical_escalations}</p>
        </div>
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Avg Delay Days</span>
          </div>
          <p className="text-2xl font-bold">{summary.avg_delay_days}</p>
        </div>
      </div>

      {/* Penalty Table */}
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Contractor</th>
              <th>Milestone</th>
              <th>Delay Days</th>
              <th>Daily Rate</th>
              <th>Total Penalty</th>
              <th>Escalation</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {penalties.map((penalty) => (
              <tr key={penalty.id}>
                <td className="font-medium">{penalty.project_name}</td>
                <td className="text-muted-foreground">{penalty.contractor}</td>
                <td className="max-w-[200px] truncate">{penalty.milestone}</td>
                <td className="text-kpi-negative font-bold">{penalty.delay_days}</td>
                <td>{formatCurrency(penalty.penalty_rate)}/day</td>
                <td className="font-bold">{formatCurrency(penalty.total_penalty)}</td>
                <td>
                  <StatusBadge
                    status={
                      penalty.escalation_level === 'Critical' ? 'Delayed' :
                      penalty.escalation_level === 'Level 2' ? 'At Risk' :
                      penalty.escalation_level === 'Level 1' ? 'Pending' : 'On Track'
                    }
                    size="sm"
                  />
                </td>
                <td>
                  <StatusBadge
                    status={
                      penalty.status === 'Applied' ? 'Completed' :
                      penalty.status === 'Disputed' ? 'At Risk' :
                      penalty.status === 'Waived' ? 'On Track' : 'Pending'
                    }
                    size="sm"
                  />
                </td>
              </tr>
            ))}
            {penalties.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center text-muted-foreground py-4">
                  No delay penalties found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
