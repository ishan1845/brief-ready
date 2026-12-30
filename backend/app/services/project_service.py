from __future__ import annotations

import re
import time
import uuid
from datetime import datetime, timezone

from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from ..models.project import ExportLogModel, ProjectModel
from ..schemas.briefready import (
    AnalyzeRequestPayload,
    AnalyzeResponsePayload,
    ClarificationDraftRequest,
    ClarificationDraftResponse,
    DashboardMetrics,
    ExportRecord,
    PipelineStageMetric,
    ProjectListItem,
    ProjectOverviewFields,
    ProjectRecord,
    UpdateBriefPayload,
    WhatIfSimulationRequest,
    WhatIfSimulationResponse,
)
from .brief_assembler import (
    assemble_brief,
    build_clarification_draft,
    render_brief_markdown,
    run_what_if_simulation,
)
from .llm_orchestrator import run_llm_extraction
from .pdf_exporter import generate_a4_brief_pdf
from .risk_engine import build_risks, compute_summary
from .sanitizer import sanitize_client_request
from .validator_engine import normalize_overview, normalize_tbc, validate_extraction


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')


def _slug(name: str) -> str:
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')[:64] or 'briefready-project'


def _orm_to_record(model: ProjectModel) -> ProjectRecord:
    return ProjectRecord.model_validate(
        {
            'id': model.id,
            'workspace_id': model.session_id,
            'title': model.title,
            'client_name': model.client_name,
            'status': model.status,
            'source_channel': model.source_channel,
            'raw_request': model.raw_request,
            'readiness_score': model.readiness_score,
            'revision': model.revision,
            'brief': model.brief_json,
            'summary': model.summary_json,
            'created_at': model.created_at,
            'updated_at': model.updated_at,
            'exported_at': model.exported_at,
        }
    )


def _record_to_list_item(project: ProjectRecord) -> ProjectListItem:
    summary = project.summary or compute_summary(project.brief, project.updated_at)
    return ProjectListItem(
        id=project.id,
        title=project.title,
        client_name=project.client_name,
        status=project.status,
        source_channel=project.source_channel,
        readiness_score=project.readiness_score,
        confirmed_count=summary.confirmed_count,
        unclear_count=summary.unclear_count,
        contradiction_count=summary.contradiction_count,
        out_of_scope_count=summary.out_of_scope_count,
        tbc_fields_count=summary.tbc_fields_count,
        deadline=normalize_tbc(project.brief.overview.deadline),
        revision=project.revision,
        updated_at=project.updated_at,
        exported_at=project.exported_at,
    )


def _execute_9_layer_pipeline(
    raw_request: str,
    title: str | None,
    client_name: str | None,
    source_channel: str,
):
    stages: list[PipelineStageMetric] = []

    # Layer 3: Input sanitization & prompt-injection isolation
    t0 = time.perf_counter()
    sanitized = sanitize_client_request(raw_request)
    stages.append(
        PipelineStageMetric(
            id='ingest',
            label='01 INGEST & SANITIZE',
            status='complete',
            duration_ms=max(1, int((time.perf_counter() - t0) * 1000)),
            detail=f'{len(sanitized.text)} chars · {sanitized.injection_flags} injection flags',
        )
    )

    # Layer 4 & 5: LLM / Deterministic Structured Extraction
    t1 = time.perf_counter()
    extraction_result = run_llm_extraction(
        raw_text=sanitized.text,
        llm_safe_text=sanitized.llm_safe_text,
        source_channel=source_channel,  # type: ignore[arg-type]
        provided_title=title,
        provided_client=client_name,
    )
    stages.append(
        PipelineStageMetric(
            id='extract',
            label='02 SPAN EXTRACTION',
            status='complete',
            duration_ms=max(1, int((time.perf_counter() - t1) * 1000)),
            detail=f'{len(extraction_result.payload.requirements)} raw items via {extraction_result.provider_used}',
        )
    )

    # Layer 6: Deterministic quote-span verifier & anti-hallucination guardrails
    t2 = time.perf_counter()
    report = validate_extraction(
        raw_request=sanitized.text,
        extraction=extraction_result.payload,
        provided_title=title,
        provided_client=client_name,
    )
    stages.append(
        PipelineStageMetric(
            id='verify',
            label='03 QUOTE VERIFIER',
            status='complete',
            duration_ms=max(1, int((time.perf_counter() - t2) * 1000)),
            detail=(
                f'dropped={report.dropped_hallucinations} '
                f'downgraded={report.downgraded_to_unclear} '
                f'rejected_oos={report.rejected_out_of_scope}'
            ),
        )
    )

    # Layer 7: Deterministic Project Risk Radar & Readiness calculation
    t3 = time.perf_counter()
    risks = build_risks(report.overview, report.requirements)
    stages.append(
        PipelineStageMetric(
            id='risk',
            label='04 RISK RADAR',
            status='complete',
            duration_ms=max(1, int((time.perf_counter() - t3) * 1000)),
            detail=f'{len(risks)} risks · {len(report.missing_fields)} TBC fields',
        )
    )

    # Layer 8: Safe ProjectBrief assembly
    t4 = time.perf_counter()
    brief = assemble_brief(report.overview, report.requirements, risks)
    now = _utc_now_iso()
    stages.append(
        PipelineStageMetric(
            id='brief',
            label='05 BRIEF ASSEMBLY',
            status='complete',
            duration_ms=max(1, int((time.perf_counter() - t4) * 1000)),
            detail=f'{len(brief.deliverables)} confirmed deliverables',
        )
    )

    summary = compute_summary(
        brief=brief,
        analyzed_at=now,
        model_trace_id=f'{extraction_result.trace_id}:{extraction_result.provider_used}',
        pipeline_stages=stages,
    )
    return sanitized.text, brief, summary, now


def analyze_and_create_project(
    db: Session,
    session_id: str,
    payload: AnalyzeRequestPayload,
) -> AnalyzeResponsePayload:
    clean_text, brief, summary, now = _execute_9_layer_pipeline(
        raw_request=payload.raw_request,
        title=payload.title,
        client_name=payload.client_name,
        source_channel=payload.source_channel,
    )
    project_id = payload.project_id or f'prj_{uuid.uuid4().hex[:12]}'
    if payload.project_id:
        conflict = db.scalar(select(ProjectModel).where(ProjectModel.id == payload.project_id))
        if conflict and conflict.session_id != session_id:
            project_id = f'prj_{uuid.uuid4().hex[:12]}'
    status = 'clarification_pending' if (summary.contradiction_count > 0 or summary.unclear_count > 0) else 'analyzed'
    brief.final_summary_markdown = render_brief_markdown(
        title=brief.overview.project_name,
        revision=1,
        status=status,
        readiness=summary.readiness_score,
        brief=brief,
    )

    model = ProjectModel(
        id=project_id,
        session_id=session_id,
        title=brief.overview.project_name,
        client_name=brief.overview.client_name,
        status=status,
        source_channel=payload.source_channel,
        raw_request=clean_text,
        readiness_score=summary.readiness_score,
        revision=1,
        brief_json=brief.model_dump(),
        summary_json=summary.model_dump(),
        created_at=now,
        updated_at=now,
        exported_at=None,
    )
    persisted = db.merge(model)
    db.commit()
    db.refresh(persisted)
    return AnalyzeResponsePayload(project=_orm_to_record(persisted), summary=summary)


def reanalyze_existing_project(
    db: Session,
    session_id: str,
    project_id: str,
    raw_request: str,
) -> AnalyzeResponsePayload | None:
    model = db.scalar(
        select(ProjectModel).where(ProjectModel.session_id == session_id, ProjectModel.id == project_id)
    )
    if not model:
        return None

    clean_text, brief, summary, now = _execute_9_layer_pipeline(
        raw_request=raw_request,
        title=model.title,
        client_name=model.client_name,
        source_channel=model.source_channel,
    )
    next_rev = model.revision + 1
    next_status = 'clarification_pending' if (summary.contradiction_count > 0 or summary.unclear_count > 0) else 'in_review'
    brief.final_summary_markdown = render_brief_markdown(
        title=brief.overview.project_name,
        revision=next_rev,
        status=next_status,
        readiness=summary.readiness_score,
        brief=brief,
    )

    model.title = brief.overview.project_name
    model.client_name = brief.overview.client_name
    model.raw_request = clean_text
    model.status = next_status
    model.readiness_score = summary.readiness_score
    model.revision = next_rev
    model.brief_json = brief.model_dump()
    model.summary_json = summary.model_dump()
    model.updated_at = now
    db.commit()
    db.refresh(model)
    return AnalyzeResponsePayload(project=_orm_to_record(model), summary=summary)


def list_workspace_projects(
    db: Session,
    session_id: str,
    search: str | None = None,
    status: str | None = None,
    sort: str | None = 'updated_desc',
) -> list[ProjectListItem]:
    stmt = select(ProjectModel).where(ProjectModel.session_id == session_id)
    if status and status != 'all':
        stmt = stmt.where(ProjectModel.status == status)

    if sort == 'readiness_desc':
        stmt = stmt.order_by(desc(ProjectModel.readiness_score), desc(ProjectModel.updated_at))
    elif sort == 'readiness_asc':
        stmt = stmt.order_by(ProjectModel.readiness_score.asc(), desc(ProjectModel.updated_at))
    else:
        stmt = stmt.order_by(desc(ProjectModel.updated_at))

    models = db.scalars(stmt).all()
    if search and search.strip():
        needle = search.strip().lower()
        models = [
            m
            for m in models
            if needle in m.title.lower() or needle in m.client_name.lower() or needle in m.raw_request.lower()
        ]
    return [_record_to_list_item(_orm_to_record(m)) for m in models]


def get_workspace_project(db: Session, session_id: str, project_id: str) -> ProjectRecord | None:
    model = db.scalar(
        select(ProjectModel).where(ProjectModel.session_id == session_id, ProjectModel.id == project_id)
    )
    return _orm_to_record(model) if model else None


def delete_workspace_project(db: Session, session_id: str, project_id: str) -> bool:
    model = db.scalar(
        select(ProjectModel).where(ProjectModel.session_id == session_id, ProjectModel.id == project_id)
    )
    if not model:
        return False
    db.delete(model)
    db.commit()
    return True


def sync_project_snapshot(
    db: Session,
    session_id: str,
    record: ProjectRecord,
) -> ProjectRecord | None:
    """
    Re-hydrates a genuine previously-saved ProjectRecord into an ephemeral
    serverless container (e.g. Vercel /tmp SQLite cold start). Never allows
    overwriting a project owned by a different X-Session-Id.
    """
    existing = db.scalar(select(ProjectModel).where(ProjectModel.id == record.id))
    if existing and existing.session_id != session_id:
        return None
    if existing:
        return _orm_to_record(existing)

    model = ProjectModel(
        id=record.id,
        session_id=session_id,
        title=record.title,
        client_name=record.client_name,
        status=record.status,
        source_channel=record.source_channel,
        raw_request=record.raw_request,
        readiness_score=record.readiness_score,
        revision=record.revision,
        brief_json=record.brief.model_dump(),
        summary_json=record.summary.model_dump() if record.summary else None,
        created_at=record.created_at,
        updated_at=record.updated_at,
        exported_at=record.exported_at,
    )
    db.add(model)
    db.commit()
    db.refresh(model)
    return _orm_to_record(model)


def patch_project_brief(
    db: Session,
    session_id: str,
    project_id: str,
    payload: UpdateBriefPayload,
) -> ProjectRecord | None:
    model = db.scalar(
        select(ProjectModel).where(ProjectModel.session_id == session_id, ProjectModel.id == project_id)
    )
    if not model:
        return None

    existing = _orm_to_record(model)
    brief = existing.brief.model_copy(deep=True)
    title = existing.title
    client_name = existing.client_name

    if payload.overview is not None:
        merged = {**brief.overview.model_dump(), **payload.overview}
        brief.overview = normalize_overview(ProjectOverviewFields.model_validate(merged))
        title = brief.overview.project_name
        client_name = brief.overview.client_name

    if payload.requirements is not None:
        brief.requirements = payload.requirements
        brief.explicit_exclusions_found = any(r.category == 'out_of_scope' for r in brief.requirements)

    if payload.deliverables is not None:
        brief.deliverables = payload.deliverables

    if payload.clarification_questions is not None:
        brief.clarification_questions = payload.clarification_questions

    # Recompute deterministic Risk Radar & Readiness on every PATCH
    brief.risks = build_risks(brief.overview, brief.requirements)
    now = _utc_now_iso()
    prev_trace = existing.summary.model_trace_id if existing.summary else None
    prev_stages = existing.summary.pipeline_stages if existing.summary else []
    summary = compute_summary(brief, now, model_trace_id=prev_trace, pipeline_stages=prev_stages)

    next_rev = existing.revision + 1
    next_status = payload.status or (
        'ready_for_export'
        if summary.readiness_score >= 70 and summary.contradiction_count == 0
        else 'in_review'
    )

    brief.final_summary_markdown = (
        payload.final_summary_markdown
        if payload.final_summary_markdown is not None
        else render_brief_markdown(title, next_rev, next_status, summary.readiness_score, brief)
    )

    model.title = title
    model.client_name = client_name
    model.status = next_status
    model.readiness_score = summary.readiness_score
    model.revision = next_rev
    model.brief_json = brief.model_dump()
    model.summary_json = summary.model_dump()
    model.updated_at = now
    db.commit()
    db.refresh(model)
    return _orm_to_record(model)


def get_dashboard_metrics(db: Session, session_id: str) -> DashboardMetrics:
    models = db.scalars(select(ProjectModel).where(ProjectModel.session_id == session_id)).all()
    if not models:
        return DashboardMetrics(
            total_projects=0,
            avg_readiness_score=0.0,
            active_unclear_items=0,
            open_contradictions=0,
            exported_briefs=0,
            total_tbc_fields=0,
        )

    unclear = 0
    contradictions = 0
    tbc_fields = 0
    exported = 0
    total_score = 0

    for m in models:
        rec = _orm_to_record(m)
        s = rec.summary or compute_summary(rec.brief, rec.updated_at)
        total_score += rec.readiness_score
        unclear += s.unclear_count
        contradictions += s.contradiction_count
        tbc_fields += s.tbc_fields_count
        if rec.status == 'exported' or rec.exported_at:
            exported += 1

    return DashboardMetrics(
        total_projects=len(models),
        avg_readiness_score=round(total_score / len(models), 1),
        active_unclear_items=unclear,
        open_contradictions=contradictions,
        exported_briefs=exported,
        total_tbc_fields=tbc_fields,
    )


def draft_project_clarification(
    db: Session,
    session_id: str,
    project_id: str,
    payload: ClarificationDraftRequest,
) -> ClarificationDraftResponse | None:
    rec = get_workspace_project(db, session_id, project_id)
    if not rec:
        return None
    return build_clarification_draft(rec, payload)


def simulate_project_what_if(
    db: Session,
    session_id: str,
    project_id: str,
    payload: WhatIfSimulationRequest,
) -> WhatIfSimulationResponse | None:
    rec = get_workspace_project(db, session_id, project_id)
    if not rec:
        return None
    return run_what_if_simulation(rec, payload)


def export_project_pdf(
    db: Session,
    session_id: str,
    project_id: str,
) -> tuple[bytes, str] | None:
    model = db.scalar(
        select(ProjectModel).where(ProjectModel.session_id == session_id, ProjectModel.id == project_id)
    )
    if not model:
        return None

    rec = _orm_to_record(model)
    pdf_bytes = generate_a4_brief_pdf(rec)
    now = _utc_now_iso()
    file_name = f'{_slug(rec.title)}-r{rec.revision}-brief.pdf'

    db.add(
        ExportLogModel(
            id=f'exp_{uuid.uuid4().hex[:10]}',
            session_id=session_id,
            project_id=rec.id,
            project_title=rec.title,
            revision=rec.revision,
            format='pdf',
            readiness_score=rec.readiness_score,
            exported_at=now,
            file_name=file_name,
            download_url=None,
        )
    )
    model.status = 'exported'
    model.exported_at = now
    model.updated_at = now
    db.commit()
    return pdf_bytes, file_name


def list_workspace_exports(db: Session, session_id: str) -> list[ExportRecord]:
    rows = db.scalars(
        select(ExportLogModel)
        .where(ExportLogModel.session_id == session_id)
        .order_by(desc(ExportLogModel.exported_at))
    ).all()
    return [
        ExportRecord(
            id=r.id,
            project_id=r.project_id,
            project_title=r.project_title,
            revision=r.revision,
            format=r.format,  # type: ignore[arg-type]
            readiness_score=r.readiness_score,
            exported_at=r.exported_at,
            file_name=r.file_name,
            download_url=r.download_url,
        )
        for r in rows
    ]
