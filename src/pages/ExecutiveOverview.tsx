import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { DrilldownModal } from '@/components/dashboard/DrilldownModal';
import {
  Building2,
  IndianRupee,
  TrendingUp,
  Users,
  HardHat,
  AlertTriangle,
  Clock,
  AlertCircle,
  Wallet,
  Brain,
} from 'lucide-react';
import {
  projects,
  getPortfolioSummary,
  formatCurrency,
  financialData,
  complaints,
  complianceItems,
  customers,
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
} from 'recharts';
import { delayPredictions } from '@/components/dashboard/AIDelayPrediction';

export default function ExecutiveOverview() {
  const [unitsModalOpen, setUnitsModalOpen] = useState(false);
  const [revenueModalOpen, setRevenueModalOpen] = useState(false);
  const [cashModalOpen, setCashModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<typeof projects[0] | null>(null);

  const summary = getPortfolioSummary();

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

  // AI Delay Summary
  const highRiskProjects = delayPredictions.filter(p => p.predictedDelay > 60).length;
  const avgPredictedDelay = Math.round(delayPredictions.reduce((sum, p) => sum + p.predictedDelay, 0) / delayPredictions.length);

  // Project-wise unit breakdown for drilldown
  const projectUnits = projects.map(p => ({
    name: p.name.split(' ')[0],
    sold: p.soldUnits,
    booked: p.bookedUnits,
    blocked: p.blockedUnits,
    unsold: p.totalUnits - p.soldUnits - p.bookedUnits - p.blockedUnits,
  }));

  // Historical revenue data for drilldown
  const historicalRevenue = [
    { year: '2022', q1: 85, q2: 92, q3: 98, q4: 112 },
    { year: '2023', q1: 125, q2: 138, q3: 152, q4: 168 },
    { year: '2024', q1: 185, q2: 198, q3: 215, q4: 235 },
  ];

  const handleProjectClick = (project: typeof projects[0]) => {
    setSelectedProject(project);
    setProjectModalOpen(true);
  };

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
          <div className="dashboard-section cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all" onClick={() => setUnitsModalOpen(true)}>
            <h3 className="section-title">
              <Building2 className="w-5 h-5 text-primary" />
              Portfolio Units
              <span className="ml-2 text-xs text-muted-foreground">Click for details</span>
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
          <div className="dashboard-section col-span-2 cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all" onClick={() => setRevenueModalOpen(true)}>
            <h3 className="section-title">
              <TrendingUp className="w-5 h-5 text-primary" />
              Revenue Trend (₹ Cr)
              <span className="ml-2 text-xs text-muted-foreground">Click for details</span>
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
                <Area type="monotone" dataKey="booked" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#bookedGradient)" name="Booked" />
                <Area type="monotone" dataKey="collected" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="url(#collectedGradient)" name="Collected" />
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
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => handleProjectClick(project)}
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
                      <ProgressBar value={project.constructionProgress} plannedValue={project.plannedProgress} size="sm" />
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cashflow */}
          <div className="dashboard-section cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all" onClick={() => setCashModalOpen(true)}>
            <h3 className="section-title">
              <Wallet className="w-5 h-5 text-primary" />
              Cash Position
              <span className="ml-2 text-xs text-muted-foreground">Click for details</span>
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
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="inflow" fill="hsl(var(--kpi-positive))" radius={[4, 4, 0, 0]} name="Inflow" />
                <Bar dataKey="outflow" fill="hsl(var(--kpi-negative))" radius={[4, 4, 0, 0]} name="Outflow" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fourth Row - Alerts & AI Prediction */}
        <div className="grid grid-cols-5 gap-4">
          {/* AI Delay Prediction Summary */}
          <div className="dashboard-section bg-gradient-to-br from-chart-5/5 to-chart-5/10 border-chart-5/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-chart-5/20 flex items-center justify-center">
                <Brain className="w-5 h-5 text-chart-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{highRiskProjects}</p>
                <p className="text-sm text-muted-foreground">AI Risk Alerts</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Avg predicted delay: <span className="font-semibold text-kpi-warning">{avgPredictedDelay} days</span>
            </p>
          </div>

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
            <div className="space-y-1">
              {projects.filter(p => p.status === 'delayed').slice(0, 2).map(p => (
                <div key={p.id} className="text-sm truncate">
                  <span className="font-medium">{p.name.split(' ')[0]}</span>
                  <span className="text-muted-foreground"> - {p.plannedProgress - p.constructionProgress}%</span>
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
          </div>
        </div>
      </div>

      {/* Units Drilldown Modal */}
      <DrilldownModal open={unitsModalOpen} onClose={() => setUnitsModalOpen(false)} title="Portfolio Units - Detailed Breakdown" size="xl">
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {unitData.map((item) => (
              <div key={item.name} className="p-4 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-muted-foreground">{item.name}</span>
                </div>
                <p className="text-3xl font-bold">{item.value}</p>
                <p className="text-sm text-muted-foreground">{((item.value / summary.totalUnits) * 100).toFixed(1)}% of total</p>
              </div>
            ))}
          </div>
          <div>
            <h4 className="font-semibold mb-4">Project-wise Breakdown</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={projectUnits}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="sold" stackId="a" fill="hsl(var(--kpi-positive))" name="Sold" />
                <Bar dataKey="booked" stackId="a" fill="hsl(var(--kpi-warning))" name="Booked" />
                <Bar dataKey="blocked" stackId="a" fill="hsl(var(--chart-4))" name="Blocked" />
                <Bar dataKey="unsold" stackId="a" fill="hsl(var(--muted-foreground))" name="Unsold" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </DrilldownModal>

      {/* Revenue Drilldown Modal */}
      <DrilldownModal open={revenueModalOpen} onClose={() => setRevenueModalOpen(false)} title="Revenue Analysis - Historical Trends" size="xl">
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-chart-1/10 border border-chart-1/20">
              <p className="text-sm text-muted-foreground mb-1">Total Booked</p>
              <p className="text-3xl font-bold">{formatCurrency(summary.revenueBooked)}</p>
            </div>
            <div className="p-4 rounded-lg bg-chart-2/10 border border-chart-2/20">
              <p className="text-sm text-muted-foreground mb-1">Total Collected</p>
              <p className="text-3xl font-bold">{formatCurrency(summary.revenueCollected)}</p>
            </div>
            <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
              <p className="text-sm text-muted-foreground mb-1">Collection Rate</p>
              <p className="text-3xl font-bold">{((summary.revenueCollected / summary.revenueBooked) * 100).toFixed(1)}%</p>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Monthly Revenue Trend (₹ Cr)</h4>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="bookedGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="booked" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#bookedGrad2)" name="Booked" />
                <Area type="monotone" dataKey="collected" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="hsl(var(--chart-2))" fillOpacity={0.2} name="Collected" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Historical Quarterly Revenue (₹ Cr)</h4>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Q1</th>
                  <th>Q2</th>
                  <th>Q3</th>
                  <th>Q4</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {historicalRevenue.map((row) => (
                  <tr key={row.year}>
                    <td className="font-medium">{row.year}</td>
                    <td>{row.q1}</td>
                    <td>{row.q2}</td>
                    <td>{row.q3}</td>
                    <td>{row.q4}</td>
                    <td className="font-bold">{row.q1 + row.q2 + row.q3 + row.q4}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </DrilldownModal>

      {/* Cash Position Drilldown Modal */}
      <DrilldownModal open={cashModalOpen} onClose={() => setCashModalOpen(false)} title="Cash Flow Analysis" size="xl">
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-kpi-positive/10 border border-kpi-positive/20">
              <p className="text-sm text-muted-foreground mb-1">Total Inflow (6M)</p>
              <p className="text-2xl font-bold text-kpi-positive">{formatCurrency(cashData.reduce((sum, d) => sum + d.inflow * 10000000, 0))}</p>
            </div>
            <div className="p-4 rounded-lg bg-kpi-negative/10 border border-kpi-negative/20">
              <p className="text-sm text-muted-foreground mb-1">Total Outflow (6M)</p>
              <p className="text-2xl font-bold text-kpi-negative">{formatCurrency(cashData.reduce((sum, d) => sum + d.outflow * 10000000, 0))}</p>
            </div>
            <div className="p-4 rounded-lg bg-chart-4/10 border border-chart-4/20">
              <p className="text-sm text-muted-foreground mb-1">Net Position</p>
              <p className="text-2xl font-bold text-chart-4">{formatCurrency(cashData.reduce((sum, d) => sum + (d.inflow - d.outflow) * 10000000, 0))}</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <p className="text-sm text-muted-foreground mb-1">Avg Monthly Net</p>
              <p className="text-2xl font-bold">{formatCurrency(cashData.reduce((sum, d) => sum + (d.inflow - d.outflow) * 10000000, 0) / 6)}</p>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Monthly Cash Flow (₹ Cr)</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cashData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="inflow" fill="hsl(var(--kpi-positive))" radius={[4, 4, 0, 0]} name="Inflow" />
                <Bar dataKey="outflow" fill="hsl(var(--kpi-negative))" radius={[4, 4, 0, 0]} name="Outflow" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </DrilldownModal>

      {/* Project Details Modal */}
      <DrilldownModal open={projectModalOpen} onClose={() => setProjectModalOpen(false)} title={`${selectedProject?.name || ''} - Project Details`} size="lg">
        {selectedProject && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-4">Project Information</h4>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Location</span>
                    <span className="font-medium">{selectedProject.location}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Start Date</span>
                    <span className="font-medium">{selectedProject.startDate}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Expected Completion</span>
                    <span className="font-medium">{selectedProject.expectedCompletion}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Status</span>
                    <StatusBadge status={selectedProject.status} />
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Unit Status</h4>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Total Units</span>
                    <span className="font-medium">{selectedProject.totalUnits}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Sold</span>
                    <span className="font-medium text-kpi-positive">{selectedProject.soldUnits}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Booked</span>
                    <span className="font-medium text-kpi-warning">{selectedProject.bookedUnits}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Blocked</span>
                    <span className="font-medium">{selectedProject.blockedUnits}</span>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Construction Progress</h4>
              <ProgressBar value={selectedProject.constructionProgress} plannedValue={selectedProject.plannedProgress} size="lg" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-chart-1/10">
                <p className="text-sm text-muted-foreground mb-1">Revenue Booked</p>
                <p className="text-2xl font-bold">{formatCurrency(selectedProject.revenueBooked)}</p>
              </div>
              <div className="p-4 rounded-lg bg-chart-2/10">
                <p className="text-sm text-muted-foreground mb-1">Revenue Collected</p>
                <p className="text-2xl font-bold">{formatCurrency(selectedProject.revenueCollected)}</p>
              </div>
            </div>
          </div>
        )}
      </DrilldownModal>
    </DashboardLayout>
  );
}
