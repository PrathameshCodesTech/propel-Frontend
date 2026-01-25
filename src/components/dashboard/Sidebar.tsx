import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GitCompare,
  HardHat,
  Users,
  TrendingUp,
  Package,
  Wallet,
  Megaphone,
  Heart,
  UserCog,
  Scale,
  PresentationIcon,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const navItems = [
  { icon: LayoutDashboard, label: 'Executive Overview', path: '/' },
  { icon: GitCompare, label: 'Project Comparison', path: '/projects' },
  { icon: HardHat, label: 'Construction Tracker', path: '/construction' },
  { icon: Users, label: 'CRM & Customers', path: '/crm' },
  { icon: TrendingUp, label: 'Sales Performance', path: '/sales' },
  { icon: Package, label: 'Inventory & Units', path: '/inventory' },
  { icon: Wallet, label: 'Finance & Cashflow', path: '/finance' },
  { icon: Megaphone, label: 'Marketing & ROI', path: '/marketing' },
  { icon: Heart, label: 'Customer Experience', path: '/experience' },
  { icon: UserCog, label: 'People & Performance', path: '/people' },
  { icon: Scale, label: 'Legal & Compliance', path: '/legal' },
  { icon: PresentationIcon, label: 'Board & Investor', path: '/investor' },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={cn(
        'h-screen bg-sidebar flex flex-col transition-all duration-300 border-r border-sidebar-border',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <Building2 className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-semibold text-sidebar-foreground text-sm">Horizon Developers</span>
              <span className="text-xs text-sidebar-foreground/60">CEO Dashboard</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 overflow-y-auto">
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'nav-item',
                  isActive && 'nav-item-active'
                )}
              >
                <item.icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-sidebar-primary')} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Collapse Toggle */}
      <div className="p-2 border-t border-sidebar-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="w-full justify-center text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4 mr-2" />
              <span>Collapse</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
