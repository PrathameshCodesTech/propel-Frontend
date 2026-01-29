import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { DrilldownModal } from '@/components/dashboard/DrilldownModal';
import { CashFlowForecast } from '@/components/dashboard/CashFlowForecast';
import { formatCurrency } from '@/data/mockData';
import { fetchFinance } from '@/lib/api';
import type { FinanceCashflowResponse } from '@/types/api';
import { Wallet, TrendingUp, TrendingDown, AlertTriangle, IndianRupee, Clock, ArrowUpRight, ArrowDownRight, Loader2 } from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  ComposedChart,
  Line,
} from 'recharts';

export default function FinanceCashflow() {
  const [receivablesModalOpen, setReceivablesModalOpen] = useState(false);
  const [payablesModalOpen, setPayablesModalOpen] = useState(false);

  // Fetch finance data
  const { data, isLoading, error } = useQuery<FinanceCashflowResponse>({
    queryKey: ['finance'],
    queryFn: fetchFinance,
  });

  if (isLoading) {
    return (
      <DashboardLayout currentPage="Finance & Cashflow">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading finance data...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout currentPage="Finance & Cashflow">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-destructive font-medium">Failed to load finance data</p>
            <p className="text-sm text-muted-foreground mt-1">
              {error instanceof Error ? error.message : 'Unknown error'}
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const {
    kpis,
    receivables_aging,
    receivables_details,
    payables_aging,
    payables_details,
    monthly_cashflow,
    forecast,
    forecast_summary,
    project_pnl,
    budget_vs_actual,
    margin_alerts,
  } = data!;

  // Transform monthly cashflow for chart (API sends inflow/outflow/net in Cr)
  const cashflowData = monthly_cashflow.map(d => ({
    month: d.month.split(' ')[0],
    inflow: d.inflow,
    outflow: d.outflow,
    net: d.net,
  }));

  // Transform project P&L for display (API sends revenue/cost in Cr)
  const projectPnLDisplay = project_pnl.map(p => ({
    name: p.name,
    fullName: p.full_name,
    revenue: p.revenue,
    cost: p.cost,
    margin: p.margin.toFixed(1),
    status: p.status,
  }));

  // Transform budget vs actual for chart (API sends budget/actual in Cr)
  const budgetVsActualDisplay = budget_vs_actual.map(p => ({
    name: p.name,
    fullName: p.full_name,
    budget: p.budget,
    actual: p.actual,
    variance: p.variance.toFixed(1),
  }));

  const totalReceivables = receivables_aging.reduce((sum, r) => sum + r.amount, 0);
  const totalPayables = payables_aging.reduce((sum, p) => sum + p.amount, 0);
  const overdue90Amount = receivables_aging.find(r => r.category === '90+ days')?.amount || 0;

  return (
    <DashboardLayout currentPage="Finance & Cashflow">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Revenue Booked (YTD)"
            value={formatCurrency(kpis.revenue_booked_ytd)}
            icon={TrendingUp}
            trend={kpis.revenue_booked_trend}
            trendLabel="vs LY"
          />
          <KPICard
            title="Revenue Collected"
            value={formatCurrency(kpis.revenue_collected_ytd)}
            icon={IndianRupee}
            trend={kpis.revenue_collected_trend}
            trendLabel="vs LY"
          />
          <KPICard
            title="Customer Receivables"
            value={formatCurrency(kpis.total_receivables)}
            icon={Clock}
            subtitle={`${kpis.overdue_90_percent.toFixed(0)}% overdue 90+`}
          />
          <KPICard
            title="Vendor Payables"
            value={formatCurrency(kpis.total_payables)}
            icon={Wallet}
            subtitle="Due within 60 days"
          />
          <KPICard
            title="Net Cashflow (MTD)"
            value={formatCurrency(kpis.net_cashflow_mtd)}
            icon={kpis.is_positive_cashflow ? ArrowUpRight : ArrowDownRight}
            trend={kpis.cashflow_trend}
          />
        </div>

        {/* Cashflow Chart */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <Wallet className="w-5 h-5 text-primary" />
            Monthly Cash Inflow vs Outflow (₹ Cr)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={cashflowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
              <Legend />
              <Bar dataKey="inflow" fill="hsl(var(--kpi-positive))" name="Inflow" radius={[4, 4, 0, 0]} />
              <Bar dataKey="outflow" fill="hsl(var(--kpi-negative))" name="Outflow" radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="net" stroke="hsl(var(--chart-4))" strokeWidth={3} name="Net Flow" dot={{ fill: 'hsl(var(--chart-4))' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* 6-Month Cash Flow Forecast */}
        <CashFlowForecast
          forecast={forecast}
          summary={forecast_summary}
        />

        {/* Receivables & Payables */}
        <div className="grid grid-cols-2 gap-6">
          {/* Receivables Aging */}
          <div
            className="dashboard-section cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all"
            onClick={() => setReceivablesModalOpen(true)}
          >
            <h3 className="section-title">
              <Clock className="w-5 h-5 text-kpi-warning" />
              Customer Receivables Aging
              <span className="ml-2 text-xs text-muted-foreground">Click for details</span>
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={receivables_aging}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${v / 10000000}`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="amount" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} name="Amount" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-2 p-3 bg-kpi-warning/10 rounded-lg">
              <p className="text-sm text-kpi-warning font-medium">⚠️ {formatCurrency(overdue90Amount)} overdue beyond 90 days - prioritize collections</p>
            </div>
          </div>

          {/* Payables Aging */}
          <div
            className="dashboard-section cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all"
            onClick={() => setPayablesModalOpen(true)}
          >
            <h3 className="section-title">
              <Wallet className="w-5 h-5 text-primary" />
              Vendor Payables Aging
              <span className="ml-2 text-xs text-muted-foreground">Click for details</span>
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={payables_aging}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${v / 10000000}`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="amount" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Amount" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-2 p-3 bg-kpi-negative/10 rounded-lg">
              <p className="text-sm text-kpi-negative font-medium">🔴 {formatCurrency(payables_aging.find(p => p.category === 'Due Now')?.amount || 0)} due immediately - review payment schedule</p>
            </div>
          </div>
        </div>

        {/* Project P&L */}
        <div className="grid grid-cols-2 gap-6">
          <div className="dashboard-section">
            <h3 className="section-title">
              <TrendingUp className="w-5 h-5 text-primary" />
              Project-wise P&L (₹ Cr)
            </h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Revenue</th>
                    <th>Cost</th>
                    <th>Margin %</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {projectPnLDisplay.map((p) => (
                    <tr key={p.name}>
                      <td className="font-medium" title={p.fullName}>{p.name}</td>
                      <td className="text-kpi-positive">{p.revenue.toFixed(1)}</td>
                      <td>{p.cost.toFixed(1)}</td>
                      <td className={Number(p.margin) > 30 ? 'text-kpi-positive font-medium' : Number(p.margin) > 15 ? 'text-kpi-warning' : 'text-kpi-negative'}>
                        {p.margin}%
                      </td>
                      <td><StatusBadge status={p.status === 'Healthy' ? 'On Track' : p.status} size="sm" /></td>
                    </tr>
                  ))}
                  {projectPnLDisplay.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted-foreground py-4">
                        No project P&L data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="dashboard-section">
            <h3 className="section-title">
              <AlertTriangle className="w-5 h-5 text-primary" />
              Budget vs Actual Cost (₹ Cr)
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={budgetVsActualDisplay}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="budget" fill="hsl(var(--muted-foreground))" name="Budget" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" fill="hsl(var(--chart-2))" name="Actual" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Margin Alerts */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <AlertTriangle className="w-5 h-5 text-kpi-negative" />
            Margin Leakage Alerts
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {margin_alerts.map((alert, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  alert.severity === 'high'
                    ? 'bg-kpi-negative/10 border-kpi-negative/20'
                    : alert.severity === 'medium'
                    ? 'bg-kpi-warning/10 border-kpi-warning/20'
                    : 'bg-muted/50 border-border'
                }`}
              >
                <h4 className={`font-medium mb-2 ${
                  alert.severity === 'high' ? 'text-kpi-negative' :
                  alert.severity === 'medium' ? 'text-kpi-warning' : ''
                }`}>
                  {alert.title}
                </h4>
                <p className="text-2xl font-bold mb-1">{alert.value}</p>
                <p className="text-sm text-muted-foreground">{alert.description}</p>
              </div>
            ))}
            {margin_alerts.length === 0 && (
              <div className="col-span-3 text-center py-4 text-muted-foreground">
                No margin alerts at this time
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Receivables Drilldown Modal */}
      <DrilldownModal open={receivablesModalOpen} onClose={() => setReceivablesModalOpen(false)} title="Customer Receivables - Detailed Analysis" size="xl">
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {receivables_aging.map((item) => (
              <div key={item.category} className="p-4 rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground mb-1">{item.category}</p>
                <p className="text-2xl font-bold">{formatCurrency(item.amount)}</p>
                <p className="text-sm text-muted-foreground">{item.customers} customers</p>
              </div>
            ))}
          </div>
          <div>
            <h4 className="font-semibold mb-4">High Priority Collections</h4>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Project</th>
                  <th>Outstanding</th>
                  <th>Days Overdue</th>
                  <th>Priority</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {receivables_details.map((item, idx) => (
                  <tr key={idx}>
                    <td className="font-medium">{item.customer}</td>
                    <td className="text-muted-foreground">{item.project}</td>
                    <td className="font-medium">{formatCurrency(item.amount)}</td>
                    <td className="text-kpi-negative">{item.days_overdue} days</td>
                    <td><StatusBadge status={item.priority === 'High' ? 'Delayed' : item.priority === 'Medium' ? 'At Risk' : 'On Track'} size="sm" /></td>
                    <td><button className="text-sm text-primary hover:underline">Follow Up</button></td>
                  </tr>
                ))}
                {receivables_details.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted-foreground py-4">
                      No overdue receivables
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DrilldownModal>

      {/* Payables Drilldown Modal */}
      <DrilldownModal open={payablesModalOpen} onClose={() => setPayablesModalOpen(false)} title="Vendor Payables - Detailed Analysis" size="xl">
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {payables_aging.map((item) => (
              <div key={item.category} className="p-4 rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground mb-1">{item.category}</p>
                <p className="text-2xl font-bold">{formatCurrency(item.amount)}</p>
                <p className="text-sm text-muted-foreground">{item.vendors} vendors</p>
              </div>
            ))}
          </div>
          <div>
            <h4 className="font-semibold mb-4">Upcoming Payments</h4>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payables_details.map((item, idx) => (
                  <tr key={idx}>
                    <td className="font-medium">{item.vendor}</td>
                    <td className="text-muted-foreground">{item.category}</td>
                    <td className="font-medium">{formatCurrency(item.amount)}</td>
                    <td>{item.due_date}</td>
                    <td><StatusBadge status={item.status === 'Due Now' ? 'Delayed' : 'Pending'} size="sm" /></td>
                    <td><button className="text-sm text-primary hover:underline">Schedule</button></td>
                  </tr>
                ))}
                {payables_details.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted-foreground py-4">
                      No pending payables
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DrilldownModal>
    </DashboardLayout>
  );
}
