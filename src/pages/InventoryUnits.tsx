import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatCurrency } from '@/data/mockData';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Package, Building2, DollarSign, Clock, TrendingDown, Loader2 } from 'lucide-react';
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { fetchInventory } from '@/lib/api';
import type { InventoryResponse } from '@/types/api';

export default function InventoryUnits() {
  const [selectedProject, setSelectedProject] = useState('all');

  // Fetch inventory data
  const { data, isLoading, error } = useQuery<InventoryResponse>({
    queryKey: ['inventory', selectedProject],
    queryFn: () => fetchInventory(selectedProject !== 'all' ? { project_id: selectedProject } : undefined),
  });

  if (isLoading) {
    return (
      <DashboardLayout currentPage="Inventory & Unsold Units">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading inventory data...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout currentPage="Inventory & Unsold Units">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-destructive font-medium">Failed to load inventory data</p>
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
    projects_inventory,
    unit_type_distribution,
    price_bands,
    inventory_aging,
    units_over_90_days,
    projects_list,
  } = data!;

  return (
    <DashboardLayout currentPage="Inventory & Unsold Units">
      <div className="space-y-6 animate-fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-5 gap-4">
          <KPICard
            title="Total Unsold Units"
            value={kpis.total_unsold.toString()}
            icon={Package}
            trend={kpis.trends.total_unsold.value}
            trendLabel={kpis.trends.total_unsold.label}
          />
          <KPICard
            title="Unsold Value"
            value={formatCurrency(kpis.total_unsold_value)}
            icon={DollarSign}
            subtitle="Revenue locked"
          />
          <KPICard
            title="Avg Days on Market"
            value={kpis.avg_days_on_market.toString()}
            icon={Clock}
            trend={kpis.trends.avg_days_on_market.value}
            trendLabel={kpis.trends.avg_days_on_market.label}
          />
          <KPICard
            title="Blocked Units"
            value={kpis.blocked_units.toString()}
            icon={Building2}
            subtitle="Under negotiation"
          />
          <KPICard
            title="Price Sensitivity"
            value={kpis.price_sensitivity}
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
                  {projects_list.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={projects_inventory}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="short_name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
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
                      data={unit_type_distribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={2}
                      dataKey="count"
                    >
                      {unit_type_distribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {unit_type_distribution.map((item) => (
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
                  {price_bands.map((band) => (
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
                        {band.action}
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
              <BarChart data={inventory_aging}>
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
            {units_over_90_days > 0 && (
              <p className="text-sm text-muted-foreground mt-2">
                {units_over_90_days} units aging beyond 90 days - consider promotional campaigns
              </p>
            )}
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
                {projects_inventory.map((inv) => (
                  <tr key={inv.project_id}>
                    <td className="font-medium">{inv.name}</td>
                    <td className="text-muted-foreground">{inv.location}</td>
                    <td>{inv.total_units}</td>
                    <td className="text-kpi-positive">{inv.sold}</td>
                    <td className="text-kpi-warning">{inv.booked}</td>
                    <td>{inv.blocked}</td>
                    <td className="font-medium">{inv.unsold}</td>
                    <td className="font-medium">{formatCurrency(inv.unsold_value)}</td>
                    <td>{inv.unsold > 0 ? formatCurrency(inv.avg_price_per_unit) : '-'}</td>
                  </tr>
                ))}
                {projects_inventory.length > 1 && (
                  <tr className="bg-muted/50 font-semibold">
                    <td colSpan={6}>Total</td>
                    <td>{kpis.total_unsold}</td>
                    <td>{formatCurrency(kpis.total_unsold_value)}</td>
                    <td>-</td>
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
