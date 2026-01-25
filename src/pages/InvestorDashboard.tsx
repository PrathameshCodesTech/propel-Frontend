import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { projects, getPortfolioSummary, formatCurrency, financialData } from '@/data/mockData';
import { Presentation, TrendingUp, Target, Calendar, DollarSign, CheckCircle2, AlertTriangle } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

export default function InvestorDashboard() {
  const summary = getPortfolioSummary();

  // ROI & IRR calculations (simulated)
  const investorMetrics = {
    portfolioValue: 2850000000,
    totalInvestment: 1200000000,
    currentROI: 137.5,
    projectedIRR: 22.8,
    revenueRealization: 68.5,
    completionConfidence: 85,
  };

  // Quarterly performance
  const quarterlyData = [
    { quarter: 'Q1 2024', revenue: 426, target: 400, realization: 312 },
    { quarter: 'Q2 2024', revenue: 478, target: 450, realization: 358 },
    { quarter: 'Q3 2024', revenue: 488, target: 480, realization: 382 },
    { quarter: 'Q4 2024', revenue: 580, target: 520, realization: 436 },
  ];

  // Revenue realization timeline
  const realizationTimeline = [
    { year: '2024', projected: 1288, realized: 788 },
    { year: '2025', projected: 1450, realized: 0 },
    { year: '2026', projected: 680, realized: 0 },
  ];

  // Risk summary
  const riskSummary = [
    { category: 'Construction Delays', level: 'Medium', projects: 2, impact: '₹15 Cr potential cost overrun' },
    { category: 'Market Risk', level: 'Low', projects: 0, impact: 'Stable demand across locations' },
    { category: 'Regulatory', level: 'Medium', projects: 1, impact: 'CRZ clearance pending - Coastal Paradise' },
    { category: 'Financial', level: 'Low', projects: 0, impact: 'Healthy cash position' },
  ];

  return (
    <DashboardLayout currentPage="Board & Investor View">
      <div className="space-y-6 animate-fade-in">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-primary to-primary/80 rounded-xl p-6 text-primary-foreground">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-1">Horizon Developers - Investor Dashboard</h2>
              <p className="opacity-90">Portfolio Performance Summary | Q4 2024</p>
            </div>
            <div className="flex items-center gap-2 bg-primary-foreground/20 px-4 py-2 rounded-lg">
              <Presentation className="w-5 h-5" />
              <span className="font-medium">Board View Active</span>
            </div>
          </div>
        </div>

        {/* Key Investment Metrics */}
        <div className="grid grid-cols-6 gap-4">
          <KPICard
            title="Portfolio Value"
            value={formatCurrency(investorMetrics.portfolioValue)}
            icon={DollarSign}
            size="sm"
          />
          <KPICard
            title="Total Investment"
            value={formatCurrency(investorMetrics.totalInvestment)}
            icon={Target}
            size="sm"
          />
          <KPICard
            title="Current ROI"
            value={`${investorMetrics.currentROI}%`}
            icon={TrendingUp}
            trend={12.5}
            size="sm"
          />
          <KPICard
            title="Projected IRR"
            value={`${investorMetrics.projectedIRR}%`}
            icon={TrendingUp}
            size="sm"
          />
          <KPICard
            title="Revenue Realization"
            value={`${investorMetrics.revenueRealization}%`}
            icon={CheckCircle2}
            size="sm"
          />
          <KPICard
            title="Completion Confidence"
            value={`${investorMetrics.completionConfidence}%`}
            icon={Calendar}
            size="sm"
          />
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-3 gap-6">
          {/* Revenue Performance */}
          <div className="dashboard-section col-span-2">
            <h3 className="section-title">
              <TrendingUp className="w-5 h-5 text-primary" />
              Quarterly Revenue Performance (₹ Cr)
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={quarterlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="quarter" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="target" fill="hsl(var(--muted-foreground))" name="Target" radius={[4, 4, 0, 0]} />
                <Bar dataKey="revenue" fill="hsl(var(--chart-1))" name="Booked" radius={[4, 4, 0, 0]} />
                <Bar dataKey="realization" fill="hsl(var(--chart-2))" name="Realized" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Realization Timeline */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Calendar className="w-5 h-5 text-primary" />
              Revenue Timeline (₹ Cr)
            </h3>
            <div className="space-y-4">
              {realizationTimeline.map((item) => (
                <div key={item.year} className="p-3 rounded-lg bg-muted/30">
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">{item.year}</span>
                    <span className="text-muted-foreground">₹{item.projected} Cr projected</span>
                  </div>
                  <ProgressBar
                    value={item.realized}
                    max={item.projected}
                    showLabel={false}
                    size="md"
                  />
                  <div className="flex justify-between mt-1 text-sm">
                    <span className="text-kpi-positive">₹{item.realized} Cr realized</span>
                    <span className="text-muted-foreground">{((item.realized / item.projected) * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Project Status Summary */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <Target className="w-5 h-5 text-primary" />
            Project Portfolio Summary
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Location</th>
                  <th>Units (Sold/Total)</th>
                  <th>Construction</th>
                  <th>Revenue Booked</th>
                  <th>Revenue Collected</th>
                  <th>Margin</th>
                  <th>Expected Completion</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => {
                  const margin = ((project.revenueBooked - project.costIncurred) / project.revenueBooked * 100).toFixed(1);
                  return (
                    <tr key={project.id}>
                      <td className="font-medium">{project.name}</td>
                      <td className="text-muted-foreground">{project.location}</td>
                      <td>
                        <span className="font-medium">{project.soldUnits}</span>
                        <span className="text-muted-foreground">/{project.totalUnits}</span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <ProgressBar value={project.constructionProgress} showLabel={false} size="sm" className="w-16" />
                          <span className="text-sm">{project.constructionProgress}%</span>
                        </div>
                      </td>
                      <td className="font-medium">{formatCurrency(project.revenueBooked)}</td>
                      <td>{formatCurrency(project.revenueCollected)}</td>
                      <td className={Number(margin) > 30 ? 'text-kpi-positive font-medium' : 'text-kpi-warning'}>
                        {margin}%
                      </td>
                      <td className="text-muted-foreground">{project.expectedCompletion}</td>
                      <td><StatusBadge status={project.status} size="sm" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risk Summary */}
        <div className="grid grid-cols-2 gap-6">
          <div className="dashboard-section">
            <h3 className="section-title">
              <AlertTriangle className="w-5 h-5 text-kpi-warning" />
              Risk Assessment Summary
            </h3>
            <div className="space-y-3">
              {riskSummary.map((risk, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="font-medium">{risk.category}</p>
                    <p className="text-sm text-muted-foreground">{risk.impact}</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge 
                      status={risk.level === 'Low' ? 'On Track' : risk.level === 'Medium' ? 'At Risk' : 'Delayed'} 
                      size="sm" 
                    />
                    {risk.projects > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">{risk.projects} projects affected</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Highlights */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <CheckCircle2 className="w-5 h-5 text-kpi-positive" />
              Key Highlights
            </h3>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-kpi-positive/10 border border-kpi-positive/20">
                <p className="font-medium text-kpi-positive">Strong Sales Momentum</p>
                <p className="text-sm text-muted-foreground">863 units sold across portfolio, 18% above target</p>
              </div>
              <div className="p-3 rounded-lg bg-kpi-positive/10 border border-kpi-positive/20">
                <p className="font-medium text-kpi-positive">Healthy Cash Position</p>
                <p className="text-sm text-muted-foreground">Positive net cashflow for 8 consecutive months</p>
              </div>
              <div className="p-3 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
                <p className="font-medium text-kpi-warning">Construction Attention Needed</p>
                <p className="text-sm text-muted-foreground">Urban Oasis project 7% behind schedule</p>
              </div>
              <div className="p-3 rounded-lg bg-chart-4/10 border border-chart-4/20">
                <p className="font-medium text-chart-4">Green Valley Near Completion</p>
                <p className="text-sm text-muted-foreground">92% complete, OC expected by Q1 2025</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
