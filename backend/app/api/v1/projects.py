from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from ...core.database import get_db
from ...schemas.briefready import (
    AnalyzeRequestPayload,
    AnalyzeResponsePayload,
    ClarificationDraftRequest,
    ClarificationDraftResponse,
    DashboardMetrics,
    ExportRecord,
    ProjectListItem,
    ProjectRecord,
    ReanalyzeRequestPayload,
    UpdateBriefPayload,
    WhatIfSimulationRequest,
    WhatIfSimulationResponse,
)
from ...services import project_service
from ...services.sanitizer import SanitizationError
from ..deps import get_session_id

router = APIRouter()


@router.get('/dashboard/metrics', response_model=DashboardMetrics)
def dashboard_metrics(
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> DashboardMetrics:
    return project_service.get_dashboard_metrics(db, session_id)


@router.post('/analysis/analyze', response_model=AnalyzeResponsePayload)
def analyze_request(
    payload: AnalyzeRequestPayload,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> AnalyzeResponsePayload:
    try:
        return project_service.analyze_and_create_project(db, session_id, payload)
    except SanitizationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.get('/projects', response_model=list[ProjectListItem])
def list_projects(
    search: str | None = Query(default=None),
    status: str | None = Query(default=None),
    sort: str | None = Query(default='updated_desc'),
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> list[ProjectListItem]:
    return project_service.list_workspace_projects(db, session_id, search=search, status=status, sort=sort)


@router.post('/projects/sync', response_model=ProjectRecord)
def sync_project(
    payload: ProjectRecord,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> ProjectRecord:
    synced = project_service.sync_project_snapshot(db, session_id, payload)
    if not synced:
        raise HTTPException(status_code=403, detail='Project ID belongs to another workspace.')
    return synced


@router.get('/projects/{project_id}', response_model=ProjectRecord)
def get_project(
    project_id: str,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> ProjectRecord:
    project = project_service.get_workspace_project(db, session_id, project_id)
    if not project:
        raise HTTPException(status_code=404, detail='Project not found in this guest workspace.')
    return project


@router.delete('/projects/{project_id}', status_code=204)
def delete_project(
    project_id: str,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> Response:
    if not project_service.delete_workspace_project(db, session_id, project_id):
        raise HTTPException(status_code=404, detail='Project not found in this guest workspace.')
    return Response(status_code=204)


@router.post('/projects/{project_id}/reanalyze', response_model=AnalyzeResponsePayload)
def reanalyze_project(
    project_id: str,
    payload: ReanalyzeRequestPayload,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> AnalyzeResponsePayload:
    try:
        result = project_service.reanalyze_existing_project(db, session_id, project_id, payload.raw_request)
    except SanitizationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    if not result:
        raise HTTPException(status_code=404, detail='Project not found in this guest workspace.')
    return result


@router.patch('/projects/{project_id}/brief', response_model=ProjectRecord)
def patch_brief(
    project_id: str,
    payload: UpdateBriefPayload,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> ProjectRecord:
    updated = project_service.patch_project_brief(db, session_id, project_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail='Project not found in this guest workspace.')
    return updated


@router.post('/projects/{project_id}/clarifications/draft', response_model=ClarificationDraftResponse)
def clarification_draft(
    project_id: str,
    payload: ClarificationDraftRequest,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> ClarificationDraftResponse:
    draft = project_service.draft_project_clarification(db, session_id, project_id, payload)
    if not draft:
        raise HTTPException(status_code=404, detail='Project not found in this guest workspace.')
    return draft


@router.post('/projects/{project_id}/simulate', response_model=WhatIfSimulationResponse)
def simulate_scope(
    project_id: str,
    payload: WhatIfSimulationRequest,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> WhatIfSimulationResponse:
    sim = project_service.simulate_project_what_if(db, session_id, project_id, payload)
    if not sim:
        raise HTTPException(status_code=404, detail='Project not found in this guest workspace.')
    return sim


@router.post('/projects/{project_id}/export/pdf')
def export_pdf(
    project_id: str,
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> Response:
    exported = project_service.export_project_pdf(db, session_id, project_id)
    if not exported:
        raise HTTPException(status_code=404, detail='Project not found in this guest workspace.')
    pdf_bytes, file_name = exported
    return Response(
        content=pdf_bytes,
        media_type='application/pdf',
        headers={'Content-Disposition': f'attachment; filename="{file_name}"'},
    )


@router.get('/exports', response_model=list[ExportRecord])
def list_exports(
    db: Session = Depends(get_db),
    session_id: str = Depends(get_session_id),
) -> list[ExportRecord]:
    return project_service.list_workspace_exports(db, session_id)
