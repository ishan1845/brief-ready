from __future__ import annotations

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.v1.projects import router as v1_projects_router
from .core.config import settings
from .core.database import init_db


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        '9-layer modular AI Project Clarity & Scope Intelligence backend '
        '(Team AstroHack_R45) with deterministic quote-span verification.'
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=r'^http://(localhost|127\.0\.0\.1):\d+$',
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
    expose_headers=['Content-Disposition'],
)


@app.get('/')
def root() -> dict[str, str]:
    return {
        'service': settings.app_name,
        'version': settings.app_version,
        'docs': '/docs',
        'api_base': '/api/v1',
    }


@app.get('/health')
@app.get('/api/v1/health')
def health() -> dict[str, str]:
    return {
        'status': 'ok',
        'version': settings.app_version,
        'model': settings.active_llm_label,
        'database': 'postgresql' if 'postgresql' in settings.normalized_database_url else 'sqlite',
    }


app.include_router(v1_projects_router, prefix='/api/v1')
