import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatCurrency } from '@/data/mockData';
import { fetchSalesPerformance } from '@/lib/api';
import type { SalesPerformanceResponse } from '@/types/api';
import { TrendingUp, Users, Target, Award, IndianRupee, Loader2, AlertCircle } from 'lucide-react';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<SalesPerformanceResponse | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchSalesPerformance();
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sales performance data');
      console.error('Error fetching sales performance:', err);
    } finally {
      setLoading(false);
    }
  };

  // Format month label (e.g., "2024-01" -> "Jan")
  const formatMonthLabel = (monthStr: string): string => {
    const [year, month] = monthStr.split('-');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return monthNames[parseInt(month) - 1] || monthStr;
  };

  // Transform monthly trend data
  const monthlySales = data?.monthly_trend.map(item => ({
    month: formatMonthLabel(item.month),
    bookings: item.bookings,
    revenue: item.revenue / 10000000, // Convert to crores
  })) || [];

  // Transform channel distribution data
  const channelData = data?.channel_distribution.map((item, index) => ({
    name: item.channel,
    value: item.count,
    color: ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'][index % 3],
  })) || [];

  // Calculate total for channel percentage
  const channelTotal = channelData.reduce((sum, item) => sum + item.value, 0);
  const channelDataWithPercentage = channelData.map(item => ({
    ...item,
    percentage: channelTotal > 0 ? Math.round((item.value / channelTotal) * 100) : 0,
  }));

  // Transform sales team performance
  const salesTeam = data?.sales_team_performance.map(emp => ({
    name: emp.name.split(' ')[0],
    fullName: emp.name,
    target: emp.target / 10000000, // Convert to crores
    achieved: emp.achieved / 10000000,
    achievement: emp.achievement_percentage.toFixed(0),
  })) || [];

  // Transform project-wise sales
  const projectSales = data?.project_wise_sales.map(p => ({
    name: p.name.split(' ')[0],
    sold: p.units_sold,
    booked: p.units_booked,
    revenue: p.revenue / 10000000, // Convert to crores
  })) || [];

  // KPIs
  const kpis = data?.kpis;
  const totalBookings = kpis?.total_bookings_ytd || 0;
  const totalRevenue = kpis?.revenue_ytd || 0;
  const avgTicketSize = kpis?.avg_ticket_size || 0;
  const conversionRate = kpis?.conversion_rate || 0;
  const topPerformer = kpis?.top_performer;

  if (loading) {
    return (
      <DashboardLayout currentPage="Sales Performance">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading sales performance data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout currentPage="Sales Performance">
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
    <DashboardLayout currentPage="Sales Performance">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Bookings (YTD)"
            value={totalBookings.toString()}
            icon={Target}
            trend={kpis?.bookings_trend || undefined}
            trendLabel="vs LY"
          />
          <KPICard
            title="Revenue Booked (YTD)"
            value={formatCurrency(totalRevenue)}
            icon={IndianRupee}
            trend={kpis?.revenue_trend || undefined}
            trendLabel="vs LY"
          />
          <KPICard
            title="Avg Ticket Size"
            value={formatCurrency(avgTicketSize)}
            icon={TrendingUp}
          />
          <KPICard
            title="Conversion Rate"
            value={`${conversionRate.toFixed(1)}%`}
            icon={Users}
          />
          <KPICard
            title="Top Performer"
            value={topPerformer?.name || "N/A"}
            subtitle={topPerformer ? `₹${(topPerformer.revenue / 10000000).toFixed(1)} Cr achieved` : undefined}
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
                {channelDataWithPercentage.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="font-semibold">{item.percentage}%</span>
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
                {data?.sales_team_performance.map((emp) => {
                  const achievement = emp.achievement_percentage;
                  return (
                    <tr key={emp.employee_id}>
                      <td className="font-medium">{emp.name}</td>
                      <td className="text-muted-foreground">{emp.role}</td>
                      <td>All Projects</td>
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
