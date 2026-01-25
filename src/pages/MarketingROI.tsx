import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { marketingData, formatCurrency } from '@/data/mockData';
import { Megaphone, Target, Users, DollarSign, TrendingUp, BarChart3 } from 'lucide-react';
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
  // Calculate totals
  const totalSpend = marketingData.reduce((sum, c) => sum + c.spend, 0);
  const totalLeads = marketingData.reduce((sum, c) => sum + c.leads, 0);
  const totalBookings = marketingData.reduce((sum, c) => sum + c.bookings, 0);
  const avgCostPerLead = totalSpend / totalLeads;
  const avgCostPerBooking = totalSpend / totalBookings;
  const avgROI = marketingData.reduce((sum, c) => sum + c.roi, 0) / marketingData.length;

  // Channel-wise spend
  const channelSpend = [
    { name: 'Digital', value: marketingData.filter(m => m.channel === 'Digital').reduce((s, m) => s + m.spend, 0) },
    { name: 'Broker', value: marketingData.filter(m => m.channel === 'Broker').reduce((s, m) => s + m.spend, 0) },
    { name: 'Direct', value: marketingData.filter(m => m.channel === 'Direct').reduce((s, m) => s + m.spend, 0) },
  ];

  const channelColors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'];

  // Campaign performance for scatter
  const scatterData = marketingData.map(m => ({
    name: m.campaign.split(' ')[0],
    x: m.spend / 100000,
    y: m.roi,
    z: m.bookings,
  }));

  // Location demand heatmap data
  const locationDemand = [
    { location: 'Mumbai - Andheri', enquiries: 450, bookings: 42, score: 9.3 },
    { location: 'Pune - Baner', enquiries: 380, bookings: 38, score: 8.8 },
    { location: 'Bangalore - Whitefield', enquiries: 520, bookings: 35, score: 7.5 },
    { location: 'Hyderabad - Gachibowli', enquiries: 290, bookings: 28, score: 8.2 },
    { location: 'Chennai - OMR', enquiries: 340, bookings: 25, score: 7.1 },
  ];

  return (
    <DashboardLayout currentPage="Marketing & ROI">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Spend (YTD)"
            value={formatCurrency(totalSpend)}
            icon={Megaphone}
            trend={-5.2}
            trendLabel="vs budget"
          />
          <KPICard
            title="Total Leads"
            value={totalLeads.toLocaleString()}
            icon={Users}
            trend={12.5}
            trendLabel="vs LY"
          />
          <KPICard
            title="Cost Per Lead"
            value={formatCurrency(avgCostPerLead)}
            icon={Target}
            trend={-8.3}
            trendLabel="improving"
          />
          <KPICard
            title="Cost Per Booking"
            value={formatCurrency(avgCostPerBooking)}
            icon={DollarSign}
            trend={-12.1}
            trendLabel="improving"
          />
          <KPICard
            title="Avg ROI"
            value={`${avgROI.toFixed(1)}x`}
            icon={TrendingUp}
            trend={15.3}
            trendLabel="vs LY"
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
              <BarChart data={marketingData} layout="vertical">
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
                        <Cell key={`cell-${index}`} fill={channelColors[index]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {channelSpend.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: channelColors[index] }} />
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
                              style={{ width: `${loc.score * 10}%` }}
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
                {marketingData.map((campaign) => (
                  <tr key={campaign.campaign}>
                    <td className="font-medium">{campaign.campaign}</td>
                    <td>{campaign.channel}</td>
                    <td>{formatCurrency(campaign.spend)}</td>
                    <td>{campaign.leads}</td>
                    <td className="text-kpi-positive font-medium">{campaign.bookings}</td>
                    <td>{formatCurrency(campaign.spend / campaign.leads)}</td>
                    <td>{formatCurrency(campaign.spend / campaign.bookings)}</td>
                    <td className={campaign.roi >= 3 ? 'text-kpi-positive font-bold' : campaign.roi >= 2 ? 'text-kpi-warning' : 'text-kpi-negative'}>
                      {campaign.roi.toFixed(1)}x
                    </td>
                    <td>
                      <StatusBadge 
                        status={campaign.roi >= 3 ? 'On Track' : campaign.roi >= 2 ? 'At Risk' : 'Delayed'} 
                        size="sm" 
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
