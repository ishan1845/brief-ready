from __future__ import annotations

import os
from pathlib import Path
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parent.parent.parent


def _default_sqlite_url() -> str:
    # Vercel serverless filesystem is read-only outside /tmp
    if os.getenv('VERCEL'):
        return 'sqlite:////tmp/briefready.db'
    return f"sqlite:///{(BACKEND_ROOT / 'data' / 'briefready.db').as_posix()}"


class Settings(BaseSettings):
    """Server-side application settings loaded from environment / .env."""

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_ROOT / '.env'),
        env_file_encoding='utf-8',
        extra='ignore',
    )

    app_name: str = 'BriefReady API'
    app_version: str = '2.0.0'
    environment: str = 'development'
    host: str = '127.0.0.1'
    port: int = 8002

    # PostgreSQL on Render/production; /tmp SQLite on Vercel serverless; local SQLite fallback in dev
    database_url: str = _default_sqlite_url()

    # Comma-separated origins allowed by CORS
    cors_origins: str = 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173'

    # LLM orchestration (strictly server-side)
    llm_provider: str = 'gemini'  # "gemini" | "openai" | "local"
    gemini_api_key: str | None = None
    gemini_model: str = 'gemini-2.5-flash'

    openai_api_key: str | None = None
    openai_base_url: str | None = None
    openai_model: str = 'gpt-4o-mini'

    # Guardrail bounds
    min_raw_request_chars: int = 20
    max_raw_request_chars: int = 60_000

    @field_validator('gemini_api_key', 'openai_api_key', 'openai_base_url', mode='before')
    @classmethod
    def _empty_to_none(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = str(value).strip()
        return stripped or None

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(',') if o.strip()]

    @property
    def normalized_database_url(self) -> str:
        url = self.database_url.strip()
        # Render / Heroku legacy postgres:// -> SQLAlchemy psycopg v3 driver
        if url.startswith('postgres://'):
            return url.replace('postgres://', 'postgresql+psycopg://', 1)
        if url.startswith('postgresql://') and '+psycopg' not in url:
            return url.replace('postgresql://', 'postgresql+psycopg://', 1)
        return url

    @property
    def active_llm_label(self) -> str:
        provider = self.llm_provider.lower().strip()
        if provider == 'gemini' and self.gemini_api_key:
            return f'gemini:{self.gemini_model}'
        if provider == 'openai' and self.openai_api_key:
            return f'openai:{self.openai_model}'
        return 'deterministic-span-engine-v2'


settings = Settings()
