import {
  AnalyzeRequestPayload,
  AnalyzeResponsePayload,
  ApiErrorShape,
  ClarificationDraftRequest,
  ClarificationDraftResponse,
  DashboardMetrics,
  ExportRecord,
  ProjectListItem,
  ProjectRecord,
  UpdateBriefPayload,
  WhatIfSimulationRequest,
  WhatIfSimulationResponse,
} from '../types/briefready';
import { getOrCreateSessionId } from '../utils/session';

const RAW_BASE = import.meta.env.VITE_API_BASE_URL as string | undefined;
const DEFAULT_BASE = import.meta.env.PROD ? '/api/v1' : 'http://localhost:8000/api/v1';
export const API_BASE_URL = (RAW_BASE || DEFAULT_BASE).replace(/\/+$/, '');

export class BriefReadyApiError extends Error implements ApiErrorShape {
  status: number;
  detail?: string;
  code?: string;
  isNetworkError?: boolean;

  constructor(shape: ApiErrorShape) {
    super(shape.message);
    this.name = 'BriefReadyApiError';
    this.status = shape.status;
    this.detail = shape.detail;
    this.code = shape.code;
    this.isNetworkError = shape.isNetworkError;
  }
}

interface RequestOptions extends RequestInit {
  responseType?: 'json' | 'blob' | 'text';
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { responseType = 'json', headers, ...rest } = options;
  const sessionId = getOrCreateSessionId();

  const mergedHeaders = new Headers(headers);
  mergedHeaders.set('X-Session-Id', sessionId);
  if (!(rest.body instanceof FormData) && rest.body !== undefined && !mergedHeaders.has('Content-Type')) {
    mergedHeaders.set('Content-Type', 'application/json');
  }

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: mergedHeaders,
    });
  } catch (err) {
    throw new BriefReadyApiError({
      status: 0,
      message: 'Unable to reach BriefReady FastAPI backend.',
      detail:
        err instanceof Error
          ? `${err.message} (${API_BASE_URL})`
          : `Network failure connecting to ${API_BASE_URL}`,
      code: 'NETWORK_ERROR',
      isNetworkError: true,
    });
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let detail: string | undefined;
    let code: string | undefined;

    try {
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const body = (await response.json()) as {
          message?: string;
          detail?: string | Array<{ msg?: string; loc?: string[] }>;
          code?: string;
        };
        if (typeof body.detail === 'string') {
          detail = body.detail;
          message = body.message || body.detail;
        } else if (Array.isArray(body.detail)) {
          detail = body.detail
            .map((d) => `${(d.loc || []).join('.')}: ${d.msg || 'Invalid value'}`)
            .join('; ');
          message = 'Validation failed on FastAPI server.';
        } else if (body.message) {
          message = body.message;
        }
        code = body.code;
      } else {
        const text = await response.text();
        if (text) detail = text.slice(0, 280);
      }
    } catch {
      // Leave default error message
    }

    throw new BriefReadyApiError({
      status: response.status,
      message,
      detail,
      code,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (responseType === 'blob') {
    return (await response.blob()) as T;
  }
  if (responseType === 'text') {
    return (await response.text()) as T;
  }
  return (await response.json()) as T;
}

export const briefReadyApi = {
  /** Health probe for top header LED indicator */
  async healthCheck(): Promise<{ status: string; version?: string; model?: string }> {
    return request('/health', { method: 'GET' });
  },

  /** Dashboard summary metrics for current guest/auth workspace */
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    return request('/dashboard/metrics', { method: 'GET' });
  },

  /** List all projects in the current workspace */
  async listProjects(params?: {
    search?: string;
    status?: string;
    sort?: string;
  }): Promise<ProjectListItem[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    if (params?.sort) query.set('sort', params.sort);
    const qs = query.toString();
    return request(`/projects${qs ? `?${qs}` : ''}`, { method: 'GET' });
  },

  /** Fetch a single project including raw request, spans, brief, and summary */
  async getProject(projectId: string): Promise<ProjectRecord> {
    return request(`/projects/${encodeURIComponent(projectId)}`, { method: 'GET' });
  },

  /** Re-hydrate a cached genuine project into an ephemeral serverless container */
  async syncProject(project: ProjectRecord): Promise<ProjectRecord> {
    return request('/projects/sync', {
      method: 'POST',
      body: JSON.stringify(project),
    });
  },

  /** Delete a project */
  async deleteProject(projectId: string): Promise<void> {
    return request(`/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE' });
  },

  /** Analyze raw unstructured client text via FastAPI NLP/LLM pipeline */
  async analyzeRequest(payload: AnalyzeRequestPayload): Promise<AnalyzeResponsePayload> {
    return request('/analysis/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /** Re-run analysis on an existing project's raw request */
  async reanalyzeProject(projectId: string, rawRequest: string): Promise<AnalyzeResponsePayload> {
    return request(`/projects/${encodeURIComponent(projectId)}/reanalyze`, {
      method: 'POST',
      body: JSON.stringify({ raw_request: rawRequest }),
    });
  },

  /** Update structured brief fields, requirements, deliverables, or final markdown */
  async updateBrief(projectId: string, payload: UpdateBriefPayload): Promise<ProjectRecord> {
    return request(`/projects/${encodeURIComponent(projectId)}/brief`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  /** Generate an evidence-backed clarification email draft via FastAPI */
  async generateClarificationDraft(
    projectId: string,
    payload: ClarificationDraftRequest
  ): Promise<ClarificationDraftResponse> {
    return request(`/projects/${encodeURIComponent(projectId)}/clarifications/draft`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /** Run a What-If scope/timeline/budget impact simulation via FastAPI */
  async runWhatIfSimulation(
    projectId: string,
    payload: WhatIfSimulationRequest
  ): Promise<WhatIfSimulationResponse> {
    return request(`/projects/${encodeURIComponent(projectId)}/simulate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /** Export a project brief to PDF via FastAPI */
  async exportProjectPdf(projectId: string): Promise<Blob> {
    return request(`/projects/${encodeURIComponent(projectId)}/export/pdf`, {
      method: 'POST',
      responseType: 'blob',
    });
  },

  /** List export history records across the workspace */
  async listExports(): Promise<ExportRecord[]> {
    return request('/exports', { method: 'GET' });
  },
};

export function toReadableApiError(error: unknown): ApiErrorShape {
  if (error instanceof BriefReadyApiError) {
    return {
      status: error.status,
      message: error.message,
      detail: error.detail,
      code: error.code,
      isNetworkError: error.isNetworkError,
    };
  }
  if (error instanceof Error) {
    return {
      status: 0,
      message: error.message,
    };
  }
  return {
    status: 0,
    message: 'An unexpected error occurred.',
  };
}
