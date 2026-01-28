import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/data/mockData';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from 'recharts';
import { Building2, TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react';
import { fetchProjectComparison } from '@/lib/api';
import type { ProjectComparisonResponse, ProjectComparisonData } from '@/types/api';

export default function ProjectComparison() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ProjectComparisonResponse | null>(null);

  // Fetch project comparison data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchProjectComparison();
        setData(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
        console.error('Error fetching project comparison:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Transform API data for comparison charts
  const comparisonData = data?.projects.map((p) => ({
    name: p.name.split(' ')[0],
    fullName: p.name,
    sold: p.units_sold,
    available: p.units_available,
    booked: p.units_booked,
    progress: p.construction_percent,
    budget: (p.budget / 10000000).toFixed(1),
    cost: (p.cost_incurred / 10000000).toFixed(1),
    satisfaction: p.satisfaction_score,
    revenue: (p.revenue_booked / 10000000).toFixed(1),
  })) || [];

  // Transform API data for radar chart
  const radarData = data?.projects.map((p) => {
    const salesPercent = p.total_units > 0 ? (p.units_sold / p.total_units) * 100 : 0;
    const budgetEfficiency = p.budget > 0 ? ((p.budget - p.cost_incurred) / p.budget) * 100 : 0;
    const revenueEfficiency = p.revenue_booked > 0 ? (p.revenue_collected / p.revenue_booked) * 100 : 0;
    
    return {
      project: p.name.split(' ')[0],
      sales: salesPercent,
      construction: p.construction_percent,
      satisfaction: p.satisfaction_score * 20, // Scale to 0-100
      budget: budgetEfficiency,
      revenue: revenueEfficiency,
    };
  }) || [];

  // Sales velocity data (already calculated in backend)
  const salesVelocity = data?.projects.map((p) => ({
    name: p.name.split(' ')[0],
    velocity: p.sales_velocity.toFixed(1),
    trend: p.velocity_trend,
  })) || [];

  // Format expected completion date
  const formatDate = (dateStr: string | null): string => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Loading skeleton
  if (loading) {
    return (
      <DashboardLayout currentPage="Project Comparison">
        <div className="space-y-6 animate-fade-in">
          {/* Project Cards Skeleton */}
          <div className="grid grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="dashboard-section">
                <Skeleton className="h-10 w-10 mb-4" />
                <Skeleton className="h-6 w-24 mb-2" />
                <Skeleton className="h-4 w-16 mb-4" />
                <Skeleton className="h-16 w-full" />
              </div>
            ))}
          </div>
          {/* Charts Skeleton */}
          <div className="grid grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="dashboard-section">
                <Skeleton className="h-8 w-48 mb-4" />
                <Skeleton className="h-64 w-full" />
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <DashboardLayout currentPage="Project Comparison">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-2">Failed to Load Data</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button
              onClick={() => {
                setError(null);
                setLoading(true);
                fetchProjectComparison()
                  .then(setData)
                  .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load data'))
                  .finally(() => setLoading(false));
              }}
              variant="outline"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // No data state
  if (!data || !data.projects || data.projects.length === 0) {
    return (
      <DashboardLayout currentPage="Project Comparison">
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">No project data available</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout currentPage="Project Comparison">
      <div className="space-y-6 animate-fade-in">
        {/* Project Cards Grid */}
        <div className="grid grid-cols-5 gap-4">
          {data.projects.map((project) => (
            <div key={project.project_id} className="dashboard-section">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <StatusBadge status={project.status} size="sm" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">{project.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{project.location}</p>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Units Sold</span>
                    <span className="font-medium">{project.units_sold}/{project.total_units}</span>
                  </div>
                  <ProgressBar
                    value={project.total_units > 0 ? (project.units_sold / project.total_units) * 100 : 0}
                    showLabel={false}
                    size="sm"
                    color="success"
                  />
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Construction</span>
                    <span className="font-medium">{project.construction_percent.toFixed(1)}%</span>
                  </div>
                  <ProgressBar
                    value={project.construction_percent}
                    plannedValue={project.planned_percent}
                    showLabel={false}
                    size="sm"
                  />
                </div>
                
                <div className="pt-2 border-t border-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Revenue</span>
                    <span className="font-semibold">{formatCurrency(project.revenue_booked)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Charts */}
        <div className="grid grid-cols-2 gap-6">
          {/* Units Comparison */}
          <div className="dashboard-section">
            <h3 className="section-title">Units Sold vs Available</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={comparisonData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="sold" fill="hsl(var(--kpi-positive))" name="Sold" radius={[0, 4, 4, 0]} />
                <Bar dataKey="booked" fill="hsl(var(--kpi-warning))" name="Booked" radius={[0, 4, 4, 0]} />
                <Bar dataKey="available" fill="hsl(var(--muted-foreground))" name="Available" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar Comparison */}
          <div className="dashboard-section">
            <h3 className="section-title">Performance Radar</h3>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="project" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <PolarRadiusAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Radar name="Sales %" dataKey="sales" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.3} />
                <Radar name="Construction" dataKey="construction" stroke="hsl(var(--chart-2))" fill="hsl(var(--chart-2))" fillOpacity={0.3} />
                <Radar name="Satisfaction" dataKey="satisfaction" stroke="hsl(var(--chart-3))" fill="hsl(var(--chart-3))" fillOpacity={0.3} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Budget vs Cost & Revenue Comparison */}
        <div className="grid grid-cols-2 gap-6">
          <div className="dashboard-section">
            <h3 className="section-title">Budget vs Cost Incurred (₹ Cr)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="budget" fill="hsl(var(--chart-1))" name="Budget" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" fill="hsl(var(--chart-2))" name="Cost Incurred" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="dashboard-section">
            <h3 className="section-title">Sales Velocity (Units/Month)</h3>
            <div className="space-y-4">
              {salesVelocity.map((item) => (
                <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold">{item.velocity}</span>
                    {item.trend === 'up' && <TrendingUp className="w-5 h-5 text-kpi-positive" />}
                    {item.trend === 'down' && <TrendingDown className="w-5 h-5 text-kpi-negative" />}
                    {item.trend === 'stable' && <Minus className="w-5 h-5 text-muted-foreground" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Comparison Table */}
        <div className="dashboard-section">
          <h3 className="section-title">Detailed Project Metrics</h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Location</th>
                  <th>Total Units</th>
                  <th>Sold</th>
                  <th>Available</th>
                  <th>Construction %</th>
                  <th>Revenue Booked</th>
                  <th>Revenue Collected</th>
                  <th>Expected Completion</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.projects.map((project) => (
                  <tr key={project.project_id}>
                    <td className="font-medium">{project.name}</td>
                    <td className="text-muted-foreground">{project.location}</td>
                    <td>{project.total_units}</td>
                    <td className="text-kpi-positive font-medium">{project.units_sold}</td>
                    <td>{project.units_available}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <ProgressBar value={project.construction_percent} showLabel={false} size="sm" className="w-16" />
                        <span>{project.construction_percent.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="font-medium">{formatCurrency(project.revenue_booked)}</td>
                    <td>{formatCurrency(project.revenue_collected)}</td>
                    <td className="text-muted-foreground">{formatDate(project.expected_completion_date)}</td>
                    <td><StatusBadge status={project.status} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
