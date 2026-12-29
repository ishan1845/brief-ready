import { useMutation, useQueryClient } from '@tanstack/react-query';
import { briefReadyApi } from '../services/api';
import { AnalyzeRequestPayload, PipelineStageMetric } from '../types/briefready';
import { useWorkspace } from '../context/WorkspaceContext';
import { projectKeys } from './useProjects';
import { useState } from 'react';

const INITIAL_STAGES: PipelineStageMetric[] = [
  { id: 'ingest', label: '01 INGEST & NORMALIZE', status: 'idle' },
  { id: 'extract', label: '02 SPAN EXTRACTION', status: 'idle' },
  { id: 'verify', label: '03 EPISTEMIC ANCHOR', status: 'idle' },
  { id: 'risk', label: '04 CONTRADICTION RADAR', status: 'idle' },
  { id: 'brief', label: '05 BRIEF SYNTHESIS', status: 'idle' },
];

export function useAnalysis() {
  const queryClient = useQueryClient();
  const { notify, setActiveProjectId } = useWorkspace();
  const [stages, setStages] = useState<PipelineStageMetric[]>(INITIAL_STAGES);

  const resetStages = () => setStages(INITIAL_STAGES);

  const analyzeMutation = useMutation({
    mutationFn: async (payload: AnalyzeRequestPayload) => {
      setStages(
        INITIAL_STAGES.map((stage, i) => ({
          ...stage,
          status: i === 0 ? 'running' : 'idle',
        }))
      );

      // Visual hardware trace progression while the real FastAPI call runs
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
        const result = await briefReadyApi.analyzeRequest(payload);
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
    },
    onSuccess: (data) => {
      setActiveProjectId(data.project.id);
      queryClient.setQueryData(projectKeys.detail(data.project.id), data.project);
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
    mutationFn: ({ projectId, rawRequest }: { projectId: string; rawRequest: string }) =>
      briefReadyApi.reanalyzeProject(projectId, rawRequest),
    onSuccess: (data) => {
      queryClient.setQueryData(projectKeys.detail(data.project.id), data.project);
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.metrics });
      if (data.summary.pipeline_stages?.length) {
        setStages(data.summary.pipeline_stages);
      }
      notify('Project re-analyzed against updated source text.', 'emerald');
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
    reanalyze: reanalyzeMutation.mutateAsync,
    isReanalyzing: reanalyzeMutation.isPending,
  };
}
