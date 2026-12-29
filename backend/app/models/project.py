from __future__ import annotations

from sqlalchemy import JSON, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from ..core.database import Base


class ProjectModel(Base):
    """Workspace-scoped project record persisted with JSON columns."""

    __tablename__ = 'projects'
    __table_args__ = (
        Index('ix_projects_session_updated', 'session_id', 'updated_at'),
    )

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    client_name: Mapped[str] = mapped_column(String(255), nullable=False, default='To be confirmed')
    status: Mapped[str] = mapped_column(String(48), nullable=False, default='analyzed')
    source_channel: Mapped[str] = mapped_column(String(32), nullable=False, default='email')
    raw_request: Mapped[str] = mapped_column(Text, nullable=False)
    readiness_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    revision: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    brief_json: Mapped[dict] = mapped_column(JSON, nullable=False)
    summary_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[str] = mapped_column(String(64), nullable=False)
    updated_at: Mapped[str] = mapped_column(String(64), nullable=False)
    exported_at: Mapped[str | None] = mapped_column(String(64), nullable=True)


class ExportLogModel(Base):
    """Audit log of exported PDF / Markdown / JSON brief revisions."""

    __tablename__ = 'export_logs'
    __table_args__ = (
        Index('ix_exports_session_exported', 'session_id', 'exported_at'),
    )

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    project_id: Mapped[str] = mapped_column(
        String(64), ForeignKey('projects.id', ondelete='CASCADE'), nullable=False
    )
    project_title: Mapped[str] = mapped_column(String(255), nullable=False)
    revision: Mapped[int] = mapped_column(Integer, nullable=False)
    format: Mapped[str] = mapped_column(String(16), nullable=False, default='pdf')
    readiness_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    exported_at: Mapped[str] = mapped_column(String(64), nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    download_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
