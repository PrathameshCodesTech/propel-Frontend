import { Wallet, TrendingUp, TrendingDown, AlertTriangle, Calendar } from 'lucide-react';
import { formatCurrency } from '@/data/mockData';
import type { CashFlowForecastData, CashFlowForecastSummary } from '@/types/api';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

interface CashFlowForecastProps {
  forecast: CashFlowForecastData[];
  summary: CashFlowForecastSummary;
}

export function CashFlowForecast({ forecast, summary }: CashFlowForecastProps) {
  const chartData = forecast.map(f => ({
    month: f.month.split(' ')[0],
    inflow: f.projected_inflow / 10000000,
    outflow: f.projected_outflow / 10000000,
    net: f.net_cashflow / 10000000,
    cumulative: f.cumulative_cash / 10000000,
  }));

  return (
    <div className="dashboard-section">
      <h3 className="section-title">
        <Calendar className="w-5 h-5 text-primary" />
        6-Month Cash Flow Forecast
      </h3>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-lg bg-kpi-positive/10 border border-kpi-positive/20">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-kpi-positive" />
            <span className="text-sm text-muted-foreground">Projected Inflow</span>
          </div>
          <p className="text-2xl font-bold text-kpi-positive">{formatCurrency(summary.total_inflow)}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-negative/10 border border-kpi-negative/20">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-kpi-negative" />
            <span className="text-sm text-muted-foreground">Projected Outflow</span>
          </div>
          <p className="text-2xl font-bold text-kpi-negative">{formatCurrency(summary.total_outflow)}</p>
        </div>
        <div className="p-4 rounded-lg bg-chart-4/10 border border-chart-4/20">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-chart-4" />
            <span className="text-sm text-muted-foreground">Avg Monthly Net</span>
          </div>
          <p className="text-2xl font-bold text-chart-4">{formatCurrency(summary.avg_monthly_net)}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-kpi-warning" />
            <span className="text-sm text-muted-foreground">Low Confidence</span>
          </div>
          <p className="text-2xl font-bold text-kpi-warning">{summary.low_confidence_months} months</p>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="mb-6">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="inflowGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--kpi-positive))" stopOpacity={0.3} />
                <stop offset="100%" stopColor="hsl(var(--kpi-positive))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="cumulativeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--chart-4))" stopOpacity={0.3} />
                <stop offset="100%" stopColor="hsl(var(--chart-4))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
            <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
              formatter={(value: number) => [`₹${value.toFixed(1)} Cr`, '']}
            />
            <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" />
            <Area type="monotone" dataKey="cumulative" stroke="hsl(var(--chart-4))" strokeWidth={2} fill="url(#cumulativeGrad)" name="Cumulative Cash" />
            <Area type="monotone" dataKey="net" stroke="hsl(var(--kpi-positive))" strokeWidth={2} fill="url(#inflowGrad)" name="Net Cash Flow" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Breakdown */}
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Projected Inflow</th>
              <th>Projected Outflow</th>
              <th>Net Cash Flow</th>
              <th>Cumulative</th>
              <th>Confidence</th>
              <th>Key Risks</th>
            </tr>
          </thead>
          <tbody>
            {forecast.map((month, index) => (
              <tr key={index}>
                <td className="font-medium">{month.month}</td>
                <td className="text-kpi-positive">{formatCurrency(month.projected_inflow)}</td>
                <td className="text-kpi-negative">{formatCurrency(month.projected_outflow)}</td>
                <td className={month.net_cashflow >= 0 ? 'text-kpi-positive font-bold' : 'text-kpi-negative font-bold'}>
                  {formatCurrency(month.net_cashflow)}
                </td>
                <td className="font-medium">{formatCurrency(month.cumulative_cash)}</td>
                <td>
                  <span className={`status-pill ${
                    month.confidence === 'High' ? 'status-green' :
                    month.confidence === 'Medium' ? 'status-amber' : 'status-red'
                  }`}>
                    {month.confidence}
                  </span>
                </td>
                <td className="text-muted-foreground text-sm max-w-[200px]">
                  {month.risks.length > 0 ? month.risks.join(', ') : '-'}
                </td>
              </tr>
            ))}
            {forecast.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center text-muted-foreground py-4">
                  No forecast data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
