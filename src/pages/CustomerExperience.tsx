import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { complaints, projects, customers } from '@/data/mockData';
import { Heart, MessageSquare, AlertTriangle, CheckCircle2, Clock, Users, Star } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

export default function CustomerExperience() {
  // Complaint statistics
  const openComplaints = complaints.filter(c => c.status === 'Open').length;
  const inProgressComplaints = complaints.filter(c => c.status === 'In Progress').length;
  const resolvedComplaints = complaints.filter(c => c.status === 'Resolved').length;
  const escalatedComplaints = complaints.filter(c => c.status === 'Escalated').length;

  // Satisfaction by project
  const projectSatisfaction = projects.map(p => ({
    name: p.name.split(' ')[0],
    score: p.satisfactionScore,
    customers: customers.filter(c => c.projectId === p.id).length,
  }));

  // Complaint categories
  const complaintCategories = complaints.reduce((acc, c) => {
    const existing = acc.find(a => a.category === c.category);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ category: c.category, count: 1 });
    }
    return acc;
  }, [] as { category: string; count: number }[]).sort((a, b) => b.count - a.count);

  // Status distribution
  const statusData = [
    { name: 'Open', value: openComplaints, color: 'hsl(var(--chart-4))' },
    { name: 'In Progress', value: inProgressComplaints, color: 'hsl(var(--kpi-warning))' },
    { name: 'Resolved', value: resolvedComplaints, color: 'hsl(var(--kpi-positive))' },
    { name: 'Escalated', value: escalatedComplaints, color: 'hsl(var(--kpi-negative))' },
  ];

  // Monthly satisfaction trend
  const satisfactionTrend = [
    { month: 'Jan', score: 4.1 },
    { month: 'Feb', score: 4.0 },
    { month: 'Mar', score: 4.2 },
    { month: 'Apr', score: 4.1 },
    { month: 'May', score: 4.3 },
    { month: 'Jun', score: 4.2 },
    { month: 'Jul', score: 4.4 },
    { month: 'Aug', score: 4.3 },
    { month: 'Sep', score: 4.2 },
    { month: 'Oct', score: 4.4 },
    { month: 'Nov', score: 4.3 },
    { month: 'Dec', score: 4.5 },
  ];

  // At-risk customers
  const atRiskCustomers = customers
    .filter(c => c.satisfactionScore < 3.5 && c.bookingStatus !== 'Cancelled')
    .slice(0, 10);

  // Referral data
  const referralContribution = [
    { source: 'Customer Referrals', bookings: 48, revenue: 420000000 },
    { source: 'Broker Referrals', bookings: 95, revenue: 850000000 },
    { source: 'Direct', bookings: 185, revenue: 1620000000 },
  ];

  const avgSatisfaction = projects.reduce((sum, p) => sum + p.satisfactionScore, 0) / projects.length;

  return (
    <DashboardLayout currentPage="Customer Experience">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Avg Satisfaction"
            value={avgSatisfaction.toFixed(1)}
            subtitle="Out of 5.0"
            icon={Star}
            trend={3.2}
            trendLabel="vs LQ"
          />
          <KPICard
            title="Open Complaints"
            value={openComplaints.toString()}
            icon={MessageSquare}
            trend={-12.5}
            trendLabel="vs LM"
          />
          <KPICard
            title="Escalated"
            value={escalatedComplaints.toString()}
            icon={AlertTriangle}
            subtitle="Requires attention"
          />
          <KPICard
            title="Resolution Rate"
            value={`${((resolvedComplaints / complaints.length) * 100).toFixed(0)}%`}
            icon={CheckCircle2}
            trend={5.8}
            trendLabel="vs LM"
          />
          <KPICard
            title="Referral Bookings"
            value="48"
            icon={Users}
            subtitle="12% of total"
            trend={18.5}
          />
        </div>

        {/* Satisfaction & Complaints */}
        <div className="grid grid-cols-3 gap-6">
          {/* Satisfaction by Project */}
          <div className="dashboard-section col-span-2">
            <h3 className="section-title">
              <Star className="w-5 h-5 text-primary" />
              Satisfaction Score by Project
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={projectSatisfaction}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="score" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Complaint Status */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <MessageSquare className="w-5 h-5 text-primary" />
              Complaint Status
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {statusData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span>{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Trends & Categories */}
        <div className="grid grid-cols-2 gap-6">
          {/* Satisfaction Trend */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Heart className="w-5 h-5 text-primary" />
              Satisfaction Trend
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={satisfactionTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[3.5, 5]} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Line type="monotone" dataKey="score" stroke="hsl(var(--chart-2))" strokeWidth={3} dot={{ fill: 'hsl(var(--chart-2))' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Complaint Categories */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <MessageSquare className="w-5 h-5 text-primary" />
              Complaints by Category
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={complaintCategories.slice(0, 6)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="category" type="category" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={120} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* At-Risk Customers */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <AlertTriangle className="w-5 h-5 text-kpi-negative" />
            At-Risk Customers (Low Satisfaction)
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer ID</th>
                  <th>Name</th>
                  <th>Project</th>
                  <th>Unit</th>
                  <th>Satisfaction Score</th>
                  <th>Status</th>
                  <th>Risk Level</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {atRiskCustomers.map((customer) => {
                  const project = projects.find(p => p.id === customer.projectId);
                  return (
                    <tr key={customer.id}>
                      <td className="font-mono text-sm">{customer.id}</td>
                      <td className="font-medium">{customer.name}</td>
                      <td className="text-muted-foreground">{project?.name}</td>
                      <td>{customer.unitNumber}</td>
                      <td>
                        <span className="text-kpi-negative font-bold">{customer.satisfactionScore.toFixed(1)} ★</span>
                      </td>
                      <td><StatusBadge status={customer.bookingStatus} size="sm" /></td>
                      <td>
                        <StatusBadge 
                          status={customer.satisfactionScore < 3 ? 'Critical' : 'High'} 
                          size="sm" 
                        />
                      </td>
                      <td>
                        <button className="text-sm text-primary hover:underline">Follow Up</button>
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
