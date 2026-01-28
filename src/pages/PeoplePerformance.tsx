import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { fetchPeoplePerformance } from '@/lib/api';
import type { PeoplePerformanceResponse } from '@/types/api';
import { Users, Target, Award, AlertTriangle, UserMinus, Loader2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function PeoplePerformance() {
  // Fetch people performance data
  const { data, isLoading, error } = useQuery<PeoplePerformanceResponse>({
    queryKey: ['peoplePerformance'],
    queryFn: fetchPeoplePerformance,
  });

  if (isLoading) {
    return (
      <DashboardLayout currentPage="People & Performance">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading people performance data...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout currentPage="People & Performance">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-destructive font-medium">Failed to load people performance data</p>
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
    department_stats,
    sales_performance,
    hiring_gaps,
    attrition_risk,
  } = data;

  return (
    <DashboardLayout currentPage="People & Performance">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Employees"
            value={kpis.total_employees.toString()}
            icon={Users}
            trend={kpis.total_employees_trend ?? undefined}
            trendLabel="vs LY"
          />
          <KPICard
            title="Avg Achievement"
            value={`${kpis.avg_achievement}%`}
            icon={Target}
            trend={kpis.avg_achievement_trend ?? undefined}
            trendLabel="vs LQ"
          />
          <KPICard
            title="Top Performers"
            value={kpis.top_performers.toString()}
            icon={Award}
            subtitle="100%+ achievement"
          />
          <KPICard
            title="Hiring Gaps"
            value={kpis.hiring_gaps.toString()}
            icon={UserMinus}
            subtitle="Impacting delivery"
          />
          <KPICard
            title="Attrition Risk"
            value={kpis.attrition_risk.toString()}
            icon={AlertTriangle}
            subtitle="Medium/High risk"
          />
        </div>

        {/* Department Performance */}
        <div className="grid grid-cols-3 gap-6">
          <div className="dashboard-section col-span-2">
            <h3 className="section-title">
              <Users className="w-5 h-5 text-primary" />
              Department-wise Achievement
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={department_stats}>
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
                <Bar dataKey="avg_achievement" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Avg Achievement %" />
              </BarChart>
            </ResponsiveContainer>
            {department_stats.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No department data available
              </div>
            )}
          </div>

          {/* Department Summary Cards */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Target className="w-5 h-5 text-primary" />
              Department Summary
            </h3>
            <div className="space-y-4">
              {department_stats.map((dept) => (
                <div key={dept.name} className="p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{dept.name}</span>
                    <span className="text-sm text-muted-foreground">{dept.employees} employees</span>
                  </div>
                  <ProgressBar
                    value={dept.avg_achievement}
                    showLabel
                    size="sm"
                    color={dept.avg_achievement >= 100 ? 'success' : dept.avg_achievement >= 80 ? 'warning' : 'danger'}
                  />
                </div>
              ))}
              {department_stats.length === 0 && (
                <div className="text-center py-4 text-muted-foreground">
                  No department data available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Individual Performance & Hiring Gaps */}
        <div className="grid grid-cols-2 gap-6">
          {/* Sales Team Performance */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Award className="w-5 h-5 text-primary" />
              Sales Team Performance
            </h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Target</th>
                    <th>Achieved</th>
                    <th>Achievement</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sales_performance.map((emp) => (
                    <tr key={emp.id}>
                      <td className="font-medium">{emp.name}</td>
                      <td className="text-muted-foreground text-sm">{emp.role}</td>
                      <td>₹{(emp.target / 10000000).toFixed(1)} Cr</td>
                      <td className="font-medium">₹{(emp.achieved / 10000000).toFixed(1)} Cr</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${emp.achievement >= 100 ? 'bg-kpi-positive' : emp.achievement >= 80 ? 'bg-kpi-warning' : 'bg-kpi-negative'}`}
                              style={{ width: `${Math.min(emp.achievement, 100)}%` }}
                            />
                          </div>
                          <span className="text-sm">{emp.achievement}%</span>
                        </div>
                      </td>
                      <td>
                        <StatusBadge
                          status={emp.achievement >= 100 ? 'On Track' : emp.achievement >= 80 ? 'At Risk' : 'Delayed'}
                          size="sm"
                        />
                      </td>
                    </tr>
                  ))}
                  {sales_performance.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted-foreground">
                        No sales performance data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Hiring Gaps */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <UserMinus className="w-5 h-5 text-kpi-negative" />
              Hiring Gaps Impacting Delivery
            </h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Project</th>
                    <th>Required</th>
                    <th>Current</th>
                    <th>Gap</th>
                    <th>Impact</th>
                  </tr>
                </thead>
                <tbody>
                  {hiring_gaps.map((gap, index) => (
                    <tr key={index}>
                      <td className="font-medium">{gap.role}</td>
                      <td className="text-muted-foreground">{gap.project}</td>
                      <td>{gap.required}</td>
                      <td>{gap.current}</td>
                      <td className="text-kpi-negative font-bold">{gap.gap}</td>
                      <td>
                        <StatusBadge
                          status={gap.impact === 'High' || gap.impact === 'Critical' ? 'Delayed' : 'At Risk'}
                          size="sm"
                        />
                      </td>
                    </tr>
                  ))}
                  {hiring_gaps.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted-foreground">
                        No hiring gaps
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Attrition Risk */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <AlertTriangle className="w-5 h-5 text-kpi-warning" />
            Critical Attrition Tracking
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Risk Level</th>
                  <th>Reason</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {attrition_risk.map((emp, index) => (
                  <tr key={index}>
                    <td className="font-medium">{emp.name}</td>
                    <td>{emp.role}</td>
                    <td className="text-muted-foreground">{emp.department}</td>
                    <td>
                      <StatusBadge
                        status={emp.risk === 'Low' ? 'On Track' : emp.risk === 'Medium' ? 'At Risk' : 'Delayed'}
                        size="sm"
                      />
                    </td>
                    <td className="text-muted-foreground">{emp.reason}</td>
                    <td>
                      {emp.risk !== 'Low' && (
                        <button className="text-sm text-primary hover:underline">Schedule Review</button>
                      )}
                    </td>
                  </tr>
                ))}
                {attrition_risk.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-muted-foreground">
                      No attrition risk data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
