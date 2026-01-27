import { AlertTriangle, IndianRupee, Clock, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/data/mockData';
import { StatusBadge } from './StatusBadge';

interface DelayPenalty {
  projectId: string;
  projectName: string;
  contractor: string;
  milestone: string;
  delayDays: number;
  penaltyRate: number;
  totalPenalty: number;
  escalationLevel: 'None' | 'Level 1' | 'Level 2' | 'Critical';
  escalationDate: string | null;
  status: 'Pending' | 'Applied' | 'Waived' | 'Disputed';
}

export const delayPenalties: DelayPenalty[] = [
  {
    projectId: 'PRJ001',
    projectName: 'Skyline Heights',
    contractor: 'SteelCore Structures',
    milestone: 'Structural Work - Tower B',
    delayDays: 58,
    penaltyRate: 50000,
    totalPenalty: 2900000,
    escalationLevel: 'Level 2',
    escalationDate: '2024-01-15',
    status: 'Applied',
  },
  {
    projectId: 'PRJ003',
    projectName: 'Urban Oasis',
    contractor: 'DeepFoundation Corp',
    milestone: 'Foundation & Excavation',
    delayDays: 46,
    penaltyRate: 45000,
    totalPenalty: 2070000,
    escalationLevel: 'Level 1',
    escalationDate: '2023-09-20',
    status: 'Disputed',
  },
  {
    projectId: 'PRJ003',
    projectName: 'Urban Oasis',
    contractor: 'MetroStructures',
    milestone: 'Structural Work - Phase 1',
    delayDays: 92,
    penaltyRate: 60000,
    totalPenalty: 5520000,
    escalationLevel: 'Critical',
    escalationDate: '2024-08-01',
    status: 'Pending',
  },
  {
    projectId: 'PRJ005',
    projectName: 'Coastal Paradise',
    contractor: 'CoastalFoundations',
    milestone: 'Foundation & Excavation',
    delayDays: 51,
    penaltyRate: 40000,
    totalPenalty: 2040000,
    escalationLevel: 'Level 1',
    escalationDate: '2023-12-01',
    status: 'Applied',
  },
  {
    projectId: 'PRJ005',
    projectName: 'Coastal Paradise',
    contractor: 'ChennaiStructures',
    milestone: 'Structural Work - Phase 1',
    delayDays: 75,
    penaltyRate: 55000,
    totalPenalty: 4125000,
    escalationLevel: 'Level 2',
    escalationDate: '2024-10-15',
    status: 'Pending',
  },
];

export function DelayPenaltyCard() {
  const totalPenalties = delayPenalties.reduce((sum, p) => sum + p.totalPenalty, 0);
  const pendingPenalties = delayPenalties.filter(p => p.status === 'Pending').reduce((sum, p) => sum + p.totalPenalty, 0);
  const criticalEscalations = delayPenalties.filter(p => p.escalationLevel === 'Critical').length;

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
          <p className="text-2xl font-bold text-kpi-negative">{formatCurrency(totalPenalties)}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-kpi-warning" />
            <span className="text-sm text-muted-foreground">Pending Recovery</span>
          </div>
          <p className="text-2xl font-bold text-kpi-warning">{formatCurrency(pendingPenalties)}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-negative/10 border border-kpi-negative/20">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-kpi-negative" />
            <span className="text-sm text-muted-foreground">Critical Escalations</span>
          </div>
          <p className="text-2xl font-bold text-kpi-negative">{criticalEscalations}</p>
        </div>
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Avg Delay Days</span>
          </div>
          <p className="text-2xl font-bold">{Math.round(delayPenalties.reduce((sum, p) => sum + p.delayDays, 0) / delayPenalties.length)}</p>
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
            {delayPenalties.map((penalty, index) => (
              <tr key={index}>
                <td className="font-medium">{penalty.projectName}</td>
                <td className="text-muted-foreground">{penalty.contractor}</td>
                <td className="max-w-[200px] truncate">{penalty.milestone}</td>
                <td className="text-kpi-negative font-bold">{penalty.delayDays}</td>
                <td>{formatCurrency(penalty.penaltyRate)}/day</td>
                <td className="font-bold">{formatCurrency(penalty.totalPenalty)}</td>
                <td>
                  <StatusBadge 
                    status={
                      penalty.escalationLevel === 'Critical' ? 'Delayed' : 
                      penalty.escalationLevel === 'Level 2' ? 'At Risk' : 
                      penalty.escalationLevel === 'Level 1' ? 'Pending' : 'On Track'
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
          </tbody>
        </table>
      </div>
    </div>
  );
}
