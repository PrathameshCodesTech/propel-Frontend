import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { MiniChart } from '@/components/dashboard/MiniChart';
import {
  Building2,
  IndianRupee,
  TrendingUp,
  Users,
  HardHat,
  AlertTriangle,
  CheckCircle2,
  Clock,
  AlertCircle,
  Wallet,
} from 'lucide-react';
import {
  projects,
  getPortfolioSummary,
  getCustomerFunnel,
  formatCurrency,
  financialData,
  complaints,
  complianceItems,
} from '@/data/mockData';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

export default function ExecutiveOverview() {
  const summary = getPortfolioSummary();
  const funnel = getCustomerFunnel();

  const unitData = [
    { name: 'Sold', value: summary.soldUnits, color: 'hsl(var(--kpi-positive))' },
    { name: 'Booked', value: summary.bookedUnits, color: 'hsl(var(--kpi-warning))' },
    { name: 'Blocked', value: summary.blockedUnits, color: 'hsl(var(--chart-4))' },
    { name: 'Unsold', value: summary.unsoldUnits, color: 'hsl(var(--muted-foreground))' },
  ];

  const revenueData = financialData.map((d) => ({
    month: d.month.split(' ')[0],
    booked: d.revenueBooked / 10000000,
    collected: d.revenueCollected / 10000000,
  }));

  const cashData = financialData.slice(-6).map((d) => ({
    month: d.month.split(' ')[0],
    inflow: d.cashInflow / 10000000,
    outflow: d.cashOutflow / 10000000,
  }));

  const openComplaints = complaints.filter(c => c.status === 'Open' || c.status === 'Escalated').length;
  const criticalCompliance = complianceItems.filter(c => c.status === 'Non-Compliant').length;

  return (
    <DashboardLayout currentPage="CEO Executive Overview">
      <div className="space-y-6 animate-fade-in">
        {/* Top KPIs Row */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Units"
            value={summary.totalUnits.toLocaleString()}
            subtitle={`${summary.soldUnits} sold`}
            icon={Building2}
            trend={8.5}
            trendLabel="vs LY"
          />
          <KPICard
            title="Revenue Booked"
            value={formatCurrency(summary.revenueBooked)}
            subtitle={`Collected: ${formatCurrency(summary.revenueCollected)}`}
            icon={IndianRupee}
            trend={12.3}
            trendLabel="vs LQ"
          />
          <KPICard
            title="Outstanding"
            value={formatCurrency(summary.outstanding)}
            subtitle={`${((summary.outstanding / summary.revenueBooked) * 100).toFixed(1)}% of booked`}
            icon={Wallet}
            trend={-5.2}
            trendLabel="vs LM"
          />
          <KPICard
            title="Avg Construction"
            value={`${summary.avgProgress.toFixed(1)}%`}
            subtitle={`${summary.onTrackProjects} on track`}
            icon={HardHat}
            trend={3.8}
            trendLabel="vs plan"
          />
          <KPICard
            title="Customer Satisfaction"
            value={summary.avgSatisfaction.toFixed(1)}
            subtitle="Avg rating / 5.0"
            icon={Users}
            trend={2.1}
            trendLabel="vs LQ"
          />
        </div>

        {/* Second Row - Charts */}
        <div className="grid grid-cols-3 gap-6">
          {/* Units Breakdown */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Building2 className="w-5 h-5 text-primary" />
              Portfolio Units
            </h3>
            <div className="flex items-center gap-6">
              <div className="w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={unitData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {unitData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {unitData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-muted-foreground">{item.name}</span>
                    </div>
                    <span className="font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Revenue Trend */}
          <div className="dashboard-section col-span-2">
            <h3 className="section-title">
              <TrendingUp className="w-5 h-5 text-primary" />
              Revenue Trend (₹ Cr)
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="bookedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="collectedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="booked"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  fill="url(#bookedGradient)"
                  name="Booked"
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                  fill="url(#collectedGradient)"
                  name="Collected"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Third Row - Project Status & Cashflow */}
        <div className="grid grid-cols-3 gap-6">
          {/* Project Status Cards */}
          <div className="dashboard-section col-span-2">
            <h3 className="section-title">
              <HardHat className="w-5 h-5 text-primary" />
              Project Status
            </h3>
            <div className="space-y-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{project.name}</h4>
                      <p className="text-sm text-muted-foreground">{project.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Units Sold</p>
                      <p className="font-semibold">{project.soldUnits}/{project.totalUnits}</p>
                    </div>
                    <div className="w-32">
                      <ProgressBar
                        value={project.constructionProgress}
                        plannedValue={project.plannedProgress}
                        size="sm"
                      />
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cashflow */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Wallet className="w-5 h-5 text-primary" />
              Cash Position
            </h3>
            <div className="mb-4">
              <p className="text-3xl font-bold text-foreground">
                {formatCurrency(financialData[financialData.length - 1].cashInflow - financialData[financialData.length - 1].cashOutflow)}
              </p>
              <p className="text-sm text-muted-foreground">Net Cash Flow (This Month)</p>
            </div>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={cashData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="inflow" fill="hsl(var(--kpi-positive))" radius={[4, 4, 0, 0]} name="Inflow" />
                <Bar dataKey="outflow" fill="hsl(var(--kpi-negative))" radius={[4, 4, 0, 0]} name="Outflow" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fourth Row - Alerts & Summary Stats */}
        <div className="grid grid-cols-4 gap-4">
          {/* Risk Indicators */}
          <div className="dashboard-section">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-kpi-negative/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-kpi-negative" />
              </div>
              <div>
                <p className="text-2xl font-bold">{summary.delayedProjects}</p>
                <p className="text-sm text-muted-foreground">Delayed Projects</p>
              </div>
            </div>
            <div className="space-y-2">
              {projects.filter(p => p.status === 'delayed').map(p => (
                <div key={p.id} className="text-sm">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-muted-foreground"> - {p.plannedProgress - p.constructionProgress}% behind</span>
                </div>
              ))}
            </div>
          </div>

          <div className="dashboard-section">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-kpi-warning/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-kpi-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{summary.atRiskProjects}</p>
                <p className="text-sm text-muted-foreground">At-Risk Projects</p>
              </div>
            </div>
            <div className="space-y-2">
              {projects.filter(p => p.status === 'at-risk').map(p => (
                <div key={p.id} className="text-sm">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-muted-foreground"> - needs attention</span>
                </div>
              ))}
            </div>
          </div>

          <div className="dashboard-section">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-kpi-negative/10 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-kpi-negative" />
              </div>
              <div>
                <p className="text-2xl font-bold">{openComplaints}</p>
                <p className="text-sm text-muted-foreground">Open Complaints</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {complaints.filter(c => c.priority === 'Critical').length} critical issues requiring immediate attention
            </p>
          </div>

          <div className="dashboard-section">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-kpi-negative/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-kpi-negative" />
              </div>
              <div>
                <p className="text-2xl font-bold">{criticalCompliance}</p>
                <p className="text-sm text-muted-foreground">Compliance Alerts</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {complianceItems.filter(c => c.status === 'Pending').length} pending approvals
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
