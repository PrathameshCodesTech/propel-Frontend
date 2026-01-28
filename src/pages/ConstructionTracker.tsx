import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ProgressBar } from '@/components/dashboard/ProgressBar';
import { DelayPenaltyCard } from '@/components/dashboard/DelayPenaltyCard';
import { AIDelayPrediction } from '@/components/dashboard/AIDelayPrediction';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HardHat, Calendar, AlertTriangle, CheckCircle2, Clock, User, Loader2 } from 'lucide-react';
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
import { fetchConstruction } from '@/lib/api';
import type { ConstructionTrackerResponse } from '@/types/api';
import { formatCurrency } from '@/data/mockData';

export default function ConstructionTracker() {
  const [selectedProject, setSelectedProject] = useState<string>('');

  // Fetch construction data
  const { data, isLoading, error } = useQuery<ConstructionTrackerResponse>({
    queryKey: ['construction', selectedProject],
    queryFn: () => fetchConstruction(selectedProject ? { project_id: selectedProject } : undefined),
  });

  // Set initial project when data loads
  useEffect(() => {
    if (data?.projects_list?.length && !selectedProject) {
      setSelectedProject(data.projects_list[0].id.toString());
    }
  }, [data, selectedProject]);

  if (isLoading) {
    return (
      <DashboardLayout currentPage="Construction & Site Tracker">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading construction data...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout currentPage="Construction & Site Tracker">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-destructive font-medium">Failed to load construction data</p>
            <p className="text-sm text-muted-foreground mt-1">
              {error instanceof Error ? error.message : 'Unknown error'}
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const {
    projects_list,
    project_summary,
    daily_progress,
    contractor_performance,
    milestones,
    delay_penalties,
    delay_penalty_summary,
    ai_predictions,
    ai_prediction_summary,
    delay_analysis,
  } = data!;

  return (
    <DashboardLayout currentPage="Construction & Site Tracker">
      <div className="space-y-6 animate-fade-in">
        {/* Project Tabs */}
        <Tabs value={selectedProject} onValueChange={setSelectedProject}>
          <TabsList className="bg-muted p-1">
            {projects_list.map((p) => (
              <TabsTrigger
                key={p.id}
                value={p.id.toString()}
                className="data-[state=active]:bg-card data-[state=active]:shadow-sm"
              >
                {p.short_name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Project Summary */}
        {project_summary && (
          <div className="grid grid-cols-4 gap-4">
            <div className="dashboard-section">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <HardHat className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{project_summary.actual_progress}%</p>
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
                  <p className="text-3xl font-bold">{project_summary.planned_progress}%</p>
                  <p className="text-sm text-muted-foreground">Planned Progress</p>
                </div>
              </div>
            </div>
            <div className="dashboard-section">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  project_summary.is_behind
                    ? 'bg-kpi-negative/10'
                    : 'bg-kpi-positive/10'
                }`}>
                  <AlertTriangle className={`w-6 h-6 ${
                    project_summary.is_behind
                      ? 'text-kpi-negative'
                      : 'text-kpi-positive'
                  }`} />
                </div>
                <div>
                  <p className="text-3xl font-bold">
                    {Math.abs(project_summary.variance)}%
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {project_summary.is_behind ? 'Behind Schedule' : 'Ahead'}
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
                  <p className="text-lg font-bold">{project_summary.expected_completion}</p>
                  <p className="text-sm text-muted-foreground">Expected Completion</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Progress Chart & Contractor */}
        <div className="grid grid-cols-2 gap-6">
          <div className="dashboard-section">
            <h3 className="section-title">
              <HardHat className="w-5 h-5 text-primary" />
              Daily Progress (Last 30 Days)
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={daily_progress}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="planned" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="5 5" name="Planned" dot={false} />
                <Line type="monotone" dataKey="actual" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Actual" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="dashboard-section">
            <h3 className="section-title">
              <User className="w-5 h-5 text-primary" />
              Contractor Performance
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={contractor_performance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={100} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="score" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} name="Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Milestone Timeline */}
        <div className="dashboard-section">
          <h3 className="section-title">
            <Calendar className="w-5 h-5 text-primary" />
            Milestone Timeline
          </h3>
          <div className="space-y-3">
            {milestones.map((milestone) => (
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
                    <span>Planned: {milestone.planned_start} → {milestone.planned_end}</span>
                    {milestone.actual_start && (
                      <span>Actual: {milestone.actual_start} → {milestone.actual_end || 'In Progress'}</span>
                    )}
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={milestone.progress} showLabel={false} size="sm" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{milestone.contractor}</p>
                  {milestone.contractor_score > 0 && (
                    <p className="text-sm text-muted-foreground">Score: {milestone.contractor_score}/5</p>
                  )}
                </div>
              </div>
            ))}
            {milestones.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No milestones found for this project</p>
            )}
          </div>
        </div>

        {/* Delay Penalty & Escalation */}
        <DelayPenaltyCard
          penalties={delay_penalties}
          summary={delay_penalty_summary}
        />

        {/* AI Delay Prediction */}
        <AIDelayPrediction
          predictions={ai_predictions}
          summary={ai_prediction_summary}
        />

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
                {delay_analysis.map((item) => (
                  <tr key={item.id}>
                    <td className="font-medium">{item.milestone_name}</td>
                    <td>{item.project_name}</td>
                    <td className="text-muted-foreground">{item.planned_end}</td>
                    <td className="text-kpi-negative">{item.actual_end}</td>
                    <td>
                      <span className="metric-delta metric-delta-negative">+{item.delay_days} days</span>
                    </td>
                    <td>{item.contractor}</td>
                    <td className="text-muted-foreground">{item.reason}</td>
                  </tr>
                ))}
                {delay_analysis.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted-foreground py-4">
                      No delayed milestones found
                    </td>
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
