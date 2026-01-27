import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { DrilldownModal } from '@/components/dashboard/DrilldownModal';
import { CashFlowForecast } from '@/components/dashboard/CashFlowForecast';
import { financialData, projects, formatCurrency } from '@/data/mockData';
import { Wallet, TrendingUp, TrendingDown, AlertTriangle, IndianRupee, Clock, ArrowUpRight, ArrowDownRight } from 'lucide-react';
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
  Legend,
  ComposedChart,
  Line,
} from 'recharts';

export default function FinanceCashflow() {
  const [receivablesModalOpen, setReceivablesModalOpen] = useState(false);
  const [payablesModalOpen, setPayablesModalOpen] = useState(false);

  const latestMonth = financialData[financialData.length - 1];
  
  // Calculate receivables aging
  const receivablesAging = [
    { category: '0-30 days', amount: 125000000, customers: 45 },
    { category: '31-60 days', amount: 185000000, customers: 62 },
    { category: '61-90 days', amount: 142000000, customers: 38 },
    { category: '90+ days', amount: 238000000, customers: 55 },
  ];

  // Detailed receivables for drilldown
  const receivablesDetails = [
    { customer: 'Rajesh Sharma', project: 'Skyline Heights', amount: 4500000, daysOverdue: 95, priority: 'High' },
    { customer: 'Priya Patel', project: 'Urban Oasis', amount: 3800000, daysOverdue: 82, priority: 'High' },
    { customer: 'Amit Gupta', project: 'Green Valley', amount: 2900000, daysOverdue: 75, priority: 'Medium' },
    { customer: 'Sunita Kumar', project: 'Skyline Heights', amount: 5200000, daysOverdue: 68, priority: 'Medium' },
    { customer: 'Vikram Singh', project: 'Coastal Paradise', amount: 3100000, daysOverdue: 55, priority: 'Medium' },
    { customer: 'Neha Reddy', project: 'Sunrise Towers', amount: 2400000, daysOverdue: 45, priority: 'Low' },
  ];

  // Payables aging
  const payablesAging = [
    { category: 'Due Now', amount: 28000000, vendors: 8 },
    { category: '0-30 days', amount: 45000000, vendors: 15 },
    { category: '31-60 days', amount: 32000000, vendors: 12 },
    { category: '60+ days', amount: 15000000, vendors: 5 },
  ];

  // Detailed payables for drilldown
  const payablesDetails = [
    { vendor: 'SteelCore Structures', category: 'Construction', amount: 8500000, dueDate: '2024-12-15', status: 'Due Now' },
    { vendor: 'ElectraTech Systems', category: 'MEP', amount: 6200000, dueDate: '2024-12-20', status: 'Due Now' },
    { vendor: 'BuildMax Construction', category: 'Construction', amount: 4800000, dueDate: '2025-01-05', status: '0-30 days' },
    { vendor: 'PremiumFinish Interiors', category: 'Finishing', amount: 5500000, dueDate: '2025-01-15', status: '0-30 days' },
    { vendor: 'LandscapePro', category: 'Landscaping', amount: 3200000, dueDate: '2025-01-25', status: '0-30 days' },
  ];

  // Project-wise P&L
  const projectPnL = projects.map(p => ({
    name: p.name.split(' ')[0],
    revenue: p.revenueBooked / 10000000,
    cost: p.costIncurred / 10000000,
    margin: ((p.revenueBooked - p.costIncurred) / p.revenueBooked * 100).toFixed(1),
    status: p.revenueBooked > p.costIncurred * 1.3 ? 'Healthy' : p.revenueBooked > p.costIncurred ? 'At Risk' : 'Loss',
  }));

  // Budget vs Actual
  const budgetVsActual = projects.map(p => ({
    name: p.name.split(' ')[0],
    budget: p.budgetTotal / 10000000,
    actual: p.costIncurred / 10000000,
    variance: ((p.costIncurred - p.budgetTotal) / p.budgetTotal * 100).toFixed(1),
  }));

  // Monthly cashflow
  const cashflowData = financialData.map(d => ({
    month: d.month.split(' ')[0],
    inflow: d.cashInflow / 10000000,
    outflow: d.cashOutflow / 10000000,
    net: (d.cashInflow - d.cashOutflow) / 10000000,
  }));

  const totalReceivables = receivablesAging.reduce((sum, r) => sum + r.amount, 0);
  const totalPayables = payablesAging.reduce((sum, p) => sum + p.amount, 0);

  return (
    <DashboardLayout currentPage="Finance & Cashflow">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Revenue Booked (YTD)"
            value={formatCurrency(projects.reduce((sum, p) => sum + p.revenueBooked, 0))}
            icon={TrendingUp}
            trend={18.5}
            trendLabel="vs LY"
          />
          <KPICard
            title="Revenue Collected"
            value={formatCurrency(projects.reduce((sum, p) => sum + p.revenueCollected, 0))}
            icon={IndianRupee}
            trend={15.2}
            trendLabel="vs LY"
          />
          <KPICard
            title="Customer Receivables"
            value={formatCurrency(totalReceivables)}
            icon={Clock}
            subtitle={`${((receivablesAging[3].amount / totalReceivables) * 100).toFixed(0)}% overdue 90+`}
          />
          <KPICard
            title="Vendor Payables"
            value={formatCurrency(totalPayables)}
            icon={Wallet}
            subtitle="Due within 60 days"
          />
          <KPICard
            title="Net Cashflow (MTD)"
            value={formatCurrency(latestMonth.cashInflow - latestMonth.cashOutflow)}
            icon={latestMonth.cashInflow > latestMonth.cashOutflow ? ArrowUpRight : ArrowDownRight}
            trend={latestMonth.cashInflow > latestMonth.cashOutflow ? 8.5 : -8.5}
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
        <CashFlowForecast />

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
              <BarChart data={receivablesAging}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${v / 10000000}`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="amount" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} name="Amount" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-2 p-3 bg-kpi-warning/10 rounded-lg">
              <p className="text-sm text-kpi-warning font-medium">⚠️ ₹23.8 Cr overdue beyond 90 days - prioritize collections</p>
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
              <BarChart data={payablesAging}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${v / 10000000}`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="amount" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Amount" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-2 p-3 bg-kpi-negative/10 rounded-lg">
              <p className="text-sm text-kpi-negative font-medium">🔴 ₹2.8 Cr due immediately - review payment schedule</p>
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
                  {projectPnL.map((p) => (
                    <tr key={p.name}>
                      <td className="font-medium">{p.name}</td>
                      <td className="text-kpi-positive">{p.revenue.toFixed(1)}</td>
                      <td>{p.cost.toFixed(1)}</td>
                      <td className={Number(p.margin) > 30 ? 'text-kpi-positive font-medium' : Number(p.margin) > 15 ? 'text-kpi-warning' : 'text-kpi-negative'}>
                        {p.margin}%
                      </td>
                      <td><StatusBadge status={p.status === 'Healthy' ? 'On Track' : p.status} size="sm" /></td>
                    </tr>
                  ))}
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
              <BarChart data={budgetVsActual}>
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
            <div className="p-4 rounded-lg bg-kpi-negative/10 border border-kpi-negative/20">
              <h4 className="font-medium text-kpi-negative mb-2">Cost Overrun</h4>
              <p className="text-2xl font-bold mb-1">₹12.4 Cr</p>
              <p className="text-sm text-muted-foreground">Urban Oasis project exceeding budget by 8.2%</p>
            </div>
            <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
              <h4 className="font-medium text-kpi-warning mb-2">Material Cost Spike</h4>
              <p className="text-2xl font-bold mb-1">+15%</p>
              <p className="text-sm text-muted-foreground">Steel and cement prices increased YoY</p>
            </div>
            <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
              <h4 className="font-medium text-kpi-warning mb-2">Labor Cost Variance</h4>
              <p className="text-2xl font-bold mb-1">₹3.8 Cr</p>
              <p className="text-sm text-muted-foreground">Overtime costs due to schedule recovery</p>
            </div>
          </div>
        </div>
      </div>

      {/* Receivables Drilldown Modal */}
      <DrilldownModal open={receivablesModalOpen} onClose={() => setReceivablesModalOpen(false)} title="Customer Receivables - Detailed Analysis" size="xl">
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {receivablesAging.map((item) => (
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
                {receivablesDetails.map((item, idx) => (
                  <tr key={idx}>
                    <td className="font-medium">{item.customer}</td>
                    <td className="text-muted-foreground">{item.project}</td>
                    <td className="font-medium">{formatCurrency(item.amount)}</td>
                    <td className="text-kpi-negative">{item.daysOverdue} days</td>
                    <td><StatusBadge status={item.priority === 'High' ? 'Delayed' : item.priority === 'Medium' ? 'At Risk' : 'On Track'} size="sm" /></td>
                    <td><button className="text-sm text-primary hover:underline">Follow Up</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </DrilldownModal>

      {/* Payables Drilldown Modal */}
      <DrilldownModal open={payablesModalOpen} onClose={() => setPayablesModalOpen(false)} title="Vendor Payables - Detailed Analysis" size="xl">
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {payablesAging.map((item) => (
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
                {payablesDetails.map((item, idx) => (
                  <tr key={idx}>
                    <td className="font-medium">{item.vendor}</td>
                    <td className="text-muted-foreground">{item.category}</td>
                    <td className="font-medium">{formatCurrency(item.amount)}</td>
                    <td>{item.dueDate}</td>
                    <td><StatusBadge status={item.status === 'Due Now' ? 'Delayed' : 'Pending'} size="sm" /></td>
                    <td><button className="text-sm text-primary hover:underline">Schedule</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </DrilldownModal>
    </DashboardLayout>
  );
}
