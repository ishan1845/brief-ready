from __future__ import annotations

import re
import uuid
from dataclasses import dataclass, field

from ..schemas.briefready import (
    LLMExtractionPayload,
    ProjectOverviewFields,
    RequirementItem,
    SourceSpan,
    TBC_SENTINEL,
)

# Ambiguity lexicon: any confirmed claim whose verbatim quote contains these terms
# MUST be deterministically downgraded to `unclear`.
AMBIGUITY_LEXICON_RE = re.compile(
    r'\b(maybe|perhaps|possibly|probably|ideally|might|could\s+be|asap|'
    r'roughly|approximately|around|something\s+lean|super\s+simple|'
    r'if\s+it[\'\u2019]?s\s+easy|if\s+possible|later\s+this\s+week|'
    r'tbd|tbc|to\s+be\s+confirmed|hoping\s+to|will\s+decide|will\s+be\s+shared|'
    r'after\s+procurement|after\s+the\s+festival|depends\s+on)\b|\?',
    re.IGNORECASE,
)

# Explicit exclusion lexicon: Out of Scope items MUST match one of these cues
# unless explicitly added manually by the user (`is_manual=True`).
EXPLICIT_EXCLUSION_RE = re.compile(
    r'\b(out\s+of\s+scope|explicitly\s+out|do\s+not\s+need|don[\'\u2019]?t\s+need|'
    r'not\s+included|exclude[sd]?|excluding|not\s+in\s+(?:v1|phase\s*1)|'
    r'won[\'\u2019]?t\s+include|no\s+mobile\s+app)\b',
    re.IGNORECASE,
)

CRITICAL_OVERVIEW_FIELDS = (
    'deadline',
    'budget',
    'page_count',
    'content_owner',
    'definition_of_done',
    'technical_stack',
)


def is_tbc(value: str | None) -> bool:
    if value is None:
        return True
    norm = str(value).strip().lower()
    return norm in {
        '',
        TBC_SENTINEL.lower(),
        'tbc',
        'tbd',
        'unknown',
        'not specified',
        'n/a',
        'none',
    }


def normalize_tbc(value: str | None) -> str:
    return TBC_SENTINEL if is_tbc(value) else str(value).strip()


def normalize_overview(overview: ProjectOverviewFields) -> ProjectOverviewFields:
    """Enforces `"To be confirmed"` across every missing/unresolved brief field."""
    name = overview.project_name.strip() if overview.project_name else ''
    return ProjectOverviewFields(
        project_name=name if not is_tbc(name) else 'Untitled Project Brief',
        client_name=normalize_tbc(overview.client_name),
        objective=normalize_tbc(overview.objective),
        target_audience=normalize_tbc(overview.target_audience),
        deadline=normalize_tbc(overview.deadline),
        budget=normalize_tbc(overview.budget),
        page_count=normalize_tbc(overview.page_count),
        content_owner=normalize_tbc(overview.content_owner),
        definition_of_done=normalize_tbc(overview.definition_of_done),
        technical_stack=normalize_tbc(overview.technical_stack),
    )


def find_verbatim_span(raw_request: str, quote: str | None) -> SourceSpan | None:
    """
    Deterministic quote-span matcher:
    1) Exact substring match
    2) Case-insensitive fallback (returns the ORIGINAL casing slice from raw_request)
    Never fabricates indices or modifies quote wording.
    """
    if not quote or not raw_request:
        return None
    q = quote.strip()
    if len(q) < 4:
        return None

    exact_idx = raw_request.find(q)
    if exact_idx >= 0:
        return SourceSpan(
            quote=raw_request[exact_idx : exact_idx + len(q)],
            start_index=exact_idx,
            end_index=exact_idx + len(q),
        )

    ci_idx = raw_request.lower().find(q.lower())
    if ci_idx >= 0:
        end_idx = ci_idx + len(q)
        return SourceSpan(
            quote=raw_request[ci_idx:end_idx],
            start_index=ci_idx,
            end_index=end_idx,
        )

    return None


@dataclass
class ValidationReport:
    overview: ProjectOverviewFields
    requirements: list[RequirementItem]
    missing_fields: list[str]
    dropped_hallucinations: int = 0
    downgraded_to_unclear: int = 0
    rejected_out_of_scope: int = 0
    notes: list[str] = field(default_factory=list)


def validate_extraction(
    raw_request: str,
    extraction: LLMExtractionPayload,
    provided_title: str | None = None,
    provided_client: str | None = None,
) -> ValidationReport:
    """
    Layer 6: Deterministic Quote-Span Verifier & Anti-Hallucination Guardrail Engine.

    Guarantees:
    - Every confirmed/unclear item MUST match a verbatim span in `raw_request`.
    - Confirmed items with hedging/ambiguity terms are DOWNGRADED to `unclear`.
    - Out-of-scope items without explicit exclusion wording are REJECTED.
    - Every missing critical overview field becomes `"To be confirmed"`.
    """
    ov_raw = extraction.overview
    overview = normalize_overview(
        ProjectOverviewFields(
            project_name=(provided_title or ov_raw.project_name or 'Untitled Project Brief'),
            client_name=(provided_client or ov_raw.client_name or TBC_SENTINEL),
            objective=ov_raw.objective or TBC_SENTINEL,
            target_audience=ov_raw.target_audience or TBC_SENTINEL,
            deadline=ov_raw.deadline or TBC_SENTINEL,
            budget=ov_raw.budget or TBC_SENTINEL,
            page_count=ov_raw.page_count or TBC_SENTINEL,
            content_owner=ov_raw.content_owner or TBC_SENTINEL,
            definition_of_done=ov_raw.definition_of_done or TBC_SENTINEL,
            technical_stack=ov_raw.technical_stack or TBC_SENTINEL,
        )
    )

    missing_fields = [k for k in CRITICAL_OVERVIEW_FIELDS if is_tbc(getattr(overview, k))]

    validated_items: list[RequirementItem] = []
    seen_keys: set[tuple[str, int, int]] = set()
    dropped = 0
    downgraded = 0
    rejected_oos = 0
    notes: list[str] = []

    for candidate in extraction.requirements:
        span = find_verbatim_span(raw_request, candidate.quote)

        # Anti-hallucination rule: reject ungrounded items completely
        if span is None:
            dropped += 1
            notes.append(f'Dropped ungrounded item "{candidate.title}" (quote not found verbatim).')
            continue

        category = candidate.category
        verified = category == 'confirmed'
        tags: list[str] = []
        conflicting_span: SourceSpan | None = None

        if candidate.conflicting_quote:
            conflicting_span = find_verbatim_span(raw_request, candidate.conflicting_quote)

        # Out-of-scope guardrail: only explicit client exclusions are allowed
        if category == 'out_of_scope':
            if not EXPLICIT_EXCLUSION_RE.search(span.quote):
                rejected_oos += 1
                notes.append(
                    f'Rejected auto-excluded item "{candidate.title}" (no explicit exclusion phrase in quote).'
                )
                continue
            verified = True
            tags.append('explicit_exclusion')

        # Ambiguity downgrade guardrail: never allow hedging language to be marked `confirmed`
        elif category == 'confirmed' and AMBIGUITY_LEXICON_RE.search(span.quote):
            category = 'unclear'
            verified = False
            downgraded += 1
            tags.append('downgraded_ambiguity')
            notes.append(
                f'Downgraded "{candidate.title}" from confirmed → unclear (ambiguity term in quote).'
            )

        elif category == 'contradiction':
            verified = False
            tags.append('conflict')

        # Deduplicate exact same (category, start, end)
        dedupe_key = (category, span.start_index, span.end_index)
        if dedupe_key in seen_keys:
            continue
        seen_keys.add(dedupe_key)

        prefix = {
            'confirmed': 'cnf',
            'unclear': 'unc',
            'contradiction': 'con',
            'out_of_scope': 'out',
        }[category]

        validated_items.append(
            RequirementItem(
                id=f'req_{prefix}_{uuid.uuid4().hex[:8]}',
                category=category,
                title=candidate.title.strip(),
                description=candidate.description.strip(),
                priority='critical' if category == 'contradiction' else candidate.priority,
                confidence=round(float(candidate.confidence), 2),
                source_span=span,
                conflicting_span=conflicting_span,
                verified=verified,
                is_manual=False,
                tags=tags,
            )
        )

    return ValidationReport(
        overview=overview,
        requirements=validated_items,
        missing_fields=missing_fields,
        dropped_hallucinations=dropped,
        downgraded_to_unclear=downgraded,
        rejected_out_of_scope=rejected_oos,
        notes=notes,
    )
