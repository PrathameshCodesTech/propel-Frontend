import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { formatCurrency } from '@/data/mockData';
import { fetchInvestorDashboard } from '@/lib/api';
import type { InvestorDashboardResponse } from '@/types/api';
import {
  Presentation,
  TrendingUp,
  Target,
  Calendar,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<InvestorDashboardResponse | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const resp = await fetchInvestorDashboard();
      setData(resp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load investor dashboard data');
      console.error('Error fetching investor dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const investorMetrics = data?.investor_metrics;

  // Charts are labeled in ₹ Cr, so convert rupees -> crores (1 Cr = 10,000,000)
  const quarterlyData =
    data?.quarterly_performance.map((q) => ({
      quarter: q.quarter,
      revenue: q.revenue / 10000000,
      target: q.target / 10000000,
      realization: q.realization / 10000000,
    })) || [];

  const realizationTimeline =
    data?.realization_timeline.map((y) => ({
      year: y.year,
      projected: y.projected / 10000000,
      realized: y.realized / 10000000,
    })) || [];

  const riskSummary = data?.risk_summary || [];
  const highlights = data?.highlights || [];

  const getHighlightClasses = (type: string) => {
    switch (type) {
      case 'positive':
        return 'bg-kpi-positive/10 border border-kpi-positive/20';
      case 'warning':
        return 'bg-kpi-warning/10 border border-kpi-warning/20';
      default:
        return 'bg-chart-4/10 border border-chart-4/20';
    }
  };

  const getHighlightTitleClasses = (type: string) => {
    switch (type) {
      case 'positive':
        return 'text-kpi-positive';
      case 'warning':
        return 'text-kpi-warning';
      default:
        return 'text-chart-4';
    }
  };

  if (loading) {
    return (
      <DashboardLayout currentPage="Board & Investor View">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading investor dashboard data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout currentPage="Board & Investor View">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <AlertCircle className="w-8 h-8 mx-auto mb-4 text-destructive" />
            <h3 className="text-lg font-semibold mb-2">Failed to Load Data</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Retry
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout currentPage="Board & Investor View">
      <div className="space-y-6 animate-fade-in">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-primary to-primary/80 rounded-xl p-6 text-primary-foreground">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-1">
                {data?.organization_name || 'Organization'} - Investor Dashboard
              </h2>
              <p className="opacity-90">
                Portfolio Performance Summary | {data?.quarter_label || ''}
              </p>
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
            value={formatCurrency(investorMetrics?.portfolio_value || 0)}
            icon={DollarSign}
            size="sm"
          />
          <KPICard
            title="Total Investment"
            value={formatCurrency(investorMetrics?.total_investment || 0)}
            icon={Target}
            size="sm"
          />
          <KPICard
            title="Current ROI"
            value={`${investorMetrics?.current_roi ?? 0}%`}
            icon={TrendingUp}
            size="sm"
          />
          <KPICard
            title="Projected IRR"
            value={investorMetrics?.projected_irr !== null && investorMetrics?.projected_irr !== undefined ? `${investorMetrics.projected_irr}%` : 'N/A'}
            icon={TrendingUp}
            size="sm"
          />
          <KPICard
            title="Revenue Realization"
            value={`${investorMetrics?.revenue_realization ?? 0}%`}
            icon={CheckCircle2}
            size="sm"
          />
          <KPICard
            title="Completion Confidence"
            value={`${investorMetrics?.completion_confidence ?? 0}%`}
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
                    <span className="text-muted-foreground">₹{item.projected.toFixed(0)} Cr projected</span>
                  </div>
                  <ProgressBar
                    value={item.realized}
                    max={item.projected}
                    showLabel={false}
                    size="md"
                  />
                  <div className="flex justify-between mt-1 text-sm">
                    <span className="text-kpi-positive">₹{item.realized.toFixed(0)} Cr realized</span>
                    <span className="text-muted-foreground">
                      {item.projected > 0 ? ((item.realized / item.projected) * 100).toFixed(0) : '0'}%
                    </span>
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
                {(data?.projects || []).map((project) => {
                  const margin =
                    project.margin_percent && project.margin_percent > 0
                      ? project.margin_percent
                      : project.revenue_booked > 0
                        ? ((project.revenue_booked - project.cost_incurred) / project.revenue_booked) * 100
                        : 0;
                  return (
                    <tr key={project.project_id}>
                      <td className="font-medium">{project.name}</td>
                      <td className="text-muted-foreground">{project.location}</td>
                      <td>
                        <span className="font-medium">{project.units_sold}</span>
                        <span className="text-muted-foreground">/{project.total_units}</span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <ProgressBar value={project.construction_percent} showLabel={false} size="sm" className="w-16" />
                          <span className="text-sm">{project.construction_percent}%</span>
                        </div>
                      </td>
                      <td className="font-medium">{formatCurrency(project.revenue_booked)}</td>
                      <td>{formatCurrency(project.revenue_collected)}</td>
                      <td className={Number(margin) > 30 ? 'text-kpi-positive font-medium' : 'text-kpi-warning'}>
                        {margin.toFixed(1)}%
                      </td>
                      <td className="text-muted-foreground">{project.expected_completion_date || '—'}</td>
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
              {highlights.map((h, idx) => (
                <div key={idx} className={`p-3 rounded-lg ${getHighlightClasses(h.type)}`}>
                  <p className={`font-medium ${getHighlightTitleClasses(h.type)}`}>{h.title}</p>
                  <p className="text-sm text-muted-foreground">{h.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
