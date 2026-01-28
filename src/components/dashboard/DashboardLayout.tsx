import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { DashboardHeader } from './DashboardHeader';

interface DashboardLayoutProps {
  children: ReactNode;
  currentPage: string;
  hideSidebar?: boolean;
}

export function DashboardLayout({ children, currentPage, hideSidebar }: DashboardLayoutProps) {
  // Hide sidebar on login page
  const showSidebar = !hideSidebar && currentPage !== 'Login';

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {showSidebar && <Sidebar />}
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader currentPage={currentPage} />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
