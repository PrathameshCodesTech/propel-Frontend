import { Brain, AlertTriangle, Clock, Zap } from 'lucide-react';
import { ProgressBar } from './ProgressBar';
import type { AIDelayPredictionData, AIDelayPredictionSummary } from '@/types/api';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';

interface AIDelayPredictionProps {
  predictions: AIDelayPredictionData[];
  summary: AIDelayPredictionSummary;
}

export function AIDelayPrediction({ predictions, summary }: AIDelayPredictionProps) {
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
          <p className="text-2xl font-bold text-kpi-negative">{summary.high_risk_projects}</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-warning/10 border border-kpi-warning/20">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-kpi-warning" />
            <span className="text-sm text-muted-foreground">Avg Predicted Delay</span>
          </div>
          <p className="text-2xl font-bold text-kpi-warning">{summary.avg_predicted_delay} days</p>
        </div>
        <div className="p-4 rounded-lg bg-chart-5/10 border border-chart-5/20">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-4 h-4 text-chart-5" />
            <span className="text-sm text-muted-foreground">Model Confidence</span>
          </div>
          <p className="text-2xl font-bold text-chart-5">{summary.avg_confidence}%</p>
        </div>
        <div className="p-4 rounded-lg bg-kpi-positive/10 border border-kpi-positive/20">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-kpi-positive" />
            <span className="text-sm text-muted-foreground">Recommendations</span>
          </div>
          <p className="text-2xl font-bold text-kpi-positive">{summary.total_recommendations}</p>
        </div>
      </div>

      {/* Predictions Grid */}
      {predictions.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {predictions.map((prediction) => {
            const radarData = prediction.risk_factors.map(rf => ({
              factor: rf.factor,
              score: rf.score,
              fullMark: 100,
            }));

            return (
              <div key={prediction.project_id} className="p-4 rounded-xl bg-muted/30 border border-border">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-lg">{prediction.project_name}</h4>
                    <p className="text-sm text-muted-foreground">{prediction.location}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${prediction.predicted_delay > 60 ? 'text-kpi-negative' : 'text-kpi-warning'}`}>
                      +{prediction.predicted_delay}d
                    </p>
                    <p className="text-xs text-muted-foreground">{prediction.confidence_score}% confidence</p>
                  </div>
                </div>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Current Progress</span>
                    <span className="font-medium">{prediction.current_progress}%</span>
                  </div>
                  <ProgressBar value={prediction.current_progress} showLabel={false} size="sm" />
                </div>

                {/* Risk Radar */}
                {radarData.length > 0 && (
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
                )}

                {/* AI Insight */}
                {prediction.ai_insight && (
                  <div className="p-3 rounded-lg bg-chart-5/10 border border-chart-5/20 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-4 h-4 text-chart-5" />
                      <span className="text-sm font-medium text-chart-5">AI Insight</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{prediction.ai_insight}</p>
                  </div>
                )}

                {/* Recommendations */}
                {prediction.recommendations.length > 0 && (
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
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          No AI predictions available yet
        </div>
      )}
    </div>
  );
}
