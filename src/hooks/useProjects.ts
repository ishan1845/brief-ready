import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { briefReadyApi, BriefReadyApiError } from '../services/api';
import { useWorkspace } from '../context/WorkspaceContext';
import { workspaceCache } from '../utils/workspaceCache';

export const projectKeys = {
  all: ['projects'] as const,
  list: (filters?: { search?: string; status?: string; sort?: string }) =>
    ['projects', 'list', filters ?? {}] as const,
  detail: (id: string) => ['projects', 'detail', id] as const,
  metrics: ['dashboard', 'metrics'] as const,
  exports: ['exports', 'list'] as const,
};

export function useDashboardMetrics() {
  const { sessionId } = useWorkspace();
  return useQuery({
    queryKey: [...projectKeys.metrics, sessionId],
    queryFn: () => briefReadyApi.getDashboardMetrics(),
    staleTime: 15_000,
    retry: 1,
  });
}

export function useProjectsList(filters?: {
  search?: string;
  status?: string;
  sort?: string;
}) {
  const { sessionId } = useWorkspace();
  return useQuery({
    queryKey: [...projectKeys.list(filters), sessionId],
    queryFn: () => briefReadyApi.listProjects(filters),
    staleTime: 15_000,
    retry: 1,
  });
}

export function useProjectDetail(projectId: string | undefined) {
  const { sessionId } = useWorkspace();
  return useQuery({
    queryKey: [...projectKeys.detail(projectId ?? ''), sessionId],
    queryFn: async () => {
      try {
        const fresh = await briefReadyApi.getProject(projectId!);
        workspaceCache.saveProject(sessionId, fresh);
        return fresh;
      } catch (err) {
        // On serverless cold start (ephemeral /tmp SQLite), serve the genuine
        // last server-returned snapshot for this session instead of a false 404.
        if (err instanceof BriefReadyApiError && err.status === 404) {
          const cached = workspaceCache.getProject(sessionId, projectId!);
          if (cached) return cached;
        }
        throw err;
      }
    },
    enabled: Boolean(projectId),
    staleTime: 10_000,
    retry: 1,
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  const { sessionId, notify } = useWorkspace();

  return useMutation({
    mutationFn: (projectId: string) => briefReadyApi.deleteProject(projectId),
    onSuccess: (_data, projectId) => {
      workspaceCache.removeProject(sessionId, projectId);
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.metrics });
      notify('Project purged from workspace bay.', 'amber');
    },
    onError: (err) => {
      notify(err instanceof Error ? err.message : 'Failed to delete project.', 'crimson');
    },
  });
}

export function useExportsList() {
  const { sessionId } = useWorkspace();
  return useQuery({
    queryKey: [...projectKeys.exports, sessionId],
    queryFn: () => briefReadyApi.listExports(),
    staleTime: 15_000,
    retry: 1,
  });
}
