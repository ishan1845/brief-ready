import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, RefreshCw } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { RequestInputPanel } from '../components/analysis/RequestInputPanel';
import { DemoInputPreset } from '../components/analysis/DemoPresetChips';
import { PipelineTraceBar } from '../components/hardware/PipelineTraceBar';
import { AnalysisSummaryBar } from '../components/analysis/AnalysisSummaryBar';
import { RiskRadarPanel } from '../components/analysis/RiskRadarPanel';
import { SourceMonitorPanel } from '../components/analysis/SourceMonitorPanel';
import { RequirementTabs } from '../components/analysis/RequirementTabs';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { useAnalysis } from '../hooks/useAnalysis';
import { useProjectDetail } from '../hooks/useProjects';
import { useWorkspace } from '../context/WorkspaceContext';
import { ProjectRecord, SourceSpan } from '../types/briefready';

export function AnalysisPage() {
  const { projectId } = useParams<{ projectId?: string }>();
  const navigate = useNavigate();
  const { setActiveProjectId } = useWorkspace();

  const projectQuery = useProjectDetail(projectId);
  const { stages, resetStages, analyze, isAnalyzing, analyzeError, reanalyze, isReanalyzing } =
    useAnalysis();

  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [sourceChannel, setSourceChannel] =
    useState<ProjectRecord['source_channel']>('email');
  const [rawRequest, setRawRequest] = useState('');
  const [activeSpan, setActiveSpan] = useState<SourceSpan | null>(null);
  const [activeItemTitle, setActiveItemTitle] = useState<string | null>(null);

  const loadedProject = projectQuery.data;

  useEffect(() => {
    if (projectId) {
      setActiveProjectId(projectId);
    }
  }, [projectId, setActiveProjectId]);

  useEffect(() => {
    if (!loadedProject) return;
    setTitle(loadedProject.title);
    setClientName(loadedProject.client_name);
    setSourceChannel(loadedProject.source_channel);
    setRawRequest(loadedProject.raw_request);

    const firstAnchored = loadedProject.brief.requirements.find((r) => r.source_span);
    if (firstAnchored?.source_span) {
      setActiveSpan(firstAnchored.source_span);
      setActiveItemTitle(firstAnchored.title);
    } else {
      setActiveSpan(null);
      setActiveItemTitle(null);
    }
  }, [loadedProject?.id]);

  const handleSelectPreset = (preset: DemoInputPreset) => {
    setTitle(preset.title);
    setClientName(preset.clientName);
    setSourceChannel(preset.channel);
    setRawRequest(preset.rawText);
    setActiveSpan(null);
    setActiveItemTitle(null);
  };

  const handleClear = () => {
    setTitle('');
    setClientName('');
    setRawRequest('');
    setActiveSpan(null);
    setActiveItemTitle(null);
    resetStages();
  };

  const handleSubmit = async () => {
    try {
      if (projectId && loadedProject) {
        const res = await reanalyze({ projectId, rawRequest });
        const first = res.project.brief.requirements.find((r) => r.source_span);
        if (first?.source_span) {
          setActiveSpan(first.source_span);
          setActiveItemTitle(first.title);
        }
      } else {
        const res = await analyze({
          title: title.trim() || undefined,
          client_name: clientName.trim() || undefined,
          source_channel: sourceChannel,
          raw_request: rawRequest,
        });
        navigate(`/analysis/${res.project.id}`, { replace: true });
      }
    } catch {
      // Error displayed cleanly via ErrorBanner
    }
  };

  const handleFocusSpan = (span: SourceSpan, itemTitle?: string) => {
    setActiveSpan(span);
    setActiveItemTitle(itemTitle ?? null);
  };

  const currentStages =
    isAnalyzing || isReanalyzing
      ? stages
      : loadedProject?.summary?.pipeline_stages?.length
        ? loadedProject.summary.pipeline_stages
        : stages;

  return (
    <AppShell
      title={loadedProject ? `Analysis · ${loadedProject.title}` : 'Request Analysis'}
      subtitle="Extract verbatim-anchored requirements, contradictions & scope risks via FastAPI"
      actions={
        loadedProject ? (
          <button
            type="button"
            disabled={isReanalyzing}
            onClick={() => void handleSubmit()}
            className="tactile-btn py-1.5 text-[10px]"
          >
            {isReanalyzing ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            <span>Re-Analyze</span>
          </button>
        ) : undefined
      }
    >
      <div className="space-y-5">
        <PipelineTraceBar
          stages={currentStages}
          traceId={loadedProject?.summary?.model_trace_id}
        />

        {(analyzeError || projectQuery.error) && (
          <ErrorBanner
            error={analyzeError || projectQuery.error}
            title="Analysis Pipeline Error"
            onRetry={() => {
              if (projectId) void projectQuery.refetch();
            }}
          />
        )}

        <RequestInputPanel
          title={title}
          clientName={clientName}
          sourceChannel={sourceChannel}
          rawRequest={rawRequest}
          isSubmitting={isAnalyzing || isReanalyzing}
          onChangeTitle={setTitle}
          onChangeClientName={setClientName}
          onChangeChannel={setSourceChannel}
          onChangeRawRequest={setRawRequest}
          onSelectPreset={handleSelectPreset}
          onSubmit={() => void handleSubmit()}
          onClear={handleClear}
          submitLabel={loadedProject ? 'Re-Run Scope Analysis' : 'Run Scope Analysis'}
        />

        {projectId && projectQuery.isLoading && (
          <div className="chassis-panel flex items-center justify-center gap-3 p-10 font-mono text-xs text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin text-[#c23b1c]" />
            <span>Loading analyzed project from FastAPI...</span>
          </div>
        )}

        {loadedProject && (
          <div className="space-y-5">
            {loadedProject.summary && (
              <AnalysisSummaryBar
                projectId={loadedProject.id}
                summary={loadedProject.summary}
              />
            )}

            <RiskRadarPanel
              risks={loadedProject.brief.risks}
              onFocusSpan={(span) => handleFocusSpan(span, 'Risk Signal')}
            />

            {/* Synchronized split-pane Evidence View */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <RequirementTabs
                  requirements={loadedProject.brief.requirements}
                  activeSpan={activeSpan}
                  onFocusSpan={handleFocusSpan}
                />
              </div>

              <div className="lg:col-span-5">
                <SourceMonitorPanel
                  rawText={loadedProject.raw_request}
                  requirements={loadedProject.brief.requirements}
                  activeSpan={activeSpan}
                  activeItemTitle={activeItemTitle}
                  onSelectSpan={handleFocusSpan}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
