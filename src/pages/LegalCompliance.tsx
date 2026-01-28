import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { fetchLegalCompliance } from '@/lib/api';
import type { LegalComplianceResponse } from '@/types/api';
import { Scale, Shield, AlertTriangle, Clock, FileCheck, Loader2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function LegalCompliance() {
  // Fetch legal compliance data
  const { data, isLoading, error } = useQuery<LegalComplianceResponse>({
    queryKey: ['legalCompliance'],
    queryFn: fetchLegalCompliance,
  });

  if (isLoading) {
    return (
      <DashboardLayout currentPage="Legal & Compliance">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading legal compliance data...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout currentPage="Legal & Compliance">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-destructive font-medium">Failed to load legal compliance data</p>
            <p className="text-sm text-muted-foreground mt-1">
              {error instanceof Error ? error.message : 'Please restart the backend server'}
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const {
    kpis,
    case_types,
    compliance_status,
    legal_cases,
    compliance_by_project,
    rera_status,
    non_compliant_items,
  } = data;

  return (
    <DashboardLayout currentPage="Legal & Compliance">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Active Cases"
            value={kpis.active_cases.toString()}
            icon={Scale}
            subtitle={`${kpis.high_severity_cases} high severity`}
          />
          <KPICard
            title="Pending Cases"
            value={kpis.pending_cases.toString()}
            icon={Clock}
            trend={kpis.pending_cases_trend ?? undefined}
            trendLabel="vs LQ"
          />
          <KPICard
            title="Compliance Score"
            value={`${kpis.compliance_score}%`}
            icon={Shield}
            trend={kpis.compliance_score_trend ?? undefined}
            trendLabel="vs LM"
          />
          <KPICard
            title="Non-Compliant"
            value={kpis.non_compliant.toString()}
            icon={AlertTriangle}
            subtitle="Requires attention"
          />
          <KPICard
            title="RERA Compliant"
            value={`${kpis.rera_compliant}/${kpis.total_projects}`}
            icon={FileCheck}
            subtitle="All projects"
          />
        </div>

        {/* Legal Cases & Compliance Status */}
        <div className="grid grid-cols-3 gap-6">
          {/* Case Distribution */}
          <div className="dashboard-section col-span-2">
            <h3 className="section-title">
              <Scale className="w-5 h-5 text-primary" />
              Legal Cases by Type
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={case_types}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="type" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Cases" />
              </BarChart>
            </ResponsiveContainer>
            {case_types.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No legal cases data available
              </div>
            )}
          </div>

          {/* Compliance Status */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Shield className="w-5 h-5 text-primary" />
              Compliance Status
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={compliance_status}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {compliance_status.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {compliance_status.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span>{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Active Legal Cases */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <Scale className="w-5 h-5 text-primary" />
            Active Legal Cases
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Project</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Filing Date</th>
                  <th>Severity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {legal_cases.map((case_) => (
                  <tr key={case_.id}>
                    <td className="font-mono text-sm">{case_.id}</td>
                    <td className="font-medium">{case_.project_name}</td>
                    <td>{case_.case_type}</td>
                    <td className="text-muted-foreground max-w-xs truncate">{case_.description}</td>
                    <td className="text-muted-foreground">{case_.filing_date}</td>
                    <td>
                      <StatusBadge
                        status={case_.severity === 'High' ? 'Delayed' : case_.severity === 'Medium' ? 'At Risk' : 'On Track'}
                        size="sm"
                      />
                    </td>
                    <td><StatusBadge status={case_.status} size="sm" /></td>
                  </tr>
                ))}
                {legal_cases.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-muted-foreground">
                      No legal cases found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Compliance by Project & RERA Status */}
        <div className="grid grid-cols-2 gap-6">
          {/* Compliance by Project */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Shield className="w-5 h-5 text-primary" />
              Compliance by Project
            </h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Total Items</th>
                    <th>Compliant</th>
                    <th>Pending</th>
                    <th>Non-Compliant</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {compliance_by_project.map((p) => (
                    <tr key={p.name}>
                      <td className="font-medium">{p.name}</td>
                      <td>{p.total}</td>
                      <td className="text-kpi-positive">{p.compliant}</td>
                      <td className="text-kpi-warning">{p.pending}</td>
                      <td className="text-kpi-negative">{p.non_compliant}</td>
                      <td>
                        <span className={p.score >= 80 ? 'text-kpi-positive font-bold' : p.score >= 60 ? 'text-kpi-warning' : 'text-kpi-negative'}>
                          {p.score}%
                        </span>
                      </td>
                    </tr>
                  ))}
                  {compliance_by_project.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted-foreground">
                        No compliance data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* RERA Status */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <FileCheck className="w-5 h-5 text-primary" />
              RERA Compliance Status
            </h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>RERA Status</th>
                    <th>Valid Until</th>
                  </tr>
                </thead>
                <tbody>
                  {rera_status.map((r) => (
                    <tr key={r.project}>
                      <td className="font-medium">{r.project}</td>
                      <td><StatusBadge status={r.status} size="sm" /></td>
                      <td className="text-muted-foreground">{r.valid_until}</td>
                    </tr>
                  ))}
                  {rera_status.length === 0 && (
                    <tr>
                      <td colSpan={3} className="text-center py-4 text-muted-foreground">
                        No RERA data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Non-Compliant Items Alert */}
        {non_compliant_items.length > 0 && (
          <div className="dashboard-section border-kpi-negative/50 bg-kpi-negative/5">
            <h3 className="section-title text-kpi-negative">
              <AlertTriangle className="w-5 h-5" />
              Critical Non-Compliance Items
            </h3>
            <div className="space-y-3">
              {non_compliant_items.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-card">
                  <div>
                    <p className="font-medium">{item.type}</p>
                    <p className="text-sm text-muted-foreground">{item.project_name} - {item.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-kpi-negative font-medium">Due: {item.due_date}</p>
                    <button className="text-sm text-primary hover:underline mt-1">Take Action</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
