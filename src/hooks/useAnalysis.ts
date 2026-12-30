import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { briefReadyApi, BriefReadyApiError } from '../services/api';
import {
  AnalyzeRequestPayload,
  PipelineStageMetric,
  ProjectRecord,
} from '../types/briefready';
import { useWorkspace } from '../context/WorkspaceContext';
import { workspaceCache } from '../utils/workspaceCache';
import { projectKeys } from './useProjects';

const INITIAL_STAGES: PipelineStageMetric[] = [
  { id: 'ingest', label: '01 INGEST & SANITIZE', status: 'idle' },
  { id: 'extract', label: '02 SPAN EXTRACTION', status: 'idle' },
  { id: 'verify', label: '03 QUOTE VERIFIER', status: 'idle' },
  { id: 'risk', label: '04 RISK RADAR', status: 'idle' },
  { id: 'brief', label: '05 BRIEF ASSEMBLY', status: 'idle' },
];

export interface ReanalyzeInput {
  projectId: string;
  rawRequest: string;
  title?: string;
  clientName?: string;
  sourceChannel?: ProjectRecord['source_channel'];
}

export function useAnalysis() {
  const queryClient = useQueryClient();
  const { sessionId, notify, setActiveProjectId } = useWorkspace();
  const [stages, setStages] = useState<PipelineStageMetric[]>(INITIAL_STAGES);

  const resetStages = () => setStages(INITIAL_STAGES);

  const runWithVisualStages = async <T extends { summary: { pipeline_stages?: PipelineStageMetric[] } }>(
    fn: () => Promise<T>
  ): Promise<T> => {
    setStages(
      INITIAL_STAGES.map((stage, i) => ({
        ...stage,
        status: i === 0 ? 'running' : 'idle',
      }))
    );

    const t1 = window.setTimeout(() => {
      setStages((prev) =>
        prev.map((s, i) =>
          i === 0 ? { ...s, status: 'complete' } : i === 1 ? { ...s, status: 'running' } : s
        )
      );
    }, 320);
    const t2 = window.setTimeout(() => {
      setStages((prev) =>
        prev.map((s, i) =>
          i <= 1 ? { ...s, status: 'complete' } : i === 2 ? { ...s, status: 'running' } : s
        )
      );
    }, 800);

    try {
      const result = await fn();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (result.summary.pipeline_stages && result.summary.pipeline_stages.length > 0) {
        setStages(result.summary.pipeline_stages);
      } else {
        setStages(INITIAL_STAGES.map((s) => ({ ...s, status: 'complete' })));
      }
      return result;
    } catch (err) {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      setStages((prev) =>
        prev.map((s) => (s.status === 'running' ? { ...s, status: 'error' } : s))
      );
      throw err;
    }
  };

  const analyzeMutation = useMutation({
    mutationFn: (payload: AnalyzeRequestPayload) =>
      runWithVisualStages(() => briefReadyApi.analyzeRequest(payload)),
    onSuccess: (data) => {
      setActiveProjectId(data.project.id);
      workspaceCache.saveProject(sessionId, data.project);
      queryClient.setQueryData(projectKeys.detail(data.project.id), data.project);
      queryClient.setQueryData([...projectKeys.detail(data.project.id), sessionId], data.project);
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.metrics });
      notify(
        `Analysis complete: ${data.summary.confirmed_count} confirmed, ${data.summary.unclear_count} unclear.`,
        'emerald'
      );
    },
    onError: (err) => {
      notify(
        err instanceof Error ? err.message : 'Analysis pipeline failed.',
        'crimson'
      );
    },
  });

  const reanalyzeMutation = useMutation({
    mutationFn: ({
      projectId,
      rawRequest,
      title,
      clientName,
      sourceChannel,
    }: ReanalyzeInput) =>
      runWithVisualStages(async () => {
        try {
          return await briefReadyApi.reanalyzeProject(projectId, rawRequest);
        } catch (err) {
          // If the old project ID is missing on the server (e.g. cold-started
          // Vercel instance or stale URL), run a fresh real analysis seamlessly.
          if (err instanceof BriefReadyApiError && err.status === 404) {
            return await briefReadyApi.analyzeRequest({
              project_id: projectId,
              title: title?.trim() || undefined,
              client_name: clientName?.trim() || undefined,
              source_channel: sourceChannel || 'email',
              raw_request: rawRequest,
            });
          }
          throw err;
        }
      }),
    onSuccess: (data) => {
      setActiveProjectId(data.project.id);
      workspaceCache.saveProject(sessionId, data.project);
      queryClient.setQueryData(projectKeys.detail(data.project.id), data.project);
      queryClient.setQueryData([...projectKeys.detail(data.project.id), sessionId], data.project);
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.metrics });
      notify('Project analyzed against updated client text.', 'emerald');
    },
    onError: (err) => {
      notify(err instanceof Error ? err.message : 'Re-analysis failed.', 'crimson');
    },
  });

  return {
    stages,
    resetStages,
    analyze: analyzeMutation.mutateAsync,
    isAnalyzing: analyzeMutation.isPending,
    analyzeError: analyzeMutation.error,
    resetAnalyzeError: () => {
      analyzeMutation.reset();
      reanalyzeMutation.reset();
    },
    reanalyze: reanalyzeMutation.mutateAsync,
    isReanalyzing: reanalyzeMutation.isPending,
    reanalyzeError: reanalyzeMutation.error,
  };
}
