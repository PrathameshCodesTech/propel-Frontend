import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { fetchCustomerExperience } from '@/lib/api';
import type { CustomerExperienceResponse } from '@/types/api';
import { Heart, MessageSquare, AlertTriangle, CheckCircle2, Users, Star, Loader2 } from 'lucide-react';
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
  // Fetch customer experience data
  const { data, isLoading, error } = useQuery<CustomerExperienceResponse>({
    queryKey: ['customerExperience'],
    queryFn: fetchCustomerExperience,
  });

  if (isLoading) {
    return (
      <DashboardLayout currentPage="Customer Experience">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading customer experience data...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout currentPage="Customer Experience">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-destructive font-medium">Failed to load customer experience data</p>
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
    project_satisfaction,
    complaint_status,
    satisfaction_trend,
    complaint_categories,
    at_risk_customers,
  } = data;

  return (
    <DashboardLayout currentPage="Customer Experience">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Avg Satisfaction"
            value={kpis.avg_satisfaction.toFixed(1)}
            subtitle="Out of 5.0"
            icon={Star}
            trend={kpis.avg_satisfaction_trend ?? undefined}
            trendLabel="vs LQ"
          />
          <KPICard
            title="Open Complaints"
            value={kpis.open_complaints.toString()}
            icon={MessageSquare}
            trend={kpis.open_complaints_trend ?? undefined}
            trendLabel="vs LM"
          />
          <KPICard
            title="Escalated"
            value={kpis.escalated_complaints.toString()}
            icon={AlertTriangle}
            subtitle="Requires attention"
          />
          <KPICard
            title="Resolution Rate"
            value={`${kpis.resolution_rate.toFixed(0)}%`}
            icon={CheckCircle2}
            trend={kpis.resolution_rate_trend ?? undefined}
            trendLabel="vs LM"
          />
          <KPICard
            title="Referral Bookings"
            value={kpis.referral_bookings.toString()}
            icon={Users}
            subtitle={`${kpis.referral_percent.toFixed(0)}% of total`}
            trend={kpis.referral_trend ?? undefined}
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
              <BarChart data={project_satisfaction}>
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
            {project_satisfaction.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No project satisfaction data available
              </div>
            )}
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
                      data={complaint_status}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {complaint_status.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {complaint_status.map((item) => (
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
              <LineChart data={satisfaction_trend}>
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
              <BarChart data={complaint_categories} layout="vertical">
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
                {at_risk_customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="font-mono text-sm">{customer.id}</td>
                    <td className="font-medium">{customer.name}</td>
                    <td className="text-muted-foreground">{customer.project}</td>
                    <td>{customer.unit}</td>
                    <td>
                      <span className="text-kpi-negative font-bold">{customer.satisfaction_score.toFixed(1)} ★</span>
                    </td>
                    <td><StatusBadge status={customer.status === 'booked' ? 'Booked' : customer.status === 'possession' ? 'Possession' : customer.status} size="sm" /></td>
                    <td>
                      <StatusBadge
                        status={customer.risk_level === 'Critical' ? 'Delayed' : 'At Risk'}
                        size="sm"
                      />
                    </td>
                    <td>
                      <button className="text-sm text-primary hover:underline">Follow Up</button>
                    </td>
                  </tr>
                ))}
                {at_risk_customers.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-muted-foreground">
                      No at-risk customers found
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
