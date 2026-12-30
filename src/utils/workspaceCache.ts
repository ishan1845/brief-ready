import { ProjectRecord } from '../types/briefready';

const CACHE_PREFIX = 'briefready_project_cache_v1_';
const MAX_CACHED_PROJECTS = 15;

function cacheKey(sessionId: string): string {
  return `${CACHE_PREFIX}${sessionId}`;
}

function readMap(sessionId: string): Record<string, ProjectRecord> {
  try {
    const raw = window.localStorage.getItem(cacheKey(sessionId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ProjectRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMap(sessionId: string, map: Record<string, ProjectRecord>): void {
  try {
    const entries = Object.values(map).sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at)
    );
    const trimmed: Record<string, ProjectRecord> = {};
    for (const item of entries.slice(0, MAX_CACHED_PROJECTS)) {
      trimmed[item.id] = item;
    }
    window.localStorage.setItem(cacheKey(sessionId), JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Caches ONLY genuine backend-returned ProjectRecord objects so a Vercel
 * serverless cold start (ephemeral /tmp SQLite) does not lose the user's
 * active project with a false 404. Never invents or mocks AI results.
 */
export const workspaceCache = {
  saveProject(sessionId: string, project: ProjectRecord): void {
    if (!sessionId || !project?.id) return;
    const map = readMap(sessionId);
    map[project.id] = project;
    writeMap(sessionId, map);
  },

  getProject(sessionId: string, projectId: string): ProjectRecord | null {
    if (!sessionId || !projectId) return null;
    const map = readMap(sessionId);
    return map[projectId] ?? null;
  },

  removeProject(sessionId: string, projectId: string): void {
    if (!sessionId || !projectId) return;
    const map = readMap(sessionId);
    if (projectId in map) {
      delete map[projectId];
      writeMap(sessionId, map);
    }
  },
};
