import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatCurrency } from '@/data/mockData';
import { fetchMarketingROI } from '@/lib/api';
import type { MarketingROIResponse } from '@/types/api';
import { Megaphone, Target, Users, DollarSign, TrendingUp, BarChart3, Loader2, AlertCircle } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function MarketingROI() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<MarketingROIResponse | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const resp = await fetchMarketingROI();
      setData(resp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load marketing ROI data');
      console.error('Error fetching marketing ROI:', err);
    } finally {
      setLoading(false);
    }
  };

  const kpis = data?.kpis;
  const totalSpend = kpis?.total_spend_ytd ?? 0;
  const totalLeads = kpis?.total_leads ?? 0;
  const totalBookings = kpis?.total_bookings ?? 0;
  const avgCostPerLead = kpis?.cost_per_lead ?? 0;
  const avgCostPerBooking = kpis?.cost_per_booking ?? 0;
  const avgROI = kpis?.avg_roi ?? 0;

  const channelSpend = (data?.channel_spend ?? []).map((c) => ({
    name: c.channel,
    value: c.spend,
  }));
  const channelColors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'];

  const campaigns = data?.campaigns ?? [];
  const scatterData = campaigns.map((m) => ({
    name: m.campaign.split(' ')[0],
    x: m.spend / 100000,
    y: m.roi,
    z: m.bookings,
  }));

  const locationDemand = (data?.location_demand ?? []).map((loc) => ({
    location: loc.location,
    enquiries: loc.enquiries,
    bookings: loc.bookings,
    score: loc.demand_score,
  }));

  if (loading) {
    return (
      <DashboardLayout currentPage="Marketing & ROI">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading marketing ROI data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout currentPage="Marketing & ROI">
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
    <DashboardLayout currentPage="Marketing & ROI">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Spend (YTD)"
            value={formatCurrency(totalSpend)}
            icon={Megaphone}
            trend={kpis?.spend_trend}
            trendLabel="vs LY"
          />
          <KPICard
            title="Total Leads"
            value={totalLeads.toLocaleString()}
            icon={Users}
            trend={kpis?.leads_trend}
            trendLabel="vs LY"
          />
          <KPICard
            title="Cost Per Lead"
            value={formatCurrency(avgCostPerLead)}
            icon={Target}
          />
          <KPICard
            title="Cost Per Booking"
            value={formatCurrency(avgCostPerBooking)}
            icon={DollarSign}
          />
          <KPICard
            title="Avg ROI"
            value={`${avgROI.toFixed(1)}x`}
            icon={TrendingUp}
          />
        </div>

        {/* Campaign Performance */}
        <div className="grid grid-cols-3 gap-6">
          <div className="dashboard-section col-span-2">
            <h3 className="section-title">
              <Megaphone className="w-5 h-5 text-primary" />
              Campaign Performance
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={campaigns} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="campaign" type="category" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={140} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="leads" fill="hsl(var(--chart-1))" name="Leads" radius={[0, 4, 4, 0]} />
                <Bar dataKey="bookings" fill="hsl(var(--chart-2))" name="Bookings" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Channel Spend Distribution */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <DollarSign className="w-5 h-5 text-primary" />
              Spend by Channel
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={channelSpend}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {channelSpend.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={channelColors[index % channelColors.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {channelSpend.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: channelColors[index % channelColors.length] }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="font-medium">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ROI Analysis & Location Demand */}
        <div className="grid grid-cols-2 gap-6">
          {/* ROI Scatter */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <TrendingUp className="w-5 h-5 text-primary" />
              Spend vs ROI Analysis
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="x" name="Spend (₹L)" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="y" name="ROI" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <ZAxis dataKey="z" range={[50, 400]} name="Bookings" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number, name: string) => [value.toFixed(1), name]}
                />
                <Scatter data={scatterData} fill="hsl(var(--chart-2))" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* Location Demand */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <BarChart3 className="w-5 h-5 text-primary" />
              Location-wise Demand
            </h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Location</th>
                    <th>Enquiries</th>
                    <th>Bookings</th>
                    <th>Demand Score</th>
                  </tr>
                </thead>
                <tbody>
                  {locationDemand.map((loc) => (
                    <tr key={loc.location}>
                      <td className="font-medium">{loc.location}</td>
                      <td>{loc.enquiries}</td>
                      <td className="text-kpi-positive">{loc.bookings}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-chart-2"
                              style={{ width: `${Math.min(loc.score * 10, 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{loc.score}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Detailed Campaign Table */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <Megaphone className="w-5 h-5 text-primary" />
            Campaign Details
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Channel</th>
                  <th>Spend</th>
                  <th>Leads</th>
                  <th>Bookings</th>
                  <th>Cost/Lead</th>
                  <th>Cost/Booking</th>
                  <th>ROI</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => {
                  const costPerLead = campaign.leads > 0 ? campaign.cost_per_lead : campaign.spend;
                  const costPerBooking = campaign.bookings > 0 ? campaign.cost_per_booking : campaign.spend;
                  return (
                    <tr key={campaign.campaign_code || campaign.campaign}>
                      <td className="font-medium">{campaign.campaign}</td>
                      <td>{campaign.channel}</td>
                      <td>{formatCurrency(campaign.spend)}</td>
                      <td>{campaign.leads}</td>
                      <td className="text-kpi-positive font-medium">{campaign.bookings}</td>
                      <td>{formatCurrency(costPerLead)}</td>
                      <td>{formatCurrency(costPerBooking)}</td>
                      <td className={campaign.roi >= 3 ? 'text-kpi-positive font-bold' : campaign.roi >= 2 ? 'text-kpi-warning' : 'text-kpi-negative'}>
                        {campaign.roi.toFixed(1)}x
                      </td>
                      <td>
                        <StatusBadge
                          status={campaign.status}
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
