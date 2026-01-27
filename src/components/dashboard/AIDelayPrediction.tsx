import { Brain, AlertTriangle, Clock, TrendingUp, Zap, Activity } from 'lucide-react';
import { projects } from '@/data/mockData';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface DelayPrediction {
  projectId: string;
  projectName: string;
  currentProgress: number;
  predictedDelay: number;
  confidenceScore: number;
  riskFactors: {
    factor: string;
    impact: 'High' | 'Medium' | 'Low';
    score: number;
  }[];
  recommendations: string[];
  aiInsight: string;
}

export const delayPredictions: DelayPrediction[] = [
  {
    projectId: 'PRJ001',
    projectName: 'Skyline Heights',
    currentProgress: 78,
    predictedDelay: 45,
    confidenceScore: 87,
    riskFactors: [
      { factor: 'Weather', impact: 'Medium', score: 65 },
      { factor: 'Labor', impact: 'High', score: 82 },
      { factor: 'Material', impact: 'Medium', score: 58 },
      { factor: 'Contractor', impact: 'High', score: 75 },
      { factor: 'Regulatory', impact: 'Low', score: 35 },
    ],
    recommendations: [
      'Increase labor force by 15% for MEP work',
      'Pre-order finishing materials to avoid supply chain delays',
      'Schedule contractor review meetings bi-weekly',
    ],
    aiInsight: 'Based on historical patterns and current velocity, project is likely to experience 45 days delay primarily due to MEP installation bottleneck. Labor productivity has dropped 12% in the last month.',
  },
  {
    projectId: 'PRJ003',
    projectName: 'Urban Oasis',
    currentProgress: 45,
    predictedDelay: 85,
    confidenceScore: 92,
    riskFactors: [
      { factor: 'Weather', impact: 'High', score: 78 },
      { factor: 'Labor', impact: 'High', score: 88 },
      { factor: 'Material', impact: 'High', score: 72 },
      { factor: 'Contractor', impact: 'High', score: 85 },
      { factor: 'Regulatory', impact: 'Medium', score: 55 },
    ],
    recommendations: [
      'Consider contractor replacement for structural work',
      'Implement parallel workstreams to recover schedule',
      'Escalate material procurement to management',
      'Add night shifts for critical path activities',
    ],
    aiInsight: 'Critical: Multiple high-risk factors detected. Current trajectory shows 85 days delay with 92% confidence. Immediate intervention required on contractor performance and labor allocation.',
  },
  {
    projectId: 'PRJ005',
    projectName: 'Coastal Paradise',
    currentProgress: 35,
    predictedDelay: 62,
    confidenceScore: 78,
    riskFactors: [
      { factor: 'Weather', impact: 'High', score: 85 },
      { factor: 'Labor', impact: 'Medium', score: 62 },
      { factor: 'Material', impact: 'Medium', score: 55 },
      { factor: 'Contractor', impact: 'High', score: 72 },
      { factor: 'Regulatory', impact: 'High', score: 88 },
    ],
    recommendations: [
      'Expedite CRZ clearance resolution',
      'Plan construction schedule around monsoon season',
      'Engage backup contractors for structural work',
    ],
    aiInsight: 'Regulatory delays due to CRZ clearance are the primary concern. Weather patterns suggest monsoon will impact Q2-Q3 2025. Recommend accelerating current phase work.',
  },
];

export function AIDelayPrediction() {
  const highRiskProjects = delayPredictions.filter(p => p.predictedDelay > 60).length;
  const avgPredictedDelay = Math.round(delayPredictions.reduce((sum, p) => sum + p.predictedDelay, 0) / delayPredictions.length);
  const avgConfidence = Math.round(delayPredictions.reduce((sum, p) => sum + p.confidenceScore, 0) / delayPredictions.length);

  return (
    <div className="dashboard-section">
      <h3 className="section-title">
        <Brain className="w-5 h-5 text-chart-5" />
        AI-Powered Delay Prediction
        <span className="ml-2 px-2 py-0.5 bg-chart-5/20 text-chart-5 text-xs rounded-full font-medium">
          ML Model v2.1
        </span>
      </h3>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-lg bg-kpi-negative/10 border border-kpi-negative/20">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-kpi-negative" />
            <span className="text-sm text-muted-foreground">High Risk Projects</span>
          </div>
          <p className="text-2xl font-bold text-kpi-negative">{highRiskProjects}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-kpi-warning" />
            <span className="text-sm text-muted-foreground">Avg Predicted Delay</span>
          </div>
          <p className="text-2xl font-bold text-kpi-warning">{avgPredictedDelay} days</p>
        </div>
        <div className="p-4 rounded-lg bg-chart-5/10 border border-chart-5/20">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-4 h-4 text-chart-5" />
            <span className="text-sm text-muted-foreground">Model Confidence</span>
          </div>
          <p className="text-2xl font-bold text-chart-5">{avgConfidence}%</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-positive/10 border border-kpi-positive/20">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-kpi-positive" />
            <span className="text-sm text-muted-foreground">Recommendations</span>
          </div>
          <p className="text-2xl font-bold text-kpi-positive">
            {delayPredictions.reduce((sum, p) => sum + p.recommendations.length, 0)}
          </p>
        </div>
      </div>

      {/* Predictions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {delayPredictions.map((prediction) => {
          const project = projects.find(p => p.id === prediction.projectId);
          const radarData = prediction.riskFactors.map(rf => ({
            factor: rf.factor,
            score: rf.score,
            fullMark: 100,
          }));

          return (
            <div key={prediction.projectId} className="p-4 rounded-xl bg-muted/30 border border-border">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-lg">{prediction.projectName}</h4>
                  <p className="text-sm text-muted-foreground">{project?.location}</p>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bold ${prediction.predictedDelay > 60 ? 'text-kpi-negative' : 'text-kpi-warning'}`}>
                    +{prediction.predictedDelay}d
                  </p>
                  <p className="text-xs text-muted-foreground">{prediction.confidenceScore}% confidence</p>
                </div>
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Current Progress</span>
                  <span className="font-medium">{prediction.currentProgress}%</span>
                </div>
                <ProgressBar value={prediction.currentProgress} showLabel={false} size="sm" />
              </div>

              {/* Risk Radar */}
              <div className="h-40 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="factor" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                    <PolarRadiusAxis tick={{ fontSize: 8 }} domain={[0, 100]} />
                    <Radar
                      name="Risk Score"
                      dataKey="score"
                      stroke="hsl(var(--kpi-negative))"
                      fill="hsl(var(--kpi-negative))"
                      fillOpacity={0.3}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* AI Insight */}
              <div className="p-3 rounded-lg bg-chart-5/10 border border-chart-5/20 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="w-4 h-4 text-chart-5" />
                  <span className="text-sm font-medium text-chart-5">AI Insight</span>
                </div>
                <p className="text-sm text-muted-foreground">{prediction.aiInsight}</p>
              </div>

              {/* Recommendations */}
              <div>
                <p className="text-sm font-medium mb-2">Recommendations:</p>
                <ul className="space-y-1">
                  {prediction.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-kpi-positive mt-1">•</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
