# BriefReady Backend — 9-Layer Modular Architecture (Team AstroHack_R45)

Production FastAPI backend featuring:
- **SQLAlchemy 2.0 ORM** with PostgreSQL support (`psycopg[binary]`) and automatic local SQLite fallback
- **Strict Pydantic v2** schemas matching `src/types/briefready.ts` 1-to-1
- **9-layer epistemic pipeline**:
  1. API validation & CORS (`app/main.py`, `app/api/v1/projects.py`)
  2. Workspace session isolation via `X-Session-Id` (`app/api/deps.py`)
  3. Input sanitization & prompt-injection neutralization (`app/services/sanitizer.py`)
  4. LLM Orchestration via Gemini (`google-genai`) / OpenAI / deterministic zero-key engine (`app/services/llm_orchestrator.py`)
  5. Strict Pydantic structured extraction schema (`LLMExtractionPayload`)
  6. Deterministic quote-span verifier, ambiguity downgrade guardrail & explicit-only Out-of-Scope rule (`app/services/validator_engine.py`)
  7. Evidence-linked Risk Radar & Readiness calculator (`app/services/risk_engine.py`)
  8. Safe `ProjectBrief` assembler, Clarification Copilot & What-If simulator (`app/services/brief_assembler.py`)
  9. Branded **A4 ReportLab PDF** generator (`app/services/pdf_exporter.py`)

## Run Locally
```powershell
cd "f:\31 dec project\backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8002 --reload
```

Interactive Swagger docs: `http://localhost:8002/docs`

## Run Automated Tests
```powershell
cd "f:\31 dec project\backend"
python -m pytest -v
```

## Deploy to Render
Includes `render.yaml` configured for Python + Render PostgreSQL (`psycopg[binary]`).
Set `GEMINI_API_KEY` (or `OPENAI_API_KEY` with `LLM_PROVIDER=openai`) and `CORS_ORIGINS` in the Render dashboard.
