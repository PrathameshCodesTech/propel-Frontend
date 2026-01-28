import { createContext, useContext, useState, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchProjectComparison } from '@/lib/api';
import { useAuth } from './AuthContext';

export interface ProjectOption {
  id: number | null;
  name: string;
}

interface ProjectContextType {
  projects: ProjectOption[];
  isLoading: boolean;
  selectedProject: ProjectOption;
  setSelectedProject: (project: ProjectOption) => void;
}

const ALL_PROJECTS: ProjectOption = { id: null, name: 'All Projects' };

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [selectedProject, setSelectedProject] = useState<ProjectOption>(ALL_PROJECTS);

  // Fetch projects list only when authenticated
  const { data, isLoading } = useQuery({
    queryKey: ['projectsList'],
    queryFn: fetchProjectComparison,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Build projects list from API data
  const projects: ProjectOption[] = [
    ALL_PROJECTS,
    ...(data?.projects?.map((p) => ({
      id: p.project_id,
      name: p.name,
    })) || []),
  ];

  return (
    <ProjectContext.Provider
      value={{
        projects,
        isLoading,
        selectedProject,
        setSelectedProject,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}
