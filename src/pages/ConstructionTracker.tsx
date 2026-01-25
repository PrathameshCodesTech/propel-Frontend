import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { projects, constructionMilestones } from '@/data/mockData';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HardHat, Calendar, AlertTriangle, CheckCircle2, Clock, User } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

export default function ConstructionTracker() {
  const [selectedProject, setSelectedProject] = useState('PRJ001');

  const projectMilestones = constructionMilestones.filter(m => m.projectId === selectedProject);
  const project = projects.find(p => p.id === selectedProject);

  // Daily progress simulation
  const dailyProgress = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    planned: Math.min(project?.plannedProgress || 0, (project?.plannedProgress || 0) * ((i + 1) / 30)),
    actual: Math.min(project?.constructionProgress || 0, (project?.constructionProgress || 0) * ((i + 1) / 30) * (0.9 + Math.random() * 0.2)),
  }));

  // Contractor performance
  const contractors = [...new Set(constructionMilestones.map(m => m.contractor))].filter(c => c !== 'TBD');
  const contractorPerformance = contractors.map(contractor => {
    const milestones = constructionMilestones.filter(m => m.contractor === contractor);
    const avgScore = milestones.reduce((sum, m) => sum + m.contractorScore, 0) / milestones.length;
    return {
      name: contractor.split(' ')[0],
      fullName: contractor,
      score: avgScore.toFixed(1),
      milestones: milestones.length,
    };
  }).slice(0, 8);

  // Delay analysis
  const delayedMilestones = constructionMilestones.filter(m => m.status === 'delayed' || (m.status === 'completed' && new Date(m.actualEnd!) > new Date(m.plannedEnd)));

  return (
    <DashboardLayout currentPage="Construction & Site Tracker">
      <div className="space-y-6 animate-fade-in">
        {/* Project Tabs */}
        <Tabs value={selectedProject} onValueChange={setSelectedProject}>
          <TabsList className="bg-muted p-1">
            {projects.map((p) => (
              <TabsTrigger
                key={p.id}
                value={p.id}
                className="data-[state=active]:bg-card data-[state=active]:shadow-sm"
              >
                {p.name.split(' ')[0]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Project Summary */}
        <div className="grid grid-cols-4 gap-4">
          <div className="dashboard-section">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <HardHat className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-3xl font-bold">{project?.constructionProgress}%</p>
                <p className="text-sm text-muted-foreground">Actual Progress</p>
              </div>
            </div>
          </div>
          <div className="dashboard-section">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-kpi-warning/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-kpi-warning" />
              </div>
              <div>
                <p className="text-3xl font-bold">{project?.plannedProgress}%</p>
                <p className="text-sm text-muted-foreground">Planned Progress</p>
              </div>
            </div>
          </div>
          <div className="dashboard-section">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                (project?.plannedProgress || 0) - (project?.constructionProgress || 0) > 5 
                  ? 'bg-kpi-negative/10' 
                  : 'bg-kpi-positive/10'
              }`}>
                <AlertTriangle className={`w-6 h-6 ${
                  (project?.plannedProgress || 0) - (project?.constructionProgress || 0) > 5 
                    ? 'text-kpi-negative' 
                    : 'text-kpi-positive'
                }`} />
              </div>
              <div>
                <p className="text-3xl font-bold">
                  {Math.abs((project?.plannedProgress || 0) - (project?.constructionProgress || 0))}%
                </p>
                <p className="text-sm text-muted-foreground">
                  {(project?.plannedProgress || 0) > (project?.constructionProgress || 0) ? 'Behind Schedule' : 'Ahead'}
                </p>
              </div>
            </div>
          </div>
          <div className="dashboard-section">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-chart-4" />
              </div>
              <div>
                <p className="text-lg font-bold">{project?.expectedCompletion}</p>
                <p className="text-sm text-muted-foreground">Expected Completion</p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Chart & Gantt */}
        <div className="grid grid-cols-2 gap-6">
          {/* Daily Progress */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <HardHat className="w-5 h-5 text-primary" />
              Daily Progress (Last 30 Days)
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dailyProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Line type="monotone" dataKey="planned" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="5 5" name="Planned" dot={false} />
                <Line type="monotone" dataKey="actual" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Actual" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Contractor Performance */}
          <div className="dashboard-section">
            <h3 className="section-title">
              <User className="w-5 h-5 text-primary" />
              Contractor Performance
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={contractorPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="score" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} name="Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Milestone Gantt Chart (Simplified) */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <Calendar className="w-5 h-5 text-primary" />
            Milestone Timeline
          </h3>
          <div className="space-y-3">
            {projectMilestones.map((milestone) => (
              <div key={milestone.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30">
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-card">
                  {milestone.status === 'completed' && <CheckCircle2 className="w-5 h-5 text-kpi-positive" />}
                  {milestone.status === 'in-progress' && <Clock className="w-5 h-5 text-kpi-warning" />}
                  {milestone.status === 'delayed' && <AlertTriangle className="w-5 h-5 text-kpi-negative" />}
                  {milestone.status === 'upcoming' && <Calendar className="w-5 h-5 text-muted-foreground" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{milestone.name}</span>
                    <StatusBadge status={milestone.status} size="sm" />
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Planned: {milestone.plannedStart} → {milestone.plannedEnd}</span>
                    {milestone.actualStart && (
                      <span>Actual: {milestone.actualStart} → {milestone.actualEnd || 'In Progress'}</span>
                    )}
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={milestone.progress} showLabel={false} size="sm" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{milestone.contractor}</p>
                  {milestone.contractorScore > 0 && (
                    <p className="text-sm text-muted-foreground">Score: {milestone.contractorScore}/5</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delay Analysis */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <AlertTriangle className="w-5 h-5 text-kpi-negative" />
            Delay Analysis & Impact
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Milestone</th>
                  <th>Project</th>
                  <th>Planned End</th>
                  <th>Actual/Expected</th>
                  <th>Delay (Days)</th>
                  <th>Contractor</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {delayedMilestones.map((milestone) => {
                  const project = projects.find(p => p.id === milestone.projectId);
                  const plannedDate = new Date(milestone.plannedEnd);
                  const actualDate = milestone.actualEnd ? new Date(milestone.actualEnd) : new Date();
                  const delayDays = Math.floor((actualDate.getTime() - plannedDate.getTime()) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <tr key={milestone.id}>
                      <td className="font-medium">{milestone.name}</td>
                      <td>{project?.name}</td>
                      <td className="text-muted-foreground">{milestone.plannedEnd}</td>
                      <td className="text-kpi-negative">{milestone.actualEnd || 'Ongoing'}</td>
                      <td>
                        <span className="metric-delta metric-delta-negative">
                          +{Math.max(0, delayDays)} days
                        </span>
                      </td>
                      <td>{milestone.contractor}</td>
                      <td className="text-muted-foreground">Material delay / Resource constraints</td>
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
