/**
 * Guest Workspace Session Manager
 * Zero-login wall: persists an anonymous workspace ID in localStorage
 * and attaches it via `X-Session-Id` on every API request.
 */

const SESSION_KEY = 'briefready_session_id';
const LABEL_KEY = 'briefready_workspace_label';
const BOOT_KEY = 'briefready_boot_complete';

function generateSessionId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `br_guest_${randomPart}`;
}

export function getOrCreateSessionId(): string {
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing && existing.trim().length >= 8) {
      return existing;
    }
    const next = generateSessionId();
    window.localStorage.setItem(SESSION_KEY, next);
    return next;
  } catch {
    return generateSessionId();
  }
}

export function resetSessionId(): string {
  const next = generateSessionId();
  try {
    window.localStorage.setItem(SESSION_KEY, next);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return next;
}

export function getWorkspaceLabel(): string {
  try {
    return window.localStorage.getItem(LABEL_KEY) || 'Guest Hardware Bay';
  } catch {
    return 'Guest Hardware Bay';
  }
}

export function setWorkspaceLabel(label: string): void {
  try {
    window.localStorage.setItem(LABEL_KEY, label.trim() || 'Guest Hardware Bay');
  } catch {
    // Ignore storage errors
  }
}

export function hasCompletedBoot(): boolean {
  try {
    return window.sessionStorage.getItem(BOOT_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markBootComplete(): void {
  try {
    window.sessionStorage.setItem(BOOT_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}
