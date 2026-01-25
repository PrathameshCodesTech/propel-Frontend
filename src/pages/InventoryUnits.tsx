import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { projects, customers, formatCurrency } from '@/data/mockData';
import { useState } from 'react';
import { Package, Building2, DollarSign, Clock, TrendingDown, Filter } from 'lucide-react';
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
  Treemap,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function InventoryUnits() {
  const [selectedProject, setSelectedProject] = useState('all');

  // Calculate unsold units per project
  const inventoryByProject = projects.map(p => {
    const unsold = p.totalUnits - p.soldUnits - p.bookedUnits - p.blockedUnits;
    return {
      name: p.name,
      shortName: p.name.split(' ')[0],
      totalUnits: p.totalUnits,
      sold: p.soldUnits,
      booked: p.bookedUnits,
      blocked: p.blockedUnits,
      unsold,
      unsoldValue: unsold * 8500000, // avg price per unit
    };
  });

  const totalUnsold = inventoryByProject.reduce((sum, p) => sum + p.unsold, 0);
  const totalUnsoldValue = inventoryByProject.reduce((sum, p) => sum + p.unsoldValue, 0);

  // Unit type distribution
  const unitTypeData = [
    { type: '1BHK', count: 85, avgPrice: 4500000, color: 'hsl(var(--chart-1))' },
    { type: '2BHK', count: 120, avgPrice: 7500000, color: 'hsl(var(--chart-2))' },
    { type: '3BHK', count: 72, avgPrice: 11000000, color: 'hsl(var(--chart-3))' },
    { type: '4BHK', count: 28, avgPrice: 16000000, color: 'hsl(var(--chart-4))' },
  ];

  // Floor-wise inventory (sample data)
  const floorData = Array.from({ length: 25 }, (_, i) => ({
    floor: i + 1,
    available: Math.floor(Math.random() * 6) + 1,
    sold: Math.floor(Math.random() * 10) + 5,
  }));

  // Price band analysis
  const priceBands = [
    { range: '40-60L', units: 45, demand: 'High' },
    { range: '60-80L', units: 78, demand: 'High' },
    { range: '80L-1Cr', units: 92, demand: 'Medium' },
    { range: '1-1.2Cr', units: 56, demand: 'Medium' },
    { range: '1.2-1.5Cr', units: 28, demand: 'Low' },
    { range: '1.5Cr+', units: 12, demand: 'Low' },
  ];

  // Inventory aging
  const agingData = [
    { category: '0-30 days', units: 45 },
    { category: '31-60 days', units: 68 },
    { category: '61-90 days', units: 52 },
    { category: '90+ days', units: 140 },
  ];

  return (
    <DashboardLayout currentPage="Inventory & Unsold Units">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Unsold Units"
            value={totalUnsold.toString()}
            icon={Package}
            trend={-8.5}
            trendLabel="vs LM"
          />
          <KPICard
            title="Unsold Value"
            value={formatCurrency(totalUnsoldValue)}
            icon={DollarSign}
            subtitle="Revenue locked"
          />
          <KPICard
            title="Avg Days on Market"
            value="78"
            icon={Clock}
            trend={-5.2}
            trendLabel="improving"
          />
          <KPICard
            title="Blocked Units"
            value={projects.reduce((sum, p) => sum + p.blockedUnits, 0).toString()}
            icon={Building2}
            subtitle="Under negotiation"
          />
          <KPICard
            title="Price Sensitivity"
            value="Medium"
            icon={TrendingDown}
            subtitle="Based on enquiries"
          />
        </div>

        {/* Project-wise Inventory */}
        <div className="grid grid-cols-3 gap-6">
          <div className="dashboard-section col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title mb-0">
                <Building2 className="w-5 h-5 text-primary" />
                Project-wise Inventory
              </h3>
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={inventoryByProject}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="shortName" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="sold" stackId="a" fill="hsl(var(--kpi-positive))" name="Sold" />
                <Bar dataKey="booked" stackId="a" fill="hsl(var(--kpi-warning))" name="Booked" />
                <Bar dataKey="blocked" stackId="a" fill="hsl(var(--chart-4))" name="Blocked" />
                <Bar dataKey="unsold" stackId="a" fill="hsl(var(--muted-foreground))" name="Unsold" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Unit Type Distribution */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Package className="w-5 h-5 text-primary" />
              Unit Type Distribution
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={unitTypeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={2}
                      dataKey="count"
                    >
                      {unitTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {unitTypeData.map((item) => (
                  <div key={item.type} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span>{item.type}</span>
                    </div>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Price Bands & Aging */}
        <div className="grid grid-cols-2 gap-6">
          {/* Price Band Analysis */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <DollarSign className="w-5 h-5 text-primary" />
              Price Band Analysis
            </h3>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Price Range</th>
                    <th>Unsold Units</th>
                    <th>Demand Level</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {priceBands.map((band) => (
                    <tr key={band.range}>
                      <td className="font-medium">{band.range}</td>
                      <td>{band.units}</td>
                      <td>
                        <StatusBadge 
                          status={band.demand === 'High' ? 'On Track' : band.demand === 'Medium' ? 'At Risk' : 'Delayed'} 
                          size="sm" 
                        />
                      </td>
                      <td className="text-muted-foreground text-sm">
                        {band.demand === 'Low' ? 'Consider price revision' : 'Maintain pricing'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inventory Aging */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <Clock className="w-5 h-5 text-primary" />
              Inventory Aging
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={agingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar 
                  dataKey="units" 
                  fill="hsl(var(--chart-1))" 
                  radius={[4, 4, 0, 0]}
                  name="Units"
                />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-sm text-muted-foreground mt-2">
              ⚠️ 140 units aging beyond 90 days - consider promotional campaigns
            </p>
          </div>
        </div>

        {/* Detailed Inventory Table */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <Package className="w-5 h-5 text-primary" />
            Detailed Inventory by Project
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Location</th>
                  <th>Total Units</th>
                  <th>Sold</th>
                  <th>Booked</th>
                  <th>Blocked</th>
                  <th>Unsold</th>
                  <th>Unsold Value</th>
                  <th>Avg Price/Unit</th>
                </tr>
              </thead>
              <tbody>
                {inventoryByProject.map((inv) => {
                  const project = projects.find(p => p.name === inv.name);
                  return (
                    <tr key={inv.name}>
                      <td className="font-medium">{inv.name}</td>
                      <td className="text-muted-foreground">{project?.location}</td>
                      <td>{inv.totalUnits}</td>
                      <td className="text-kpi-positive">{inv.sold}</td>
                      <td className="text-kpi-warning">{inv.booked}</td>
                      <td>{inv.blocked}</td>
                      <td className="font-medium">{inv.unsold}</td>
                      <td className="font-medium">{formatCurrency(inv.unsoldValue)}</td>
                      <td>{formatCurrency(inv.unsoldValue / inv.unsold)}</td>
                    </tr>
                  );
                })}
                <tr className="bg-muted/50 font-semibold">
                  <td colSpan={6}>Total</td>
                  <td>{totalUnsold}</td>
                  <td>{formatCurrency(totalUnsoldValue)}</td>
                  <td>-</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
