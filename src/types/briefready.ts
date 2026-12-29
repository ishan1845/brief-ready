/**
 * BriefReady — Domain & API Type Definitions
 * Enforces strict epistemic anchoring (verbatim quote + character span)
 * and explicit "To be confirmed" handling for unknown brief fields.
 */

export const TBC_SENTINEL = 'To be confirmed' as const;

export type RequirementCategory =
  | 'confirmed'
  | 'unclear'
  | 'contradiction'
  | 'out_of_scope';

export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

export type RiskSeverity = 'low' | 'medium' | 'high' | 'critical';

export type ProjectStatus =
  | 'draft'
  | 'analyzed'
  | 'in_review'
  | 'clarification_pending'
  | 'ready_for_export'
  | 'exported';

export type ClarificationTone = 'concise' | 'collaborative' | 'formal';

export interface SourceSpan {
  quote: string;
  start_index: number;
  end_index: number;
}

export interface RequirementItem {
  id: string;
  category: RequirementCategory;
  title: string;
  description: string;
  priority: PriorityLevel;
  confidence?: number;
  /** Required for confirmed & unclear items extracted from client request */
  source_span: SourceSpan | null;
  /** For contradictions, optional conflicting secondary quote */
  conflicting_span?: SourceSpan | null;
  /** Human verification flag */
  verified?: boolean;
  /** Indicates if manually added by the user (e.g., manual exclusion) */
  is_manual?: boolean;
  /** Resolution notes when edited or clarified */
  resolution_note?: string;
  /** Linked risk IDs if any */
  tags?: string[];
}

export interface ScopeRisk {
  id: string;
  title: string;
  description: string;
  severity: RiskSeverity;
  category: 'ambiguity' | 'contradiction' | 'missing_info' | 'timeline' | 'budget' | 'dependency';
  source_span?: SourceSpan | null;
  mitigation?: string;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  reason: string;
  related_item_id?: string | null;
  priority: PriorityLevel;
  status: 'open' | 'sent' | 'answered';
  client_answer?: string | null;
}

export interface DeliverableItem {
  id: string;
  title: string;
  owner: string; // "To be confirmed" if unresolved
  due_date: string; // "To be confirmed" if unresolved
  acceptance_criteria: string; // "To be confirmed" if unresolved
  completed: boolean;
  source_span?: SourceSpan | null;
}

export interface ProjectOverviewFields {
  project_name: string;
  client_name: string;
  objective: string;
  target_audience: string;
  deadline: string; // Defaults to "To be confirmed"
  budget: string; // Defaults to "To be confirmed"
  page_count: string; // Defaults to "To be confirmed"
  content_owner: string; // Defaults to "To be confirmed"
  definition_of_done: string; // Defaults to "To be confirmed"
  technical_stack: string; // Defaults to "To be confirmed"
}

export interface PipelineStageMetric {
  id: string;
  label: string;
  status: 'idle' | 'running' | 'complete' | 'error';
  duration_ms?: number;
  detail?: string;
}

export interface AnalysisSummary {
  total_items: number;
  confirmed_count: number;
  unclear_count: number;
  contradiction_count: number;
  out_of_scope_count: number;
  tbc_fields_count: number;
  open_questions_count: number;
  risk_count: number;
  readiness_score: number; // 0..100
  analyzed_at: string;
  model_trace_id?: string;
  pipeline_stages?: PipelineStageMetric[];
}

export interface ProjectBrief {
  overview: ProjectOverviewFields;
  requirements: RequirementItem[];
  risks: ScopeRisk[];
  deliverables: DeliverableItem[];
  clarification_questions: ClarificationQuestion[];
  final_summary_markdown: string;
  /** Out-of-scope policy flag */
  explicit_exclusions_found: boolean;
}

export interface ProjectRecord {
  id: string;
  workspace_id: string;
  title: string;
  client_name: string;
  status: ProjectStatus;
  source_channel: 'email' | 'chat' | 'meeting_notes' | 'rfp' | 'other';
  raw_request: string;
  readiness_score: number;
  revision: number;
  brief: ProjectBrief;
  summary: AnalysisSummary | null;
  created_at: string;
  updated_at: string;
  exported_at?: string | null;
}

export interface ProjectListItem {
  id: string;
  title: string;
  client_name: string;
  status: ProjectStatus;
  source_channel: ProjectRecord['source_channel'];
  readiness_score: number;
  confirmed_count: number;
  unclear_count: number;
  contradiction_count: number;
  out_of_scope_count: number;
  tbc_fields_count: number;
  deadline: string;
  revision: number;
  updated_at: string;
  exported_at?: string | null;
}

export interface DashboardMetrics {
  total_projects: number;
  avg_readiness_score: number;
  active_unclear_items: number;
  open_contradictions: number;
  exported_briefs: number;
  total_tbc_fields: number;
}

export interface AnalyzeRequestPayload {
  project_id?: string;
  title?: string;
  client_name?: string;
  source_channel: ProjectRecord['source_channel'];
  raw_request: string;
}

export interface AnalyzeResponsePayload {
  project: ProjectRecord;
  summary: AnalysisSummary;
}

export interface UpdateBriefPayload {
  overview?: Partial<ProjectOverviewFields>;
  requirements?: RequirementItem[];
  deliverables?: DeliverableItem[];
  clarification_questions?: ClarificationQuestion[];
  final_summary_markdown?: string;
  status?: ProjectStatus;
}

export interface ClarificationDraftRequest {
  tone: ClarificationTone;
  question_ids: string[];
  recipient_name?: string;
  include_tbc_fields?: boolean;
}

export interface ClarificationDraftResponse {
  subject: string;
  body: string;
  tone: ClarificationTone;
  included_questions: number;
}

export interface WhatIfSimulationRequest {
  scenario_prompt: string;
  adjustments?: {
    target_deadline?: string;
    target_budget?: string;
    added_scope?: string;
    removed_scope?: string;
  };
}

export interface WhatIfSimulationResponse {
  scenario_title: string;
  readiness_delta: number;
  projected_readiness: number;
  risk_impacts: Array<{
    area: string;
    severity: RiskSeverity;
    explanation: string;
  }>;
  schedule_impact: string;
  budget_impact: string;
  recommended_actions: string[];
  epistemic_note: string;
}

export interface ExportRecord {
  id: string;
  project_id: string;
  project_title: string;
  revision: number;
  format: 'pdf' | 'markdown' | 'json';
  readiness_score: number;
  exported_at: string;
  file_name: string;
  download_url?: string | null;
}

export interface ApiErrorShape {
  status: number;
  message: string;
  detail?: string;
  code?: string;
  isNetworkError?: boolean;
}
