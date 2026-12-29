from __future__ import annotations

import uuid
from dataclasses import dataclass

from ..schemas.briefready import (
    AnalysisSummary,
    PipelineStageMetric,
    ProjectBrief,
    ProjectOverviewFields,
    RequirementItem,
    ScopeRisk,
    TBC_SENTINEL,
)
from .validator_engine import CRITICAL_OVERVIEW_FIELDS, is_tbc


@dataclass
class RiskComputation:
    risks: list[ScopeRisk]
    readiness_score: int
    tbc_fields_count: int


def build_risks(
    overview: ProjectOverviewFields,
    requirements: list[RequirementItem],
) -> list[ScopeRisk]:
    """Layer 7: Deterministic, evidence-linked Project Risk Radar."""
    risks: list[ScopeRisk] = []

    for req in requirements:
        if req.category == 'contradiction':
            risks.append(
                ScopeRisk(
                    id=f'risk_{uuid.uuid4().hex[:8]}',
                    title=req.title,
                    description=req.description,
                    severity='critical',
                    category='contradiction',
                    source_span=req.source_span,
                    mitigation='Resolve directly with decision-maker before locking fixed price or delivery dates.',
                )
            )
        elif req.category == 'unclear':
            risks.append(
                ScopeRisk(
                    id=f'risk_{uuid.uuid4().hex[:8]}',
                    title=f'Ambiguity: {req.title}',
                    description='Client wording contains tentative phrasing or open choices that risk silent scope creep.',
                    severity='high' if req.priority == 'high' else 'medium',
                    category='ambiguity',
                    source_span=req.source_span,
                    mitigation='Obtain explicit yes/no confirmation or measurable acceptance criteria.',
                )
            )

    tbc_risk_specs: list[tuple[str, str, str, str, str]] = [
        ('deadline', 'timeline', 'high', 'Missing Confirmed Deadline', 'No firm delivery or milestone date confirmed yet.'),
        ('budget', 'budget', 'high', 'Unconfirmed Budget Envelope', 'Budget is missing or pending procurement approval.'),
        ('content_owner', 'missing_info', 'medium', 'Undefined Content Owner', 'Owner for final copy, imagery, or legal approvals is unspecified.'),
        ('definition_of_done', 'missing_info', 'medium', 'Missing Definition of Done', 'Acceptance criteria defining Phase 1 completion are unstated.'),
    ]
    for field_key, category, severity, title, desc in tbc_risk_specs:
        if is_tbc(getattr(overview, field_key)):
            risks.append(
                ScopeRisk(
                    id=f'risk_{uuid.uuid4().hex[:8]}',
                    title=title,
                    description=desc,
                    severity=severity,  # type: ignore[arg-type]
                    category=category,  # type: ignore[arg-type]
                    source_span=None,
                    mitigation=f'Keep field explicitly marked "{TBC_SENTINEL}" until confirmed in writing.',
                )
            )

    return risks


def calculate_readiness(
    overview: ProjectOverviewFields,
    requirements: list[RequirementItem],
) -> tuple[int, int]:
    """Deterministic readiness score (0..100) weighted by overview completeness, confirmation ratio, and verbatim span coverage."""
    confirmed = [r for r in requirements if r.category == 'confirmed']
    unclear = [r for r in requirements if r.category == 'unclear']
    contradictions = [r for r in requirements if r.category == 'contradiction']

    tbc_count = sum(1 for key in CRITICAL_OVERVIEW_FIELDS if is_tbc(getattr(overview, key)))

    anchored = confirmed + unclear
    with_evidence = sum(1 for r in anchored if r.source_span and r.source_span.quote.strip())
    evidence_coverage = (with_evidence / len(anchored)) if anchored else 0.0

    total_eval = len(confirmed) + len(unclear) + len(contradictions)
    overview_score = ((len(CRITICAL_OVERVIEW_FIELDS) - tbc_count) / len(CRITICAL_OVERVIEW_FIELDS)) * 35.0
    req_score = (len(confirmed) / total_eval) * 45.0 if total_eval else 0.0
    evidence_score = evidence_coverage * 20.0
    penalty = len(contradictions) * 11.0 + len(unclear) * 2.5

    score = int(round(max(0.0, min(100.0, overview_score + req_score + evidence_score - penalty))))
    return score, tbc_count


def compute_summary(
    brief: ProjectBrief,
    analyzed_at: str,
    model_trace_id: str | None = None,
    pipeline_stages: list[PipelineStageMetric] | None = None,
) -> AnalysisSummary:
    confirmed = [r for r in brief.requirements if r.category == 'confirmed']
    unclear = [r for r in brief.requirements if r.category == 'unclear']
    contradictions = [r for r in brief.requirements if r.category == 'contradiction']
    out_of_scope = [r for r in brief.requirements if r.category == 'out_of_scope']
    open_questions = sum(1 for q in brief.clarification_questions if q.status != 'answered')

    readiness, tbc_count = calculate_readiness(brief.overview, brief.requirements)

    return AnalysisSummary(
        total_items=len(brief.requirements),
        confirmed_count=len(confirmed),
        unclear_count=len(unclear),
        contradiction_count=len(contradictions),
        out_of_scope_count=len(out_of_scope),
        tbc_fields_count=tbc_count,
        open_questions_count=open_questions,
        risk_count=len(brief.risks),
        readiness_score=readiness,
        analyzed_at=analyzed_at,
        model_trace_id=model_trace_id,
        pipeline_stages=pipeline_stages or [],
    )
