// TypeScript interfaces matching the backend API response structure

export interface KPITrend {
  value: number | null;
  label: string;
}

export interface KPIData {
  total_units: number;
  revenue_booked: number;
  revenue_collected: number;
  outstanding: number;
  avg_construction: number;
  customer_satisfaction: number;
  ring_alerts: number;
  stalled_projects: number;
  at_risk_projects: number;
  active_complaints: number;
  compliance_alerts: number;
  net_cashflow_mtd: number;
  sold_units: number;
  booked_units: number;
  blocked_units: number;
  unsold_units: number;
  on_track_projects: number;
  delayed_projects: number;
  trends: {
    total_units: KPITrend;
    revenue_booked: KPITrend;
    outstanding: KPITrend;
    customer_satisfaction: KPITrend;
    avg_construction: KPITrend;
  };
}

export interface DonutData {
  labels: string[];
  values: number[];
}

export interface RevenueTrendSeries {
  name: string;
  data: number[];
}

export interface RevenueTrendData {
  x: string[];
  series: RevenueTrendSeries[];
}

export interface CashPositionSeries {
  name: string;
  data: number[];
}

export interface CashPositionData {
  x: string[];
  series: CashPositionSeries[];
}

export interface ProjectStatusData {
  project_id: number;
  project_name: string;
  location: string;
  status: string; // Normalized: "on-track", "at-risk", "delayed", etc.
  units_sold: number;
  units_booked: number;
  units_blocked: number;
  total_units: number;
  construction_percent: number;
  planned_percent: number;
  revenue_booked: number;
  revenue_collected: number;
  outstanding: number;
}

export interface ExecutiveOverviewResponse {
  kpis: KPIData;
  donut: DonutData;
  revenue_trend: RevenueTrendData;
  cash_position: CashPositionData;
  projects_status: ProjectStatusData[];
}

export interface ProjectDetailResponse {
  project: {
    id: number;
    name: string;
    location: string;
    status: string;
    planned_start_date: string | null;
    expected_completion_date: string | null;
  };
  kpi: {
    total_units: number;
    units_sold: number;
    units_booked: number;
    units_blocked: number;
    construction_percent: number;
    planned_percent: number;
    revenue_booked: number;
    revenue_collected: number;
    outstanding: number;
  };
}

export interface ProjectComparisonData {
  project_id: number;
  name: string;
  location: string;
  status: string; // Normalized: "on-track", "at-risk", "delayed", etc.
  total_units: number;
  units_sold: number;
  units_booked: number;
  units_blocked: number;
  units_available: number;
  construction_percent: number;
  planned_percent: number;
  budget: number;
  cost_incurred: number;
  satisfaction_score: number;
  revenue_booked: number;
  revenue_collected: number;
  expected_completion_date: string | null;
  sales_velocity: number;
  velocity_trend: "up" | "down" | "stable";
}

export interface ProjectComparisonResponse {
  projects: ProjectComparisonData[];
}

export interface CRMKPIs {
  total_customers: number;
  walk_ins_mtd: number;
  walk_ins_trend: number | null;
  conversions_mtd: number;
  conversions_trend: number | null;
  cancelled: number;
  cancelled_trend: number | null;
  possession: number;
  possession_trend: number | null;
}

export interface CRMFunnel {
  walk_ins: number;
  applied: number;
  booked: number;
  possession: number;
  cancelled: number;
  total: number;
}

export interface CancellationReasonData {
  reason: string;
  count: number;
}

export interface CustomerData {
  id: string;
  name: string;
  email: string;
  phone: string;
  project_id: number | null;
  project_name: string;
  unit_number: string;
  unit_type: string;
  booking_status: "Walk-in" | "Applied" | "Booked" | "Possession" | "Cancelled";
  booking_value: number;
  amount_paid: number;
  outstanding_amount: number;
  sales_channel: string;
  satisfaction_score: number;
  walk_in_date: string | null;
}

export interface CRMCustomersResponse {
  kpis: CRMKPIs;
  funnel: CRMFunnel;
  cancellation_reasons: CancellationReasonData[];
  customers: CustomerData[];
  total_count: number;
  limit: number;
  offset: number;
}

export interface SalesKPIs {
  total_bookings_ytd: number;
  revenue_ytd: number;
  avg_ticket_size: number;
  conversion_rate: number;
  top_performer: {
    name: string;
    bookings: number;
    revenue: number;
  } | null;
  bookings_trend: number | null;
  revenue_trend: number | null;
}

export interface MonthlyTrendData {
  month: string; // Format: "YYYY-MM"
  bookings: number;
  revenue: number;
}

export interface ChannelDistributionData {
  channel: string;
  count: number;
}

export interface SalesTeamPerformanceData {
  employee_id: number;
  name: string;
  role: string;
  target: number;
  achieved: number;
  achievement_percentage: number;
  bookings: number;
  revenue: number;
}

export interface ProjectWiseSalesData {
  project_id: number;
  name: string;
  units_sold: number;
  units_booked: number;
  bookings: number;
  revenue: number;
}

export interface SalesPerformanceResponse {
  kpis: SalesKPIs;
  monthly_trend: MonthlyTrendData[];
  channel_distribution: ChannelDistributionData[];
  sales_team_performance: SalesTeamPerformanceData[];
  project_wise_sales: ProjectWiseSalesData[];
}

// Investor Dashboard API Types
export interface InvestorMetrics {
  portfolio_value: number;
  total_investment: number;
  current_roi: number;
  projected_irr: number | null;
  revenue_realization: number;
  completion_confidence: number;
}

export interface QuarterlyPerformanceData {
  quarter: string;
  revenue: number;
  target: number;
  realization: number;
}

export interface RealizationTimelineData {
  year: string;
  projected: number;
  realized: number;
}

export interface InvestorProjectData {
  project_id: number;
  name: string;
  location: string;
  status: string;
  total_units: number;
  units_sold: number;
  units_booked: number;
  construction_percent: number;
  revenue_booked: number;
  revenue_collected: number;
  cost_incurred: number;
  margin_percent: number;
  expected_completion_date: string | null;
}

export interface InvestorRiskSummaryData {
  category: string;
  level: string;
  projects: number;
  impact: string;
}

export interface InvestorHighlightData {
  type: string;
  title: string;
  description: string;
}

export interface InvestorDashboardResponse {
  organization_name: string;
  quarter_label: string;
  investor_metrics: InvestorMetrics;
  quarterly_performance: QuarterlyPerformanceData[];
  realization_timeline: RealizationTimelineData[];
  projects: InvestorProjectData[];
  risk_summary: InvestorRiskSummaryData[];
  highlights: InvestorHighlightData[];
}

// Marketing ROI API Types
export interface MarketingROIKPIs {
  total_spend_ytd: number;
  total_leads: number;
  total_bookings: number;
  cost_per_lead: number;
  cost_per_booking: number;
  avg_roi: number;
  spend_trend: number | null;
  leads_trend: number | null;
}

export interface MarketingCampaignData {
  campaign: string;
  campaign_code: string;
  channel: string;
  spend: number;
  leads: number;
  bookings: number;
  cost_per_lead: number;
  cost_per_booking: number;
  roi: number;
  status: string;
  start_date: string | null;
  end_date: string | null;
}

export interface ChannelSpendData {
  channel: string;
  spend: number;
}

export interface LocationDemandData {
  location: string;
  enquiries: number;
  bookings: number;
  demand_score: number;
}

export interface MarketingROIResponse {
  kpis: MarketingROIKPIs;
  campaigns: MarketingCampaignData[];
  channel_spend: ChannelSpendData[];
  location_demand: LocationDemandData[];
}

// Inventory API Types
export interface InventoryKPIs {
  total_unsold: number;
  total_unsold_value: number;
  avg_days_on_market: number;
  blocked_units: number;
  price_sensitivity: "High" | "Medium" | "Low";
  trends: {
    total_unsold: KPITrend;
    avg_days_on_market: KPITrend;
  };
}

export interface ProjectInventoryData {
  project_id: number;
  name: string;
  short_name: string;
  location: string;
  total_units: number;
  sold: number;
  booked: number;
  blocked: number;
  unsold: number;
  unsold_value: number;
  avg_price_per_unit: number;
}

export interface UnitTypeDistributionData {
  type: string;
  count: number;
  avg_price: number;
  color: string;
}

export interface PriceBandData {
  range: string;
  units: number;
  demand: "High" | "Medium" | "Low";
  action: string;
}

export interface InventoryAgingData {
  category: string;
  units: number;
}

export interface ProjectListItem {
  id: number;
  name: string;
}

export interface InventoryResponse {
  kpis: InventoryKPIs;
  projects_inventory: ProjectInventoryData[];
  unit_type_distribution: UnitTypeDistributionData[];
  price_bands: PriceBandData[];
  inventory_aging: InventoryAgingData[];
  units_over_90_days: number;
  projects_list: ProjectListItem[];
}

// Construction Tracker API Types
export interface ConstructionProjectListItem {
  id: number;
  name: string;
  short_name: string;
}

export interface ConstructionProjectSummary {
  project_id: number;
  name: string;
  location: string;
  actual_progress: number;
  planned_progress: number;
  variance: number;
  is_behind: boolean;
  expected_completion: string;
  expected_completion_date: string | null;
}

export interface DailyProgressData {
  day: number;
  date: string;
  planned: number;
  actual: number;
}

export interface ContractorPerformanceData {
  id: number;
  name: string;
  full_name: string;
  score: number;
  milestones: number;
}

export interface MilestoneData {
  id: number;
  name: string;
  status: "upcoming" | "in-progress" | "completed" | "delayed";
  planned_start: string | null;
  planned_end: string | null;
  actual_start: string | null;
  actual_end: string | null;
  progress: number;
  contractor: string;
  contractor_score: number;
}

export interface DelayPenaltyData {
  id: number;
  project_id: number;
  project_name: string;
  contractor: string;
  milestone: string;
  delay_days: number;
  penalty_rate: number;
  total_penalty: number;
  escalation_level: "None" | "Level 1" | "Level 2" | "Critical";
  escalation_date: string | null;
  status: "Pending" | "Applied" | "Partial" | "Waived" | "Disputed";
}

export interface DelayPenaltySummary {
  total_penalties: number;
  pending_recovery: number;
  critical_escalations: number;
  avg_delay_days: number;
}

export interface RiskFactor {
  factor: string;
  impact: "High" | "Medium" | "Low";
  score: number;
}

export interface AIDelayPredictionData {
  project_id: number;
  project_name: string;
  location: string;
  current_progress: number;
  predicted_delay: number;
  confidence_score: number;
  risk_factors: RiskFactor[];
  recommendations: string[];
  ai_insight: string;
  model_version: string;
}

export interface AIDelayPredictionSummary {
  high_risk_projects: number;
  avg_predicted_delay: number;
  avg_confidence: number;
  total_recommendations: number;
}

export interface DelayAnalysisData {
  id: number;
  milestone_name: string;
  project_id: number;
  project_name: string;
  planned_end: string | null;
  actual_end: string;
  delay_days: number;
  contractor: string;
  reason: string;
}

export interface ConstructionTrackerResponse {
  projects_list: ConstructionProjectListItem[];
  project_summary: ConstructionProjectSummary | null;
  daily_progress: DailyProgressData[];
  contractor_performance: ContractorPerformanceData[];
  milestones: MilestoneData[];
  delay_penalties: DelayPenaltyData[];
  delay_penalty_summary: DelayPenaltySummary;
  ai_predictions: AIDelayPredictionData[];
  ai_prediction_summary: AIDelayPredictionSummary;
  delay_analysis: DelayAnalysisData[];
}

// Finance & Cashflow API Types
export interface FinanceKPIs {
  revenue_booked_ytd: number;
  revenue_booked_trend: number | null;
  revenue_collected_ytd: number;
  revenue_collected_trend: number | null;
  total_receivables: number;
  overdue_90_percent: number;
  total_payables: number;
  net_cashflow_mtd: number;
  cashflow_trend: number | null;
  is_positive_cashflow: boolean;
}

export interface ReceivablesAgingData {
  category: string;
  amount: number;
  customers: number;
}

export interface ReceivablesDetailData {
  customer: string;
  project: string;
  amount: number;
  days_overdue: number;
  priority: "High" | "Medium" | "Low";
}

export interface PayablesAgingData {
  category: string;
  amount: number;
  vendors: number;
}

export interface PayablesDetailData {
  vendor: string;
  category: string;
  amount: number;
  due_date: string;
  status: string;
}

export interface MonthlyCashflowData {
  month: string;
  inflow: number;
  outflow: number;
  net: number;
}

export interface CashFlowForecastData {
  month: string;
  projected_inflow: number;
  projected_outflow: number;
  net_cashflow: number;
  cumulative_cash: number;
  confidence: "High" | "Medium" | "Low";
  risks: string[];
}

export interface CashFlowForecastSummary {
  total_inflow: number;
  total_outflow: number;
  avg_monthly_net: number;
  low_confidence_months: number;
}

export interface ProjectPnLData {
  project_id: number;
  name: string;
  full_name: string;
  revenue: number;
  cost: number;
  margin: number;
  status: "Healthy" | "At Risk" | "Loss";
}

export interface BudgetVsActualData {
  project_id: number;
  name: string;
  full_name: string;
  budget: number;
  actual: number;
  variance: number;
}

export interface MarginAlertData {
  type: string;
  title: string;
  value: string;
  description: string;
  severity: "high" | "medium" | "low";
}

export interface FinanceCashflowResponse {
  kpis: FinanceKPIs;
  receivables_aging: ReceivablesAgingData[];
  receivables_details: ReceivablesDetailData[];
  payables_aging: PayablesAgingData[];
  payables_details: PayablesDetailData[];
  monthly_cashflow: MonthlyCashflowData[];
  forecast: CashFlowForecastData[];
  forecast_summary: CashFlowForecastSummary;
  project_pnl: ProjectPnLData[];
  budget_vs_actual: BudgetVsActualData[];
  margin_alerts: MarginAlertData[];
}

// Customer Experience API Types
export interface CustomerExperienceKPIs {
  avg_satisfaction: number;
  avg_satisfaction_trend: number | null;
  open_complaints: number;
  open_complaints_trend: number | null;
  escalated_complaints: number;
  in_progress_complaints: number;
  resolved_complaints: number;
  total_complaints: number;
  resolution_rate: number;
  resolution_rate_trend: number | null;
  referral_bookings: number;
  referral_percent: number;
  referral_trend: number | null;
}

export interface ProjectSatisfactionData {
  name: string;
  full_name: string;
  score: number;
  customers: number;
}

export interface ComplaintStatusData {
  name: string;
  value: number;
  color: string;
}

export interface SatisfactionTrendData {
  month: string;
  score: number;
}

export interface ComplaintCategoryData {
  category: string;
  count: number;
}

export interface AtRiskCustomerData {
  id: string;
  name: string;
  project: string;
  unit: string;
  satisfaction_score: number;
  status: string;
  risk_level: "Critical" | "High" | "Medium";
}

export interface ReferralData {
  source: string;
  bookings: number;
  revenue: number;
}

export interface CustomerExperienceResponse {
  kpis: CustomerExperienceKPIs;
  project_satisfaction: ProjectSatisfactionData[];
  complaint_status: ComplaintStatusData[];
  satisfaction_trend: SatisfactionTrendData[];
  complaint_categories: ComplaintCategoryData[];
  at_risk_customers: AtRiskCustomerData[];
  referral_data: ReferralData[];
}

// People & Performance API Types
export interface PeoplePerformanceKPIs {
  total_employees: number;
  total_employees_trend: number | null;
  avg_achievement: number;
  avg_achievement_trend: number | null;
  top_performers: number;
  hiring_gaps: number;
  attrition_risk: number;
}

export interface DepartmentStatsData {
  name: string;
  employees: number;
  avg_achievement: number;
}

export interface SalesPerformanceData {
  id: number;
  name: string;
  role: string;
  target: number;
  achieved: number;
  achievement: number;
}

export interface HiringGapData {
  role: string;
  project: string;
  required: number;
  current: number;
  gap: number;
  impact: string;
}

export interface AttritionRiskData {
  name: string;
  role: string;
  department: string;
  risk: "Low" | "Medium" | "High";
  reason: string;
}

export interface PeoplePerformanceResponse {
  kpis: PeoplePerformanceKPIs;
  department_stats: DepartmentStatsData[];
  sales_performance: SalesPerformanceData[];
  hiring_gaps: HiringGapData[];
  attrition_risk: AttritionRiskData[];
}

// Legal & Compliance API Types
export interface LegalComplianceKPIs {
  active_cases: number;
  high_severity_cases: number;
  pending_cases: number;
  pending_cases_trend: number | null;
  compliance_score: number;
  compliance_score_trend: number | null;
  non_compliant: number;
  rera_compliant: number;
  total_projects: number;
}

export interface CaseTypeData {
  type: string;
  count: number;
}

export interface ComplianceStatusData {
  name: string;
  value: number;
  color: string;
}

export interface LegalCaseData {
  id: string;
  project_id: number;
  project_name: string;
  case_type: string;
  description: string;
  filing_date: string | null;
  severity: string;
  status: string;
}

export interface ComplianceByProjectData {
  name: string;
  full_name: string;
  total: number;
  compliant: number;
  pending: number;
  non_compliant: number;
  score: number;
}

export interface RERAStatusData {
  project: string;
  status: string;
  registration_number: string;
  valid_until: string;
}

export interface NonCompliantItemData {
  id: number;
  type: string;
  project_id: number;
  project_name: string;
  description: string;
  due_date: string;
}

export interface LegalComplianceResponse {
  kpis: LegalComplianceKPIs;
  case_types: CaseTypeData[];
  compliance_status: ComplianceStatusData[];
  legal_cases: LegalCaseData[];
  compliance_by_project: ComplianceByProjectData[];
  rera_status: RERAStatusData[];
  non_compliant_items: NonCompliantItemData[];
}

// AI Chat Types
export interface AIChatPlan {
  dataset: string;
  metrics: string[];
  dimensions: string[];
  filters: Record<string, any>;
  chart_type: 'bar' | 'line' | 'pie' | 'table' | 'answer';
  limit: number;
}

export interface AIChatChart {
  type: 'bar' | 'line' | 'pie';
  x: string;
  y: string;
  data: Array<Record<string, any>>;
}

export interface AIChatTable {
  columns: string[];
  rows: any[][];
}

export interface AIChatResponse {
  prompt: string;
  plan: AIChatPlan | null;
  answer: string;
  chart: AIChatChart | null;
  table: AIChatTable | null;
}
