import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { salesData, projects, employees, formatCurrency, customers } from '@/data/mockData';
import { TrendingUp, Users, Target, Award, IndianRupee, Calendar } from 'lucide-react';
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
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export default function SalesPerformance() {
  // Aggregate sales by date
  const dailySales = salesData.reduce((acc, sale) => {
    const existing = acc.find(s => s.date === sale.date);
    if (existing) {
      existing.bookings += sale.bookings;
      existing.revenue += sale.revenue;
      existing.walkins += sale.walkins;
    } else {
      acc.push({ ...sale });
    }
    return acc;
  }, [] as typeof salesData).slice(-30);

  // Monthly aggregation
  const monthlySales = [
    { month: 'Jan', bookings: 85, revenue: 156 },
    { month: 'Feb', bookings: 92, revenue: 172 },
    { month: 'Mar', bookings: 108, revenue: 198 },
    { month: 'Apr', bookings: 88, revenue: 162 },
    { month: 'May', bookings: 115, revenue: 215 },
    { month: 'Jun', bookings: 125, revenue: 235 },
    { month: 'Jul', bookings: 98, revenue: 182 },
    { month: 'Aug', bookings: 112, revenue: 208 },
    { month: 'Sep', bookings: 128, revenue: 242 },
    { month: 'Oct', bookings: 135, revenue: 258 },
    { month: 'Nov', bookings: 142, revenue: 275 },
    { month: 'Dec', bookings: 155, revenue: 298 },
  ];

  // Channel-wise sales
  const channelData = [
    { name: 'Digital', value: 35, color: 'hsl(var(--chart-1))' },
    { name: 'Broker', value: 45, color: 'hsl(var(--chart-2))' },
    { name: 'Direct', value: 20, color: 'hsl(var(--chart-3))' },
  ];

  // Sales team performance
  const salesTeam = employees
    .filter(e => e.department === 'Sales')
    .map(e => ({
      name: e.name.split(' ')[0],
      fullName: e.name,
      target: e.target / 10000000,
      achieved: e.achieved / 10000000,
      achievement: ((e.achieved / e.target) * 100).toFixed(0),
    }));

  // Project-wise sales
  const projectSales = projects.map(p => ({
    name: p.name.split(' ')[0],
    sold: p.soldUnits,
    booked: p.bookedUnits,
    revenue: p.revenueBooked / 10000000,
  }));

  // Calculate totals
  const totalBookings = customers.filter(c => c.bookingStatus === 'Booked' || c.bookingStatus === 'Possession').length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.bookingValue, 0);
  const avgTicketSize = totalRevenue / totalBookings;

  return (
    <DashboardLayout currentPage="Sales Performance">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Bookings (YTD)"
            value={totalBookings.toString()}
            icon={Target}
            trend={15.2}
            trendLabel="vs LY"
          />
          <KPICard
            title="Revenue Booked (YTD)"
            value={formatCurrency(totalRevenue)}
            icon={IndianRupee}
            trend={18.5}
            trendLabel="vs LY"
          />
          <KPICard
            title="Avg Ticket Size"
            value={formatCurrency(avgTicketSize)}
            icon={TrendingUp}
            trend={5.2}
            trendLabel="vs LY"
          />
          <KPICard
            title="Conversion Rate"
            value="24.5%"
            icon={Users}
            trend={2.8}
            trendLabel="vs LM"
          />
          <KPICard
            title="Top Performer"
            value="Arjun V."
            subtitle="₹9.2 Cr achieved"
            icon={Award}
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-3 gap-6">
          {/* Monthly Trend */}
          <div className="dashboard-section col-span-2">
            <h3 className="section-title">
              <TrendingUp className="w-5 h-5 text-primary" />
              Monthly Bookings & Revenue Trend
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={monthlySales}>
                <defs>
                  <linearGradient id="bookingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Area yAxisId="left" type="monotone" dataKey="bookings" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#bookingsGrad)" name="Bookings" />
                <Area yAxisId="right" type="monotone" dataKey="revenue" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="url(#revenueGrad)" name="Revenue (₹L)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Channel Distribution */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Users className="w-5 h-5 text-primary" />
              Sales by Channel
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={channelData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {channelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {channelData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="font-semibold">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-2 gap-6">
          {/* Sales Team Performance */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Award className="w-5 h-5 text-primary" />
              Sales Team Performance (₹ Cr)
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={salesTeam} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} width={70} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="target" fill="hsl(var(--muted-foreground))" name="Target" radius={[0, 4, 4, 0]} />
                <Bar dataKey="achieved" fill="hsl(var(--chart-2))" name="Achieved" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Project-wise Sales */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Target className="w-5 h-5 text-primary" />
              Project-wise Sales
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={projectSales}>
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
                <Bar dataKey="sold" fill="hsl(var(--kpi-positive))" name="Units Sold" radius={[4, 4, 0, 0]} />
                <Bar dataKey="booked" fill="hsl(var(--kpi-warning))" name="Booked" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales Team Table */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <Users className="w-5 h-5 text-primary" />
            Individual Performance
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sales Person</th>
                  <th>Role</th>
                  <th>Project</th>
                  <th>Target (₹ Cr)</th>
                  <th>Achieved (₹ Cr)</th>
                  <th>Achievement %</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.filter(e => e.department === 'Sales').map((emp) => {
                  const achievement = (emp.achieved / emp.target) * 100;
                  const project = projects.find(p => p.id === emp.projectAssigned);
                  return (
                    <tr key={emp.id}>
                      <td className="font-medium">{emp.name}</td>
                      <td className="text-muted-foreground">{emp.role}</td>
                      <td>{project?.name || 'All Projects'}</td>
                      <td>{(emp.target / 10000000).toFixed(1)}</td>
                      <td className={achievement >= 100 ? 'text-kpi-positive font-medium' : ''}>
                        {(emp.achieved / 10000000).toFixed(1)}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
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
      </div>
    </DashboardLayout>
  );
}
