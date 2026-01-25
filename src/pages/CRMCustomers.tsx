import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { KPICard } from '@/components/dashboard/KPICard';
import { customers, projects, getCustomerFunnel, formatCurrency } from '@/data/mockData';
import { useState } from 'react';
import { Users, UserPlus, UserCheck, Ban, Key, Filter, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  LabelList,
  Cell,
} from 'recharts';

export default function CRMCustomers() {
  const [searchTerm, setSearchTerm] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const funnel = getCustomerFunnel();

  const funnelData = [
    { name: 'Walk-ins', value: funnel.walkIns + funnel.applied + funnel.booked + funnel.possession, fill: 'hsl(var(--chart-4))' },
    { name: 'Applied', value: funnel.applied + funnel.booked + funnel.possession, fill: 'hsl(var(--chart-3))' },
    { name: 'Booked', value: funnel.booked + funnel.possession, fill: 'hsl(var(--chart-2))' },
    { name: 'Possession', value: funnel.possession, fill: 'hsl(var(--kpi-positive))' },
  ];

  // Customer journey timeline data
  const journeyData = [
    { stage: 'Walk-in', avgDays: 0, count: funnel.walkIns },
    { stage: 'Applied', avgDays: 7, count: funnel.applied },
    { stage: 'Booked', avgDays: 21, count: funnel.booked },
    { stage: 'Possession', avgDays: 180, count: funnel.possession },
  ];

  // Cancellation reasons
  const cancellationReasons = [
    { reason: 'Price Concerns', count: 28 },
    { reason: 'Location Issues', count: 18 },
    { reason: 'Loan Rejection', count: 15 },
    { reason: 'Better Offer', count: 12 },
    { reason: 'Construction Delay', count: 8 },
  ];

  // Filter customers
  const filteredCustomers = customers.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.unitNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProject = projectFilter === 'all' || c.projectId === projectFilter;
    const matchesStatus = statusFilter === 'all' || c.bookingStatus === statusFilter;
    return matchesSearch && matchesProject && matchesStatus;
  }).slice(0, 50);

  return (
    <DashboardLayout currentPage="CRM & Customer Funnel">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Customers"
            value={customers.length.toLocaleString()}
            icon={Users}
            trend={8.2}
            trendLabel="vs LM"
          />
          <KPICard
            title="Walk-ins (MTD)"
            value={funnel.walkIns.toString()}
            icon={UserPlus}
            trend={12.5}
            trendLabel="vs LM"
          />
          <KPICard
            title="Conversions (MTD)"
            value={funnel.booked.toString()}
            icon={UserCheck}
            trend={5.3}
            trendLabel="vs LM"
          />
          <KPICard
            title="Cancelled"
            value={funnel.cancelled.toString()}
            icon={Ban}
            trend={-3.2}
            trendLabel="vs LM"
          />
          <KPICard
            title="Possession Given"
            value={funnel.possession.toString()}
            icon={Key}
            trend={15.8}
            trendLabel="vs LM"
          />
        </div>

        {/* Funnel & Journey */}
        <div className="grid grid-cols-2 gap-6">
          {/* Sales Funnel */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Users className="w-5 h-5 text-primary" />
              Customer Funnel
            </h3>
            <div className="space-y-4">
              {funnelData.map((item, index) => (
                <div key={item.name}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-sm text-muted-foreground">{item.value}</span>
                  </div>
                  <div className="h-8 bg-muted rounded-lg overflow-hidden">
                    <div
                      className="h-full rounded-lg transition-all duration-500"
                      style={{
                        width: `${(item.value / funnelData[0].value) * 100}%`,
                        backgroundColor: item.fill,
                      }}
                    />
                  </div>
                  {index < funnelData.length - 1 && (
                    <div className="text-center text-xs text-muted-foreground mt-1">
                      ↓ {((funnelData[index + 1].value / item.value) * 100).toFixed(1)}% conversion
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Cancellation Reasons */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Ban className="w-5 h-5 text-kpi-negative" />
              Cancellation Reasons
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={cancellationReasons} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="reason" type="category" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} width={120} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--kpi-negative))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Table */}
        <div className="dashboard-section">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0">
              <Users className="w-5 h-5 text-primary" />
              Customer Database
            </h3>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64 pl-9"
                />
              </div>
              <Select value={projectFilter} onValueChange={setProjectFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Project" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Walk-in">Walk-in</SelectItem>
                  <SelectItem value="Applied">Applied</SelectItem>
                  <SelectItem value="Booked">Booked</SelectItem>
                  <SelectItem value="Possession">Possession</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer ID</th>
                  <th>Name</th>
                  <th>Project</th>
                  <th>Unit</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Booking Value</th>
                  <th>Paid</th>
                  <th>Outstanding</th>
                  <th>Channel</th>
                  <th>Satisfaction</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => {
                  const project = projects.find(p => p.id === customer.projectId);
                  return (
                    <tr key={customer.id}>
                      <td className="font-mono text-sm">{customer.id}</td>
                      <td className="font-medium">{customer.name}</td>
                      <td className="text-muted-foreground">{project?.name}</td>
                      <td className="font-mono">{customer.unitNumber}</td>
                      <td>{customer.unitType}</td>
                      <td><StatusBadge status={customer.bookingStatus} size="sm" /></td>
                      <td className="font-medium">{formatCurrency(customer.bookingValue)}</td>
                      <td className="text-kpi-positive">{formatCurrency(customer.amountPaid)}</td>
                      <td className="text-kpi-negative">{formatCurrency(customer.outstandingAmount)}</td>
                      <td>{customer.salesChannel}</td>
                      <td>
                        <span className={customer.satisfactionScore >= 4 ? 'text-kpi-positive' : customer.satisfactionScore >= 3 ? 'text-kpi-warning' : 'text-kpi-negative'}>
                          {customer.satisfactionScore.toFixed(1)} ★
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 text-sm text-muted-foreground">
            Showing {filteredCustomers.length} of {customers.length} customers
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
