import { useMutation, useQueryClient } from '@tanstack/react-query';
import { briefReadyApi, BriefReadyApiError } from '../services/api';
import {
  ClarificationDraftRequest,
  UpdateBriefPayload,
  WhatIfSimulationRequest,
} from '../types/briefready';
import { useWorkspace } from '../context/WorkspaceContext';
import { workspaceCache } from '../utils/workspaceCache';
import { projectKeys } from './useProjects';
import { sanitizeFileName, triggerBrowserDownload } from '../utils/formatExport';

export function useBriefStudio(projectId: string | undefined) {
  const queryClient = useQueryClient();
  const { sessionId, notify } = useWorkspace();

  /**
   * Executes a backend mutation. If an ephemeral serverless container
   * (Vercel /tmp SQLite) returns 404 after a cold start, re-hydrates the
   * genuine cached snapshot once and retries the exact real API call.
   */
  const runWithHydration = async <T,>(fn: () => Promise<T>): Promise<T> => {
    try {
      return await fn();
    } catch (err) {
      if (projectId && err instanceof BriefReadyApiError && err.status === 404) {
        const cached = workspaceCache.getProject(sessionId, projectId);
        if (cached) {
          await briefReadyApi.syncProject(cached);
          return await fn();
        }
      }
      throw err;
    }
  };

  const updateBriefMutation = useMutation({
    mutationFn: (payload: UpdateBriefPayload) => {
      if (!projectId) throw new Error('No active project selected.');
      return runWithHydration(() => briefReadyApi.updateBrief(projectId, payload));
    },
    onSuccess: (updatedProject) => {
      workspaceCache.saveProject(sessionId, updatedProject);
      queryClient.setQueryData(projectKeys.detail(updatedProject.id), updatedProject);
      queryClient.setQueryData(
        [...projectKeys.detail(updatedProject.id), sessionId],
        updatedProject
      );
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.metrics });
      notify(`Brief saved (r${updatedProject.revision}).`, 'emerald');
    },
    onError: (err) => {
      notify(err instanceof Error ? err.message : 'Failed to save brief changes.', 'crimson');
    },
  });

  const draftClarificationMutation = useMutation({
    mutationFn: (payload: ClarificationDraftRequest) => {
      if (!projectId) throw new Error('No active project selected.');
      return runWithHydration(() => briefReadyApi.generateClarificationDraft(projectId, payload));
    },
    onError: (err) => {
      notify(
        err instanceof Error ? err.message : 'Clarification draft generation failed.',
        'crimson'
      );
    },
  });

  const simulateMutation = useMutation({
    mutationFn: (payload: WhatIfSimulationRequest) => {
      if (!projectId) throw new Error('No active project selected.');
      return runWithHydration(() => briefReadyApi.runWhatIfSimulation(projectId, payload));
    },
    onError: (err) => {
      notify(err instanceof Error ? err.message : 'What-If simulation failed.', 'crimson');
    },
  });

  const exportPdfMutation = useMutation({
    mutationFn: async ({ title, revision }: { title: string; revision: number }) => {
      if (!projectId) throw new Error('No active project selected.');
      const blob = await runWithHydration(() => briefReadyApi.exportProjectPdf(projectId));
      const fileName = `${sanitizeFileName(title)}-r${revision}-brief.pdf`;
      triggerBrowserDownload(blob, fileName, 'application/pdf');
      return fileName;
    },
    onSuccess: (fileName) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.exports });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      notify(`Exported ${fileName}`, 'emerald');
    },
    onError: (err) => {
      notify(err instanceof Error ? err.message : 'PDF export failed.', 'crimson');
    },
  });

  return {
    updateBrief: updateBriefMutation.mutateAsync,
    isSaving: updateBriefMutation.isPending,
    saveError: updateBriefMutation.error,
    generateDraft: draftClarificationMutation.mutateAsync,
    isDrafting: draftClarificationMutation.isPending,
    draftData: draftClarificationMutation.data,
    draftError: draftClarificationMutation.error,
    runSimulation: simulateMutation.mutateAsync,
    isSimulating: simulateMutation.isPending,
    simulationData: simulateMutation.data,
    simulationError: simulateMutation.error,
    exportPdf: exportPdfMutation.mutateAsync,
    isExportingPdf: exportPdfMutation.isPending,
    exportError: exportPdfMutation.error,
  };
}
