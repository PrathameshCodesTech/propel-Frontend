import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { legalCases, complianceItems, projects } from '@/data/mockData';
import { Scale, Shield, AlertTriangle, CheckCircle2, Clock, FileCheck } from 'lucide-react';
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
  // Case statistics
  const activeCases = legalCases.filter(c => c.status === 'Active').length;
  const pendingCases = legalCases.filter(c => c.status === 'Pending').length;
  const resolvedCases = legalCases.filter(c => c.status === 'Resolved').length;
  const highSeverityCases = legalCases.filter(c => c.severity === 'High').length;

  // Compliance statistics
  const compliantItems = complianceItems.filter(c => c.status === 'Compliant').length;
  const pendingCompliance = complianceItems.filter(c => c.status === 'Pending').length;
  const nonCompliantItems = complianceItems.filter(c => c.status === 'Non-Compliant').length;

  // Case type distribution
  const caseTypes = legalCases.reduce((acc, c) => {
    const existing = acc.find(a => a.type === c.caseType);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ type: c.caseType, count: 1 });
    }
    return acc;
  }, [] as { type: string; count: number }[]);

  // Compliance by project
  const complianceByProject = projects.map(p => {
    const items = complianceItems.filter(c => c.projectId === p.id);
    const compliant = items.filter(c => c.status === 'Compliant').length;
    return {
      name: p.name.split(' ')[0],
      total: items.length,
      compliant,
      pending: items.filter(c => c.status === 'Pending').length,
      nonCompliant: items.filter(c => c.status === 'Non-Compliant').length,
      score: items.length > 0 ? ((compliant / items.length) * 100).toFixed(0) : '100',
    };
  });

  // Compliance status pie
  const complianceStatusData = [
    { name: 'Compliant', value: compliantItems, color: 'hsl(var(--kpi-positive))' },
    { name: 'Pending', value: pendingCompliance, color: 'hsl(var(--kpi-warning))' },
    { name: 'Non-Compliant', value: nonCompliantItems, color: 'hsl(var(--kpi-negative))' },
  ];

  // RERA Status
  const reraStatus = projects.map(p => {
    const rera = complianceItems.find(c => c.projectId === p.id && c.type === 'RERA Registration');
    return {
      project: p.name,
      status: rera?.status || 'Unknown',
      dueDate: rera?.dueDate || 'N/A',
    };
  });

  return (
    <DashboardLayout currentPage="Legal & Compliance">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Active Cases"
            value={activeCases.toString()}
            icon={Scale}
            subtitle={`${highSeverityCases} high severity`}
          />
          <KPICard
            title="Pending Cases"
            value={pendingCases.toString()}
            icon={Clock}
            trend={-15.2}
            trendLabel="vs LQ"
          />
          <KPICard
            title="Compliance Score"
            value={`${((compliantItems / complianceItems.length) * 100).toFixed(0)}%`}
            icon={Shield}
            trend={3.5}
            trendLabel="vs LM"
          />
          <KPICard
            title="Non-Compliant"
            value={nonCompliantItems.toString()}
            icon={AlertTriangle}
            subtitle="Requires attention"
          />
          <KPICard
            title="RERA Compliant"
            value={`${projects.length}/${projects.length}`}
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
              <BarChart data={caseTypes}>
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
                      data={complianceStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {complianceStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {complianceStatusData.map((item) => (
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
                {legalCases.map((case_) => {
                  const project = projects.find(p => p.id === case_.projectId);
                  return (
                    <tr key={case_.id}>
                      <td className="font-mono text-sm">{case_.id}</td>
                      <td className="font-medium">{project?.name}</td>
                      <td>{case_.caseType}</td>
                      <td className="text-muted-foreground max-w-xs truncate">{case_.description}</td>
                      <td className="text-muted-foreground">{case_.filingDate}</td>
                      <td>
                        <StatusBadge 
                          status={case_.severity === 'High' ? 'Delayed' : case_.severity === 'Medium' ? 'At Risk' : 'On Track'} 
                          size="sm" 
                        />
                      </td>
                      <td><StatusBadge status={case_.status} size="sm" /></td>
                    </tr>
                  );
                })}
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
                  {complianceByProject.map((p) => (
                    <tr key={p.name}>
                      <td className="font-medium">{p.name}</td>
                      <td>{p.total}</td>
                      <td className="text-kpi-positive">{p.compliant}</td>
                      <td className="text-kpi-warning">{p.pending}</td>
                      <td className="text-kpi-negative">{p.nonCompliant}</td>
                      <td>
                        <span className={Number(p.score) >= 80 ? 'text-kpi-positive font-bold' : Number(p.score) >= 60 ? 'text-kpi-warning' : 'text-kpi-negative'}>
                          {p.score}%
                        </span>
                      </td>
                    </tr>
                  ))}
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
                  {reraStatus.map((r) => (
                    <tr key={r.project}>
                      <td className="font-medium">{r.project}</td>
                      <td><StatusBadge status={r.status} size="sm" /></td>
                      <td className="text-muted-foreground">{r.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Non-Compliant Items Alert */}
        {nonCompliantItems > 0 && (
          <div className="dashboard-section border-kpi-negative/50 bg-kpi-negative/5">
            <h3 className="section-title text-kpi-negative">
              <AlertTriangle className="w-5 h-5" />
              Critical Non-Compliance Items
            </h3>
            <div className="space-y-3">
              {complianceItems.filter(c => c.status === 'Non-Compliant').map((item) => {
                const project = projects.find(p => p.id === item.projectId);
                return (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-card">
                    <div>
                      <p className="font-medium">{item.type}</p>
                      <p className="text-sm text-muted-foreground">{project?.name} - {item.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-kpi-negative font-medium">Due: {item.dueDate}</p>
                      <button className="text-sm text-primary hover:underline mt-1">Take Action</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
