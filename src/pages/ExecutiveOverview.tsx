import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { DrilldownModal } from '@/components/dashboard/DrilldownModal';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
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
  RefreshCw,
} from 'lucide-react';
import { formatCurrency } from '@/data/mockData';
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
import { fetchExecutiveOverview, fetchProjectDetails } from '@/lib/api';
import type { ExecutiveOverviewResponse, ProjectDetailResponse, ProjectStatusData } from '@/types/api';

// Transform API date format (YYYY-MM) to display format (MMM YYYY)
function formatMonth(dateStr: string): string {
  const [year, month] = dateStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

// Transform API revenue/cash data for charts (convert to Cr)
function transformRevenueData(apiData: ExecutiveOverviewResponse['revenue_trend']) {
  return apiData.x.map((dateStr, index) => ({
    month: formatMonth(dateStr),
    booked: apiData.series[0].data[index] / 10000000, // Convert to Cr
    collected: apiData.series[1].data[index] / 10000000,
  }));
}

function transformCashData(apiData: ExecutiveOverviewResponse['cash_position']) {
  // Take last 6 months
  const last6Months = apiData.x.slice(-6);
  return last6Months.map((dateStr, index) => {
    const fullIndex = apiData.x.indexOf(dateStr);
    return {
      month: formatMonth(dateStr),
      inflow: apiData.series[0].data[fullIndex] / 10000000, // Convert to Cr
      outflow: apiData.series[1].data[fullIndex] / 10000000,
    };
  });
}

export default function ExecutiveOverview() {
  const [unitsModalOpen, setUnitsModalOpen] = useState(false);
  const [revenueModalOpen, setRevenueModalOpen] = useState(false);
  const [cashModalOpen, setCashModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [selectedProjectDetail, setSelectedProjectDetail] = useState<ProjectDetailResponse | null>(null);
  
  // API data states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ExecutiveOverviewResponse | null>(null);
  const [projectDetailLoading, setProjectDetailLoading] = useState(false);

  // Fetch executive overview data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchExecutiveOverview(12);
        setData(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
        console.error('Error fetching executive overview:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Transform API data to frontend format
  const summary = data ? {
    totalUnits: data.kpis.total_units,
    soldUnits: data.kpis.sold_units,
    bookedUnits: data.kpis.booked_units,
    blockedUnits: data.kpis.blocked_units,
    unsoldUnits: data.kpis.unsold_units,
    revenueBooked: data.kpis.revenue_booked,
    revenueCollected: data.kpis.revenue_collected,
    outstanding: data.kpis.outstanding,
    avgProgress: data.kpis.avg_construction,
    avgSatisfaction: data.kpis.customer_satisfaction,
    onTrackProjects: data.kpis.on_track_projects,
    atRiskProjects: data.kpis.at_risk_projects,
    delayedProjects: data.kpis.delayed_projects,
  } : {
    totalUnits: 0,
    soldUnits: 0,
    bookedUnits: 0,
    blockedUnits: 0,
    unsoldUnits: 0,
    revenueBooked: 0,
    revenueCollected: 0,
    outstanding: 0,
    avgProgress: 0,
    avgSatisfaction: 0,
    onTrackProjects: 0,
    atRiskProjects: 0,
    delayedProjects: 0,
  };

  const unitData = data ? [
    { name: 'Sold', value: data.kpis.sold_units, color: 'hsl(var(--kpi-positive))' },
    { name: 'Booked', value: data.kpis.booked_units, color: 'hsl(var(--kpi-warning))' },
    { name: 'Blocked', value: data.kpis.blocked_units, color: 'hsl(var(--chart-4))' },
    { name: 'Unsold', value: data.kpis.unsold_units, color: 'hsl(var(--muted-foreground))' },
  ] : [];

  const revenueData = data ? transformRevenueData(data.revenue_trend) : [];
  const cashData = data ? transformCashData(data.cash_position) : [];

  // Project-wise unit breakdown for drilldown
  const projectUnits = data ? data.projects_status.map(p => ({
    name: p.project_name.split(' ')[0],
    sold: p.units_sold,
    booked: p.units_booked,
    blocked: p.units_blocked,
    unsold: p.total_units - p.units_sold - p.units_booked - p.units_blocked,
  })) : [];

  // Historical revenue data for drilldown (keeping mock for now as API doesn't provide quarterly data)
  const historicalRevenue = [
    { year: '2022', q1: 85, q2: 92, q3: 98, q4: 112 },
    { year: '2023', q1: 125, q2: 138, q3: 152, q4: 168 },
    { year: '2024', q1: 185, q2: 198, q3: 215, q4: 235 },
  ];

  const handleProjectClick = async (project: ProjectStatusData) => {
    try {
      setProjectDetailLoading(true);
      const projectDetail = await fetchProjectDetails(project.project_id);
      setSelectedProjectDetail(projectDetail);
      setProjectModalOpen(true);
    } catch (err) {
      console.error('Error fetching project details:', err);
      // Fallback: use data from projects_status
      setSelectedProjectDetail({
        project: {
          id: project.project_id,
          name: project.project_name,
          location: project.location,
          status: project.status,
          planned_start_date: null,
          expected_completion_date: null,
        },
        kpi: {
          total_units: project.total_units,
          units_sold: project.units_sold,
          units_booked: project.units_booked,
          units_blocked: project.units_blocked,
          construction_percent: project.construction_percent,
          planned_percent: project.planned_percent,
          revenue_booked: project.revenue_booked,
          revenue_collected: project.revenue_collected,
          outstanding: project.outstanding,
        },
      });
      setProjectModalOpen(true);
    } finally {
      setProjectDetailLoading(false);
    }
  };

  // Loading skeleton component
  if (loading) {
    return (
      <DashboardLayout currentPage="CEO Executive Overview">
        <div className="space-y-6">
          <div className="grid grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-64 col-span-2" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <DashboardLayout currentPage="CEO Executive Overview">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <AlertCircle className="w-16 h-16 text-kpi-negative" />
          <h2 className="text-2xl font-semibold">Failed to Load Data</h2>
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  // No data state
  if (!data) {
    return (
      <DashboardLayout currentPage="CEO Executive Overview">
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">No data available</p>
        </div>
      </DashboardLayout>
    );
  }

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
            trend={data.kpis.trends.total_units.value ?? undefined}
            trendLabel={data.kpis.trends.total_units.label}
          />
          <KPICard
            title="Revenue Booked"
            value={formatCurrency(summary.revenueBooked)}
            subtitle={`Collected: ${formatCurrency(summary.revenueCollected)}`}
            icon={IndianRupee}
            trend={data.kpis.trends.revenue_booked.value ?? undefined}
            trendLabel={data.kpis.trends.revenue_booked.label}
          />
          <KPICard
            title="Outstanding"
            value={formatCurrency(summary.outstanding)}
            subtitle={`${summary.revenueBooked > 0 ? ((summary.outstanding / summary.revenueBooked) * 100).toFixed(1) : 0}% of booked`}
            icon={Wallet}
            trend={data.kpis.trends.outstanding.value ?? undefined}
            trendLabel={data.kpis.trends.outstanding.label}
          />
          <KPICard
            title="Avg Construction"
            value={`${summary.avgProgress.toFixed(1)}%`}
            subtitle={`${summary.onTrackProjects} on track`}
            icon={HardHat}
            trend={data.kpis.trends.avg_construction.value ?? undefined}
            trendLabel={data.kpis.trends.avg_construction.label}
          />
          <KPICard
            title="Customer Satisfaction"
            value={summary.avgSatisfaction.toFixed(1)}
            subtitle="Avg rating / 5.0"
            icon={Users}
            trend={data.kpis.trends.customer_satisfaction.value ?? undefined}
            trendLabel={data.kpis.trends.customer_satisfaction.label}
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
              {data.projects_status.map((project) => (
                <div
                  key={project.project_id}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => handleProjectClick(project)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{project.project_name}</h4>
                      <p className="text-sm text-muted-foreground">{project.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Units Sold</p>
                      <p className="font-semibold">{project.units_sold}/{project.total_units}</p>
                    </div>
                    <div className="w-32">
                      <ProgressBar 
                        value={project.construction_percent} 
                        plannedValue={project.planned_percent || undefined} 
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
          <div className="dashboard-section cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all" onClick={() => setCashModalOpen(true)}>
            <h3 className="section-title">
              <Wallet className="w-5 h-5 text-primary" />
              Cash Position
              <span className="ml-2 text-xs text-muted-foreground">Click for details</span>
            </h3>
            <div className="mb-4">
              <p className="text-3xl font-bold text-foreground">
                {cashData.length > 0 
                  ? formatCurrency((cashData[cashData.length - 1].inflow - cashData[cashData.length - 1].outflow) * 10000000)
                  : formatCurrency(data.kpis.net_cashflow_mtd)
                }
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
                <p className="text-2xl font-bold">{data.kpis.at_risk_projects + data.kpis.stalled_projects}</p>
                <p className="text-sm text-muted-foreground">AI Risk Alerts</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Projects needing attention: <span className="font-semibold text-kpi-warning">
                {data.kpis.at_risk_projects} at-risk, {data.kpis.stalled_projects} stalled
              </span>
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
              {data.projects_status
                .filter(p => p.status === 'delayed')
                .slice(0, 2)
                .map(p => (
                  <div key={p.project_id} className="text-sm truncate">
                    <span className="font-medium">{p.project_name.split(' ')[0]}</span>
                    <span className="text-muted-foreground"> - {Math.max(0, (p.planned_percent || 0) - p.construction_percent).toFixed(1)}%</span>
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
                <p className="text-2xl font-bold">{data.kpis.active_complaints}</p>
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
                <p className="text-2xl font-bold">{data.kpis.compliance_alerts}</p>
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
      <DrilldownModal 
        open={projectModalOpen} 
        onClose={() => {
          setProjectModalOpen(false);
          setSelectedProjectDetail(null);
        }} 
        title={`${selectedProjectDetail?.project.name || 'Project'} - Project Details`} 
        size="lg"
      >
        {projectDetailLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : selectedProjectDetail ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-4">Project Information</h4>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Location</span>
                    <span className="font-medium">{selectedProjectDetail.project.location}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Start Date</span>
                    <span className="font-medium">
                      {selectedProjectDetail.project.planned_start_date 
                        ? new Date(selectedProjectDetail.project.planned_start_date).toLocaleDateString()
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Expected Completion</span>
                    <span className="font-medium">
                      {selectedProjectDetail.project.expected_completion_date
                        ? new Date(selectedProjectDetail.project.expected_completion_date).toLocaleDateString()
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Status</span>
                    <StatusBadge status={selectedProjectDetail.project.status} />
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Unit Status</h4>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Total Units</span>
                    <span className="font-medium">{selectedProjectDetail.kpi.total_units}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Sold</span>
                    <span className="font-medium text-kpi-positive">{selectedProjectDetail.kpi.units_sold}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Booked</span>
                    <span className="font-medium text-kpi-warning">{selectedProjectDetail.kpi.units_booked}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Blocked</span>
                    <span className="font-medium">{selectedProjectDetail.kpi.units_blocked}</span>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Construction Progress</h4>
              <ProgressBar 
                value={selectedProjectDetail.kpi.construction_percent} 
                plannedValue={selectedProjectDetail.kpi.planned_percent || undefined} 
                size="lg" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-chart-1/10">
                <p className="text-sm text-muted-foreground mb-1">Revenue Booked</p>
                <p className="text-2xl font-bold">{formatCurrency(selectedProjectDetail.kpi.revenue_booked)}</p>
              </div>
              <div className="p-4 rounded-lg bg-chart-2/10">
                <p className="text-sm text-muted-foreground mb-1">Revenue Collected</p>
                <p className="text-2xl font-bold">{formatCurrency(selectedProjectDetail.kpi.revenue_collected)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No project details available
          </div>
        )}
      </DrilldownModal>
    </DashboardLayout>
  );
}
