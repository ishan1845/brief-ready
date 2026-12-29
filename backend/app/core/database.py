from __future__ import annotations

from collections.abc import Generator
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import settings


class Base(DeclarativeBase):
    """SQLAlchemy 2.0 declarative base."""


def _build_engine(database_url: str) -> Engine:
    if database_url.startswith('sqlite'):
        if database_url.startswith('sqlite:///'):
            raw_path = database_url.replace('sqlite:///', '', 1)
            if raw_path != ':memory:':
                Path(raw_path).parent.mkdir(parents=True, exist_ok=True)
        return create_engine(
            database_url,
            connect_args={'check_same_thread': False},
            pool_pre_ping=True,
        )
    return create_engine(database_url, pool_pre_ping=True, pool_recycle=300)


engine = _build_engine(settings.normalized_database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


def init_db(target_engine: Engine | None = None) -> None:
    """Create all ORM tables safely (idempotent)."""
    from ..models import project as _project_models  # noqa: F401

    Base.metadata.create_all(bind=target_engine or engine)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
