from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field

TBC_SENTINEL = 'To be confirmed'

RequirementCategory = Literal['confirmed', 'unclear', 'contradiction', 'out_of_scope']
PriorityLevel = Literal['low', 'medium', 'high', 'critical']
RiskSeverity = Literal['low', 'medium', 'high', 'critical']
RiskCategory = Literal[
    'ambiguity', 'contradiction', 'missing_info', 'timeline', 'budget', 'dependency'
]
ProjectStatus = Literal[
    'draft',
    'analyzed',
    'in_review',
    'clarification_pending',
    'ready_for_export',
    'exported',
]
SourceChannel = Literal['email', 'chat', 'meeting_notes', 'rfp', 'other']
ClarificationTone = Literal['concise', 'collaborative', 'formal']
ClarificationStatus = Literal['open', 'sent', 'answered']
ExportFormat = Literal['pdf', 'markdown', 'json']


# ---------- Core Epistemic Primitives ----------

class SourceSpan(BaseModel):
    quote: str
    start_index: int = Field(ge=0)
    end_index: int = Field(ge=0)


class RequirementItem(BaseModel):
    id: str
    category: RequirementCategory
    title: str
    description: str
    priority: PriorityLevel = 'medium'
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    source_span: SourceSpan | None = None
    conflicting_span: SourceSpan | None = None
    verified: bool = False
    is_manual: bool = False
    resolution_note: str | None = None
    tags: list[str] = Field(default_factory=list)


class ScopeRisk(BaseModel):
    id: str
    title: str
    description: str
    severity: RiskSeverity
    category: RiskCategory
    source_span: SourceSpan | None = None
    mitigation: str | None = None


class ClarificationQuestion(BaseModel):
    id: str
    question: str
    reason: str
    related_item_id: str | None = None
    priority: PriorityLevel = 'medium'
    status: ClarificationStatus = 'open'
    client_answer: str | None = None


class DeliverableItem(BaseModel):
    id: str
    title: str
    owner: str = TBC_SENTINEL
    due_date: str = TBC_SENTINEL
    acceptance_criteria: str = TBC_SENTINEL
    completed: bool = False
    source_span: SourceSpan | None = None


class ProjectOverviewFields(BaseModel):
    project_name: str = 'Untitled Project Brief'
    client_name: str = TBC_SENTINEL
    objective: str = TBC_SENTINEL
    target_audience: str = TBC_SENTINEL
    deadline: str = TBC_SENTINEL
    budget: str = TBC_SENTINEL
    page_count: str = TBC_SENTINEL
    content_owner: str = TBC_SENTINEL
    definition_of_done: str = TBC_SENTINEL
    technical_stack: str = TBC_SENTINEL


class PipelineStageMetric(BaseModel):
    id: str
    label: str
    status: Literal['idle', 'running', 'complete', 'error']
    duration_ms: int | None = None
    detail: str | None = None


class AnalysisSummary(BaseModel):
    total_items: int
    confirmed_count: int
    unclear_count: int
    contradiction_count: int
    out_of_scope_count: int
    tbc_fields_count: int
    open_questions_count: int
    risk_count: int
    readiness_score: int = Field(ge=0, le=100)
    analyzed_at: str
    model_trace_id: str | None = None
    pipeline_stages: list[PipelineStageMetric] = Field(default_factory=list)


class ProjectBrief(BaseModel):
    overview: ProjectOverviewFields
    requirements: list[RequirementItem] = Field(default_factory=list)
    risks: list[ScopeRisk] = Field(default_factory=list)
    deliverables: list[DeliverableItem] = Field(default_factory=list)
    clarification_questions: list[ClarificationQuestion] = Field(default_factory=list)
    final_summary_markdown: str = ''
    explicit_exclusions_found: bool = False


class ProjectRecord(BaseModel):
    id: str
    workspace_id: str
    title: str
    client_name: str
    status: ProjectStatus
    source_channel: SourceChannel
    raw_request: str
    readiness_score: int = Field(ge=0, le=100)
    revision: int = Field(ge=1)
    brief: ProjectBrief
    summary: AnalysisSummary | None = None
    created_at: str
    updated_at: str
    exported_at: str | None = None


class ProjectListItem(BaseModel):
    id: str
    title: str
    client_name: str
    status: ProjectStatus
    source_channel: SourceChannel
    readiness_score: int
    confirmed_count: int
    unclear_count: int
    contradiction_count: int
    out_of_scope_count: int
    tbc_fields_count: int
    deadline: str
    revision: int
    updated_at: str
    exported_at: str | None = None


class DashboardMetrics(BaseModel):
    total_projects: int
    avg_readiness_score: float
    active_unclear_items: int
    open_contradictions: int
    exported_briefs: int
    total_tbc_fields: int


# ---------- Strict LLM Structured Extraction Schema (Layer 4 & 5) ----------

class LLMExtractedRequirement(BaseModel):
    category: RequirementCategory
    title: str = Field(max_length=140)
    description: str = Field(max_length=600)
    priority: PriorityLevel = 'medium'
    quote: str = Field(description='EXACT verbatim substring copied from raw client request.')
    conflicting_quote: str | None = Field(
        default=None,
        description='For contradictions only: second EXACT verbatim substring from raw client request.',
    )
    confidence: float = Field(default=0.8, ge=0.0, le=1.0)


class LLMExtractedOverview(BaseModel):
    project_name: str | None = None
    client_name: str | None = None
    objective: str | None = None
    target_audience: str | None = None
    deadline: str | None = None
    budget: str | None = None
    page_count: str | None = None
    content_owner: str | None = None
    definition_of_done: str | None = None
    technical_stack: str | None = None


class LLMExtractionPayload(BaseModel):
    overview: LLMExtractedOverview = Field(default_factory=LLMExtractedOverview)
    requirements: list[LLMExtractedRequirement] = Field(default_factory=list)


# ---------- API Request & Response Contracts ----------

class AnalyzeRequestPayload(BaseModel):
    project_id: str | None = None
    title: str | None = None
    client_name: str | None = None
    source_channel: SourceChannel = 'email'
    raw_request: str = Field(min_length=20, max_length=60_000)


class ReanalyzeRequestPayload(BaseModel):
    raw_request: str = Field(min_length=20, max_length=60_000)


class AnalyzeResponsePayload(BaseModel):
    project: ProjectRecord
    summary: AnalysisSummary


class UpdateBriefPayload(BaseModel):
    overview: dict[str, str] | None = None
    requirements: list[RequirementItem] | None = None
    deliverables: list[DeliverableItem] | None = None
    clarification_questions: list[ClarificationQuestion] | None = None
    final_summary_markdown: str | None = None
    status: ProjectStatus | None = None


class ClarificationDraftRequest(BaseModel):
    tone: ClarificationTone = 'collaborative'
    question_ids: list[str] = Field(default_factory=list)
    recipient_name: str | None = None
    include_tbc_fields: bool = True


class ClarificationDraftResponse(BaseModel):
    subject: str
    body: str
    tone: ClarificationTone
    included_questions: int


class WhatIfAdjustments(BaseModel):
    target_deadline: str | None = None
    target_budget: str | None = None
    added_scope: str | None = None
    removed_scope: str | None = None


class WhatIfSimulationRequest(BaseModel):
    scenario_prompt: str = Field(min_length=5, max_length=2000)
    adjustments: WhatIfAdjustments | None = None


class RiskImpact(BaseModel):
    area: str
    severity: RiskSeverity
    explanation: str


class WhatIfSimulationResponse(BaseModel):
    scenario_title: str
    readiness_delta: int
    projected_readiness: int = Field(ge=0, le=100)
    risk_impacts: list[RiskImpact] = Field(default_factory=list)
    schedule_impact: str
    budget_impact: str
    recommended_actions: list[str] = Field(default_factory=list)
    epistemic_note: str


class ExportRecord(BaseModel):
    id: str
    project_id: str
    project_title: str
    revision: int
    format: ExportFormat
    readiness_score: int
    exported_at: str
    file_name: str
    download_url: str | None = None
