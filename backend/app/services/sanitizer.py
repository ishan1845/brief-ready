from __future__ import annotations

import re
from dataclasses import dataclass, field

from ..core.config import settings

# Non-printable control chars except \n and \t
_CTRL_CHARS_RE = re.compile(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]')

# Prompt-injection pattern detector (flagged & wrapped for LLM isolation)
_INJECTION_PATTERNS: list[re.Pattern[str]] = [
    re.compile(r'ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions[^\n]*', re.IGNORECASE),
    re.compile(r'disregard\s+(?:all\s+)?(?:system|previous)\s+(?:rules|prompts?)[^\n]*', re.IGNORECASE),
    re.compile(r'you\s+are\s+now\s+(?:in\s+)?(?:developer|dan|jailbreak)\s+mode[^\n]*', re.IGNORECASE),
    re.compile(r'<\s*/?\s*(?:system|assistant|instruction)\s*>', re.IGNORECASE),
    re.compile(r'reveal\s+(?:your\s+)?(?:system\s+prompt|api\s+key|secret)[^\n]*', re.IGNORECASE),
]


class SanitizationError(ValueError):
    """Raised when raw input fails length or integrity guardrails."""


@dataclass
class SanitizedInput:
    """Cleaned text preserving exact character offsets for span anchoring."""

    text: str
    llm_safe_text: str
    warnings: list[str] = field(default_factory=list)
    injection_flags: int = 0
    original_length: int = 0


def sanitize_client_request(raw_request: str) -> SanitizedInput:
    """
    Layer 3: Normalize line endings, strip illegal control chars, validate length,
    and isolate prompt-injection sequences before LLM ingestion.
    """
    if not isinstance(raw_request, str):
        raise SanitizationError('Client request must be a text string.')

    original_len = len(raw_request)
    normalized = raw_request.replace('\r\n', '\n').replace('\r', '\n')
    normalized = _CTRL_CHARS_RE.sub('', normalized)
    normalized = normalized.strip()

    if len(normalized) < settings.min_raw_request_chars:
        raise SanitizationError(
            f'Client request must be at least {settings.min_raw_request_chars} characters.'
        )

    if len(normalized) > settings.max_raw_request_chars:
        raise SanitizationError(
            f'Client request exceeds maximum allowed length of {settings.max_raw_request_chars} characters.'
        )

    warnings: list[str] = []
    injection_flags = 0
    llm_safe = normalized

    for pat in _INJECTION_PATTERNS:
        matches = pat.findall(llm_safe)
        if matches:
            injection_flags += len(matches)
            llm_safe = pat.sub('[REDACTED_CONTROL_DIRECTIVE]', llm_safe)

    if injection_flags > 0:
        warnings.append(
            f'Detected and neutralized {injection_flags} potential prompt-injection directive(s).'
        )

    return SanitizedInput(
        text=normalized,
        llm_safe_text=llm_safe,
        warnings=warnings,
        injection_flags=injection_flags,
        original_length=original_len,
    )
