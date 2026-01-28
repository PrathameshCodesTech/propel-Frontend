import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { KPICard } from '@/components/dashboard/KPICard';
import { formatCurrency } from '@/data/mockData';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Users, UserPlus, UserCheck, Ban, Key, Search, RefreshCw } from 'lucide-react';
import { Input } from '@/components/ui/input';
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
} from 'recharts';
import { fetchCRMCustomers, fetchProjectComparison } from '@/lib/api';
import type { CRMCustomersResponse, ProjectComparisonResponse } from '@/types/api';

export default function CRMCustomers() {
  const [searchTerm, setSearchTerm] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CRMCustomersResponse | null>(null);
  const [projects, setProjects] = useState<ProjectComparisonResponse | null>(null);

  // Fetch CRM data and projects on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch both CRM data and projects in parallel
        const [crmData, projectsData] = await Promise.all([
          fetchCRMCustomers({
            search: searchTerm || undefined,
            project: projectFilter !== 'all' ? projectFilter : undefined,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            limit: 50,
            offset: 0,
          }),
          fetchProjectComparison(),
        ]);
        
        setData(crmData);
        setProjects(projectsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
        console.error('Error fetching CRM data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []); // Initial load only

  // Refetch when filters change
  useEffect(() => {
    if (!loading) {
      const loadFilteredData = async () => {
        try {
          setLoading(true);
          const crmData = await fetchCRMCustomers({
            search: searchTerm || undefined,
            project: projectFilter !== 'all' ? projectFilter : undefined,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            limit: 50,
            offset: 0,
          });
          setData(crmData);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load data');
          console.error('Error fetching filtered CRM data:', err);
        } finally {
          setLoading(false);
        }
      };

      // Debounce search
      const timeoutId = setTimeout(() => {
        loadFilteredData();
      }, searchTerm ? 500 : 0);

      return () => clearTimeout(timeoutId);
    }
  }, [searchTerm, projectFilter, statusFilter]);

  // Transform funnel data for display
  const funnelData = data ? [
    {
      name: 'Walk-ins',
      value: data.funnel.walk_ins + data.funnel.applied + data.funnel.booked + data.funnel.possession,
      fill: 'hsl(var(--chart-4))'
    },
    {
      name: 'Applied',
      value: data.funnel.applied + data.funnel.booked + data.funnel.possession,
      fill: 'hsl(var(--chart-3))'
    },
    {
      name: 'Booked',
      value: data.funnel.booked + data.funnel.possession,
      fill: 'hsl(var(--chart-2))'
    },
    {
      name: 'Possession',
      value: data.funnel.possession,
      fill: 'hsl(var(--kpi-positive))'
    },
  ] : [];

  // Loading skeleton
  if (loading && !data) {
    return (
      <DashboardLayout currentPage="CRM & Customer Funnel">
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </DashboardLayout>
    );
  }

  // Error state
  if (error && !data) {
    return (
      <DashboardLayout currentPage="CRM & Customer Funnel">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-2">Failed to Load Data</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button
              onClick={() => {
                setError(null);
                setLoading(true);
                Promise.all([
                  fetchCRMCustomers(),
                  fetchProjectComparison(),
                ])
                  .then(([crmData, projectsData]) => {
                    setData(crmData);
                    setProjects(projectsData);
                  })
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

  if (!data) {
    return (
      <DashboardLayout currentPage="CRM & Customer Funnel">
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">No data available</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout currentPage="CRM & Customer Funnel">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Customers"
            value={data.kpis.total_customers.toLocaleString()}
            icon={Users}
            trend={data.kpis.walk_ins_trend}
            trendLabel="vs LM"
          />
          <KPICard
            title="Walk-ins (MTD)"
            value={data.kpis.walk_ins_mtd.toString()}
            icon={UserPlus}
            trend={data.kpis.walk_ins_trend}
            trendLabel="vs LM"
          />
          <KPICard
            title="Conversions (MTD)"
            value={data.kpis.conversions_mtd.toString()}
            icon={UserCheck}
            trend={data.kpis.conversions_trend}
            trendLabel="vs LM"
          />
          <KPICard
            title="Cancelled"
            value={data.kpis.cancelled.toString()}
            icon={Ban}
            trend={data.kpis.cancelled_trend}
            trendLabel="vs LM"
          />
          <KPICard
            title="Possession Given"
            value={data.kpis.possession.toString()}
            icon={Key}
            trend={data.kpis.possession_trend}
            trendLabel="vs LM"
          />
        </div>

        {/* Funnel & Cancellation Reasons */}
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
                        width: `${funnelData[0].value > 0 ? (item.value / funnelData[0].value) * 100 : 0}%`,
                        backgroundColor: item.fill,
                      }}
                    />
                  </div>
                  {index < funnelData.length - 1 && funnelData[index].value > 0 && (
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
            {data.cancellation_reasons.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.cancellation_reasons} layout="vertical">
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
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                No cancellation data available
              </div>
            )}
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
                  {projects?.projects.map((p) => (
                    <SelectItem key={p.project_id} value={String(p.project_id)}>
                      {p.name}
                    </SelectItem>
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
          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <>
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
                    {data.customers.length > 0 ? (
                      data.customers.map((customer) => (
                        <tr key={customer.id}>
                          <td className="font-mono text-sm">{customer.id}</td>
                          <td className="font-medium">{customer.name}</td>
                          <td className="text-muted-foreground">{customer.project_name}</td>
                          <td className="font-mono">{customer.unit_number}</td>
                          <td>{customer.unit_type}</td>
                          <td><StatusBadge status={customer.booking_status} size="sm" /></td>
                          <td className="font-medium">{formatCurrency(customer.booking_value)}</td>
                          <td className="text-kpi-positive">{formatCurrency(customer.amount_paid)}</td>
                          <td className="text-kpi-negative">{formatCurrency(customer.outstanding_amount)}</td>
                          <td>{customer.sales_channel}</td>
                          <td>
                            <span className={customer.satisfaction_score >= 4 ? 'text-kpi-positive' : customer.satisfaction_score >= 3 ? 'text-kpi-warning' : 'text-kpi-negative'}>
                              {customer.satisfaction_score.toFixed(1)} ★
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={11} className="text-center text-muted-foreground py-8">
                          No customers found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 text-sm text-muted-foreground">
                Showing {data.customers.length} of {data.total_count} customers
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
