from __future__ import annotations

import re
from fastapi import Header

_SAFE_SESSION_RE = re.compile(r'[^a-zA-Z0-9_-]')


def get_session_id(x_session_id: str | None = Header(default=None, alias='X-Session-Id')) -> str:
    """
    Extracts the anonymous guest workspace identifier passed via `X-Session-Id`.
    Never forces a login wall; safely defaults if absent.
    """
    if not x_session_id or not x_session_id.strip():
        return 'br_guest_default'
    cleaned = _SAFE_SESSION_RE.sub('', x_session_id.strip())[:64]
    return cleaned or 'br_guest_default'
