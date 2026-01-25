import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { projects, formatCurrency } from '@/data/mockData';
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
import { Building2, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function ProjectComparison() {
  const comparisonData = projects.map((p) => ({
    name: p.name.split(' ')[0],
    fullName: p.name,
    sold: p.soldUnits,
    available: p.totalUnits - p.soldUnits - p.bookedUnits - p.blockedUnits,
    booked: p.bookedUnits,
    progress: p.constructionProgress,
    budget: (p.budgetTotal / 10000000).toFixed(1),
    cost: (p.costIncurred / 10000000).toFixed(1),
    satisfaction: p.satisfactionScore,
    revenue: (p.revenueBooked / 10000000).toFixed(1),
  }));

  const radarData = projects.map((p) => ({
    project: p.name.split(' ')[0],
    sales: (p.soldUnits / p.totalUnits) * 100,
    construction: p.constructionProgress,
    satisfaction: p.satisfactionScore * 20,
    budget: ((p.budgetTotal - p.costIncurred) / p.budgetTotal) * 100,
    revenue: (p.revenueCollected / p.revenueBooked) * 100,
  }));

  const salesVelocity = projects.map((p) => {
    const monthsActive = 24;
    const velocity = p.soldUnits / monthsActive;
    return {
      name: p.name.split(' ')[0],
      velocity: velocity.toFixed(1),
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable',
    };
  });

  return (
    <DashboardLayout currentPage="Project Comparison">
      <div className="space-y-6 animate-fade-in">
        {/* Project Cards Grid */}
        <div className="grid grid-cols-5 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="dashboard-section">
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
                    <span className="font-medium">{project.soldUnits}/{project.totalUnits}</span>
                  </div>
                  <ProgressBar
                    value={(project.soldUnits / project.totalUnits) * 100}
                    showLabel={false}
                    size="sm"
                    color="success"
                  />
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Construction</span>
                    <span className="font-medium">{project.constructionProgress}%</span>
                  </div>
                  <ProgressBar
                    value={project.constructionProgress}
                    plannedValue={project.plannedProgress}
                    showLabel={false}
                    size="sm"
                  />
                </div>
                
                <div className="pt-2 border-t border-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Revenue</span>
                    <span className="font-semibold">{formatCurrency(project.revenueBooked)}</span>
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
                {projects.map((project) => (
                  <tr key={project.id}>
                    <td className="font-medium">{project.name}</td>
                    <td className="text-muted-foreground">{project.location}</td>
                    <td>{project.totalUnits}</td>
                    <td className="text-kpi-positive font-medium">{project.soldUnits}</td>
                    <td>{project.totalUnits - project.soldUnits - project.bookedUnits - project.blockedUnits}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <ProgressBar value={project.constructionProgress} showLabel={false} size="sm" className="w-16" />
                        <span>{project.constructionProgress}%</span>
                      </div>
                    </td>
                    <td className="font-medium">{formatCurrency(project.revenueBooked)}</td>
                    <td>{formatCurrency(project.revenueCollected)}</td>
                    <td className="text-muted-foreground">{project.expectedCompletion}</td>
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
