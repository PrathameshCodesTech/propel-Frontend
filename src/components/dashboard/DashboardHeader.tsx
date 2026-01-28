import { Bell, Search, User, ChevronDown, Building2, LogIn, LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProject } from '@/contexts/ProjectContext';

interface DashboardHeaderProps {
  currentPage: string;
}

export function DashboardHeader({ currentPage }: DashboardHeaderProps) {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { projects, isLoading: projectsLoading, selectedProject, setSelectedProject } = useProject();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <header className="h-16 bg-card border-b border-border px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Building2 className="w-6 h-6 text-primary" />
          <h1 className="text-lg font-semibold text-foreground">{currentPage}</h1>
        </div>

        {/* Project Filter - Only show when authenticated */}
        {isAuthenticated && (
          <div className="flex items-center gap-2 ml-6">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-2 min-w-[160px]">
                  <Building2 className="w-3.5 h-3.5" />
                  {projectsLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <span className="truncate max-w-[120px]">{selectedProject.name}</span>
                  )}
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56 bg-popover">
                <DropdownMenuLabel>Filter by Project</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {projects.map((project) => (
                  <DropdownMenuItem
                    key={project.id ?? 'all'}
                    onClick={() => setSelectedProject(project)}
                    className={selectedProject.id === project.id ? 'bg-accent' : ''}
                  >
                    {project.name}
                  </DropdownMenuItem>
                ))}
                {projects.length === 1 && !projectsLoading && (
                  <DropdownMenuItem disabled className="text-muted-foreground">
                    No projects available
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Search - Only show when authenticated */}
        {isAuthenticated && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              className="w-64 h-8 pl-9 text-sm"
            />
          </div>
        )}

        {/* Notifications - Only show when authenticated */}
        {isAuthenticated && (
          <Button variant="ghost" size="icon" className="relative h-8 w-8">
            <Bell className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive rounded-full text-[10px] font-bold text-destructive-foreground flex items-center justify-center">
              5
            </span>
          </Button>
        )}

        {/* User Menu / Login Button */}
        {isAuthenticated && user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-primary">
                <User className="w-4 h-4 text-primary-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-popover">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{user.username || '-'}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {user.role || (user.is_staff ? 'Admin' : 'User')}
                    {user.org_code && ` • ${user.org_code}`}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile Settings</DropdownMenuItem>
              <DropdownMenuItem>Preferences</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button variant="default" size="sm" onClick={handleLogin} className="h-8 gap-2">
            <LogIn className="w-4 h-4" />
            Login
          </Button>
        )}
      </div>
    </header>
  );
}