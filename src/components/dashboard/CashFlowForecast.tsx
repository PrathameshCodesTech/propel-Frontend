import { Wallet, TrendingUp, TrendingDown, AlertTriangle, Calendar } from 'lucide-react';
import { formatCurrency } from '@/data/mockData';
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

interface ForecastMonth {
  month: string;
  projectedInflow: number;
  projectedOutflow: number;
  netCashFlow: number;
  cumulativeCash: number;
  confidence: 'High' | 'Medium' | 'Low';
  risks: string[];
}

export const cashFlowForecast: ForecastMonth[] = [
  {
    month: 'Jan 2025',
    projectedInflow: 195000000,
    projectedOutflow: 145000000,
    netCashFlow: 50000000,
    cumulativeCash: 285000000,
    confidence: 'High',
    risks: [],
  },
  {
    month: 'Feb 2025',
    projectedInflow: 188000000,
    projectedOutflow: 152000000,
    netCashFlow: 36000000,
    cumulativeCash: 321000000,
    confidence: 'High',
    risks: ['Green Valley OC pending'],
  },
  {
    month: 'Mar 2025',
    projectedInflow: 210000000,
    projectedOutflow: 168000000,
    netCashFlow: 42000000,
    cumulativeCash: 363000000,
    confidence: 'Medium',
    risks: ['Quarterly tax payments due'],
  },
  {
    month: 'Apr 2025',
    projectedInflow: 175000000,
    projectedOutflow: 158000000,
    netCashFlow: 17000000,
    cumulativeCash: 380000000,
    confidence: 'Medium',
    risks: ['Urban Oasis milestone payments'],
  },
  {
    month: 'May 2025',
    projectedInflow: 225000000,
    projectedOutflow: 172000000,
    netCashFlow: 53000000,
    cumulativeCash: 433000000,
    confidence: 'Low',
    risks: ['Possession handovers', 'Market uncertainty'],
  },
  {
    month: 'Jun 2025',
    projectedInflow: 198000000,
    projectedOutflow: 165000000,
    netCashFlow: 33000000,
    cumulativeCash: 466000000,
    confidence: 'Low',
    risks: ['Multiple contractor payments', 'Monsoon delays possible'],
  },
];

const chartData = cashFlowForecast.map(f => ({
  month: f.month.split(' ')[0],
  inflow: f.projectedInflow / 10000000,
  outflow: f.projectedOutflow / 10000000,
  net: f.netCashFlow / 10000000,
  cumulative: f.cumulativeCash / 10000000,
}));

export function CashFlowForecast() {
  const totalInflow = cashFlowForecast.reduce((sum, f) => sum + f.projectedInflow, 0);
  const totalOutflow = cashFlowForecast.reduce((sum, f) => sum + f.projectedOutflow, 0);
  const avgMonthlyNet = (totalInflow - totalOutflow) / 6;
  const lowConfidenceMonths = cashFlowForecast.filter(f => f.confidence === 'Low').length;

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
          <p className="text-2xl font-bold text-kpi-positive">{formatCurrency(totalInflow)}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-negative/10 border border-kpi-negative/20">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-kpi-negative" />
            <span className="text-sm text-muted-foreground">Projected Outflow</span>
          </div>
          <p className="text-2xl font-bold text-kpi-negative">{formatCurrency(totalOutflow)}</p>
        </div>
        <div className="p-4 rounded-lg bg-chart-4/10 border border-chart-4/20">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-chart-4" />
            <span className="text-sm text-muted-foreground">Avg Monthly Net</span>
          </div>
          <p className="text-2xl font-bold text-chart-4">{formatCurrency(avgMonthlyNet)}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-kpi-warning" />
            <span className="text-sm text-muted-foreground">Low Confidence</span>
          </div>
          <p className="text-2xl font-bold text-kpi-warning">{lowConfidenceMonths} months</p>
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
            {cashFlowForecast.map((month, index) => (
              <tr key={index}>
                <td className="font-medium">{month.month}</td>
                <td className="text-kpi-positive">{formatCurrency(month.projectedInflow)}</td>
                <td className="text-kpi-negative">{formatCurrency(month.projectedOutflow)}</td>
                <td className={month.netCashFlow >= 0 ? 'text-kpi-positive font-bold' : 'text-kpi-negative font-bold'}>
                  {formatCurrency(month.netCashFlow)}
                </td>
                <td className="font-medium">{formatCurrency(month.cumulativeCash)}</td>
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
          </tbody>
        </table>
      </div>
    </div>
  );
}
