import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { employees, projects } from '@/data/mockData';
import { Users, Target, Award, AlertTriangle, TrendingUp, UserMinus } from 'lucide-react';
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

export default function PeoplePerformance() {
  // Department summary
  const departments = [...new Set(employees.map(e => e.department))];
  const departmentStats = departments.map(dept => {
    const deptEmployees = employees.filter(e => e.department === dept);
    const avgAchievement = deptEmployees.reduce((sum, e) => sum + (e.achieved / e.target) * 100, 0) / deptEmployees.length;
    return {
      name: dept,
      employees: deptEmployees.length,
      avgAchievement: avgAchievement.toFixed(0),
    };
  });

  // Sales team performance radar
  const salesPerformance = employees
    .filter(e => e.department === 'Sales')
    .map(e => ({
      name: e.name.split(' ')[0],
      achievement: (e.achieved / e.target) * 100,
      target: 100,
    }));

  // Hiring gaps
  const hiringGaps = [
    { role: 'Site Engineer', project: 'Urban Oasis', required: 3, current: 1, impact: 'High' },
    { role: 'Sales Executive', project: 'Coastal Paradise', required: 4, current: 2, impact: 'Medium' },
    { role: 'Project Manager', project: 'Sunrise Towers', required: 2, current: 1, impact: 'High' },
    { role: 'Quality Supervisor', project: 'Skyline Heights', required: 2, current: 1, impact: 'Medium' },
  ];

  // Critical attrition tracking
  const attritionRisk = [
    { name: 'Arjun Verma', role: 'Senior Sales Manager', department: 'Sales', risk: 'Low', reason: 'Market competitive' },
    { name: 'Kavitha Rao', role: 'Project Manager', department: 'Construction', risk: 'Medium', reason: 'Work pressure' },
    { name: 'Deepa Iyer', role: 'Finance Manager', department: 'Finance', risk: 'Low', reason: 'Stable' },
  ];

  const totalEmployees = employees.length;
  const avgAchievement = employees.reduce((sum, e) => sum + (e.achieved / e.target) * 100, 0) / employees.length;
  const topPerformers = employees.filter(e => (e.achieved / e.target) >= 1).length;

  return (
    <DashboardLayout currentPage="People & Performance">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Employees"
            value={totalEmployees.toString()}
            icon={Users}
            trend={5.2}
            trendLabel="vs LY"
          />
          <KPICard
            title="Avg Achievement"
            value={`${avgAchievement.toFixed(0)}%`}
            icon={Target}
            trend={8.5}
            trendLabel="vs LQ"
          />
          <KPICard
            title="Top Performers"
            value={topPerformers.toString()}
            icon={Award}
            subtitle="100%+ achievement"
          />
          <KPICard
            title="Hiring Gaps"
            value="8"
            icon={UserMinus}
            subtitle="Impacting delivery"
          />
          <KPICard
            title="Attrition Risk"
            value="2"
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
              <BarChart data={departmentStats}>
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
                <Bar dataKey="avgAchievement" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Avg Achievement %" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Department Summary Cards */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Target className="w-5 h-5 text-primary" />
              Department Summary
            </h3>
            <div className="space-y-4">
              {departmentStats.map((dept) => (
                <div key={dept.name} className="p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{dept.name}</span>
                    <span className="text-sm text-muted-foreground">{dept.employees} employees</span>
                  </div>
                  <ProgressBar
                    value={Number(dept.avgAchievement)}
                    showLabel
                    size="sm"
                    color={Number(dept.avgAchievement) >= 100 ? 'success' : Number(dept.avgAchievement) >= 80 ? 'warning' : 'danger'}
                  />
                </div>
              ))}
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
                  {employees.filter(e => e.department === 'Sales').map((emp) => {
                    const achievement = (emp.achieved / emp.target) * 100;
                    return (
                      <tr key={emp.id}>
                        <td className="font-medium">{emp.name}</td>
                        <td className="text-muted-foreground text-sm">{emp.role}</td>
                        <td>₹{(emp.target / 10000000).toFixed(1)} Cr</td>
                        <td className="font-medium">₹{(emp.achieved / 10000000).toFixed(1)} Cr</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${achievement >= 100 ? 'bg-kpi-positive' : achievement >= 80 ? 'bg-kpi-warning' : 'bg-kpi-negative'}`}
                                style={{ width: `${Math.min(achievement, 100)}%` }}
                              />
                            </div>
                            <span className="text-sm">{achievement.toFixed(0)}%</span>
                          </div>
                        </td>
                        <td>
                          <StatusBadge 
                            status={achievement >= 100 ? 'On Track' : achievement >= 80 ? 'At Risk' : 'Delayed'} 
                            size="sm" 
                          />
                        </td>
                      </tr>
                    );
                  })}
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
                  {hiringGaps.map((gap, index) => (
                    <tr key={index}>
                      <td className="font-medium">{gap.role}</td>
                      <td className="text-muted-foreground">{gap.project}</td>
                      <td>{gap.required}</td>
                      <td>{gap.current}</td>
                      <td className="text-kpi-negative font-bold">{gap.required - gap.current}</td>
                      <td>
                        <StatusBadge 
                          status={gap.impact === 'High' ? 'Delayed' : 'At Risk'} 
                          size="sm" 
                        />
                      </td>
                    </tr>
                  ))}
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
                {attritionRisk.map((emp, index) => (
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
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
